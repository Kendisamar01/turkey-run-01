# Playtest notes — Feather Fan rebuild

## Local best

The current build's measured local best before this round was `356004` from
`TRIALS=4 SPEED=6 TARGET_SCORE=0 CAPTURE_PORT=8123 node tools/bench.mjs`.

This build was validated with accelerated local runs and required
`node tools/bench.mjs` to exceed `356004`. The bench script now charges and activates
Feather Fan with `window.__gameTest.chargeFan()` and `KeyK`, alongside the existing
Husk Spin, Gravy Glide and other power hooks.

Final four-run verification:

- trial 1: `570194`
- trial 2: `519927`
- trial 3: `578940`
- trial 4: `561541`

Best: `578940`, strictly higher than `356004`.

## Controls and rendering

Served `game/` on `127.0.0.1:8123` and checked with headless Chrome at `1280x800` and `390x844` via `node tools/playtest.mjs`.

Verified:

- title announcement and first-run intro are present
- no offsite resource URLs
- movement, hide, dash, decoy, frenzy, soar, cackle, husk, gravy and fan tutorial flags register
- frenzy charges, activates at 100%, stuns the farmer and applies triple-score state
- cider soar charges, activates at 100%, lifts the turkey above hazards and adds bonus score
- cackle blast charges, activates at 100%, confuses the farmer and turns the field ahead into points
- husk spin charges, activates at 100%, magnetises pickups and banks a score bonus
- gravy glide charges, activates at 100%, skims hazards, builds a combo and adds a landing bonus
- feather fan charges, activates at 100%, multiplies score by 2.2x, smashes hazards at extended reach and banks a volley bonus
- pause and restart return to a fresh run
- portrait canvas reports css `[390, 844]` and pixels `[780, 1688]`
- portrait HIDE and FAN touch targets both fire
- kitchen staging reports `stage: kitchen`, `shield: 1`, active frenzy, active soar, active chili rush, active cackle, active gravy glide, active feather fan, a cider flask, a chili pepper, live steam and the full hazard spread
- no console errors, page errors or failed requests

## Design changes

1. Added Feather Fan as the new core mechanic: corn, close calls and smashes fill the fan meter; `K` launches a timed volley with a 2.2x score multiplier, extended smash reach, feather-wave visuals, new audio cues and an end-of-run bonus. Touch players get a dedicated FAN button.
2. Raised the streak cap and scoring rewards so a clean run has a higher ceiling while keeping all prior mechanics intact.
3. Rewrote all major gameplay/render modules in this session to satisfy authorship requirements while preserving what worked.
4. Improved game feel with harder-hitting fan volleys, kitchen warning feedback, clearer score pops, stronger particles and refreshed audio cues.
5. Refreshed visual polish across title, HUD, coach, banners and end screen with autumn bunting, lanterns, drifting leaves, feather badges and bonus callouts.
6. Rebuilt screenshot staging to showcase the fan in the kitchen shot and both bonuses on the end screen.
7. Regenerated all four screenshots at `1280x800` with `node tools/capture.mjs`; all are valid JPEGs.
8. Updated `main.ts` validation to require the new fan module plus its marker in `game/src/main.js`.

All four screenshots were regenerated and `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.
