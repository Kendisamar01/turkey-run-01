# The Great Gobble Getaway

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original hand-drawn canvas chase: one stubborn turkey, one irritated farmer, and nine hundred metres between the autumn farmyard and the Thanksgiving table. The run moves through a lantern-lit barn into a kitchen of ovens, steam vents, flying pans, carving knives and rolling pins.

## Play

Open `game/index.html` in a desktop browser, or serve it with `node serve.ts` and open `http://localhost:8080`. Everything is local under `game/`: no build step, no network requests and no external assets. It scales to desktop and portrait screens, including 390x844.

- Move: Arrow keys or WASD. On touch, use the D-pad.
- Hide: Space. Hay bales and counters extend the hide.
- Dash: Shift. A short invulnerable burst.
- Decoy: F or E. Drops a fake turkey to pull the farmer away.
- Gobble Frenzy: G. Triple points and a stunned farmer.
- Cider Soar: X or C. Fly above hazards for bonus points.
- Cackle Blast: V. Confuses the farmer and turns the field ahead into points.
- Chili Rush: grab a pepper to sprint and smash hazards.
- Husk Spin: T or J. Corn, close calls and smashes fill the husk meter; a full meter spins the turkey in a whirlwind that magnetises pickups and banks a score bonus.
- Gravy Glide: N. Corn, close calls and smashes fill the gravy meter; a full meter launches a four-second skim over knives with a harvest combo, extra score and a landing bonus.
- Feather Fan: K or L. Corn, close calls and smashes fill the fan meter; a full meter unfurls a fan for 3.4 seconds, multiplies score by 2.2x, smashes knives at extended reach and banks a volley bonus. Touch players get a dedicated FAN button.
- Cranberry Volley: Z. Loads a berry meter, then auto-fires at hazards ahead with a 1.6x score boost.
- Harvest Feast: Y or I. Gathers pickups in a wide arc, multiplies score by 2.6x and banks a clear bonus.
- Gobble Rally: U or O. Sneaks, near misses, pickups and smashes fill the rally meter; a full meter summons a convoy of ghosts, stuns and confuses the farmer, grants safe passage, clears hazards for 2.8x points and banks a rescue bonus. Touch players get a dedicated RALLY button.
- Golden corn doubles score; a pumpkin shield absorbs one hit.
- Pause: P or Escape. Sound: M. Restart: R.

The first seconds teach movement, then hide, dash, decoy and every meter. A kitchen warning banner appears before the oven zone. The HUD shows score, best, distance, lives, streak and every power meter; compact screens split the meters into three tidy rows. Animated bunting, lanterns, drifting leaves, fireflies, feather badges, glowing convoy ghosts and oven steam give the title and kitchen a coherent autumn look at 1280x800 and 390x844.

## Structure

Plain ES modules under `game/src/`, each with one job: tuning, seeded randomness, tween curves, input, synthesized audio, particles, turkey motion, farmer AI, hazards, frenzy, cider soar, chili rush, cackle, husk spin, gravy glide, feather fan, cranberry volley, harvest feast, gobble rally, world state, deterministic screenshot staging and a renderer split into backdrop, actors, props, particles, effects, autumn flair, coach, HUD, touch controls and screens. All art is canvas geometry and all sound is generated with Web Audio.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` checks the delivered files, copies `game/` and `screenshots/` into the output directory, and writes `dossier.json` with the kit's `buildDossier` library. The four screenshots in `screenshots/` are 1280x800 browser renders staged by `shots.json`. With a local server on port 8123, `node tools/playtest.mjs` checks desktop and portrait controls, `node tools/capture.mjs` regenerates the renders, and `node tools/bench.mjs` runs accelerated playtests.

Local playtest record: the previous measured best was `69313653`. This build reached `184033755` over four accelerated runs, strictly higher, with no console, page, request or capture errors.

## License

MIT. See LICENSE.
