# The Great Gobble Getaway

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

A hand-drawn canvas chase game about one turkey with nine hundred metres between it and the Thanksgiving table. The run starts in an autumn farmyard, passes a timber barn full of lantern light, and ends in a kitchen of ovens, steam bursts, flying pans, carving knives and rolling pins. A farmer follows the turkey's trail, chases when he sees it, investigates decoys, searches where it last disappeared, and lunges to cut off an escape in the kitchen.

## Play

Open `game/index.html` in a desktop browser, or serve it with `node serve.ts` and open `http://localhost:8080`. The game loads only files beside `index.html`; it makes no network requests and needs no build step.

- Move: Arrow keys or WASD. Holding and dragging the mouse also steers.
- Hide: Space. Hay bales and kitchen counters extend the hide time and make the farmer lose the trail.
- Dash: Shift. A short burst of speed with a cooldown.
- Decoy: F or E. Drops a fake turkey that pulls the farmer away while it lasts.
- Pumpkin shield: grab the glowing pickup to absorb one farmer catch, knife, pan, oven, pie, rake or steam hit.
- Golden corn: doubles score for seven seconds.
- Pause: P or Escape. Sound: M. Restart: R.
- Touch: drag to steer and tap the HIDE, DASH, DECOY, and pause buttons.

Score comes from distance, corn cobs, narrowly dodged hazards, golden-corn streaks and escaped feathers. Corn, pickups and hazard placement changes from run to run, the pace tightens with distance, and the best score is kept in browser storage. The first run shows a short coach that teaches movement, hide, dash, decoy and the shield pickup.

## Structure

The game is plain ES modules under `game/src/`, with one responsibility per file: configuration and tuning, seeded randomness, tween helpers, input mapping, synthesized audio with stage moods, particle effects, turkey motion, farmer state machine, hazards and pickups, world state, deterministic screenshot staging, and a renderer split into backdrop, actors, props, particles, HUD, onboarding, mobile and screen modules. All art is drawn with canvas shapes and all sound is synthesized with Web Audio, so there are no external assets or runtime network requests.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` validates the entrypoint and every delivered game file, copies `game/` and `screenshots/` into the output directory, and writes `dossier.json` with the kit's `buildDossier` library. The four screenshots in `screenshots/` are 1280x800 browser renders of this game; `shots.json` records the query strings used to stage them. With the local server on port 8123, `node tools/playtest.mjs` exercises desktop and portrait controls and `node tools/capture.mjs` regenerates the renders.

## License

MIT. See LICENSE.
