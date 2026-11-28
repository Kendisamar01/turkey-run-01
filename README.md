# The Great Gobble Getaway

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original hand-drawn canvas chase: one stubborn turkey, one irritated farmer, and nine hundred metres between the autumn farmyard and the Thanksgiving table. The run moves through a lantern-lit barn into a kitchen of ovens, steam vents, flying pans, carving knives and rolling pins.

## Play

Open `game/index.html` in a desktop browser, or serve it with `node serve.ts` and open `http://localhost:8080`. Everything is local under `game/`: no build step, no network requests and no external assets. It scales to desktop and portrait screens, including 390x844.

- Move: Arrow keys or WASD. On touch, use the D-pad or drag.
- Hide: Space. Hay bales and counters extend the hide.
- Dash: Shift. A short invulnerable burst.
- Decoy: F or E. Drops a fake turkey to pull the farmer away.
- Gobble Frenzy: G. Triple points and a stunned farmer.
- Cider Soar: X or C. Fly above hazards for bonus points.
- Cackle Blast: V. Confuses the farmer and turns the field ahead into points.
- Chili Rush: grab a pepper to sprint and smash hazards.
- Husk Spin: T. Corn, close calls and smashes fill the husk meter; a full meter spins the turkey in a whirlwind that magnetises pickups, shatters nearby hazards, suspends the farmer and banks a large score bonus. Touch players get a dedicated HUSK button.
- Golden corn doubles score; a pumpkin shield absorbs one hit.
- Pause: P or Escape. Sound: M. Restart: R.

The first seconds teach movement, then hide, dash, decoy and the new spin meter. The HUD shows score, best, distance, lives, streak and every power meter; a bottom husk gauge pulses when ready. Early farmer pressure is eased in the first 170 metres so the difficulty climbs smoothly into the kitchen.

## Structure

Plain ES modules under `game/src/`, each with one job: tuning, seeded randomness, tween curves, input, synthesized audio, particles, turkey motion, farmer AI, hazards, frenzy, cider soar, chili rush, cackle, the new husk spin, world state, deterministic screenshot staging and a renderer split into backdrop, actors, props, particles, effects, coach, HUD, touch controls and screens. All art is canvas geometry and all sound is generated with Web Audio.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` checks the delivered files, copies `game/` and `screenshots/` into the output directory, and writes `dossier.json` with the kit's `buildDossier` library. The four screenshots in `screenshots/` are 1280x800 browser renders staged by `shots.json`. With a local server on port 8123, `node tools/playtest.mjs` checks desktop and portrait controls, `node tools/capture.mjs` regenerates the renders, and `node tools/bench.mjs` runs accelerated playtests.

Local playtest record: the previous build's best was 210,772. This build reached 314,409, and a final three-run verification after the audio polish reached 299,174 — both strictly higher. No console, page, request or screenshot-capture errors were reported; the dossier rebuild is byte-identical.

## License

MIT. See LICENSE.
