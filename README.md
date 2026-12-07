# SLP_Bruseels_Prototype
Prototype of the Application for vibe coding with claude in VS Code

## Tech stack
Next.js (App Router) + TypeScript + Tailwind CSS. No backend.

## Run locally
Requires Node.js 20+ (`brew install node` on macOS).

```bash
npm install
npm run dev
```

Open http://localhost:3000. To test on a phone, open `http://<your-laptop-ip>:3000`
while both devices are on the same Wi-Fi.

## Structure
- `app/` – pages: `/` (home), `/record`, `/library`
- `components/` – language provider, language switch, page header
- `locales/en.json`, `locales/de.json` – **all UI text**. English is the default;
  `?lang=de` or `?lang=en` in the URL picks a language, and the user's choice is saved in `localStorage`. Add a key to both files when adding text.
