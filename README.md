# Newport Golf v10 — mobile shell

Vite + React + TypeScript, static, no backend. Built on `src/engine/engine.ts` (v9 physics, extracted unchanged except seedable RNG) and `src/engine/save.ts` (versioned saves, v9 migration).

## Run
```
npm ci
cp <course3.json> public/course.json      # the same data v9 pasted into '__DATA__'
npm run dev        # phone on same Wi-Fi: http://<pc-ip>:5173
npm run build      # -> dist/, deployable as-is (base "./")
npm test           # rules smoke test on a synthetic 2-hole course
node test/e2e.mjs http://localhost:4173/   # after `npm run preview`; Chromium smoke e2e at 390x844
```

## What's in the one-hole preview loop
- Full-viewport play screen (100dvh, no scroll, safe-area aware). Canvas draws on demand only, with the course layer cached per view.
- Drawn OSM course (fairway, tees, greens, bunkers, water, trees), no satellite tiles. Credits: OSM ODbL, USGS 3DEP, NWS.
- Top bar: hole/par/yards · to-pin (big) · aim + plays-like (Est.) · score to par · wind. Tap to expand wind/elevation/temp breakdown and the honest weather label ("Saved NWS forecast…" or "Practice weather").
- Dock: **Club · [−] HIT [+] · Shot**. Power is always visible and adjustable in 5% steps. On the green it becomes **PUTT** with feet, adjustable 1 ft at a time.
- Side: Menu + Caddie only. One sheet at a time. Caddie runs only on tap, cached per spot.
- Aim: tap = exact spot; drag = reticle 64 px above the thumb, committed on release (preview lives in refs). One pointer at a time, cancel-safe. HIT is guarded against double taps and taps mid-flight.
- A hand-picked club stays picked when re-aiming (v9 overrode it).
- Shot result is a non-blocking chip. Holes auto-advance; the round ends after the last open hole and saves.
- Putt read line shown on Beginner/Amateur (as v9). Make radii 4 / 3 / 2 / 1.25 ft from the engine.
- Locked rules honored: no hole-intro banner, scorecard overlay, putting color grid, or behind-ball 3D.

## Deliberately not in the preview (v9 has them; add back only if Cody wants)
3-Click and Swipe swing modes, spin pad, multiplayer/match formats, challenges, flyover, career screen, stats/SG screens, satellite view. The engine already supports all of them (`meterOutcome`, `swipeOutcome`, `statsOf`, `sumSG`…).

## Deploy (free, GitHub Pages)
`.github/workflows/pages.yml` builds and deploys **only when run by hand** (Actions → Deploy → Run workflow). Settings → Pages → Source: GitHub Actions. Don't run it until Cody approves sharing.

## Moving Cody's data from v9
github.io is a new origin with empty storage. Add `v9-full-backup-snippet.ts` to v9, tap "Full backup (for v10)", copy, then v10 Menu → Backup → paste → Import.
