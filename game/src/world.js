import {
  clamp, RECORD_KEY, SCENES, SPECS, streakFactor
} from './config.js';
import { makeRandom } from './random.js';
import { makeParticles } from './particles.js';
import { makeBird, resetBird, moveBird, nearCover } from './turkey-motion.js';
import { makeFarmer, resetFarmer, moveFarmer } from './farmer-ai.js';
import { makeProps, resetProps, moveProps } from './hazards.js';
import { makeFrenzy, feedFrenzy, igniteFrenzy, tickFrenzy } from './frenzy.js';
import { makeSoar, feedSoar, igniteSoar, tickSoar } from './soar.js';
import { makeRush, igniteRush, tickRush } from './rush.js';
import { makeCackle, feedCackle, igniteCackle, tickCackle } from './cackle.js';

function readBest() {
  try {
    return Number(window.localStorage.getItem(RECORD_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function commitRecord(run) {
  run.best = Math.max(run.best, Math.round(run.score));
  try {
    window.localStorage.setItem(RECORD_KEY, String(run.best));
  } catch {
    return;
  }
}

function freshState(run, seed) {
  run.seed = seed;
  run.random = makeRandom(seed);
  run.distance = 0;
  run.score = 0;
  run.lives = 4;
  run.elapsed = 0;
  run.speed = SPECS.startSpeed;
  run.drift = SPECS.startDrift;
  run.progress = 0;
  run.scene = SCENES[0];
  run.sceneIndex = 0;
  run.spotted = 0;
  run.pressure = 0;
  run.flash = 0;
  run.hitFlash = 0;
  run.shake = 0;
  run.freeze = 0;
  run.result = null;
  run.corns = 0;
  run.dodges = 0;
  run.smashes = 0;
  run.decoys.length = 0;
  run.particles.items.length = 0;
  run.power.golden = 0;
  run.power.lureCooldown = 0;
  run.tutorial.used = {};
  run.tutorial.gone = false;
  run.tutorial.time = 0;
  run.streak.count = 0;
  run.streak.peak = 0;
  run.streak.left = 0;
  run.streak.mult = 1;
  run.streak.pulse = 0;
  run.streak.note = '';
  run.popups.length = 0;
  run.intro = SPECS.intro;
  run.banner = null;
  run.scorePop = 0;
  run.trailClock = 0;
  run.streakClock = 0;
  run.passClock = 0;
  run.soarClock = 0;
  run.rushClock = 0;
  run.cackleClock = 0;
  run.kitchenWarned = false;
  run.wasSpotted = false;
  run.clock = 0;
  resetBird(run.bird);
  resetFarmer(run.farmer);
  resetProps(run.props, run.random);
  Object.assign(run.frenzy, makeFrenzy());
  Object.assign(run.soar, makeSoar());
  Object.assign(run.rush, makeRush());
  Object.assign(run.cackle, makeCackle());
}

export function makeRun(seed) {
  const run = {
    seed,
    random: makeRandom(seed),
    screen: 'title',
    staged: false,
    best: readBest(),
    decoys: [],
    particles: makeParticles(),
    power: { golden: 0, lureCooldown: 0 },
    tutorial: { used: {}, gone: false, time: 0 },
    streak: { count: 0, peak: 0, left: 0, mult: 1, pulse: 0, note: '' },
    popups: [],
    banner: null,
    bird: makeBird(),
    farmer: makeFarmer(),
    props: makeProps(),
    frenzy: makeFrenzy(),
    soar: makeSoar(),
    rush: makeRush(),
    cackle: makeCackle()
  };
  freshState(run, seed);
  return run;
}

export function restartRun(run, seed) {
  freshState(run, seed);
  run.screen = 'play';
  setBanner(run, 'GO!', 'Gobble the first corn · arrows to move', '#f6bd55', 2.2);
}

export function setBanner(run, title, note, tint, span) {
  run.banner = { title, note, tint, left: span, span, age: 0 };
}

export function scoreFactor(run) {
  const fan = run.fan && run.fan.active > 0 ? 2.2 : 1;
  return run.streak.mult
    * (run.power.golden > 0 ? 2 : 1)
    * (run.frenzy.active > 0 ? 3 : 1)
    * (run.rush.active > 0 ? 1.8 : 1)
    * (run.cackle.active > 0 ? 2.4 : 1)
    * fan;
}

export function award(run, base, label, tint, x, y) {
  const gained = Math.round(base * scoreFactor(run));
  run.score += gained;
  run.scorePop = 1;
  if (label) {
    run.popups.push({ text: label, tint, x, y, life: 0.95, span: 0.95 });
    if (run.popups.length > 26) run.popups.shift();
  }
  return gained;
}

export function growStreak(run, amount, note) {
  const streak = run.streak;
  streak.count = Math.min(SPECS.streakCap, streak.count + amount);
  streak.peak = Math.max(streak.peak, streak.count);
  streak.left = SPECS.streakWindow;
  streak.mult = streakFactor(streak.count);
  streak.pulse = 1;
  if (note) streak.note = note;
}

export function dropStreak(run) {
  const streak = run.streak;
  streak.count = 0;
  streak.left = 0;
  streak.mult = 1;
  streak.pulse = 0;
  streak.note = '';
}

function teach(run, action, sound) {
  if (run.tutorial.used[action]) return;
  run.tutorial.used[action] = true;
  if (sound) sound.cue('meter');
}

function spawnDecoy(run) {
  run.decoys.push({
    x: Math.max(92, run.bird.x - 104),
    y: clamp(run.bird.groundY + run.random.between(-42, 42), 360, 646),
    life: SPECS.decoyLife,
    phase: run.random.between(0, 6)
  });
}

function handleTaps(run, controls, sound) {
  const bird = run.bird;
  if (controls.take('veil') && bird.veilCooldown <= 0 && bird.veilLeft <= 0 && run.soar.active <= 0) {
    bird.veiled = true;
    bird.veilLeft = SPECS.veilTime * (nearCover(bird, run.props) ? SPECS.veilCover : 1);
    bird.veilCooldown = SPECS.veilCooldown;
    run.particles.dustCloud(bird.x, bird.groundY + 22, 17);
    run.particles.halo(bird.x, bird.y, '#93c26b', 24);
    setBanner(run, 'HIDDEN!', 'The farmer lost your trail', '#93c26b', 1.2);
    teach(run, 'hide', sound);
    if (sound) sound.cue('hide');
  }
  if (controls.take('burst') && bird.burstCooldown <= 0 && bird.veilLeft <= 0) {
    bird.burstLeft = SPECS.burstTime;
    bird.burstCooldown = SPECS.burstCooldown;
    bird.dodge = SPECS.dodgeTime;
    bird.grace = Math.max(bird.grace, 0.52);
    run.particles.streakCloud(bird.x - 30, bird.y, 16);
    run.shake = Math.max(run.shake, 0.4);
    teach(run, 'dash', sound);
    if (sound) sound.cue('dash');
  }
  if (controls.take('lure') && run.power.lureCooldown <= 0 && run.decoys.length < SPECS.decoyMax) {
    spawnDecoy(run);
    run.power.lureCooldown = SPECS.decoyCooldown;
    run.particles.featherBurst(bird.x - 90, bird.groundY, 8);
    teach(run, 'decoy', sound);
    if (sound) sound.cue('lure');
  }
  if (controls.take('frenzy') && igniteFrenzy(run.frenzy, sound)) {
    run.farmer.stun = Math.max(run.farmer.stun, 0.9);
    run.spotted = Math.max(0, run.spotted - 0.45);
    growStreak(run, 2, 'FRENZY');
    run.particles.grainBurst(bird.x, bird.y, 26);
    run.shake = Math.max(run.shake, 0.9);
    run.flash = Math.max(run.flash, 0.32);
    setBanner(run, 'GOBBLE FRENZY!', 'Triple points · farmer stunned', '#f6bd55', 2);
    teach(run, 'frenzy', sound);
  }
  if (controls.take('soar') && igniteSoar(run.soar, sound)) {
    bird.veiled = false;
    bird.veilLeft = 0;
    run.particles.ciderBubbles(bird.x, bird.y, 22);
    setBanner(run, 'CIDER SOAR!', 'Above the danger · bonus points', '#ef8f9e', 2);
    teach(run, 'soar', sound);
  }
  if (controls.take('cackle') && igniteCackle(run.cackle, sound)) {
    run.farmer.confuse = 3.1;
    run.spotted = 0;
    growStreak(run, 3, 'CACKLE');
    run.particles.cackleBurst(bird.x, bird.y, 28);
    run.shake = Math.max(run.shake, 1.2);
    run.flash = Math.max(run.flash, 0.4);
    setBanner(run, 'CACKLE BLAST!', 'Everything ahead becomes points', '#ffe09a', 2.2);
    teach(run, 'cackle', sound);
  }
}

function hurt(run, sound, reason) {
  const bird = run.bird;
  if (bird.guard > 0) {
    bird.guard = 0;
    bird.guardFlash = SPECS.guardFlash;
    bird.grace = Math.max(bird.grace, 1.2);
    run.pressure = Math.max(run.pressure, 1.5);
    run.farmer.stun = Math.max(run.farmer.stun, 0.95);
    run.flash = Math.max(run.flash, 0.38);
    run.shake = Math.max(run.shake, 1);
    run.particles.halo(bird.x, bird.y, '#e4a94e', 34);
    if (sound) sound.cue('guard');
    return false;
  }
  run.lives -= 1;
  bird.grace = SPECS.grace;
  bird.veiled = false;
  bird.veilLeft = 0;
  run.pressure = Math.max(run.pressure, 2.2);
  run.flash = Math.max(run.flash, 0.72);
  run.hitFlash = Math.max(run.hitFlash, 0.45);
  run.shake = Math.max(run.shake, 1.3);
  run.freeze = SPECS.freeze;
  dropStreak(run);
  run.particles.featherBurst(bird.x, bird.y, 17);
  run.particles.halo(bird.x, bird.y, '#ef6a5e', 30);
  if (sound) sound.cue('hit');
  if (run.lives <= 0) finishRun(run, reason === 'escaped' ? 'caught' : reason, sound);
  return true;
}

function handlePickups(run, events, sound) {
  const bird = run.bird;
  for (const event of events.pickups) {
    const item = event.item;
    if (event.type === 'corn') {
      award(run, 195, 'CORN +', '#ffe09a', item.x, item.y);
      run.corns += 1;
      growStreak(run, 1, '');
      feedFrenzy(run.frenzy, 10, sound);
      feedSoar(run.soar, 10, sound);
      feedCackle(run.cackle, 9, sound);
      run.particles.grainBurst(item.x, item.y, 10);
      if (sound) sound.cue('corn');
    } else if (event.type === 'goldencorn') {
      award(run, 230, 'GOLDEN +', '#f6bd55', item.x, item.y);
      run.corns += 1;
      run.power.golden = 7.2;
      growStreak(run, 2, 'GOLDEN CORN');
      feedFrenzy(run.frenzy, 15, sound);
      feedSoar(run.soar, 13, sound);
      feedCackle(run.cackle, 15, sound);
      run.particles.grainBurst(item.x, item.y, 20);
      if (sound) sound.cue('golden');
    } else if (event.type === 'shield') {
      award(run, 175, 'SHIELD!', '#e4a94e', item.x, item.y);
      bird.guard = 1;
      bird.guardFlash = SPECS.guardFlash;
      growStreak(run, 2, 'PUMPKIN SHIELD');
      feedFrenzy(run.frenzy, 13, sound);
      feedSoar(run.soar, 13, sound);
      feedCackle(run.cackle, 13, sound);
      run.particles.halo(item.x, item.y, '#e4a94e', 30);
      if (sound) sound.cue('shield');
    } else if (event.type === 'flask') {
      award(run, 120, 'CIDER +', '#e2a24b', item.x, item.y);
      growStreak(run, 1, '');
      feedSoar(run.soar, 46, sound);
      feedCackle(run.cackle, 14, sound);
      run.particles.ciderBubbles(item.x, item.y, 15);
      if (sound) sound.cue('flask');
    } else if (event.type === 'pepper') {
      award(run, 160, 'CHILI RUSH!', '#d8463d', item.x, item.y);
      igniteRush(run.rush, sound);
      bird.grace = Math.max(bird.grace, 0.6);
      run.farmer.stun = Math.max(run.farmer.stun, 0.55);
      growStreak(run, 2, 'CHILI RUSH');
      run.particles.pepperBlast(item.x, item.y, 24);
      run.shake = Math.max(run.shake, 0.6);
      teach(run, 'rush', sound);
    }
  }

  for (const event of events.near) {
    award(run, 130, 'CLOSE!', '#fff3d6', event.item.x, event.item.y);
    run.dodges += 1;
    growStreak(run, 1, '');
    feedFrenzy(run.frenzy, 5, sound);
    feedSoar(run.soar, 7, sound);
    feedCackle(run.cackle, 7, sound);
    run.particles.halo(event.item.x, event.item.y, '#fff3d6', 20);
    if (sound) sound.cue('near');
  }

  for (const event of events.smashes) {
    award(run, 150, 'SMASH +', '#ffe09a', event.item.x, event.item.y);
    run.smashes += 1;
    growStreak(run, 1, run.cackle.active > 0 ? 'CACKLE SMASH' : 'RUSH SMASH');
    run.particles.smashBurst(event.item.x, event.item.y, 17);
    run.shake = Math.max(run.shake, run.shake + 0.24);
    if (sound) sound.cue('smash');
  }

  let harmed = false;
  for (const event of events.hits) {
    if (harmed) continue;
    harmed = hurt(run, sound, event.type);
  }
  if (!harmed && events.includes('caught')) hurt(run, sound, 'caught');
}

function updateTimers(run, dt, sound) {
  run.power.golden = Math.max(0, run.power.golden - dt);
  run.power.lureCooldown = Math.max(0, run.power.lureCooldown - dt);
  run.flash = Math.max(0, run.flash - dt * 2.1);
  run.hitFlash = Math.max(0, run.hitFlash - dt * 1.8);
  run.shake = Math.max(0, run.shake - dt * 2.6);
  run.scorePop = Math.max(0, run.scorePop - dt * 2.4);
  run.streak.pulse = Math.max(0, run.streak.pulse - dt * 2);
  run.intro = Math.max(0, run.intro - dt);

  for (let i = run.decoys.length - 1; i >= 0; i -= 1) {
    run.decoys[i].life -= dt;
    run.decoys[i].phase += dt * 8;
    if (run.decoys[i].life <= 0) run.decoys.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i -= 1) {
    run.popups[i].life -= dt;
    if (run.popups[i].life <= 0) run.popups.splice(i, 1);
  }
  if (run.banner) {
    run.banner.left -= dt;
    run.banner.age += dt;
    if (run.banner.left <= 0) run.banner = null;
  }

  if (run.streak.left > 0) {
    run.streak.left -= dt;
    if (run.streak.left <= 0 && run.streak.count > 0) {
      run.streak.count = Math.max(0, run.streak.count - 3);
      run.streak.left = run.streak.count > 0 ? 1.7 : 0;
      run.streak.mult = streakFactor(run.streak.count);
    }
  }

  tickFrenzy(run.frenzy, dt);
  tickSoar(run.soar, dt);
  tickRush(run.rush, dt);
  tickCackle(run.cackle, dt);

  if (run.rush.active > 0) award(run, 85 * dt, '', null, 0, 0);
  if (run.soar.active > 0) award(run, 58 * dt * 1.55, '', null, 0, 0);
  if (run.streak.count >= 6) feedCackle(run.cackle, 3 * dt, sound);
}

export function finishRun(run, result, sound) {
  if (run.screen !== 'play') return;
  const fan = run.fan || { uses: 0, peak: 0 };
  if (result === 'escaped') {
    run.score += run.lives * 560
      + run.streak.peak * 135
      + run.frenzy.uses * 280
      + run.soar.uses * 320
      + run.rush.uses * 200
      + run.cackle.uses * 340
      + fan.uses * 420
      + fan.peak * 140
      + run.smashes * 90;
    run.particles.grainBurst(640, 300, 34);
    setBanner(run, 'FREEDOM!', 'You escaped the Thanksgiving table', '#ffe09a', 4);
    if (sound) sound.cue('escape');
  } else {
    run.particles.featherBurst(run.bird.x, run.bird.y, 24);
    setBanner(run, 'CAUGHT!', 'The farmer won this round', '#ef6a5e', 4);
    if (sound) sound.cue('caught');
  }
  run.result = result;
  run.screen = 'end';
  commitRecord(run);
}

export function updateWorld(run, controls, dt, sound) {
  if (run.screen !== 'play') return;
  run.clock += dt;
  if (run.freeze > 0) {
    run.freeze = Math.max(0, run.freeze - dt);
    run.particles.move(dt);
    return;
  }

  handleTaps(run, controls, sound);
  if (!run.tutorial.used.move && (controls.isDown('left') || controls.isDown('right') || controls.isDown('up') || controls.isDown('down'))) {
    run.tutorial.used.move = true;
  }
  run.tutorial.time += dt;
  if (run.tutorial.time > SPECS.coach) run.tutorial.gone = true;
  run.elapsed += dt;
  run.progress = clamp(run.distance / SPECS.finish, 0, 1);
  run.speed = Math.min(SPECS.maxSpeed, SPECS.startSpeed + run.progress * SPECS.speedGain);
  run.drift = SPECS.startDrift + run.progress * SPECS.driftGain;
  run.distance += run.speed * dt;
  run.progress = clamp(run.distance / SPECS.finish, 0, 1);
  run.score += Math.round(run.speed * dt * SPECS.scorePerMetre * scoreFactor(run));

  if (!run.kitchenWarned && run.distance >= SPECS.kitchenWarn) {
    run.kitchenWarned = true;
    setBanner(run, 'KITCHEN AHEAD', 'Steady now · ovens and knives', '#f0a15a', 2.6);
    run.particles.halo(640, 420, '#f0a15a', 46);
    if (sound) sound.cue('stage');
  }
  if (run.sceneIndex < SCENES.length - 1 && run.distance >= SCENES[run.sceneIndex + 1].from) {
    run.sceneIndex += 1;
    run.scene = SCENES[run.sceneIndex];
    setBanner(run, run.scene.name, run.scene.note, run.scene.accent, 2.4);
    run.particles.grainBurst(640, 420, 20);
    if (sound) sound.cue('stage');
  }

  const events = [];
  events.pickups = [];
  events.near = [];
  events.smashes = [];
  events.hits = [];
  moveBird(run.bird, controls, run, dt);
  moveFarmer(run.farmer, run.bird, run, dt, events);
  moveProps(run.props, run.bird, run, dt, events);
  handlePickups(run, events, sound);

  const seen = run.farmer.sight > 0.2 && run.farmer.state === 'chase';
  run.spotted = clamp(run.spotted + (seen ? 1.9 : -0.95) * dt, 0, 1.3);
  run.pressure = Math.max(0, run.pressure - dt);
  if (run.spotted > 0.55 && !run.wasSpotted) {
    run.wasSpotted = true;
    setBanner(run, 'SPOTTED!', 'The farmer is coming', '#ef8f9e', 1.5);
    if (sound) sound.cue('spot');
  } else if (run.spotted < 0.2) {
    run.wasSpotted = false;
  }
  if (events.includes('heartbeat') && sound) sound.cue('heartbeat');
  if (events.includes('corner') && sound) sound.cue('corner');

  updateTimers(run, dt, sound);
  run.particles.move(dt);

  if (run.distance >= SPECS.finish) finishRun(run, 'escaped', sound);
}
