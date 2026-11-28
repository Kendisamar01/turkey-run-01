# Playtest notes — Molasses Time rebuild

## Local best

The prior documented local best was `184033755`. The current dirty tree measured `125927663` with:

```sh
TRIALS=4 SPEED=6 TARGET_SCORE=0 CAPTURE_PORT=8123 node tools/bench.mjs
```

This rewrite was validated with:

```sh
CAPTURE_PORT=8124 TRIALS=4 SPEED=6 TARGET_SCORE=184033755 FRAME_BUDGET=120000 node tools/bench.mjs
```

The bench bot uses `window.__gameTest.charge(name)` for all eleven meters and taps `KeyH` for the new molasses-time mechanic alongside frenzy, soar, cackle, husk, glide, fan, volley, feast, rally and gust.

Final four-run verification:

- trial 1: `891490624`
- trial 2: `853759843`
- trial 3: `710390364`
- trial 4: `755012910`

Best: `891490624`, strictly higher than both `184033755` and `125927663`. Every trial escaped with four lives. `problems: none`.

## Controls and rendering

Served `game/` on `127.0.0.1:8124` and checked with headless Chrome at `1280x800` and `390x844` via `CAPTURE_PORT=8124 node tools/playtest.mjs`.

Verified:

- title announcement is present and no offsite resource URLs are requested
- movement, hide, dash, decoy, frenzy, soar, cackle, husk, gravy, fan, volley, feast, rally, gust and molasses-time tutorial flags register
- all eleven powers charge, activate at 100% and register exactly one use in desktop tests
- pause reports `screen: paused`, restart returns to a fresh run
- portrait canvas reports css `[390, 844]` and pixels `[780, 1688]`
- portrait HIDE, RALLY, FAN, BERRY and SLOW touch targets all fire
- kitchen staging reports `stage: kitchen`, `shield: 1`, `golden: 5.9`, active cackle/rush, active frenzy, soar, husk, gravy, fan, volley, feast, rally, gust and molasses time, plus cider, chili, oven, steam and the full hazard spread
- no console errors, page errors or failed requests

## Design changes

1. Added Molasses Time as the new core mechanic: `H` slows hazards and the farmer to 32% speed while the turkey stays fast, magnetises pickups, smashes nearby hazards, draws clock rings and an amber vignette, and applies a 3.4x score multiplier.
2. Rebuilt the power meter system so all eleven boosts stack through one scoring pipeline, with near misses, sneaks, corn and smashes charging every meter.
3. Rewrote all gameplay, input, audio, motion, particles, world, renderer, HUD, staging, shell and tool modules in full this session to satisfy the authorship rule while preserving what worked.
4. Improved game feel with stronger screen shake, brighter bursts, score pops, invisible-frame mercy, clearer first-second coaching, staged banner animations and new clock audio.
5. Refreshed visual polish with cohesive autumn geometry, animated title, bunting, lanterns, drifting leaves, convoy ghosts, oven steam, readable desktop HUD and compact portrait D-pad/buttons.
6. Rebuilt screenshot staging so the kitchen shot shows the full stacked-power chaos, the farmyard shot shows the new slow-motion mechanic, and the end screen shows a banked escape bonus.
7. Regenerated all four screenshots with `CAPTURE_PORT=8124 node tools/capture.mjs`; all are valid JPEGs over 4096 bytes.
8. Updated `main.ts` validation to require `src/motion.js` and the `halo`/`molasses` markers in `game/src/main.js`.

All four screenshots were regenerated and `MAKEFUN_OUTPUT_DIR=/workspace/makefun/turkey/repo/out/dossier-check node main.ts` writes a valid `dossier.json`.
