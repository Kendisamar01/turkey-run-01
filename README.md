# The Great Gobble Getaway

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

A hand-drawn canvas chase game about one turkey with nine hundred metres between it and the Thanksgiving table. The run starts in the autumn farmyard, passes the barn, and ends in a kitchen full of ovens and flying carving knives. A farmer follows the turkey's trail, chases when he sees it, searches where it last disappeared, and lunges to cut off an escape in the kitchen.

## Play

Open `game/index.html` in a desktop browser, or serve it with `node serve.ts` and open `http://localhost:8080`. The game loads only files beside `index.html`; it makes no network requests and needs no build step.

- Move: Arrow keys or WASD. Holding and dragging the mouse also steers.
- Hide: Space. Hay bales and kitchen counters extend the hide time and make the farmer lose the trail.
- Dash: Shift. A short burst of speed with a cooldown.
- Pause: P or Escape. Sound: M. Restart: R.
- Mouse: click Start, Run Again, and menu buttons.

Score comes from distance, corn cobs, and narrowly dodged hazards. Escaping pays a bonus for every feather still held. Corn and hazard placement changes from run to run, and the best score is kept in browser storage.

## Structure

The game is plain ES modules under `game/src/`, with one responsibility per file: configuration and tuning, seeded randomness, input mapping, synthesized audio, turkey motion, farmer state machine, hazards and pickups, world state, deterministic screenshot staging, and a renderer split into backdrop, actors, props, HUD, and screen modules. All art is drawn with canvas shapes and all sound is synthesized with Web Audio, so there are no external assets.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the kit's `buildDossier` library. The four screenshots in `screenshots/` are browser renders of this game; `shots.json` records the query strings used to stage them.

## License

MIT. See LICENSE.
