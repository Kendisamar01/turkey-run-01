import { PALETTE, STAGES, TUNING, chainMultiplier, stageAt } from './config.js';
import { createRandom } from './random.js';
import { createTurkey, resetTurkey, updateTurkey } from './turkey-motion.js';
import { createFarmer, resetFarmer, updateFarmer } from './farmer-ai.js';
import { createHazards, resetHazards, updateHazards } from './hazards.js';
import {
  createParticles, emit, emitChain, emitDust, emitFeathers,
  emitGold, emitShield, resetParticles, updateParticles
} from './particles.js';

export function setBanner(world, text, sub, color, duration) {
  world.banner.text = text;
  world.banner.sub = sub || '';
  world.banner.color = color || PALETTE.cream;
  world.banner.duration = duration || 1.5;
  world.banner.timer = duration || 1.5;
}

function createChain() {
  return { count: 0, peak: 0, timer: 0, multiplier: 1, pulse: 0, label: '' };
}

function createPopups() {
  return [];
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
    chain: createChain(),
    popups: createPopups(),
    intro: TUNING.introTime,
    hitStop: 0,
    farmerBeat: 0,
    scorePop: 0,
    trailClock: 0,
    streakClock: 0,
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
  world.chain = createChain();
  world.popups = createPopups();
  world.intro = TUNING.introTime;
  world.hitStop = 0;
  world.farmerBeat = 0;
  world.scorePop = 0;
  world.trailClock = 0;
  world.streakClock = 0;
  resetParticles(world.particles);
  resetTurkey(world.turkey);
  resetFarmer(world.farmer);
  resetHazards(world.hazards);
  setBanner(world, 'RUN!', 'Nine hundred metres to freedom', PALETTE.gold, 2.2);
}

function addPopup(world, text, color, x, y, size) {
  world.popups.push({ text, color, x, y, life: 0.95, ttl: 0.95, size: size || 19 });
  if (world.popups.length > 12) world.popups.shift();
}

function updatePopups(world, dt) {
  for (let index = world.popups.length - 1; index >= 0; index -= 1) {
    const popup = world.popups[index];
    popup.life -= dt;
    popup.y -= dt * 62;
    if (popup.life <= 0) world.popups.splice(index, 1);
  }
}

function buildChain(world, amount, label, color) {
  const chain = world.chain;
  const previous = chain.multiplier;
  chain.count = Math.min(TUNING.chainMax, chain.count + amount);
  chain.peak = Math.max(chain.peak, chain.count);
  chain.timer = TUNING.chainWindow;
  chain.multiplier = chainMultiplier(chain.count);
  chain.pulse = 1;
  chain.label = label;
  const events = {};
  if (chain.multiplier > previous) events.chainUp = true;
  emitChain(world.particles, world.random, world.turkey.x - 24, world.turkey.y - 46, chain.count);
  addPopup(world, label, color || PALETTE.chain, world.turkey.x - 10, world.turkey.y - 96);
  return events;
}

function breakChain(world) {
  const chain = world.chain;
  if (chain.count >= 3) {
    addPopup(world, 'STREAK LOST', PALETTE.alert, world.turkey.x, world.turkey.y - 110, 16);
  }
  chain.count = 0;
  chain.timer = 0;
  chain.multiplier = 1;
  chain.label = '';
}

function award(world, amount, label, color) {
  world.score += Math.round(amount * world.chain.multiplier * (world.power.golden > 0 ? TUNING.goldenMultiplier : 1));
  world.scorePop = 1;
  if (label) addPopup(world, label, color || PALETTE.cream, world.turkey.x, world.turkey.y - 78);
}

export function finishRun(world, outcome) {
  if (world.outcome) return;
  world.outcome = outcome;
  world.screen = 'end';
  world.intro = 0;
  if (outcome === 'escaped') {
    const bonus = world.lives * 250 + world.chain.peak * 45;
    world.score += bonus;
    emitGold(world.particles, world.random, world.turkey.x, world.turkey.y - 48);
    emit(world.particles, world.random, {
      x: world.turkey.x, y: world.turkey.y - 34, count: 38, speed: 300, life: 1.5,
      size: 8, gravity: 170, colors: ['#f3bd57', '#ffd166', '#e97835', '#7d9365', '#fff2d4'], kind: 'dust'
    });
    setBanner(world, 'FREEDOM!', 'Nobody is having turkey tonight', PALETTE.gold, 3);
    addPopup(world, `ESCAPE BONUS +${bonus}`, PALETTE.gold, world.turkey.x, world.turkey.y - 150, 24);
  } else {
    emitFeathers(world.particles, world.random, world.turkey.x, world.turkey.y - 24);
    setBanner(world, 'CAUGHT!', 'The table is set', PALETTE.alert, 3);
  }
}

export function updateWorld(world, input, dt) {
  const events = {};
  world.elapsed += dt;
  world.intro = Math.max(0, world.intro - dt);
  world.flash = Math.max(0, world.flash - dt * 2.6);
  world.shake = Math.max(0, world.shake - dt * 2.4);
  world.farmerPressure = Math.max(0, world.farmerPressure - dt);
  world.farmerBeat = Math.max(0, world.farmerBeat - dt);
  world.scorePop = Math.max(0, world.scorePop - dt * 2.4);
  world.chain.pulse = Math.max(0, world.chain.pulse - dt * 2.2);
  world.banner.timer = Math.max(0, world.banner.timer - dt);
  world.power.golden = Math.max(0, world.power.golden - dt);
  world.power.decoyCooldown = Math.max(0, world.power.decoyCooldown - dt);
  world.trailClock -= dt;
  world.streakClock -= dt;

  if (world.chain.timer > 0) {
    world.chain.timer -= dt;
    if (world.chain.timer <= 0 && world.chain.count > 0) {
      world.chain.count = Math.max(0, world.chain.count - 3);
      world.chain.multiplier = chainMultiplier(world.chain.count);
      world.chain.timer = world.chain.count > 0 ? 1.5 : 0;
    }
  }

  if (!world.tutorial.dismissed && (world.elapsed > TUNING.tutorialTime || Object.keys(world.tutorial.used).length >= 5)) {
    world.tutorial.dismissed = true;
  }

  updateParticles(world.particles, dt);
  updatePopups(world, dt);
  for (let index = world.decoys.length - 1; index >= 0; index -= 1) {
    world.decoys[index].life -= dt;
    if (world.decoys[index].life <= 0) world.decoys.splice(index, 1);
  }

  world.speed = Math.min(TUNING.maxSpeed, TUNING.baseSpeed + world.progress * TUNING.speedGain);
  world.scroll = TUNING.scrollBase + world.progress * TUNING.scrollGain;
  world.distance += world.speed * dt;
  world.progress = Math.min(1, world.distance / TUNING.finishDistance);
  world.score += world.speed * dt * TUNING.scorePerMeter * world.chain.multiplier * (world.power.golden > 0 ? TUNING.goldenMultiplier : 1);

  const nextStage = stageAt(world.distance);
  const nextIndex = STAGES.indexOf(nextStage);
  if (nextIndex !== world.stageIndex) {
    world.stage = nextStage;
    world.stageIndex = nextIndex;
    events.stage = true;
    setBanner(world, nextStage.name, nextStage.blurb, nextStage.color, 2.6);
    emitGold(world.particles, world.random, 640, 260);
  }

  Object.assign(events, updateTurkey(world.turkey, input, world, dt));
  Object.assign(events, updateHazards(world.hazards, world, world.turkey, dt));
  Object.assign(events, updateFarmer(world.farmer, world.turkey, world, dt));

  if ((world.turkey.dashTimer > 0 || world.chain.count >= 7) && world.trailClock <= 0) {
    world.trailClock = 0.045;
    emit(world.particles, world.random, {
      x: world.turkey.x - 40,
      y: world.turkey.y + (world.random() - 0.5) * 64,
      count: 2,
      speed: 90,
      angle: Math.PI,
      spread: 0.8,
      life: 0.42,
      size: 5,
      colors: world.chain.count >= 7 ? ['#ffd166', '#ffe08a'] : ['#fff2d4', '#e97835'],
      kind: 'streak',
      gravity: 30,
      drag: 2.4
    });
  }

  if (events.hide) {
    emitDust(world.particles, world.random, world.turkey.x - 16, world.turkey.y + 42, ['#d8a24a', '#f6dfb2']);
    Object.assign(events, buildChain(world, 1, 'HIDDEN +STREAK', PALETTE.mint));
    setBanner(world, 'HIDDEN!', 'The farmer lost your trail', PALETTE.mint, 1.5);
  }
  if (events.dash) {
    emitDust(world.particles, world.random, world.turkey.x - 52, world.turkey.y + 16, ['#fff2d4', '#e97835']);
    setBanner(world, 'GOBBLE SPRINT!', 'Dash slips past the net', PALETTE.gold, 1.3);
  }
  if (events.decoy) {
    setBanner(world, 'DECOY DROPPED!', 'The farmer is chasing a fake bird', PALETTE.mint, 1.7);
    emit(world.particles, world.random, {
      x: world.turkey.x - 60, y: world.turkey.y, count: 16, speed: 150, life: 0.65,
      size: 6, colors: ['#fff2d4', '#7d9365'], kind: 'spark'
    });
  }
  if (events.decoySeen) Object.assign(events, buildChain(world, 1, 'DECOY WORKED', PALETTE.mint));
  if (events.golden) {
    world.tutorial.used.shield = world.tutorial.used.shield || false;
    award(world, 140, 'GOLDEN CORN 2×', PALETTE.gold);
    Object.assign(events, buildChain(world, 2, 'GOLDEN STREAK', PALETTE.gold));
    setBanner(world, 'GOLDEN CORN!', 'Double points while the glow lasts', PALETTE.gold, 1.9);
  }
  if (events.shield) {
    world.tutorial.used.shield = true;
    award(world, 120, 'PUMPKIN SHIELD', PALETTE.gold);
    Object.assign(events, buildChain(world, 2, 'SHIELD STREAK', PALETTE.gold));
    setBanner(world, 'PUMPKIN SHIELD!', 'One nasty surprise is about to miss', PALETTE.gold, 2.0);
  }
  if (events.shieldBreak) {
    world.turkey.shield = 0;
    world.turkey.shieldFlash = TUNING.shieldGlow;
    world.turkey.invulnerable = 1;
    world.farmerPressure = 1.5;
    world.flash = 0.4;
    world.shake = 0.9;
    world.hitStop = TUNING.hitStop;
    world.farmer.stun = Math.max(world.farmer.stun, 0.9);
    emitShield(world.particles, world.random, world.turkey.x, world.turkey.y - 12);
    addPopup(world, 'SHIELD SAVED YOU!', PALETTE.gold, world.turkey.x, world.turkey.y - 110, 22);
    setBanner(world, 'SHIELD SAVED YOU!', 'That was your free pass', PALETTE.gold, 1.8);
  }
  if (events.spot) {
    world.shake = Math.max(world.shake, 0.45);
    setBanner(world, 'SPOTTED!', 'Run, hide, or drop a decoy', PALETTE.alert, 1.8);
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
    breakChain(world);
    events.chainBreak = true;
    emitFeathers(world.particles, world.random, world.turkey.x, world.turkey.y - 16);
    setBanner(world, 'FEATHER RUFFLED!', 'The farmer heard that', PALETTE.alert, 1.6);
  }
  if (events.collect) {
    world.corns += 1;
    award(world, TUNING.cornScore, `CORN +${TUNING.cornScore}`, PALETTE.gold);
    Object.assign(events, buildChain(world, 1, 'CORN STREAK', PALETTE.gold));
  }
  if (events.near) {
    world.nearMisses += 1;
    award(world, TUNING.nearScore, `CLOSE CALL +${TUNING.nearScore}`, PALETTE.cream);
    Object.assign(events, buildChain(world, 1, 'CLOSE CALL', PALETTE.chain));
    emit(world.particles, world.random, {
      x: world.turkey.x - 42, y: world.turkey.y, count: 6, speed: 145, angle: Math.PI,
      spread: 1.2, life: 0.36, size: 5, colors: ['#fff2d4', '#ffd166'], kind: 'streak'
    });
  }
  if (events.heartbeat && world.farmerBeat <= 0) world.farmerBeat = 0.72;
  if (events.panPass) emit(world.particles, world.random, {
    x: 1320, y: 500, count: 5, speed: 90, life: 0.5, size: 5, colors: ['#c7d3d3'], kind: 'spark'
  });
  if (events.steamAlert) emitSteamIfReady(world);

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

function emitSteamIfReady(world) {
  if (world.streakClock > 0) return;
  world.streakClock = 0.2;
  emit(world.particles, world.random, {
    x: 1340, y: 630, count: 10, speed: 110, angle: -Math.PI / 2, spread: 1.4,
    life: 0.7, size: 10, colors: ['#d9ece8', '#fffaf0'], kind: 'dust', gravity: -70
  });
}
