import { PALETTE, STAGES, TUNING, stageAt } from './config.js';
import { createRandom } from './random.js';
import { createTurkey, resetTurkey, updateTurkey } from './turkey-motion.js';
import { createFarmer, resetFarmer, updateFarmer } from './farmer-ai.js';
import { createHazards, resetHazards, updateHazards } from './hazards.js';
import { createParticles, emit, emitDust, emitFeathers, emitGold, emitShield, resetParticles, updateParticles } from './particles.js';

export function setBanner(world, text, sub, color, duration) {
  world.banner.text = text;
  world.banner.sub = sub || '';
  world.banner.color = color || PALETTE.cream;
  world.banner.timer = duration || 1.5;
  world.banner.duration = duration || 1.5;
}

export function createWorld(seed = 1) {
  const world = {
    seed,
    random: createRandom(seed),
    screen: 'title',
    staged: false,
    distance: 0,
    score: 0,
    best: 0,
    lives: TUNING.lives,
    elapsed: 0,
    speed: TUNING.baseSpeed,
    scroll: TUNING.scrollBase,
    progress: 0,
    stage: STAGES[0],
    stageIndex: 0,
    spotted: 0,
    farmerPressure: 0,
    flash: 0,
    shake: 0,
    outcome: null,
    corns: 0,
    nearMisses: 0,
    decoys: [],
    particles: createParticles(),
    power: { golden: 0, decoyCooldown: 0 },
    tutorial: { used: {}, dismissed: false },
    hitStop: 0,
    farmerBeat: 0,
    scorePop: 0,
    trailClock: 0,
    banner: { text: '', sub: '', color: PALETTE.cream, timer: 0, duration: 1 },
    turkey: createTurkey(),
    farmer: createFarmer(),
    hazards: createHazards()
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
  world.decoys.length = 0;
  world.power.golden = 0;
  world.power.decoyCooldown = 0;
  world.tutorial.used = {};
  world.tutorial.dismissed = false;
  world.hitStop = 0;
  world.farmerBeat = 0;
  world.scorePop = 0;
  world.trailClock = 0;
  resetParticles(world.particles);
  resetTurkey(world.turkey);
  resetFarmer(world.farmer);
  resetHazards(world.hazards);
  setBanner(world, 'RUN!', 'The feast is 900 m away', PALETTE.gold, 2.2);
}

export function finishRun(world, outcome) {
  if (world.outcome) return;
  world.outcome = outcome;
  world.screen = 'end';
  if (outcome === 'escaped') {
    world.score += world.lives * 200 + world.corns * 25;
    emitGold(world.particles, world.random, world.turkey.x, world.turkey.y - 40);
    emit(world.particles, world.random, {
      x: world.turkey.x, y: world.turkey.y - 30, count: 34, speed: 280, life: 1.5,
      size: 8, gravity: 180, colors: ['#f3bd57', '#e97835', '#7d9365', '#fff2d4'], kind: 'dust'
    });
    setBanner(world, 'FREEDOM!', 'Nobody is having turkey tonight', PALETTE.gold, 3);
  } else {
    emitFeathers(world.particles, world.random, world.turkey.x, world.turkey.y - 20);
    setBanner(world, 'CAUGHT!', 'The table is set', PALETTE.alert, 3);
  }
}

export function updateWorld(world, input, dt) {
  const events = {};
  world.elapsed += dt;
  world.flash = Math.max(0, world.flash - dt * 2.6);
  world.shake = Math.max(0, world.shake - dt * 2.4);
  world.farmerPressure = Math.max(0, world.farmerPressure - dt);
  world.farmerBeat = Math.max(0, world.farmerBeat - dt);
  world.scorePop = Math.max(0, world.scorePop - dt * 2.4);
  world.banner.timer = Math.max(0, world.banner.timer - dt);
  world.power.golden = Math.max(0, world.power.golden - dt);
  world.power.decoyCooldown = Math.max(0, world.power.decoyCooldown - dt);
  world.trailClock -= dt;

  if (!world.tutorial.dismissed && (world.elapsed > TUNING.tutorialTime || Object.keys(world.tutorial.used).length >= 4)) {
    world.tutorial.dismissed = true;
  }

  updateParticles(world.particles, dt);
  for (let index = world.decoys.length - 1; index >= 0; index -= 1) {
    world.decoys[index].life -= dt;
    if (world.decoys[index].life <= 0) world.decoys.splice(index, 1);
  }

  world.speed = Math.min(TUNING.maxSpeed, TUNING.baseSpeed + world.progress * TUNING.speedGain);
  world.scroll = TUNING.scrollBase + world.progress * TUNING.scrollGain;
  world.distance += world.speed * dt;
  world.progress = Math.min(1, world.distance / TUNING.finishDistance);
  world.score += world.speed * dt * TUNING.scorePerMeter * (world.power.golden > 0 ? TUNING.goldenMultiplier : 1);

  const nextStage = stageAt(world.distance);
  const nextIndex = STAGES.indexOf(nextStage);
  if (nextIndex !== world.stageIndex) {
    world.stage = nextStage;
    world.stageIndex = nextIndex;
    events.stage = true;
    setBanner(world, nextStage.name, nextStage.blurb, nextStage.color, 2.6);
  }

  Object.assign(events, updateTurkey(world.turkey, input, world, dt));
  Object.assign(events, updateHazards(world.hazards, world, world.turkey, dt));
  Object.assign(events, updateFarmer(world.farmer, world.turkey, world, dt));

  if ((world.turkey.dashTimer > 0 || world.power.golden > 0) && world.trailClock <= 0) {
    world.trailClock = 0.045;
    emit(world.particles, world.random, {
      x: world.turkey.x - 34,
      y: world.turkey.y + (world.random() - 0.5) * 60,
      count: 2,
      speed: 70,
      angle: Math.PI,
      spread: 0.8,
      life: 0.42,
      size: 5,
      colors: world.power.golden > 0 ? ['#f3bd57', '#ffe08a'] : ['#fff2d4', '#e97835'],
      kind: 'streak',
      gravity: 30,
      drag: 2.4
    });
  }

  if (events.hide) {
    emitDust(world.particles, world.random, world.turkey.x - 14, world.turkey.y + 40, ['#d8a24a', '#f6dfb2']);
    setBanner(world, 'HIDDEN!', 'The farmer lost your trail', PALETTE.sage, 1.5);
  }
  if (events.dash) setBanner(world, 'GOBBLE SPRINT!', 'Put distance between you and the net', PALETTE.gold, 1.3);
  if (events.decoy) {
    setBanner(world, 'DECOY DROPPED!', 'The farmer is chasing a fake bird', PALETTE.sage, 1.7);
    emit(world.particles, world.random, {
      x: world.turkey.x - 40, y: world.turkey.y, count: 14, speed: 140, life: 0.65,
      size: 6, colors: ['#fff2d4', '#7d9365'], kind: 'spark'
    });
  }
  if (events.golden) {
    world.score += 120;
    world.scorePop = 1;
    setBanner(world, 'GOLDEN CORN!', 'Double score for a few seconds', PALETTE.gold, 1.9);
  }
  if (events.shield) {
    world.score += 100;
    world.scorePop = 1;
    setBanner(world, 'PUMPKIN SHIELD!', 'One nasty surprise is about to miss', PALETTE.gold, 2.0);
  }
  if (events.shieldBreak) {
    world.turkey.shield = 0;
    world.turkey.shieldFlash = TUNING.shieldGlow;
    world.turkey.invulnerable = 0.9;
    world.farmerPressure = 1.4;
    world.flash = 0.35;
    world.shake = 0.8;
    world.hitStop = TUNING.hitStop;
    world.farmer.stun = Math.max(world.farmer.stun, 0.9);
    emitShield(world.particles, world.random, world.turkey.x, world.turkey.y - 10);
    setBanner(world, 'SHIELD SAVED YOU!', 'That was your free pass', PALETTE.gold, 1.8);
  }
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
    world.hitStop = TUNING.hitStop;
    emitFeathers(world.particles, world.random, world.turkey.x, world.turkey.y - 12);
    setBanner(world, 'FEATHER RUFFLED!', 'The farmer heard that', PALETTE.alert, 1.6);
  }
  if (events.collect) {
    world.corns += 1;
    world.score += TUNING.cornScore * (world.power.golden > 0 ? TUNING.goldenMultiplier : 1);
    world.scorePop = 1;
  }
  if (events.near) {
    world.nearMisses += 1;
    world.score += TUNING.nearScore;
    emit(world.particles, world.random, {
      x: world.turkey.x - 40, y: world.turkey.y, count: 5, speed: 130, angle: Math.PI,
      spread: 1.2, life: 0.35, size: 5, colors: ['#fff2d4'], kind: 'streak'
    });
  }
  if (events.heartbeat && world.farmerBeat <= 0) world.farmerBeat = 0.72;
  if (events.panPass) emit(world.particles, world.random, {
    x: 1320, y: 500, count: 5, speed: 80, life: 0.5, size: 5, colors: ['#c7d3d3'], kind: 'spark'
  });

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
