# Playtest notes — Fluent Pendulum rebuild

Baseline run: served `game/` on `127.0.0.1:8123`, opened in headless Chrome at `1280x800`, pressed Enter, held Right/Up, used F, Shift and Space, restarted into portrait `390x844` at device scale 2, tapped HIDE, and loaded the staged kitchen shot. No console errors, no page errors, no failed requests, and no offsite resource URLs.

Final verification from `node tools/playtest.mjs`:

```text
title status: Title screen. Press Enter or click to start the turkey escape.
offsite requests: []
desktop debug: move/decoy/dash/hide tutorial flags all true, one decoy active, 8 particles
portrait canvas: css [390, 844], pixels [780, 1688]
portrait debug after HIDE tap: tutorial.hide true, 12 particles
kitchen staging: stage 'kitchen', shield 1, golden 3.4, farmer chasing, 56 particles
problems: none
```

Design changes made in response to the baseline weaknesses:

1. Added a first-run coach that teaches move, hide, dash, decoy and the pumpkin shield, then dismisses itself.
2. Added particles, rings, dust, feathers, dash streaks, hit-stop, screen shake and flash feedback.
3. Added a farmer proximity heartbeat, behind-player warning, alert bubbles, lunge telegraph and stun after a shield save.
4. Added a pumpkin shield pickup that absorbs exactly one farmer catch or hazard hit, plus golden corn and decoys as meaningful choices.
5. Rebuilt all three backdrops as distinct farmyard, lantern barn and tiled kitchen scenes, with a back oven and checkered floor.
6. Added stage-reactive synthesized music and new sounds for shield, shield break, rolling pin, steam, oven and stage changes.
7. Replaced the letterboxed phone layout with a 560-logical-width portrait crop, readable compact HUD, shield indicator and large touch buttons.
8. Staged the cover shot as a kitchen chase showing the turkey, farmer, oven, knife, pan, steam, rolling pin, shield, particles and HUD together.
9. Added stage-specific hazards: telegraphed steam vents, fast pans, ovens and rolling pins alongside knives, pies and rakes.
10. Rewrote every delivered game and tooling file in full for this rebuild round.

All four screenshots were regenerated at `1280x800` with `node tools/capture.mjs` and checked as 1280x800 JPEGs. `MAKEFUN_OUTPUT_DIR=out node main.ts` validated every required game file and wrote `out/dossier.json`.
