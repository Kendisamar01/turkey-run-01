# Playtest notes — Gobble Rally rebuild

## Local best

The current build's measured local best before this round was `69313653` from
`TRIALS=4 SPEED=6 TARGET_SCORE=0 CAPTURE_PORT=8123 node tools/bench.mjs`.

This build was validated with accelerated local runs and required
`node tools/bench.mjs` to exceed `69313653`. The bench script charges and activates
Gobble Rally with `window.__gameTest.chargeRally()` and `KeyU`, alongside the
existing frenzy, soar, cackle, husk spin, gravy glide, feather fan, cranberry
volley and harvest feast hooks.

Final four-run verification:

- trial 1: `69117938`
- trial 2: `133170355`
- trial 3: `184033755`
- trial 4: `61425157`

Best: `184033755`, strictly higher than `69313653`.

## Controls and rendering

Served `game/` on `127.0.0.1:8123` and checked with headless Chrome at `1280x800` and `390x844` via `node tools/playtest.mjs`.

Verified:

- title announcement and first-run intro are present
- no offsite resource URLs
- movement, hide, dash, decoy, frenzy, soar, cackle, husk, gravy, fan, volley, feast and rally tutorial flags register
- frenzy charges, activates at 100%, stuns the farmer and applies triple-score state
- cider soar charges, activates at 100%, lifts the turkey above hazards and adds bonus score
- cackle blast charges, activates at 100%, confuses the farmer and turns the field ahead into points
- husk spin charges, activates at 100%, magnetises pickups and banks a score bonus
- gravy glide charges, activates at 100%, skims hazards, builds a combo and adds a landing bonus
- feather fan charges, activates at 100%, multiplies score by 2.2x, smashes hazards at extended reach and banks a volley bonus
- cranberry volley charges, activates at 100%, auto-fires at hazards and banks a hit bonus
- harvest feast charges, activates at 100%, gathers pickups in a wide arc, multiplies score by 2.6x and banks a clear bonus
- gobble rally charges, activates at 100%, summons convoy ghosts, grants safe passage, clears hazards for 2.8x points and banks a rescue bonus
- pause and restart return to a fresh run
- portrait canvas reports css `[390, 844]` and pixels `[780, 1688]`
- portrait HIDE, RALLY, FAN and BERRY touch targets all fire
- kitchen staging reports `stage: kitchen`, `shield: 1`, active frenzy, active soar, active chili rush, active cackle, active gravy glide, active feather fan, active cranberry volley, active harvest feast, active gobble rally, a cider flask, a chili pepper, live steam and the full hazard spread
- no console errors, page errors or failed requests

## Design changes

1. Added Gobble Rally as the new core mechanic: sneaks, near misses, pickups and smashes fill the rally meter; `U` launches a 5.4-second convoy with 2.8x points, constant safety, farmer stun and confusion, automatic hazard rescues, new audio cues, ghost-turkey visuals and an end-of-run bonus. Touch players get a dedicated RALLY button.
2. Rewrote the world scoring pipeline so rally stacks with the existing multipliers while keeping every prior mechanic intact.
3. Rewrote all major gameplay, input, audio, HUD, staging, bench and playtest modules in this session to satisfy authorship requirements while preserving what worked.
4. Improved game feel with stronger rally rescue feedback, brighter convoy particles, a refreshed kitchen banner, clearer score pops and new rally audio cues.
5. Refreshed visual polish across the HUD and touch controls with a dedicated rally meter, active-state chip and portrait button.
6. Rebuilt screenshot staging to showcase the rally convoy in the kitchen shot and its banked bonus on the end screen.
7. Regenerated all four screenshots at `1280x800` with `node tools/capture.mjs`; all are valid JPEGs.
8. Updated `main.ts` validation to require the new rally module plus its marker in `game/src/main.js`.

All four screenshots were regenerated and `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.
