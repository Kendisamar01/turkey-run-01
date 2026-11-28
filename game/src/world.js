import { HUES, SCENES, SPECS, sceneAt, streakFactor } from './config.js';
import { makeRandom } from './random.js';
import { makeBird, resetBird, moveBird } from './turkey-motion.js';
import { makeFarmer, resetFarmer, chaseBird } from './farmer-ai.js';
import { makeProps, resetProps, moveProps } from './hazards.js';
import { makeFrenzy, resetFrenzy, feedFrenzy, tickFrenzy } from './frenzy.js';
import { makeSoar, resetSoar, feedSoar, tickSoar } from './soar.js';
import {
  makeSparks, clearSparks, moveSparks, dustCloud, featherBurst,
  frenzyBurst, grainBurst, streakBurst, streakCloud, soarBurst
} from './particles.js';

export function setRunBanner(run, title, subtitle, color, seconds) {
  const span = seconds || 1.5;
  run.banner.title = title;
  run.banner.note = subtitle || '';
  run.banner.tint = color || HUES.cream;
  run.banner.span = span;
  run.banner.left = span;
  run.banner.age = 0;
}

function newStreak() {
  return { count: 0, peak: 0, left: 0, mult: 1, pulse: 0, note: '' };
}

function newPopup(text, tint, x, y, size) {
  return { text, tint, x, y, left: 0.98, span: 0.98, size: size || 19 };
}

export function makeRun(seed = 1) {
  const run = {
    seed, random: makeRandom(seed), screen: 'title', staged: false,
    distance: 0, score: 0, best: 0, lives: SPECS.feathers, elapsed: 0,
    speed: SPECS.cruise, drift: SPECS.drift, progress: 0,
    scene: SCENES[0], sceneIndex: 0, spotted: 0, pressure: 0,
    flash: 0, shake: 0, result: null, corns: 0, dodges: 0,
    decoys: [], sparks: makeSparks(), power: { golden: 0, lureCooldown: 0 },
    tutorial: { used: {}, gone: false }, streak: newStreak(), popups: [],
    intro: SPECS.introTime, freeze: 0, birdBeat: 0, scorePop: 0,
    trailClock: 0, streakClock: 0, passClock: 0, soarClock: 0,
    banner: { title: '', note: '', tint: HUES.cream, left: 0, span: 1, age: 0 },
    bird: makeBird(), farmer: makeFarmer(), props: makeProps(),
    frenzy: makeFrenzy(), soar: makeSoar()
  };
  restartRun(run, seed);
  run.screen = 'title';
  return run;
}

export function restartRun(run, seed) {
  run.seed = seed;
  run.random = makeRandom(seed);
  run.screen = 'play';
  run.staged = false;
  run.distance = 0;
  run.score = 0;
  run.lives = SPECS.feathers;
  run.elapsed = 0;
  run.speed = SPECS.cruise;
  run.drift = SPECS.drift;
  run.progress = 0;
  run.scene = SCENES[0];
  run.sceneIndex = 0;
  run.spotted = 0;
  run.pressure = 0;
  run.flash = 0;
  run.shake = 0;
  run.result = null;
  run.corns = 0;
  run.dodges = 0;
  run.decoys.length = 0;
  run.power.golden = 0;
  run.power.lureCooldown = 0;
  run.tutorial.used = {};
  run.tutorial.gone = false;
  run.streak = newStreak();
  run.popups = [];
  run.intro = SPECS.introTime;
  run.freeze = 0;
  run.birdBeat = 0;
  run.scorePop = 0;
  run.trailClock = 0;
  run.streakClock = 0;
  run.passClock = 0;
  run.soarClock = 0;
  clearSparks(run.sparks);
  resetBird(run.bird);
  resetFarmer(run.farmer);
  resetProps(run.props);
  resetFrenzy(run.frenzy);
  resetSoar(run.soar);
  setRunBanner(run, 'GET READY', 'Nine hundred metres to freedom', HUES.gold, 2);
}

function removeOldPopups(run, dt) {
  for (let index = run.popups.length - 1; index >= 0; index -= 1) {
    const popup = run.popups[index];
    popup.left -= dt;
    popup.y -= dt * 62;
    if (popup.left <= 0) run.popups.splice(index, 1);
  }
}

function addScore(run, amount, title, tint) {
  const factor = run.streak.mult
    * (run.power.golden > 0 ? SPECS.goldFactor : 1)
    * (run.frenzy.active > 0 ? SPECS.frenzyFactor : 1);
  run.score += Math.round(amount * factor);
  run.scorePop = 1;
  if (title) run.popups.push(newPopup(title, tint || HUES.cream, run.bird.x, run.bird.y - 78));
}

function growStreak(run, amount, title, tint) {
  const streak = run.streak;
  const before = streak.mult;
  streak.count = Math.min(SPECS.streakCap, streak.count + amount);
  streak.peak = Math.max(streak.peak, streak.count);
  streak.left = SPECS.streakWindow;
  streak.mult = streakFactor(streak.count);
  streak.pulse = 1;
  streak.note = title;
  streakBurst(run.sparks, run.random, run.bird.x - 24, run.bird.y - 46, streak.count);
  run.popups.push(newPopup(title, tint || HUES.streak, run.bird.x - 10, run.bird.y - 96));
  return streak.mult > before ? { chainUp: true } : {};
}

function dropStreak(run) {
  const streak = run.streak;
  if (streak.count >= 3) {
    run.popups.push(newPopup('STREAK LOST', HUES.danger, run.bird.x, run.bird.y - 110, 16));
  }
  streak.count = 0;
  streak.left = 0;
  streak.mult = 1;
  streak.note = '';
}

function rewardFrenzy(run, amount) {
  return feedFrenzy(run.frenzy, amount) ? { meterFull: true } : {};
}

function rewardSoar(run, amount) {
  return feedSoar(run.soar, amount) ? { soarReady: true } : {};
}

export function finishRun(run, result) {
  if (run.result) return;
  run.result = result;
  run.screen = 'end';
  run.intro = 0;
  if (result === 'escaped') {
    const bonus = run.lives * 420 + run.streak.peak * 90
      + run.frenzy.uses * 220 + run.soar.uses * 260;
    run.score += bonus;
    grainBurst(run.sparks, run.random, run.bird.x, run.bird.y - 48);
    setRunBanner(run, 'FREEDOM!', 'Nobody is having turkey tonight', HUES.gold, 3);
    run.popups.push(newPopup(`ESCAPE BONUS +${bonus}`, HUES.gold, run.bird.x, run.bird.y - 150, 24));
  } else {
    featherBurst(run.sparks, run.random, run.bird.x, run.bird.y - 24);
    setRunBanner(run, 'CAUGHT!', 'The table is set', HUES.danger, 3);
  }
}

export function updateWorld(run, controls, dt) {
  const events = {};
  run.elapsed += dt;
  run.intro = Math.max(0, run.intro - dt);
  run.flash = Math.max(0, run.flash - dt * 2.6);
  run.shake = Math.max(0, run.shake - dt * 2.4);
  run.pressure = Math.max(0, run.pressure - dt);
  run.birdBeat = Math.max(0, run.birdBeat - dt);
  run.scorePop = Math.max(0, run.scorePop - dt * 2.4);
  run.streak.pulse = Math.max(0, run.streak.pulse - dt * 2.2);
  run.banner.left = Math.max(0, run.banner.left - dt);
  run.banner.age += dt;
  run.power.golden = Math.max(0, run.power.golden - dt);
  run.power.lureCooldown = Math.max(0, run.power.lureCooldown - dt);
  run.trailClock -= dt;
  run.streakClock -= dt;
  run.passClock -= dt;
  run.soarClock -= dt;
  tickFrenzy(run.frenzy, dt);
  tickSoar(run.soar, dt);

  if (run.streak.left > 0) {
    run.streak.left -= dt;
    if (run.streak.left <= 0 && run.streak.count > 0) {
      run.streak.count = Math.max(0, run.streak.count - 3);
      run.streak.mult = streakFactor(run.streak.count);
      run.streak.left = run.streak.count > 0 ? 1.5 : 0;
    }
  }

  if (!run.tutorial.gone && (run.elapsed > SPECS.coachTime || Object.keys(run.tutorial.used).length >= 6)) {
    run.tutorial.gone = true;
  }

  moveSparks(run.sparks, dt);
  removeOldPopups(run, dt);
  for (let index = run.decoys.length - 1; index >= 0; index -= 1) {
    run.decoys[index].life -= dt;
    if (run.decoys[index].life <= 0) run.decoys.splice(index, 1);
  }

  run.speed = Math.min(SPECS.topSpeed, SPECS.cruise + run.progress * SPECS.climb);
  run.drift = SPECS.drift + run.progress * SPECS.driftGain;
  run.distance += run.speed * dt;
  run.progress = Math.min(1, run.distance / SPECS.goal);
  addScore(run, run.speed * dt * SPECS.metrePoints);

  const upcoming = sceneAt(run.distance);
  const upcomingIndex = SCENES.indexOf(upcoming);
  if (upcomingIndex !== run.sceneIndex) {
    run.scene = upcoming;
    run.sceneIndex = upcomingIndex;
    events.stage = true;
    setRunBanner(run, upcoming.name, upcoming.note, upcoming.tint, 2.6);
    grainBurst(run.sparks, run.random, 640, 260);
  }

  Object.assign(events, moveBird(run.bird, controls, run, dt));
  Object.assign(events, moveProps(run.props, run, run.bird, dt));
  Object.assign(events, chaseBird(run.farmer, run.bird, run, dt));

  if (run.soar.active > 0) {
    addScore(run, 46 * dt * SPECS.soarFactor);
    if (run.soarClock <= 0) {
      run.soarClock = 0.085;
      soarBurst(run.sparks, run.random, run.bird.x - 20, run.bird.y + 22);
    }
  }
  if (run.streak.count >= 6) Object.assign(events, rewardSoar(run, dt * 2.4));

  if ((run.bird.burstLeft > 0 || run.streak.count >= 7 || run.soar.active > 0) && run.trailClock <= 0) {
    run.trailClock = 0.045;
    streakCloud(run.sparks, run.random, run.bird.x - 40,
      run.bird.y + (run.random() - 0.5) * 64, run.streak.count);
  }

  if (events.veil) {
    dustCloud(run.sparks, run.random, run.bird.x - 16, run.bird.y + 42, ['#d9a44c', '#f7e2b8']);
    Object.assign(events, growStreak(run, 1, 'HIDDEN +STREAK', HUES.mint));
    setRunBanner(run, 'HIDDEN!', 'The farmer lost your trail', HUES.mint, 1.5);
  }
  if (events.burst) {
    dustCloud(run.sparks, run.random, run.bird.x - 52, run.bird.y + 16, ['#fff3d8', '#ea7a38']);
    setRunBanner(run, 'GOBBLE SPRINT!', 'Dash slips past the net', HUES.gold, 1.3);
  }
  if (events.soar) {
    soarBurst(run.sparks, run.random, run.bird.x, run.bird.y + 30);
    run.shake = Math.max(run.shake, 0.55);
    run.flash = 0.28;
    run.farmer.stun = Math.max(run.farmer.stun, 0.6);
    Object.assign(events, growStreak(run, 2, 'CIDER SOAR', HUES.ciderLight));
    setRunBanner(run, 'CIDER SOAR!', 'Above the knives · bonus points', HUES.ciderLight, 2.1);
  }
  if (events.soarReady) {
    run.popups.push(newPopup('SOAR READY · PRESS X', HUES.ciderLight, run.bird.x, run.bird.y - 134, 17));
    setRunBanner(run, 'SOAR READY!', 'Press X to rise above the chaos', HUES.ciderLight, 1.6);
  }
  if (events.flask) {
    Object.assign(events, rewardSoar(run, SPECS.flaskCharge));
    addScore(run, 90, 'CIDER FLASK', HUES.ciderLight);
    Object.assign(events, growStreak(run, 1, 'CIDER STREAK', HUES.ciderLight));
    setRunBanner(run, 'CIDER FLASK!', 'Soar meter charged', HUES.ciderLight, 1.8);
  }
  if (events.lure) {
    setRunBanner(run, 'DECOY DROPPED!', 'The farmer is chasing a fake bird', HUES.mint, 1.7);
    streakCloud(run.sparks, run.random, run.bird.x - 60, run.bird.y, 3);
  }
  if (events.lureSeen) Object.assign(events, growStreak(run, 1, 'DECOY WORKED', HUES.mint));
  if (events.golden) {
    addScore(run, 180, 'GOLDEN CORN 2×', HUES.gold);
    Object.assign(events, growStreak(run, 2, 'GOLDEN STREAK', HUES.gold));
    Object.assign(events, rewardFrenzy(run, 14));
    Object.assign(events, rewardSoar(run, 12));
    setRunBanner(run, 'GOLDEN CORN!', 'Double points while the glow lasts', HUES.gold, 1.9);
  }
  if (events.guard) {
    addScore(run, 150, 'PUMPKIN SHIELD', HUES.gold);
    Object.assign(events, growStreak(run, 2, 'SHIELD STREAK', HUES.gold));
    Object.assign(events, rewardFrenzy(run, 12));
    Object.assign(events, rewardSoar(run, 12));
    setRunBanner(run, 'PUMPKIN SHIELD!', 'One nasty surprise is about to miss', HUES.gold, 2);
  }
  if (events.guardBreak) {
    run.bird.guard = 0;
    run.bird.guardFlash = 1.2;
    run.bird.grace = 1;
    run.pressure = 1.5;
    run.flash = 0.4;
    run.shake = 0.9;
    run.freeze = SPECS.freeze;
    run.farmer.stun = Math.max(run.farmer.stun, 0.9);
    run.popups.push(newPopup('SHIELD SAVED YOU!', HUES.gold, run.bird.x, run.bird.y - 110, 22));
    setRunBanner(run, 'SHIELD SAVED YOU!', 'That was your free pass', HUES.gold, 1.8);
  }
  if (events.frenzy) {
    run.farmer.stun = Math.max(run.farmer.stun, 0.8);
    run.spotted = Math.max(0, run.spotted - 0.4);
    run.flash = 0.32;
    run.shake = 0.55;
    frenzyBurst(run.sparks, run.random, run.bird.x, run.bird.y - 16);
    run.popups.push(newPopup('GOBBLE FRENZY 3×', HUES.streak, run.bird.x, run.bird.y - 118, 24));
    Object.assign(events, growStreak(run, 2, 'FRENZY STREAK', HUES.streak));
    setRunBanner(run, 'GOBBLE FRENZY!', 'Triple points · nothing can touch you', HUES.streak, 2.2);
  }
  if (events.meterFull) {
    run.popups.push(newPopup('FRENZY READY · PRESS G', HUES.streak, run.bird.x, run.bird.y - 134, 17));
    setRunBanner(run, 'FRENZY READY!', 'Press G for triple points', HUES.streak, 1.5);
  }
  if (events.spot) {
    run.shake = Math.max(run.shake, 0.45);
    setRunBanner(run, 'SPOTTED!', 'Run, hide, or drop a decoy', HUES.danger, 1.8);
  }
  if (events.corner) {
    run.pressure = 0.9;
    setRunBanner(run, 'CUTTING YOU OFF!', 'Duck into another lane', HUES.danger, 1.8);
  }
  if (events.hit) {
    run.lives -= 1;
    run.bird.grace = SPECS.grace;
    run.pressure = 2.2;
    run.flash = 0.75;
    run.shake = 1;
    run.freeze = SPECS.freeze;
    dropStreak(run);
    events.chainBreak = true;
    featherBurst(run.sparks, run.random, run.bird.x, run.bird.y - 16);
    setRunBanner(run, 'FEATHER RUFFLED!', 'The farmer heard that', HUES.danger, 1.6);
  }
  if (events.collect) {
    run.corns += 1;
    addScore(run, SPECS.cobPoints, `CORN +${SPECS.cobPoints}`, HUES.gold);
    Object.assign(events, growStreak(run, 1, 'CORN STREAK', HUES.gold));
    Object.assign(events, rewardFrenzy(run, 9));
    Object.assign(events, rewardSoar(run, 9));
  }
  if (events.near) {
    run.dodges += 1;
    addScore(run, SPECS.dodgePoints, `CLOSE CALL +${SPECS.dodgePoints}`, HUES.cream);
    Object.assign(events, growStreak(run, 1, 'CLOSE CALL', HUES.streak));
    Object.assign(events, rewardFrenzy(run, 4));
    Object.assign(events, rewardSoar(run, 6));
    streakCloud(run.sparks, run.random, run.bird.x - 42, run.bird.y, 3);
  }
  if (events.heartbeat && run.birdBeat <= 0) run.birdBeat = 0.72;

  if (run.distance >= SPECS.goal) {
    events.escaped = true;
    finishRun(run, 'escaped');
  } else if (events.caught || run.lives <= 0) {
    events.caught = true;
    run.shake = 1.2;
    finishRun(run, 'caught');
  }
  return events;
}
