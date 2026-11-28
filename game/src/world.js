import { PALETTE, STAGES, TUNING, stageAt } from './config.js';
import { createRandom } from './random.js';
import { createTurkey, resetTurkey, updateTurkey } from './turkey-motion.js';
import { createFarmer, resetFarmer, updateFarmer } from './farmer-ai.js';
import { createHazards, resetHazards, updateHazards } from './hazards.js';

export function setBanner(world, text, sub, color, duration) {
  world.banner.text = text;
  world.banner.sub = sub || '';
  world.banner.color = color || PALETTE.cream;
  world.banner.timer = duration || 1.5;
  world.banner.duration = duration || 1.5;
}

export function createWorld(seed = 1) {
  const world = {
    seed, random: createRandom(seed), screen: 'title', staged: false,
    distance: 0, score: 0, lives: TUNING.lives, elapsed: 0,
    speed: TUNING.baseSpeed, scroll: TUNING.scrollBase,
    progress: 0, stage: STAGES[0], stageIndex: 0,
    spotted: 0, farmerPressure: 0, flash: 0, shake: 0,
    outcome: null, corns: 0, nearMisses: 0,
    banner: { text: '', sub: '', color: PALETTE.cream, timer: 0, duration: 1 },
    turkey: createTurkey(), farmer: createFarmer(), hazards: createHazards()
  };
  resetWorld(world, seed);
  world.screen = 'title';
  return world;
}

export function resetWorld(world, seed) {
  world.seed = seed;
  world.random = createRandom(seed);
  world.screen = 'play';
  world.staged = false;
  world.distance = 0;
  world.score = 0;
  world.lives = TUNING.lives;
  world.elapsed = 0;
  world.speed = TUNING.baseSpeed;
  world.scroll = TUNING.scrollBase;
  world.progress = 0;
  world.stage = STAGES[0];
  world.stageIndex = 0;
  world.spotted = 0;
  world.farmerPressure = 0;
  world.flash = 0;
  world.shake = 0;
  world.outcome = null;
  world.corns = 0;
  world.nearMisses = 0;
  setBanner(world, 'RUN!', 'The feast is at the far end', PALETTE.gold, 2.2);
  resetTurkey(world.turkey);
  resetFarmer(world.farmer);
  resetHazards(world.hazards);
}

export function finishRun(world, outcome) {
  if (world.outcome) return;
  world.outcome = outcome;
  world.screen = 'end';
  if (outcome === 'escaped') {
    world.score += world.lives * 200 + world.corns * 25;
    setBanner(world, 'FREEDOM!', 'Nobody is having turkey tonight', PALETTE.gold, 3);
  } else {
    setBanner(world, 'CAUGHT!', 'The table is set', PALETTE.alert, 3);
  }
}

export function updateWorld(world, input, dt) {
  const events = {};
  world.elapsed += dt;
  world.flash = Math.max(0, world.flash - dt * 2.6);
  world.shake = Math.max(0, world.shake - dt * 2.4);
  world.farmerPressure = Math.max(0, world.farmerPressure - dt);
  world.banner.timer = Math.max(0, world.banner.timer - dt);

  world.speed = Math.min(TUNING.maxSpeed, TUNING.baseSpeed + world.progress * TUNING.speedGain);
  world.scroll = TUNING.scrollBase + world.progress * TUNING.scrollGain;
  world.distance += world.speed * dt;
  world.progress = Math.min(1, world.distance / TUNING.finishDistance);
  world.score += world.speed * dt * TUNING.scorePerMeter;

  const nextStage = stageAt(world.distance);
  const nextIndex = STAGES.indexOf(nextStage);
  if (nextIndex !== world.stageIndex) {
    world.stage = nextStage;
    world.stageIndex = nextIndex;
    events.stage = true;
    setBanner(world, nextStage.name, nextStage.blurb, PALETTE.gold, 2.6);
  }

  Object.assign(events, updateTurkey(world.turkey, input, world, dt));
  Object.assign(events, updateHazards(world.hazards, world, world.turkey, dt));
  Object.assign(events, updateFarmer(world.farmer, world.turkey, world, dt));

  if (events.hide) setBanner(world, 'HIDDEN!', 'The farmer lost your trail', PALETTE.sage, 1.5);
  if (events.dash) setBanner(world, 'GOBBLE SPRINT!', 'Put distance between you and the net', PALETTE.gold, 1.3);
  if (events.spot) {
    world.shake = Math.max(world.shake, 0.45);
    setBanner(world, 'SPOTTED!', 'Run, hide, or lose a feather', PALETTE.alert, 1.8);
  }
  if (events.corner) {
    world.farmerPressure = 0.9;
    setBanner(world, 'CUTTING YOU OFF!', 'Duck into another lane', PALETTE.alert, 1.8);
  }
  if (events.hit) {
    world.lives -= 1;
    world.turkey.invulnerable = TUNING.invulnerable;
    world.farmerPressure = 2.2;
    world.flash = 0.75;
    world.shake = 1;
    setBanner(world, 'FEATHER RUFFLED!', 'The farmer heard that', PALETTE.alert, 1.6);
  }
  if (events.collect) {
    world.corns += 1;
    world.score += TUNING.cornScore;
  }
  if (events.near) {
    world.nearMisses += 1;
    world.score += TUNING.nearScore;
  }

  if (world.distance >= TUNING.finishDistance) {
    events.escaped = true;
    finishRun(world, 'escaped');
  } else if (events.caught || world.lives <= 0) {
    events.caught = true;
    world.shake = 1.2;
    finishRun(world, 'caught');
  }
  return events;
}
