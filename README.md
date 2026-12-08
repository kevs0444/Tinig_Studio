# Tinig Studio — Filipino Text-to-Voice

Personal Next.js 16 narration studio for Filipino (`fil-PH`) voiceovers with dual TTS engines (**Gemini TTS** + **ElevenLabs API**), Dark Mode, copy-paste or `.txt`/`.md` script editing, beat-by-beat auditions, waveform playback, client-side MP3/WAV export, and timed SRT captions.

## Features

- **Dual TTS Engines:**
  - **Gemini TTS:** `fil-PH-Studio-Juan` (Puck), `fil-PH-Standard-C` (Charon), and `fil-PH-Standard-D` (Fenrir) via `gemini-3.8-flash-lite-tts`.
  - **ElevenLabs API:** Live voice selector from your ElevenLabs account (including custom Filipino voices like *Juan - System Shapers* and *Pinoy Broadcaster*), `eleven_v3` / `eleven_multilingual_v2`, language override (`tl` / `en` / `auto`), free voice sample preview, and live character quota meter.
- **Dark Mode & Custom Logo:** Warm Obsidian dark theme with system-preference fallback and persisted toggle (`tinig_studio_theme`), plus a custom Tinig Studio SVG logo & favicon.
- **Copy-paste-first script editor:** Paste any Filipino, Taglish, or English script, drop `.txt`/`.md` files, or edit beat by beat.
- **Vercel-ready audio pipeline:** Streams 128 kbps MP3 within serverless payload limits; WAV export is decoded client-side on demand via Web Audio API.
- **Personal passcode gate:** Fail-closed in production behind `STUDIO_PASSCODE` and an HMAC-SHA256 signed `HttpOnly` session cookie.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set your keys:
   ```env
   GEMINI_API_KEY=...
   ELEVENLABS_API_KEY=...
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
- `npm test` — Run utility, auth, and ElevenLabs unit tests
