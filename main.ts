import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const shippedSources = [
  'index.html',
  'style.css',
  'src/main.js',
  'src/config.js',
  'src/random.js',
  'src/tween.js',
  'src/input.js',
  'src/audio.js',
  'src/particles.js',
  'src/frenzy.js',
  'src/soar.js',
  'src/rush.js',
  'src/cackle.js',
  'src/husk-spin.js',
  'src/gravy-glide.js',
  'src/feather-fan.js',
  'src/cranberry-volley.js',
  'src/harvest-feast.js',
  'src/gobble-rally.js',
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
  'src/render/autumn-flair.js',
  'src/render/coach.js',
  'src/render/hud.js',
  'src/render/mobile.js',
  'src/render/screens.js'
];
const shippedShots = [
  '01-kitchen-chase.jpg',
  '02-title-screen.jpg',
  '03-farmyard-run.jpg',
  '04-escaped-end.jpg'
];

function requireFile(relative, minimumBytes) {
  const target = join(here, relative);
  if (!existsSync(target)) throw new Error(`${relative} is missing`);
  if (statSync(target).size < minimumBytes) throw new Error(`${relative} is too small`);
}

requireFile('game', 1);
requireFile('screenshots', 1);
for (const source of shippedSources) requireFile(join('game', source), 1);
for (const shot of shippedShots) requireFile(join('screenshots', shot), 4096);

const entry = readFileSync(join(here, 'game', 'src', 'main.js'), 'utf8');
const requiredMarkers = [
  '__gameDebug', 'decoy', 'chain', 'frenzy', 'soar', 'rush',
  'cackle', 'husk', 'glide', 'fan', 'volley', 'feast', 'rally', 'autumn'
];
for (const marker of requiredMarkers) {
  if (!entry.includes(marker)) throw new Error(`game/src/main.js is missing ${marker}`);
}

mkdirSync(destination, { recursive: true });
rmSync(join(destination, 'game'), { recursive: true, force: true });
rmSync(join(destination, 'screenshots'), { recursive: true, force: true });
cpSync(join(here, 'game'), join(destination, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(destination, 'screenshots'), { recursive: true });

writeFileSync(
  join(destination, 'dossier.json'),
  buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  })
);
