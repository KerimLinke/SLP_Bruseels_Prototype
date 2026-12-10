CLAUDE.md – Team Brussels Prototype (Startup Launchpad 26/27)
What we are building

A voice-first web app for manufacturing SMEs that captures the tacit know-how of experienced skilled workers before they retire.

Experts narrate what they do while working on non-routine tasks (special machines, rare faults). Later an AI interviewer will ask follow-up questions.
The recordings are turned into step-by-step tutorials in a searchable library.
Apprentices / new entrants use the library to solve unfamiliar tasks without having to ask colleagues.

This is a university prototype used to test assumptions with real users. Speed and clarity matter more than perfect architecture.

Users and context
Used on a smartphone on the shop floor: noisy (~85 dB), possibly with gloves, hands often busy.
Experts record with a headset (our noise test showed the laptop mic fails, the headset works).
Some users have limited German, so the app is bilingual from day 1: English (default) and German (fully supported).
Design rules
Mobile-first. Must also look fine on a laptop for demos.
Large touch targets (min. 56 px high), high contrast, few taps, short labels.
Simple and calm, no clutter. Icons + text on every main button.
All UI text comes from translation files, never hard-coded strings.
Tech stack
Next.js (App Router) + TypeScript + Tailwind CSS.
Deployed on Vercel (free tier) from GitHub; every push to main goes live.
i18n: simple JSON dictionaries (/locales/en.json, /locales/de.json) + a language context. Language priority on load: ?lang=en|de URL parameter (also saved) → choice saved in localStorage → English. Server-rendered HTML and <html lang> are English by default.
Backend: Next.js API routes (app/api/*) only; server helpers live in /server (not /lib – lib/ is ignored by .gitignore). No database, no accounts.
Storage: Vercel Blob (connected store, free tier).
- Auth is OIDC, not a token: on Vercel the SDK combines the automatic VERCEL_OIDC_TOKEN with BLOB_STORE_ID. There is NO BLOB_READ_WRITE_TOKEN – don't add code that needs one.
- Audio uploads are client uploads via presigned URLs: the browser calls uploadPresigned() → /api/upload checks the PIN and signs with issueSignedToken() + handleUploadPresigned() (needs BLOB_WEBHOOK_PUBLIC_KEY, set by Vercel). The audio goes straight from the phone to Blob.
- Layout: audio/<id>.<ext> and entries/<id>/<timestamp>.json (entry = id, title, createdAt, updatedAt, audioUrl, audioPathname, audioContentType, transcript, summary as markdown). Each save writes a new JSON file and deletes the old one, so nobody reads a stale CDN copy.
- Public vs private store is detected automatically (override with BLOB_ACCESS=public|private). Private stores get short-lived signed playback URLs.
Env vars (Vercel → Settings → Environment Variables, Production + Preview): EDIT_PIN (required for saving/editing/deleting; checked server-side only, never sent to the client), BLOB_STORE_ID and BLOB_WEBHOOK_PUBLIC_KEY (set by the Blob integration), BLOB_ACCESS (optional). Reading the library is public.
Budget and AI rules
Zero cost. No paid APIs. Only free tools: browser Web Speech API for speech-to-text, browser speechSynthesis for read-aloud, free-tier LLM APIs later if needed.
API keys (later) only server-side in environment variables (.env.local, Vercel env vars). Never in client code, never committed. .env* is in .gitignore.
Privacy
Recordings may come from real workers later: no names, no company secrets, consent first. Do not add tracking or analytics scripts.
Current iteration: 2 (audio recording + editable library)

Record – choose "Audio only" or "Video" (video = "Coming soon"). Audio: headset hint, big Start/Stop button, timer, level meter, screen kept awake (Wake Lock, silent fallback). MediaRecorder picks a supported format (iPhone: audio/mp4, Chrome: audio/webm or mp4). After Stop: play back, then "Save to library" (title + PIN) or "Discard". Denied microphone shows a clear message.
Library – real entries from Vercel Blob (newest first) plus the read-only example entries from the translation files (ids "demo-…").
Entry page – audio player, Transcript and AI Summary (markdown: headings, numbered lists, bold). "Edit" asks for the PIN once per browser session (sessionStorage), then title, transcript and summary can be edited; the entry can be deleted.
Language – switch EN / DE on every page; English is the default, German stays fully supported; ?lang=de links open the app in German.

Transcript and summary are empty after recording and filled in by hand for now.
Out of scope for now: automatic transcription and AI summary, AI interviewer questions, video, search, accounts, database.

Collaboration
Two people work on this repo with Claude Code (Kerim, Vincent). Work on feature branches, merge via pull requests.
Keep the code simple and commented where it isn't obvious, so non-developers on the team can follow it.
Update the "Current iteration" section of this file when an iteration is finished.