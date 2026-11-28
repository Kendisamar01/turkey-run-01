# Playtest notes — Cider Soar rebuild

## Local best

The previous build's recorded best was `66058` from `TRIALS=3 SPEED=6 TARGET_SCORE=0 node tools/bench.mjs`.

The rebuilt game's best from `TRIALS=3 SPEED=6 TARGET_SCORE=66058 node tools/bench.mjs` is `107405`. Trial scores were `107405`, `90726` and `74856`; all three trials reached `900 m` in the kitchen, with no console or page errors. The required strict improvement is satisfied.

## Controls and rendering

Served `game/` on `127.0.0.1:8123` and opened headless Chrome at `1280x800`. The title, desktop play, pause, restart, portrait `390x844` at device scale 2, and staged kitchen shot were all exercised by `node tools/playtest.mjs`.

Verified:

- title announcement is present and readable
- no offsite resource URLs
- movement, hide, dash, decoy, frenzy and soar tutorial flags all register
- frenzy charges, activates at 100%, stuns the farmer and applies triple-score state
- cider soar charges, activates at 100%, lifts the turkey above hazards and adds bonus score
- pause and restart return to a fresh run
- portrait canvas reports css `[390, 844]` and pixels `[780, 1688]`
- portrait HIDE touch target fires
- kitchen staging reports `stage: kitchen`, `shield: 1`, `golden: 3.4`, active frenzy, active soar, a cider flask, live steam and the full hazard spread
- no console errors, page errors or failed requests

## Design changes

1. Added Cider Soar as a new core mechanic with meter, flask pickups, airborne safety, bonus score, particles, sound, HUD feedback and a portrait touch button.
2. Kept Gobble Frenzy as the second activation mechanic with triple points, farmer stun and its own meter, so the build has two distinct tactical decisions.
3. Raised the score economy, streak ceiling and escape bonuses so skilled runs clearly beat the previous local best.
4. Expanded the first-run coach to teach all six mechanics, then dismiss itself after use or timeout.
5. Added tweened motion, dust, feathers, grain bursts, cider bubbles, ring pulses, frenzy bursts, streak clouds, dash streaks, hit-stop, screen shake and flash feedback.
6. Added a farmer proximity heartbeat, behind-player warning, alert bubble, lunge telegraph and stun after a shield save.
7. Added shield, golden corn, decoys and cover as meaningful tactical choices.
8. Rebuilt all three backdrops as distinct farmyard, lantern barn and tiled kitchen scenes with animated title art.
9. Added stage-reactive synthesized music and new sounds for soar, flasks, frenzy, meter full, shield, shield break, steam, oven, rolling pin and stage changes.
10. Rebuilt the portrait layout as a focused crop with compact dual meters, six large touch buttons and readable HUD.
11. Staged the cover shot as a kitchen chase showing the airborne turkey, farmer, oven, knife, pan, live steam, rolling pin, shield, golden corn, cider flask, particles and HUD together.
12. Updated the dossier builder to include the new soar module and verified the required screenshot set.

All four screenshots were regenerated at `1280x800` with `node tools/capture.mjs`. `MAKEFUN_OUTPUT_DIR=out node main.ts` validates every required game file and writes `out/dossier.json`.
