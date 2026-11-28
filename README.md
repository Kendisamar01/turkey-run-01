# The Great Gobble Getaway

[![Competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Kendisamar01/turkey-run-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

An original hand-drawn canvas chase: one stubborn turkey, one irritated farmer and 900 metres between the autumn farmyard and the Thanksgiving table. The run moves through orchard, lantern barn and a kitchen full of ovens, steam vents, flying pans, carving knives and rolling pins.

## Play

Open `game/index.html` in a browser, or serve it with `node serve.ts --port 8080` and open `http://localhost:8080`. Everything is local under `game/`: no build step, no network requests, no external assets. It is crisp at 1280x800 and compact portrait sizes, including 390x844.

- Move: arrows or WASD. On touch, use the D-pad.
- Hide: Space. Hay bales and barrels extend the hide.
- Dash: Shift. A short invulnerable burst.
- Decoy: F or E. Drops a fake turkey to pull the farmer away.
- Gobble Frenzy: G. Triple points and a stunned farmer.
- Cider Soar: X or C. Fly above hazards.
- Cackle Blast: V. Confuses the farmer and turns the field ahead into points.
- Husk Spin: T or J. Magnetises pickups with a whirlwind.
- Gravy Glide: N. Skims knives with a harvest combo.
- Feather Fan: K or L. 2.2x points and extended smash reach.
- Cranberry Volley: Z. Auto-fires berries at hazards for 1.6x points.
- Harvest Feast: Y or I. Gathers pickups in a wide arc for 2.6x points.
- Gobble Rally: U or O. 5.4-second convoy passage with 2.8x points.
- Autumn Gust: B. Blows hazards away while leaves sweep the lane.
- **Molasses Time: H. New core mechanic.** The world slows to 32% speed while the turkey stays fast. Clocks and an amber vignette fill the screen, pickups magnetise, hazards smash on sight, and every point is multiplied by 3.4x.
- **Harvest Cascade: new scoring mechanic.** Ten chained harvest actions in five seconds ignites a syrup shockwave that grants 2.2x points and pops nearby hazards into bonus score. Cascades can chain repeatedly and feed the end-of-run bonus.
- Golden corn doubles score; a pumpkin shield absorbs one hit.
- Pause: P or Escape. Sound: M. Restart: R.

The first seconds teach movement, hide, dash, decoy, gust and molasses time, then introduce each meter. A kitchen warning banner appears before the oven zone. The HUD shows score, best, distance, lives, chain, cascade charge, all eleven meters, slow-motion feedback and dedicated portrait buttons. Animated bunting, lanterns, drifting leaves, convoy ghosts, feather badges, oven steam and clock rings give the title and kitchen a coherent autumn look.

## Structure

Plain ES modules under `game/src/`: tuning, seeded randomness, motion curves, input, synthesized audio, particles, powers, scoring, farmer AI, world state, deterministic screenshot staging and a renderer split into draw primitives, scenery, actors, props and HUD. Every power meter lives in one authored powers module with stackable score multipliers. Cascades use a separate scoring module with deterministic timers. All art is canvas geometry and all sound is generated with Web Audio.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` checks the delivered files, copies `game/` and `screenshots/` into the output directory, and writes `dossier.json` with the kit's `buildDossier` library. The four 1280x800 JPEGs in `screenshots/` are staged by `shots.json`. With a local server on port 8123, `node tools/playtest.mjs` checks desktop and portrait controls, `node tools/capture.mjs` regenerates the renders, and `node tools/bench.mjs` runs accelerated playtests.

Local playtest record: the prior documented best was `891490624`; this build reached `2315892231` over two accelerated runs (second trial `2282578019`), strictly higher, with no console, page, request or capture errors.

## License

MIT. See LICENSE.
