# Neyuko Card — city time hero

Based on the inspected main branch of lenguyen111/neyuko-card. Extract this directory alongside your local repository. From the repository root run:

```
node ../neyuko-city-integration/apply.mjs .
npm run typecheck
npm run dev
```

The script adds two files and modifies only components/ProfileExperience.tsx and app/desktop.css. It checks exact insertion anchors and refuses conflicting destination files. Existing profile, Discord, music, and navigation remain untouched. The city uses a separate Tokyo time preview; the original Vietnam clock remains live. The existing motion control also pauses WebGL movement via a same-origin message. No new dependencies. The original Dockerfile already copies public assets.

Scene reference: https://phin.jp (renderer from source supplied in chat). Check the original renderer's license/permission before public redistribution.

The GitHub integration refused write access (403). No branch or commit was created. The renderer and installer scripts passed JS syntax checks and installer was tested on a fixture; full Next.js build was not run.
