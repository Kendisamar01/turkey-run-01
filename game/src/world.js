import { HUES, RECORD_KEY, SCENES, SPECS, clamp, streakFactor } from './config.js';
import { makeRandom } from './random.js';
import { createParticles } from './particles.js';
import { makeBird, resetBird, moveBird } from './turkey-motion.js';
import { makeFarmer, resetFarmer, moveFarmer } from './farmer-ai.js';
import { makeProps, resetProps, moveProps } from './hazards.js';
import { makeFrenzy, feedFrenzy, igniteFrenzy, tickFrenzy } from './frenzy.js';
import { makeSoar, feedSoar, igniteSoar, tickSoar } from './soar.js';
import { makeRush, igniteRush, tickRush } from './rush.js';
import { makeCackle, feedCackle, igniteCackle, tickCackle } from './cackle.js';
import { createGravyGlide, resetGravyGlide, countGravyCombo, settleGravyGlide } from './gravy-glide.js';
import { createFeatherFan, resetFeatherFan, countFanSmash, settleFeatherFan } from './feather-fan.js';
import { createHuskSpin, resetHuskSpin } from './husk-spin.js';
import { createVolley, resetVolley, feedVolley, advanceVolley, settleVolley } from './cranberry-volley.js';
import {
  createHarvestFeast, resetHarvestFeast, feedHarvestFeast,
  advanceHarvestFeast, countFeastSweep, settleHarvestFeast
} from './harvest-feast.js';
import { createRally, resetRally, feedRally, settleRally } from './gobble-rally.js';

const readBest = () => {
  try {
    const value = Number(globalThis.localStorage?.getItem(RECORD_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
};

export function commitRecord(run) {
  run.best = Math.max(run.best, Math.round(run.score));
  try {
    globalThis.localStorage?.setItem(RECORD_KEY, String(run.best));
  } catch {
    return;
  }
}

export function setBanner(run, title, note, tint, span) {
  run.banner = { title, note, tint, left: span, span, age: 0 };
}

function freshState(run, seed) {
  run.seed = seed;
  run.random = makeRandom(seed);
  run.screen = 'play';
  run.result = '';
  run.clock = 0;
  run.worldX = 0;
  run.distance = 0;
  run.progress = 0;
  run.score = 0;
  run.elapsed = 0;
  run.lives = 4;
  run.speed = SPECS.startSpeed;
  run.drift = SPECS.startDrift;
  run.sceneIndex = 0;
  run.scene = SCENES[0];
  run.spotted = 0;
  run.nearCover = false;
  run.smashes = 0;
  run.corns = 0;
  run.dodges = 0;
  run.sneaks = 0;
  run.sneakTimer = 0;
  run.flash = 0;
  run.hitFlash = 0;
  run.shake = 0;
  run.freeze = 0;
  run.scorePop = 0;
  run.intro = SPECS.intro;
  run.kitchenWarned = false;
  run.decoys.length = 0;
  run.particles.particles.length = 0;
  run.particles.trails.length = 0;
  run.effects = { burst: 0, ring: 0, ringColor: HUES.cream, wash: 0, washColor: HUES.cream };
  run.power.golden = 0;
  run.power.lureCooldown = 0;
  run.tutorial.used = {};
  run.tutorial.gone = false;
  run.tutorial.time = 0;
  Object.assign(run.streak, { count: 0, peak: 0, left: 0, mult: 1, pulse: 0, note: '' });
  run.popups.length = 0;
  run.banner = null;
  resetBird(run.bird);
  resetFarmer(run.farmer);
  run.schedule = resetProps(run.props, run.random);
  Object.assign(run.frenzy, makeFrenzy());
  Object.assign(run.soar, makeSoar());
  Object.assign(run.rush, makeRush());
  Object.assign(run.cackle, makeCackle());
  resetGravyGlide(run.glide, run);
  resetFeatherFan(run.fan, run);
  resetHuskSpin(run.spin);
  resetVolley(run.volley);
  resetHarvestFeast(run.feast);
  resetRally(run.rally, run);
}

export function makeRun(seed) {
  const random = makeRandom(seed);
  const run = {
    seed,
    random,
    screen: 'title',
    staged: false,
    best: readBest(),
    decoys: [],
    particles: createParticles(random),
    effects: { burst: 0, ring: 0, ringColor: HUES.cream, wash: 0, washColor: HUES.cream },
    power: { golden: 0, lureCooldown: 0 },
    tutorial: { used: {}, gone: false, time: 0 },
    streak: { count: 0, peak: 0, left: 0, mult: 1, pulse: 0, note: '' },
    popups: [],
    banner: null,
    bird: makeBird(),
    farmer: makeFarmer(),
    props: makeProps(),
    schedule: null,
    frenzy: makeFrenzy(),
    soar: makeSoar(),
    rush: makeRush(),
    cackle: makeCackle(),
    glide: createGravyGlide(),
    fan: createFeatherFan(),
    spin: createHuskSpin(),
    volley: createVolley(),
    feast: createHarvestFeast(),
    rally: createRally()
  };
  freshState(run, seed);
  run.screen = 'title';
  return run;
}

export function restartRun(run, seed) {
  freshState(run, seed);
  setBanner(run, 'GO!', 'Gobble corn · dodge the farmer · press U to rally', HUES.goldLight, 2.4);
}

export function scoreFactor(run) {
  return run.streak.mult *
    (run.power.golden > 0 ? 2 : 1) *
    (run.frenzy.active > 0 ? 3 : 1) *
    (run.rush.active > 0 ? 1.8 : 1) *
    (run.cackle.active > 0 ? 2.4 : 1) *
    (run.fan.active > 0 ? 2.2 : 1) *
    (run.volley.active > 0 ? 1.6 : 1) *
    (run.feast.active > 0 ? 2.6 : 1) *
    (run.rally.active > 0 ? 2.8 : 1);
}

export function award(run, base, label, tint, x, y) {
  const gained = base * scoreFactor(run);
  run.score += gained;
  run.scorePop = 1;
  if (label) {
    run.popups.push({ text: `${label}${Math.round(gained)}`, tint: tint || HUES.cream, x, y, life: 0.95, span: 0.95 });
    if (run.popups.length > 26) run.popups.splice(0, run.popups.length - 26);
  }
  return gained;
}

export function growStreak(run, amount, note) {
  run.streak.count = Math.min(SPECS.streakCap, run.streak.count + amount);
  run.streak.peak = Math.max(run.streak.peak, run.streak.count);
  run.streak.left = SPECS.streakWindow;
  run.streak.mult = streakFactor(run.streak.count);
  run.streak.pulse = 1;
  if (note) run.streak.note = note;
}

export function dropStreak(run) {
  run.streak.count = 0;
  run.streak.left = 0;
  run.streak.mult = 1;
  run.streak.pulse = 0;
  run.streak.note = '';
}

const teach = (run, key) => {
  if (run.tutorial.used[key]) return;
  run.tutorial.used[key] = true;
  run.tutorial.time = 1.4;
};

function spawnDecoy(run) {
  return {
    x: run.bird.x - 24,
    y: run.bird.groundY,
    born: run.elapsed,
    life: SPECS.decoyLife,
    sway: run.random.between(0, 6),
    used: false
  };
}

function handleTaps(run, controls, sound) {
  const lureTap = controls.take('lure');
  if (lureTap && run.power.lureCooldown <= 0 && run.decoys.length < SPECS.decoyMax) {
    run.decoys.push(spawnDecoy(run));
    run.power.lureCooldown = SPECS.decoyCooldown;
    teach(run, 'decoy');
    sound?.cue('lure');
  }

  if (controls.take('frenzy') && igniteFrenzy(run.frenzy, sound)) {
    run.farmer.stun = Math.max(run.farmer.stun, 0.9);
    run.spotted = Math.max(0, run.spotted - 0.45);
    growStreak(run, 2, 'FRENZY');
    run.particles.burst(22, run.bird.x, run.bird.y, 'spark', [HUES.goldLight, HUES.gold]);
    run.particles.ring(run.bird.x, run.bird.y, HUES.goldLight, 20);
    run.shake = Math.max(run.shake, 1.1);
    run.flash = Math.max(run.flash, 0.34);
    setBanner(run, 'GOBBLE FRENZY!', 'Triple points · farmer stunned', HUES.goldLight, 1.8);
    teach(run, 'frenzy');
  }

  if (controls.take('soar') && igniteSoar(run.soar, sound)) {
    run.bird.veiled = false;
    run.bird.veil = 0;
    run.bird.grace = Math.max(run.bird.grace, run.soar.grace);
    run.particles.wash(run.bird.x, run.bird.y, HUES.rose, 18);
    setBanner(run, 'CIDER SOAR!', 'Fly above the hazard lane', HUES.rose, 1.7);
    teach(run, 'soar');
  }

  if (controls.take('cackle') && igniteCackle(run.cackle, sound)) {
    run.farmer.confused = Math.max(run.farmer.confused, SPECS.cackleTime);
    run.farmer.confuse = run.farmer.confused;
    run.spotted = 0;
    growStreak(run, 3, 'CACKLE BLAST');
    run.particles.burst(28, run.bird.x, run.bird.y, 'spark', [HUES.cream, HUES.goldLight]);
    run.shake = Math.max(run.shake, 1.2);
    run.flash = Math.max(run.flash, 0.4);
    setBanner(run, 'CACKLE BLAST!', 'Hazards ahead turn into points', HUES.cream, 1.8);
    teach(run, 'cackle');
  }
}

function hurt(run, sound, reason) {
  if (run.bird.grace > 0 || run.bird.guard > 0) {
    if (run.bird.guard > 0) {
      run.bird.guard = 0;
      run.bird.guardFlash = SPECS.guardFlash;
      run.bird.grace = Math.max(run.bird.grace, 1.2);
      run.spotted = Math.max(0, run.spotted - 1.5);
      run.farmer.stun = Math.max(run.farmer.stun, 0.95);
      run.flash = Math.max(run.flash, 0.38);
      run.shake = Math.max(run.shake, 1);
      run.effects.ring = 1;
      run.effects.ringColor = HUES.shield;
      run.particles.ring(run.bird.x, run.bird.y, HUES.shield, 20);
      run.popups.push({ text: 'SHIELD SAVED YOU', tint: HUES.shield, x: run.bird.x, y: run.bird.y - 50, life: 1, span: 1 });
      sound?.cue('guard');
    }
    return;
  }
  run.lives -= 1;
  run.bird.veiled = false;
  run.bird.veil = 0;
  run.bird.grace = SPECS.grace;
  run.spotted = Math.max(run.spotted, 1.6);
  run.flash = Math.max(run.flash, 0.72);
  run.hitFlash = Math.max(run.hitFlash, 0.45);
  run.shake = Math.max(run.shake, 1.3);
  run.freeze = SPECS.freeze;
  dropStreak(run);
  run.particles.burst(16, run.bird.x, run.bird.y, 'leaf', [HUES.feather, HUES.featherLight]);
  setBanner(run, 'OUCH!', reason ? `Watch out for ${reason}` : 'That was close', HUES.bad, 1.1);
  sound?.cue('hit');
  if (run.lives <= 0) finishRun(run, reason || 'caught', sound);
}

function feedAll(run, amount, sound) {
  feedFrenzy(run.frenzy, amount, sound);
  feedSoar(run.soar, amount, sound);
  feedCackle(run.cackle, amount, sound);
  feedVolley(run.volley, amount, sound);
  feedHarvestFeast(run.feast, amount, sound);
  feedRally(run.rally, amount, sound);
}

function handlePickups(run, events, sound) {
  for (const item of events.pickups) {
    if (item.type === 'corn') {
      award(run, 195, 'CORN +', HUES.goldLight, item.x, item.y - 18);
      run.corns += 1;
      growStreak(run, 1);
      feedAll(run, item.swept ? 9 : 11, sound);
      sound?.cue(item.swept ? 'feastPick' : 'corn');
    } else if (item.type === 'goldencorn') {
      award(run, 230, 'GOLDEN +', HUES.goldLight, item.x, item.y - 18);
      run.corns += 1;
      run.power.golden = 7.2;
      growStreak(run, 2, 'GOLDEN STREAK');
      feedAll(run, item.swept ? 15 : 18, sound);
      run.particles.burst(18, item.x, item.y, 'spark', [HUES.goldLight, HUES.gold]);
      sound?.cue('golden');
    } else if (item.type === 'shield') {
      award(run, 175, 'SHIELD!', HUES.shield, item.x, item.y - 18);
      run.bird.guard = 1;
      growStreak(run, 2);
      feedAll(run, 14, sound);
      run.particles.ring(item.x, item.y, HUES.shield, 16);
      sound?.cue('shield');
    } else if (item.type === 'flask') {
      award(run, 120, 'CIDER +', HUES.cider, item.x, item.y - 18);
      growStreak(run, 1);
      feedSoar(run.soar, 46, sound);
      feedCackle(run.cackle, 14, sound);
      feedVolley(run.volley, 12, sound);
      feedHarvestFeast(run.feast, 12, sound);
      feedRally(run.rally, 18, sound);
      run.particles.wash(item.x, item.y, HUES.cider, 12);
      sound?.cue('flask');
    } else if (item.type === 'pepper') {
      award(run, 160, 'CHILI RUSH!', HUES.pepper, item.x, item.y - 18);
      if (igniteRush(run.rush, sound)) {
        run.bird.grace = Math.max(run.bird.grace, 0.6);
        run.farmer.stun = Math.max(run.farmer.stun, 0.55);
        growStreak(run, 2, 'CHILI RUSH');
        run.particles.burst(20, item.x, item.y, 'spark', [HUES.pepper, HUES.gold]);
        run.shake = Math.max(run.shake, 0.8);
        teach(run, 'rush');
      }
      feedVolley(run.volley, 14, sound);
      feedHarvestFeast(run.feast, 16, sound);
      feedRally(run.rally, 20, sound);
    }
    countGravyCombo(run.glide, run);
  }

  for (const item of events.feastSweeps) {
    countFeastSweep(run.feast, run, sound, item.x, item.y);
    growStreak(run, 1, 'FEAST GATHER');
  }

  for (const item of events.near) {
    award(run, 130, 'CLOSE!', HUES.cream, item.x, item.y - 14);
    run.dodges += 1;
    growStreak(run, 1);
    feedAll(run, 8, sound);
    run.particles.wash(item.x, item.y, HUES.creamDim, 7);
    sound?.cue('near');
    countGravyCombo(run.glide, run);
  }

  for (const item of events.smashes) {
    award(run, 150, 'SMASH +', HUES.goldLight, item.x, item.y - 20);
    run.smashes += 1;
    growStreak(run, 1, run.rush.active > 0 ? 'RUSH SMASH' : run.cackle.active > 0 ? 'CACKLE SMASH' : '');
    feedVolley(run.volley, 16, sound);
    feedHarvestFeast(run.feast, 12, sound);
    feedRally(run.rally, 16, sound);
    run.particles.burst(14, item.x, item.y, 'spark', [HUES.goldLight, HUES.gold]);
    run.shake = Math.max(run.shake, 0.5);
    countFanSmash(run.fan, run, sound);
    countGravyCombo(run.glide, run);
    sound?.cue('smash');
  }

  let harmed = false;
  for (const item of events.hits) {
    if (harmed) continue;
    harmed = true;
    hurt(run, sound, item.type);
  }
  if (!harmed && events.includes('caught')) hurt(run, sound, 'caught');
}

function updateTimers(run, dt, sound) {
  run.clock += dt;
  run.elapsed += dt;
  run.power.golden = Math.max(0, run.power.golden - dt);
  run.power.lureCooldown = Math.max(0, run.power.lureCooldown - dt);
  run.scorePop = Math.max(0, run.scorePop - dt * 2.6);
  run.flash = Math.max(0, run.flash - dt * 2.4);
  run.hitFlash = Math.max(0, run.hitFlash - dt * 2.6);
  run.shake = Math.max(0, run.shake - dt * 3.1);
  run.intro = Math.max(0, run.intro - dt);
  run.tutorial.time = Math.max(0, run.tutorial.time - dt);
  run.streak.pulse = Math.max(0, run.streak.pulse - dt * 1.8);
  run.effects.burst = Math.max(0, run.effects.burst - dt * 2.8);
  run.effects.ring = Math.max(0, run.effects.ring - dt * 2.2);
  run.effects.wash = Math.max(0, run.effects.wash - dt * 2.4);
  run.spotted = Math.max(0, run.spotted - dt * (run.bird.veiled ? 0.45 : 0.2));
  if (run.streak.left > 0) {
    run.streak.left = Math.max(0, run.streak.left - dt);
    if (run.streak.left <= 0) dropStreak(run);
  }

  if (run.bird.veiled && run.nearCover) {
    run.sneakTimer += dt;
    if (run.sneakTimer >= SPECS.sneakTick) {
      run.sneakTimer -= SPECS.sneakTick;
      run.sneaks += 1;
      award(run, SPECS.sneakScore, 'SNEAK +', HUES.moss, run.bird.x, run.bird.y - 46);
      growStreak(run, 1, 'SNEAK STREAK');
      feedAll(run, 5, sound);
      run.tutorial.used.sneak = true;
      sound?.cue('sneak');
    }
  } else {
    run.sneakTimer = 0;
  }

  tickFrenzy(run.frenzy, dt);
  tickSoar(run.soar, dt);
  tickRush(run.rush, dt);
  tickCackle(run.cackle, dt);
  if (run.cackle.active > 0 && run.streak.count >= 6) feedCackle(run.cackle, 3 * dt, sound);

  for (let index = run.decoys.length - 1; index >= 0; index -= 1) {
    const decoy = run.decoys[index];
    if (run.elapsed - decoy.born > decoy.life) run.decoys.splice(index, 1);
  }
  for (let index = run.popups.length - 1; index >= 0; index -= 1) {
    const popup = run.popups[index];
    popup.life -= dt;
    if (popup.life <= 0) run.popups.splice(index, 1);
  }
  if (run.banner) {
    run.banner.age += dt;
    run.banner.left -= dt;
    if (run.banner.left <= 0) run.banner = null;
  }
  run.particles.update(dt);
}

export function finishRun(run, result, sound) {
  if (run.screen !== 'play') return;
  run.result = result;
  if (result === 'escaped') {
    settleFeatherFan(run.fan, run);
    settleGravyGlide(run.glide, run);
    settleVolley(run.volley, run);
    settleHarvestFeast(run.feast, run);
    settleRally(run.rally, run);
    run.score += run.lives * 560 +
      run.streak.peak * 135 +
      run.frenzy.uses * 280 +
      run.soar.uses * 320 +
      run.rush.uses * 200 +
      run.cackle.uses * 340 +
      run.fan.uses * 420 +
      run.fan.peak * 140 +
      run.volley.uses * 360 +
      run.feast.uses * 430 +
      run.feast.peak * 210 +
      run.rally.peak * 260 +
      run.rally.rescued * 140 +
      run.sneaks * 120 +
      run.smashes * 90;
    setBanner(run, 'FREEDOM!', 'You made it past the table', HUES.goldLight, 3.4);
    sound?.cue('escape');
  } else {
    setBanner(run, 'CAUGHT!', 'The farmer got you this time', HUES.bad, 2.8);
    sound?.cue('caught');
  }
  run.screen = 'end';
  commitRecord(run);
}

export function updateWorld(run, controls, dt, sound) {
  if (run.screen !== 'play') return;
  if (run.freeze > 0) {
    run.freeze = Math.max(0, run.freeze - dt);
    run.particles.update(dt);
    return;
  }

  handleTaps(run, controls, sound);

  const events = [];
  events.pickups = [];
  events.near = [];
  events.smashes = [];
  events.hits = [];
  events.feastSweeps = [];

  moveBird(run.bird, controls, run, dt, sound);
  if (controls.isDown('left') || controls.isDown('right') || controls.isDown('up') || controls.isDown('down')) teach(run, 'move');
  moveFarmer(run.farmer, run.bird, run, dt, events, sound);
  moveProps(run.props, run.bird, run, dt, events);
  advanceVolley(run, run.volley, controls, dt, sound);
  advanceHarvestFeast(run, run.feast, controls, dt, sound);

  run.farmer.confuse = run.farmer.confused;
  run.spotted = Math.max(run.spotted, run.farmer.pressure, run.farmer.spotted ? 1 : 0);

  for (const event of events) {
    if (event === 'lureSpotted') {
      run.particles.ring(run.farmer.x, run.farmer.y, HUES.gold, 14);
      sound?.cue('lure');
    } else if (event === 'lunge') {
      run.shake = Math.max(run.shake, 0.5);
      sound?.cue('spot');
    } else if (event === 'corner') {
      setBanner(run, 'CORNERED!', 'Dash or drop a decoy', HUES.bad, 1.2);
      sound?.cue('corner');
    } else if (event === 'heartbeat') {
      sound?.cue('heartbeat');
    } else if (event === 'wave') {
      award(run, 120, 'WAVE +', HUES.creamDim, run.bird.x + 220, 330);
    }
  }

  handlePickups(run, events, sound);

  run.progress = clamp(run.distance / SPECS.finish, 0, 1);
  const ramp = run.progress * (0.78 + 0.22 * run.progress);
  run.speed = Math.min(SPECS.maxSpeed, SPECS.startSpeed + SPECS.speedGain * ramp);
  run.drift = SPECS.startDrift + SPECS.driftGain * run.progress;
  run.distance += run.speed * dt;
  run.score += run.speed * dt * SPECS.scorePerMetre * scoreFactor(run);

  if (!run.kitchenWarned && run.distance >= SPECS.kitchenWarn) {
    run.kitchenWarned = true;
    setBanner(run, 'KITCHEN AHEAD', 'Steady now · ovens and knives', HUES.amber, 2.6);
    run.effects.ring = 1;
    run.effects.ringColor = HUES.amber;
    sound?.cue('stage');
  }

  const next = SCENES[run.sceneIndex + 1];
  if (next && run.distance >= next.from) {
    run.sceneIndex += 1;
    run.scene = SCENES[run.sceneIndex];
    setBanner(run, run.scene.name, run.scene.note, run.scene.accent, 2.4);
    run.particles.burst(18, run.bird.x, run.bird.y, 'spark', [HUES.goldLight, HUES.wheat]);
    sound?.cue('stage');
  }

  if (run.frenzy.active > 0 || run.rush.active > 0 || run.cackle.active > 0 ||
    run.glide.active > 0 || run.fan.active > 0 || run.volley.active > 0 ||
    run.feast.active > 0 || run.rally.active > 0) {
    run.spotted = Math.max(0, run.spotted - dt * 0.12);
  }

  updateTimers(run, dt, sound);

  if (run.distance >= SPECS.finish) finishRun(run, 'escaped', sound);
}
