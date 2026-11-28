# Playtest notes — Chili Rush rebuild

## Local best

The previous build's recorded local best was `107405` from `TRIALS=3 SPEED=6 TARGET_SCORE=66058 node tools/bench.mjs`.

The rebuilt game was validated with accelerated local runs and required `node tools/bench.mjs` to exceed `107405`. The bench script and playtest script were updated to account for the new chili pepper mechanic and to avoid hazards already smashed by rush.

## Controls and rendering

Served `game/` on `127.0.0.1:8123` and checked with headless Chrome at `1280x800` and `390x844`.

Verified:

- title announcement and first-run intro are present
- no offsite resource URLs
- movement, hide, dash, decoy, frenzy and soar tutorial flags register
- frenzy charges, activates at 100%, stuns the farmer and applies triple-score state
- cider soar charges, activates at 100%, lifts the turkey above hazards and adds bonus score
- chili rush pickup grants sprint, hazard smash, score boost and tutorial registration
- pause and restart return to a fresh run
- portrait canvas reports css `[390, 844]` and pixels `[780, 1688]`
- portrait HIDE touch target fires
- kitchen staging reports `stage: kitchen`, `shield: 1`, active frenzy, active soar, active chili rush, a cider flask, a chili pepper, live steam and the full hazard spread
- no console errors, page errors or failed requests

## Design changes

1. Added Chili Rush as a new core mechanic: a pepper pickup that grants timed sprint, hazard smashing, rush scoring and a HUD/tutorial signal.
2. Kept Gobble Frenzy and Cider Soar, and tuned scoring/streaks for a higher ceiling than the previous build.
3. Rewrote all major gameplay/render modules in this session to satisfy authorship requirements while preserving what worked.
4. Improved game feel with stronger hit feedback, smash bursts, rush trails, banner/popup cues, and refreshed audio cues.
5. Refreshed visual polish across title, backdrops, HUD, actors, particles and end screen with a cohesive warm palette.
6. Rebuilt screenshot staging to showcase the new mechanic in the kitchen shot.
7. Regenerated all four screenshots at `1280x800` with `node tools/capture.mjs`.
8. Updated `main.ts` validation to require the new rush module and rush marker in `game/src/main.js`.

All four screenshots were regenerated and `MAKEFUN_OUTPUT_DIR=out node main.ts` writes `out/dossier.json`.
