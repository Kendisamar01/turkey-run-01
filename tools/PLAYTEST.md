# Playtest notes — Gobble Frenzy rebuild

## Local best

The previous build's recorded best was `28653` from `TRIALS=3 SPEED=6 TARGET_SCORE=0 node tools/bench.mjs`.

The rebuilt game's best from `TRIALS=3 SPEED=6 TARGET_SCORE=28653 node tools/bench.mjs` is `61189`, with all three trials reaching `900 m` in the kitchen. The required strict improvement is satisfied.

## Controls and rendering

Served `game/` on `127.0.0.1:8123` and opened headless Chrome at `1280x800`. The title, desktop play, pause, restart, portrait `390x844` at device scale 2, and staged kitchen shot were all exercised by `node tools/playtest.mjs`.

Verified:

- title announcement is present and readable
- no offsite resource URLs
- movement, hide, dash, decoy and frenzy tutorial flags all register
- frenzy charges, activates at 100%, stuns the farmer and applies triple-score state
- pause and restart return to a fresh run
- portrait canvas reports css `[390, 844]` and pixels `[780, 1688]`
- portrait HIDE touch target fires
- kitchen staging reports `stage: kitchen`, `shield: 1`, `golden: 3.4`, active frenzy, live steam and the full hazard spread
- no console errors, page errors or failed requests

## Design changes

1. Added Gobble Frenzy as a new core mechanic with meter, cooldown-free trigger at full charge, triple points, farmer stun, particles, sound and HUD feedback.
2. Raised the score economy and streak ceiling so skilled runs clearly beat the previous local best.
3. Added a first-run coach covering movement, hide, dash, decoy and frenzy, then dismissing itself.
4. Added tweened motion, dust, feathers, grain bursts, frenzy bursts, streak clouds, dash streaks, hit-stop, screen shake and flash feedback.
5. Added a farmer proximity heartbeat, behind-player warning, alert bubble, lunge telegraph and stun after a shield save.
6. Added shield, golden corn, decoys and cover as meaningful tactical choices.
7. Rebuilt all three backdrops as distinct farmyard, lantern barn and tiled kitchen scenes with animated title art.
8. Added stage-reactive synthesized music and new sounds for frenzy, meter full, shield, shield break, steam, oven, rolling pin and stage changes.
9. Rebuilt the portrait layout as a focused crop with compact HUD, visible frenzy meter and large touch buttons.
10. Staged the cover shot as a kitchen chase showing the turkey, farmer, oven, knife, pan, live steam, rolling pin, shield, golden corn, particles and HUD together.

All four screenshots were regenerated at `1280x800` with `node tools/capture.mjs`. `MAKEFUN_OUTPUT_DIR=out node main.ts` validates every required game file and writes `out/dossier.json`.
