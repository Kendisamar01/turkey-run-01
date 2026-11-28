# The Great Gobble Getaway

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

A hand-drawn canvas chase about one turkey, one stubborn farmer, and nine hundred metres between the farmyard and the Thanksgiving table. The run moves from an autumn farmyard into a lantern-lit barn and finishes in a kitchen full of ovens, steam vents, flying pans, carving knives and rolling pins.

## Play

Open `game/index.html` in a desktop browser, or serve it with `node serve.ts` and open `http://localhost:8080`. The game uses only files beside `index.html`: no build step, no network requests, no external assets.

- Move: Arrow keys or WASD. On touch, use the D-pad or drag.
- Hide: Space. Hide time is longer near hay bales and kitchen counters.
- Dash: Shift. A short invulnerable burst with a cooldown.
- Decoy: F or E. Drops a fake turkey that pulls the farmer away.
- Gobble Frenzy: G. Corn, close calls, golden corn and shields charge the meter; at full charge the turkey gets 4.8 seconds of triple points and the farmer is stunned.
- Cider Soar: X or C. Cider flasks, corn, close calls and long streaks charge the meter; at full charge the turkey flies above hazards for 3.6 seconds and earns bonus points.
- Golden corn: doubles score for seven seconds.
- Pumpkin shield: absorbs one farmer catch or hazard hit.
- Pause: P or Escape. Sound: M. Restart: R.

Score comes from distance, corn, close calls, streaks, golden corn, frenzy, soar time and a final escape bonus. Streaks climb to 2.8×, pace tightens with distance, and the best score is kept in browser storage. A short coach teaches movement, hide, dash, decoy, frenzy and soar on the first run.

## Structure

Plain ES modules under `game/src/`, split by responsibility: tuning, seeded randomness, tween curves, input, synthesized audio, particles, turkey motion, farmer AI, hazards, frenzy, cider soar, world state, deterministic screenshot staging and a renderer split into backdrop, actors, props, particles, effects, coach, HUD, touch controls and screens. All art is canvas geometry and all sound is generated with Web Audio.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` validates every delivered game file, copies `game/` and `screenshots/` into the output directory, and writes `dossier.json` with the kit's `buildDossier` library. The four screenshots in `screenshots/` are 1280x800 browser renders staged by `shots.json`. With a local server on port 8123, `node tools/playtest.mjs` checks desktop and portrait controls, and `node tools/capture.mjs` regenerates the renders. `node tools/bench.mjs` runs accelerated local playtests and requires the best score to exceed the previous build's `66058`.

## License

MIT. See LICENSE.
