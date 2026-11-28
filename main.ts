import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const gameFiles = [
  'index.html',
  'style.css',
  'src/main.js',
  'src/config.js',
  'src/random.js',
  'src/tween.js',
  'src/input.js',
  'src/audio.js',
  'src/husk-spin.js',
  'src/frenzy.js',
  'src/soar.js',
  'src/rush.js',
  'src/cackle.js',
  'src/particles.js',
  'src/turkey-motion.js',
  'src/farmer-ai.js',
  'src/hazards.js',
  'src/world.js',
  'src/shot-staging.js',
  'src/staged-props.js',
  'src/renderer.js',
  'src/render/draw-utils.js',
  'src/render/backdrop.js',
  'src/render/actors.js',
  'src/render/props.js',
  'src/render/particles.js',
  'src/render/effects.js',
  'src/render/coach.js',
  'src/render/hud.js',
  'src/render/mobile.js',
  'src/render/screens.js'
];
const shotFiles = [
  '01-kitchen-chase.jpg',
  '02-title-screen.jpg',
  '03-farmyard-run.jpg',
  '04-escaped-end.jpg'
];

if (!existsSync(join(here, 'game'))) throw new Error('game/ is missing');
if (!existsSync(join(here, 'screenshots'))) throw new Error('screenshots/ is missing');
for (const relative of gameFiles) {
  const target = join(here, 'game', relative);
  if (!existsSync(target)) throw new Error(`game/${relative} is missing`);
  if (statSync(target).size === 0) throw new Error(`game/${relative} is empty`);
}
for (const shot of shotFiles) {
  const target = join(here, 'screenshots', shot);
  if (!existsSync(target)) throw new Error(`screenshots/${shot} is missing`);
  if (statSync(target).size < 4096) throw new Error(`screenshots/${shot} is too small`);
}
const entrySource = readFileSync(join(here, 'game', 'src', 'main.js'), 'utf8');
for (const marker of ['__gameDebug', 'decoy', 'chain', 'frenzy', 'soar', 'rush', 'cackle', 'husk']) {
  if (!entrySource.includes(marker)) throw new Error(`game/src/main.js is missing ${marker}`);
}

mkdirSync(out, { recursive: true });
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  })
);
