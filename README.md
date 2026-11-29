# Pit Profile — Next.js + TypeScript

Migrated from the supplied static website using App Router, React 19, TypeScript strict mode. Original layout4.css, desktop.css and custom CSS retained. All runtime logic lives in TS/TSX; no legacy script tags or global CONFIG object.

## Run locally (Node.js 20.9+; Node 22 recommended)

```sh
npm install
npm run dev
```

Open http://localhost:3000. `npm run typecheck` verifies TypeScript; `npm run build && npm start` starts production. No lockfile is included because the environment could not reach npm registry; run npm install to generate one.

## Docker

```sh
docker compose up -d --build
```

Open http://localhost:8080. The music directory is mounted read-only from the host. `docker compose logs -f` shows server logs.

## Customize

- `lib/config.ts`: profile, links, weather coordinates, Discord, music, CSS.
- `lib/lyrics.ts`: original supplied synchronized lyrics, matched to the configured song filename.
- `public/music/`: MP3 files (not supplied). Add files or choose local audio. No audio is bundled.
- `public/assets/`: default icon and local icon CSS copied from the previous rebuild.
- `app/layout4.css`, `app/desktop.css`: original supplied CSS.
- `components/`: React UI, WebGL ambient effect, lyrics, profile, navigation.
- `hooks/`: polling, clock, bio and audio state, with effect cleanup.
- `lib/light-rays.ts`: original desktop WebGL shader migrated to typed code.

The desktop background uses the ambient light scene (as in the supplied desktop JS), with optional image override. External Discord/Open-Meteo requests are browser-side and can fail due to network/CORS; fallback content remains visible. Google Fonts is optional; CSS has fallback fonts. CSS remains global to preserve the original appearance.

Validation: npm registry was unreachable in the generation environment. Full Next build, browser tests, and Docker build were not performed. Run the commands above on a connected machine.
