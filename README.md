# Tinig Studio — Filipino Text-to-Voice

Personal Next.js 16 narration studio for Filipino (`fil-PH`) voiceovers with copy-paste or `.txt`/`.md` script editing, beat-by-beat auditions, waveform playback, client-side MP3/WAV export, and timed SRT captions.

## Features

- **Copy-paste-first script editor:** Paste any Filipino, Taglish, or English script, drop `.txt`/`.md` files, or edit beat by beat.
- **Filipino studio voices:** `fil-PH-Studio-Juan` (Puck), `fil-PH-Standard-C` (Charon), and `fil-PH-Standard-D` (Fenrir) via Gemini TTS (`gemini-3.8-flash-lite-tts`).
- **Vercel-ready audio pipeline:** Server encodes 128 kbps MP3 + waveform peaks to stay well under serverless payload limits; WAV export is decoded client-side on demand via Web Audio API.
- **Personal passcode gate:** Fail-closed in production behind `STUDIO_PASSCODE` and an HMAC-SHA256 signed `HttpOnly` session cookie.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set your keys:
   ```env
   GEMINI_API_KEY=...
   STUDIO_PASSCODE=...
   STUDIO_AUTH_SECRET=...
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Production build
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm test` — Run utility and auth unit tests

## Deploy on Vercel

```bash
vercel link
vercel env add GEMINI_API_KEY production
vercel env add STUDIO_PASSCODE production
vercel env add STUDIO_AUTH_SECRET production
vercel deploy --prod
```
