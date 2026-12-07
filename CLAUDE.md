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
No backend, no database and no login in iteration 1.
Budget and AI rules
Zero cost. No paid APIs. Only free tools: browser Web Speech API for speech-to-text, browser speechSynthesis for read-aloud, free-tier LLM APIs later if needed.
API keys (later) only server-side in environment variables (.env.local, Vercel env vars). Never in client code, never committed. .env* is in .gitignore.
Privacy
Recordings may come from real workers later: no names, no company secrets, consent first. Do not add tracking or analytics scripts.
Current iteration: 1 (base app)

Home menu with three options:

Record – placeholder screen (recording comes in a later iteration)
Library – placeholder screen (with a few dummy entries is fine)
Language – switch EN / DE, applies everywhere immediately; English is the default, German stays fully supported; ?lang=de links open the app in German

Out of scope for now: real recording, AI, search, accounts, database, demo scenario content.

Collaboration
Two people work on this repo with Claude Code (Kerim, Vincent). Work on feature branches, merge via pull requests.
Keep the code simple and commented where it isn't obvious, so non-developers on the team can follow it.
Update the "Current iteration" section of this file when an iteration is finished.