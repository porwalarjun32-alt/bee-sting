# Bee Sting Myth – Remotion Short (1080×1920, 30 fps, 3289 frames = 109.62 s)

Channel: @UntoldNazara · audio: `public/audio/narration.m4a`

## Render locally
```bash
npm ci
npm run dev          # Remotion Studio preview
npm run render       # -> out/bee-sting.mp4
```

## Render on GitHub
Push this folder to a repo, open **Actions → Render bee-sting.mp4 → Run workflow**.
Download `bee-sting` from the run's Artifacts (also runs on every push to main/master).

## Where things are
- `src/timeline.ts` – scene boundaries and every top-left caption (edit text/timing here)
- `src/scenes/Part1-3.tsx` – the 11 scenes (cutout placement + motion)
- `src/components/` – Cut (cutout + drop-shadow + micro-motion), Backdrop (textured paper), Captions, FX
- `public/img/` – the 22 cutouts, chroma-keyed to transparent PNG (`tools/key.py` does the keying + sparkle removal)
