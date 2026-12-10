# SLP_Bruseels_Prototype
Prototype of the Application for vibe coding with claude in VS Code

## Tech stack
Next.js (App Router) + TypeScript + Tailwind CSS. Recordings and library entries are stored in Vercel Blob.

## Run locally
Requires Node.js 20+ (`brew install node` on macOS).

```bash
npm install
npm run dev
```

Open http://localhost:3000. Recording and the library need Vercel Blob credentials;
to use them locally run `npx vercel link` and `npx vercel env pull .env.local`
(this pulls BLOB_STORE_ID, EDIT_PIN and a short-lived VERCEL_OIDC_TOKEN; re-run if it expires).
Without them, the app still runs, but saving and loading recordings fail.
The microphone only works on `localhost` or HTTPS, so test on a phone via the Vercel preview link. To test on a phone, open `http://<your-laptop-ip>:3000`
while both devices are on the same Wi-Fi.

## Structure
- `app/` – pages: `/` (home), `/record`, `/library`, `/library/[id]`
- `app/api/` – API routes: `pin`, `storage`, `upload` (signs direct-to-Blob audio uploads), `entries`
- `server/` – server-only helpers: Blob storage, PIN check
- `components/` – language provider, recorder hook, PIN prompt, markdown, shared UI
- `locales/en.json`, `locales/de.json` – **all UI text**. English is the default;
  `?lang=de` or `?lang=en` in the URL picks a language, and the user's choice is saved in `localStorage`. Add a key to both files when adding text.

## Environment variables (Vercel)
- `EDIT_PIN` – PIN for saving, editing and deleting (set for Production **and** Preview)
- `BLOB_STORE_ID`, `BLOB_WEBHOOK_PUBLIC_KEY` – created by the Vercel Blob integration
- `BLOB_ACCESS` – optional, `public` or `private`; detected automatically otherwise
