import { ACTS, INK, RECORD_KEY, STAGE, TUNE, actFor, actNumber, clamp, ramp, smooth01 } from './config.js';
import { makeDice } from './random.js';
import { approach } from './easing.js';
import { makeParticles } from './particles.js';
import {
  describeMeters, feedMeters, fillMeter, ignite, makeMeters,
  resetMeters, running, stageMeter, tickMeters
} from './powers.js';
import {
  award, buildChain, cascadeShare, freshCascade, freshChain,
  scoringFactor, shatterChain, tickScoring
} from './scoring.js';
import { farmerSafe, updateFarmer } from './farmer.js';

const LESSONS = [
  { key: 'move', text: 'ARROWS / WASD  —  run' },
  { key: 'hide', text: 'SPACE  —  hide in the hay' },
  { key: 'dash', text: 'SHIFT  —  dodge the grab' },
  { key: 'decoy', text: 'F  —  drop a decoy' },
  { key: 'gust', text: 'B  —  autumn gust' },
  { key: 'halo', text: 'H  —  molasses time' },
  { key: 'frenzy', text: 'G  —  gobble frenzy' },
  { key: 'soar', text: 'X  —  cider soar' },
  { key: 'cackle', text: 'V  —  cackle blast' },
  { key: 'spin', text: 'T  —  husk spin' },
  { key: 'glide', text: 'N  —  gravy glide' },
  { key: 'fan', text: 'K  —  feather fan' },
  { key: 'volley', text: 'Z  —  cranberry volley' },
  { key: 'feast', text: 'Y  —  harvest feast' },
  { key: 'rally', text: 'U  —  gobble rally' }
];

const POWER_ACTIONS = {
  frenzy: 'frenzy', soar: 'soar', cackle: 'cackle', spin: 'spin',
  glide: 'glide', fan: 'fan', volley: 'volley', feast: 'feast',
  rally: 'rally', gust: 'gust', halo: 'halo'
};

const HAZARDS = new Set(['knife', 'pan', 'oven', 'steam', 'roller', 'rake', 'pie']);
const TREATS = new Set(['corn', 'golden', 'shield', 'cider', 'chili']);
const COVER = new Set(['hay', 'barrel']);

function readBest() {
  try {
    const value = Number(globalThis.localStorage?.getItem(RECORD_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function freshBird() {
  return {
    x: 418, y: 520, baseY: 520,
    vx: 0, vy: 0, lean: 0, squash: 1,
    wing: 0, bob: 0, stride: 0, lift: 0,
    hidden: false, veil: 0, veilWait: 0,
    burst: 0, dodge: 0, burstWait: 0,
    mercy: 0, shield: 0, shieldGlow: 0
  };
}

function freshFarmer() {
  return {
    x: 146, y: 548, goalY: 520, mood: 'patrol',
    stun: 0, confuse: 0, lunge: 0, wait: 5, net: 0, lean: 0
  };
}

function freshState(seed) {
  const safeSeed = Number(seed) || 1;
  return {
    seed: safeSeed,
    dice: makeDice(safeSeed),
    fx: makeParticles(makeDice(safeSeed + 733)),
    mode: 'title',
    outcome: '',
    staged: false,
    clock: 0,
    distance: 0,
    progress: 0,
    pace: TUNE.beginPace,
    score: 0,
    best: readBest(),
    lives: 4,
    act: ACTS[0],
    actIndex: 0,
    intro: TUNE.introTime,
    warned: false,
    alert: 0,
    sneakClock: 0,
    sneaks: 0,
    smashes: 0,
    corns: 0,
    dodges: 0,
    cover: false,
    golden: 0,
    chili: { active: 0, span: 2.5, uses: 0, flare: 0 },
    lureWait: 0,
    spawnTimer: 0.34,
    scorePulse: 0,
    flash: 0,
    bruise: 0,
    shake: 0,
    freeze: 0,
    bird: freshBird(),
    farmer: freshFarmer(),
    props: [],
    decoys: [],
    meters: makeMeters(),
    chain: freshChain(),
    cascade: freshCascade(),
    pops: [],
    banner: null,
    coach: { seen: {}, time: 0, hint: LESSONS[0].text, index: 0, done: false }
  };
}

export function makeRun(seed) {
  return freshState(seed);
}

export function restartRun(state, seed) {
  Object.assign(state, freshState(seed));
  state.mode = 'play';
  showBanner(state, 'GO!', 'Gobble corn · dodge the farmer · press H to slow time', INK.syrupLight, 2.4);
}

export function showBanner(state, title, note, tint, span) {
  state.banner = { title, note, tint, left: span, span, age: 0 };
}

export function teach(state, key) {
  if (state.coach.seen[key]) return;
  state.coach.seen[key] = true;
  state.coach.time = 1.7;
}

function addProp(state, kind, x, y, extra) {
  const item = {
    kind, x, y,
    vx: 0,
    phase: state.dice.angle(),
    cycle: state.dice.between(0.9, 1.22),
    size: state.dice.between(0.9, 1.1),
    lit: true,
    used: false,
    smashed: false
  };
  if (extra) Object.assign(item, extra);
  state.props.push(item);
  return item;
}

export function seedProps(state, entries) {
  state.props.length = 0;
  for (const entry of entries) addProp(state, entry[0], entry[1], entry[2], entry[3]);
}

function spawnProp(state) {
  const warmth = ramp(state.distance, 80, 820);
  const timer = smooth01(ramp(state.distance, 0, STAGE.goal));
  state.spawnTimer = state.dice.between(TUNE.spawnStart, TUNE.spawnStart + TUNE.spawnJitter) - TUNE.spawnEnd * 0.42 - timer * 0.12;
  const x = state.dice.between(1230, 1410);
  const y = state.dice.between(346, 652);
  const roll = state.dice.unit();

  if (state.distance > TUNE.firstOven && roll < 0.08 + warmth * 0.07) {
    addProp(state, 'oven', x, 592, { cycle: state.dice.between(0.95, 1.18) });
  } else if (state.distance > TUNE.firstSteam && roll < 0.18 + warmth * 0.08) {
    addProp(state, 'steam', x, 648, { phase: state.dice.between(0, 3) });
  } else if (state.distance > TUNE.firstRoller && roll < 0.26 + warmth * 0.06) {
    addProp(state, 'roller', x, 636, { vx: -state.dice.between(42, 78) });
  } else if (state.distance > TUNE.firstKnife && roll < 0.40 + warmth * 0.08) {
    addProp(state, state.dice.choice(['knife', 'pan']), x, y, { cycle: state.dice.between(0.82, 1.4) });
  } else if (state.distance > 178 && roll < 0.49 + warmth * 0.04) {
    addProp(state, state.dice.choice(['rake', 'pie']), x, y);
  } else if (state.distance > TUNE.firstCider && roll < 0.56) {
    addProp(state, 'cider', x, y);
  } else if (state.distance > TUNE.firstChili && roll < 0.63) {
    addProp(state, 'chili', x, y);
  } else if (roll < 0.72) {
    addProp(state, state.dice.choice(['hay', 'barrel']), x, 610);
  } else if (roll < 0.79) {
    addProp(state, 'shield', x, y);
  } else if (roll < 0.89) {
    addProp(state, 'golden', x, y);
  } else {
    addProp(state, 'corn', x, y);
  }
}

function cascadeBurst(state, audio) {
  audio?.cue('cascade');
  const bird = state.bird;
  state.fx.halo(bird.x, bird.y, INK.syrupLight, 30);
  state.fx.spark(bird.x, bird.y, [INK.syrupLight, INK.butter, INK.parchment], 34, 250);
  state.shake = Math.max(state.shake, 1.2);
  state.flash = Math.max(state.flash, 0.35);
  showBanner(state, 'HARVEST CASCADE!', 'x2.2 points · syrup shockwave clears the lane', INK.syrupLight, 2.2);
  award(state, 480, 'CASCADE +', INK.syrupLight, bird.x, bird.y - 60, state.meters);
  for (const item of state.props) {
    if (!HAZARDS.has(item.kind) || item.used || item.smashed) continue;
    if (item.x > bird.x - 30 && item.x < bird.x + 280 && Math.abs(item.y - bird.y) < 190) smashItem(state, item, audio, 'SYRUP POP');
  }
}

function chainUp(state, amount, note, audio) {
  if (buildChain(state, amount, note)) cascadeBurst(state, audio);
}

function feedEverything(state, event, amount) {
  feedMeters(state.meters, event, amount);
  feedMeters(state.meters, 'near', amount * 0.25);
}

function collectItem(state, item, audio) {
  item.used = true;
  const x = item.x;
  const y = item.y - 18;
  if (item.kind === 'corn') {
    award(state, 340, 'CORN +', INK.syrupLight, x, y, state.meters);
    state.corns += 1;
    chainUp(state, 1, '', audio);
    feedEverything(state, 'pick', 1);
    state.fx.spark(x, y, [INK.butter, INK.syrupLight], 9, 150);
    audio?.cue('corn');
  } else if (item.kind === 'golden') {
    award(state, 430, 'GOLDEN +', INK.syrupLight, x, y, state.meters);
    state.corns += 1;
    state.golden = 7.4;
    chainUp(state, 2, 'GOLDEN STREAK', audio);
    feedEverything(state, 'pick', 2.2);
    state.fx.spark(x, y, [INK.butter, INK.cream, INK.parchment], 22, 210);
    state.fx.halo(x, y, INK.butter, 19);
    audio?.cue('golden');
  } else if (item.kind === 'shield') {
    award(state, 280, 'SHIELD!', INK.steam, x, y, state.meters);
    state.bird.shield = 1;
    chainUp(state, 2, 'SHIELD', audio);
    feedEverything(state, 'smash', 1.2);
    state.fx.halo(x, y, INK.steam, 22);
    audio?.cue('shield');
  } else if (item.kind === 'cider') {
    award(state, 230, 'CIDER +', INK.cider, x, y, state.meters);
    chainUp(state, 1, '', audio);
    feedMeters(state.meters, 'pick', 4.2);
    state.fx.puff(x, y, INK.cider, 14);
    audio?.cue('cider');
  } else if (item.kind === 'chili') {
    award(state, 300, 'CHILI RUSH!', INK.pepper, x, y, state.meters);
    state.chili.active = 2.5;
    state.chili.span = 2.5;
    state.chili.uses += 1;
    state.chili.flare = 1;
    state.bird.mercy = Math.max(state.bird.mercy, 0.6);
    state.farmer.stun = Math.max(state.farmer.stun, 0.55);
    chainUp(state, 2, 'CHILI RUSH', audio);
    feedEverything(state, 'smash', 1.8);
    state.fx.spark(x, y, [INK.pepper, INK.butter], 24, 230);
    state.shake = Math.max(state.shake, 0.9);
    audio?.cue('pepper');
    teach(state, 'chili');
  }
}

function smashItem(state, item, audio, label) {
  if (item.used || item.smashed) return;
  item.smashed = true;
  award(state, 280, label || 'SMASH +', INK.syrupLight, item.x, item.y - 16, state.meters);
  state.smashes += 1;
  chainUp(state, 1, label || 'SMASH', audio);
  feedEverything(state, 'smash', 1);
  state.fx.spark(item.x, item.y, [INK.parchment, INK.butter, INK.cream], 17, 200);
  state.shake = Math.max(state.shake, 0.6);
  audio?.cue('smash');
}

function closeCall(state, item, audio) {
  if (item.used) return;
  item.used = true;
  award(state, 250, 'CLOSE!', INK.parchment, item.x, item.y - 12, state.meters);
  state.dodges += 1;
  chainUp(state, 1, 'CLOSE CALL', audio);
  feedEverything(state, 'near', 1);
  state.fx.puff(item.x, item.y, INK.faded, 9);
  audio?.cue('near');
}

function hurtBird(state, audio, cause) {
  const bird = state.bird;
  if (bird.mercy > 0) return;
  if (bird.shield > 0) {
    bird.shield = 0;
    bird.shieldGlow = TUNE.shieldFlash;
    bird.mercy = 1.2;
    state.alert = Math.max(0, state.alert - 1.4);
    state.farmer.stun = Math.max(state.farmer.stun, 0.95);
    state.flash = Math.max(state.flash, 0.3);
    state.shake = Math.max(state.shake, 1);
    state.fx.halo(bird.x, bird.y, INK.steam, 28);
    state.pops.push({ text: 'SHIELD SAVED YOU', tint: INK.steam, x: bird.x, y: bird.y - 50, life: 1, span: 1 });
    audio?.cue('shield');
    return;
  }
  state.lives -= 1;
  bird.hidden = false;
  bird.veil = 0;
  bird.mercy = TUNE.mercyTime;
  state.alert = Math.max(state.alert, 1.6);
  state.flash = Math.max(state.flash, 0.65);
  state.bruise = Math.max(state.bruise, 0.45);
  state.shake = Math.max(state.shake, 1.5);
  state.freeze = TUNE.hitStop;
  shatterChain(state);
  state.fx.spark(bird.x, bird.y, [INK.plume || INK.rust, INK.cream, INK.alarm], 20, 190);
  showBanner(state, 'OUCH!', `Watch out for ${cause || 'the farmer'}`, INK.alarm, 1.15);
  audio?.cue('hit');
  if (state.lives <= 0) finishRun(state, 'caught', audio);
}

function ignitePower(state, name, controls, audio) {
  if (!controls.take(POWER_ACTIONS[name])) return;
  if (!ignite(state.meters, name, audio)) return;
  const bird = state.bird;
  state.fx.spark(bird.x, bird.y, [INK.cream, INK.butter], 28, 230);
  state.fx.halo(bird.x, bird.y, INK.cream, 30);
  state.shake = Math.max(state.shake, 1.15);
  state.flash = Math.max(state.flash, 0.32);
  teach(state, name);

  if (name === 'frenzy') {
    state.farmer.stun = Math.max(state.farmer.stun, 1);
    state.alert = Math.max(0, state.alert - 0.5);
    chainUp(state, 2, 'FRENZY', audio);
    showBanner(state, 'GOBBLE FRENZY!', 'Triple points · farmer stunned', INK.butter, 1.8);
  } else if (name === 'soar') {
    bird.hidden = false;
    bird.veil = 0;
    bird.mercy = Math.max(bird.mercy, 1.2);
    state.fx.puff(bird.x, bird.y, INK.blush, 17);
    showBanner(state, 'CIDER SOAR!', 'Float over the hazard lane', INK.blush, 1.7);
  } else if (name === 'cackle') {
    state.farmer.confuse = Math.max(state.farmer.confuse, 3.1);
    state.farmer.mood = 'confused';
    state.alert = 0;
    chainUp(state, 3, 'CACKLE', audio);
    showBanner(state, 'CACKLE BLAST!', 'Hazards ahead become points', INK.parchment, 1.8);
  } else if (name === 'spin') {
    chainUp(state, 2, 'HUSK SPIN', audio);
    showBanner(state, 'HUSK SPIN!', 'Corn comes to you', INK.wheat, 1.7);
  } else if (name === 'glide') {
    chainUp(state, 2, 'GRAVY GLIDE', audio);
    showBanner(state, 'GRAVY GLIDE!', 'Skim knives for an easy combo', INK.amber, 1.7);
  } else if (name === 'fan') {
    chainUp(state, 2, 'FEATHER FAN', audio);
    showBanner(state, 'FEATHER FAN!', '2.2x points · long reach', INK.parchment, 1.7);
  } else if (name === 'volley') {
    chainUp(state, 2, 'CRANBERRY VOLLEY', audio);
    showBanner(state, 'CRANBERRY VOLLEY!', 'Berries clear the lane', INK.berryLight, 1.7);
  } else if (name === 'feast') {
    chainUp(state, 2, 'HARVEST FEAST', audio);
    showBanner(state, 'HARVEST FEAST!', '2.6x points · gather the harvest', INK.gold, 1.7);
  } else if (name === 'rally') {
    state.farmer.stun = Math.max(state.farmer.stun, 1.6);
    state.farmer.confuse = Math.max(state.farmer.confuse, 1.6);
    chainUp(state, 3, 'GOBBLE RALLY', audio);
    showBanner(state, 'GOBBLE RALLY!', '2.8x points · convoy passage', INK.sky, 2);
  } else if (name === 'gust') {
    chainUp(state, 3, 'GUST', audio);
    showBanner(state, 'AUTUMN GUST!', 'Leaves sweep hazards away', INK.clover, 2);
    for (const item of state.props) {
      if (item.used || item.smashed || item.x < bird.x || item.x > bird.x + 640) continue;
      item.x += 96;
      if (HAZARDS.has(item.kind) && item.kind !== 'oven' && item.kind !== 'steam') smashItem(state, item, audio, 'GUST SMASH');
    }
  } else if (name === 'halo') {
    chainUp(state, 3, 'MOLASSES TIME', audio);
    showBanner(state, 'MOLASSES TIME!', 'The world slows · 3.4x points', INK.syrupLight, 2.2);
    for (const item of state.props) {
      if (!TREATS.has(item.kind) || item.used) continue;
      if (item.x > bird.x - 80 && item.x < bird.x + 240) {
        item.x = bird.x;
        item.y = bird.y;
      }
    }
  }
}

function steerBird(state, controls, delta, audio) {
  const bird = state.bird;
  let axisX = 0;
  let axisY = 0;
  if (controls.held('left')) axisX -= 1;
  if (controls.held('right')) axisX += 1;
  if (controls.held('up')) axisY -= 1;
  if (controls.held('down')) axisY += 1;
  if (axisX || axisY) teach(state, 'move');

  bird.vx = approach(bird.vx, axisX * TUNE.strafe, 11, delta);
  bird.vy = approach(bird.vy, axisY * TUNE.climb, 11, delta);
  bird.x = clamp(bird.x + bird.vx * delta, TUNE.minX, TUNE.maxX);
  bird.baseY = clamp(bird.baseY + bird.vy * delta, TUNE.minY, TUNE.maxY);
  bird.lean = approach(bird.lean, clamp(bird.vx / 520, -1, 1), 8, delta);
  bird.wing += delta * (5.5 + Math.abs(bird.vy) / 120);
  bird.bob += delta * (3.7 + state.pace * 0.2);
  bird.stride += delta * (4 + Math.abs(bird.vy) / 110 + state.pace * 0.18);
  bird.squash = approach(bird.squash, 1 + Math.sin(bird.bob * 2) * 0.035 + bird.burst * 0.08, 9, delta);

  if (controls.take('hide') && bird.veilWait <= 0) {
    bird.hidden = true;
    bird.veil = TUNE.hideTime * (state.cover ? TUNE.hideBoost : 1);
    bird.veilWait = TUNE.hideWait;
    state.alert = Math.max(0, state.alert - 0.55);
    state.fx.puff(bird.x, bird.y, state.cover ? INK.wheat : INK.faded, 12);
    audio?.cue('hide');
    teach(state, 'hide');
  }

  if (controls.take('dash') && bird.burstWait <= 0) {
    bird.burst = TUNE.dashTime;
    bird.dodge = TUNE.dodgeTime;
    bird.mercy = Math.max(bird.mercy, 0.55);
    bird.burstWait = TUNE.dashWait;
    bird.vx += 190;
    state.fx.spark(bird.x, bird.y, [INK.parchment, INK.butter], 19, 210);
    state.shake = Math.max(state.shake, 0.65);
    audio?.cue('dash');
    teach(state, 'dash');
  }

  if (controls.take('lure') && state.lureWait <= 0 && state.decoys.length < TUNE.lureCap) {
    state.decoys.push({ x: bird.x - 20, y: bird.baseY, born: state.clock, life: TUNE.lureLife, sway: state.dice.angle(), used: false });
    state.lureWait = TUNE.lureWait;
    state.fx.puff(bird.x, bird.y, INK.faded, 10);
    audio?.cue('lure');
    teach(state, 'decoy');
  }

  for (const name of Object.keys(POWER_ACTIONS)) ignitePower(state, name, controls, audio);
}

function tickState(state, delta) {
  state.clock += delta;
  state.golden = Math.max(0, state.golden - delta);
  state.lureWait = Math.max(0, state.lureWait - delta);
  state.alert = Math.max(0, state.alert - delta * (state.bird.hidden ? 0.45 : 0.22));
  state.intro = Math.max(0, state.intro - delta);
  state.flash = Math.max(0, state.flash - delta * 2.3);
  state.bruise = Math.max(0, state.bruise - delta * 2.6);
  state.shake = Math.max(0, state.shake - delta * 3.1);
  state.chili.active = Math.max(0, state.chili.active - delta);
  state.chili.flare = Math.max(0, state.chili.flare - delta * 2);
  state.coach.time = Math.max(0, state.coach.time - delta);

  const bird = state.bird;
  bird.veil = Math.max(0, bird.veil - delta);
  bird.veilWait = Math.max(0, bird.veilWait - delta);
  bird.burst = Math.max(0, bird.burst - delta);
  bird.dodge = Math.max(0, bird.dodge - delta);
  bird.burstWait = Math.max(0, bird.burstWait - delta);
  bird.mercy = Math.max(0, bird.mercy - delta);
  bird.shieldGlow = Math.max(0, bird.shieldGlow - delta);
  if (bird.veil <= 0) bird.hidden = false;

  tickMeters(state.meters, delta);
  tickScoring(state, delta);
  for (let i = state.decoys.length - 1; i >= 0; i -= 1) {
    if (state.clock - state.decoys[i].born > state.decoys[i].life) state.decoys.splice(i, 1);
  }
  if (state.banner) {
    state.banner.age += delta;
    state.banner.left -= delta;
    if (state.banner.left <= 0) state.banner = null;
  }
  state.fx.advance(delta);
}

function updateChapter(state, audio) {
  const chapter = actNumber(state.distance);
  if (chapter > state.actIndex) {
    state.actIndex = chapter;
    state.act = actFor(state.distance);
    showBanner(state, state.act.name, state.act.hint, INK.butter, 2.6);
    state.flash = Math.max(state.flash, 0.25);
    state.shake = Math.max(state.shake, 0.8);
    state.fx.spark(state.bird.x, state.bird.y, [INK.leaf, INK.wheat, INK.butter], 26, 180);
    audio?.cue('stage');
  }
  if (!state.warned && state.distance > TUNE.kitchenWarning && state.actIndex < 2) {
    state.warned = true;
    showBanner(state, 'KITCHEN AHEAD!', 'Ovens and carving knives coming up', INK.flame, 2.4);
  }
}

function moveItems(state, delta, audio) {
  const bird = state.bird;
  const flow = delta * (running(state.meters, 'halo') ? 0.32 : 1);
  const safe = farmerSafe(state) || running(state.meters, 'glide') || running(state.meters, 'cascade') || bird.mercy > 0 || bird.burst > 0 || state.cascade.active > 0;

  for (let i = state.props.length - 1; i >= 0; i -= 1) {
    const item = state.props[i];
    item.x -= (state.pace + item.vx) * flow;
    if (running(state.meters, 'gust') && item.x > bird.x && item.x < bird.x + 600) item.x += 205 * flow;

    const magnetHalo = running(state.meters, 'halo') && TREATS.has(item.kind) && Math.abs(item.x - bird.x) < 300 && Math.abs(item.y - bird.y) < 220;
    const magnetSpin = running(state.meters, 'spin') && TREATS.has(item.kind) && Math.abs(item.x - bird.x) < 240 && Math.abs(item.y - bird.y) < 200;
    if (magnetHalo || magnetSpin) {
      item.x = approach(item.x, bird.x, magnetHalo ? 3.4 : 3, flow);
      item.y = approach(item.y, bird.y, magnetHalo ? 3.4 : 3, flow);
    }

    if (item.x < -80) {
      state.props.splice(i, 1);
      continue;
    }
    if (item.used || item.smashed) continue;

    const dx = item.x - bird.x;
    if (dx < -90 || dx > 520) continue;
    const band = item.kind === 'oven' || item.kind === 'steam' ? 92 : 56;
    const dy = Math.abs(item.y - (bird.y + bird.lift));

    if (HAZARDS.has(item.kind)) {
      if (running(state.meters, 'halo') && dx > -30 && dx < 100 && dy < band + 20) {
        smashItem(state, item, audio, 'SYRUP SMASH');
        continue;
      }
      const fanHit = running(state.meters, 'fan') && dx > -40 && dx < 268 && dy < 150;
      const volleyHit = running(state.meters, 'volley') && dx > 0 && dx < 560 && dy < 196;
      const feastHit = running(state.meters, 'feast') && dx > -40 && dx < 310 && dy < 190;
      const cackleHit = running(state.meters, 'cackle') && dx > 0 && dx < 540 && dy < 200;
      if (fanHit || volleyHit || feastHit || cackleHit || state.chili.active > 0) {
        smashItem(state, item, audio, cackleHit ? 'CACKLE +' : volleyHit ? 'BERRY +' : 'SMASH +');
        continue;
      }
      if (dx > 36 && dx < 110 && dy > band && dy < band + 52) closeCall(state, item, audio);
      if (Math.abs(dx) < 50 && dy < band && !safe && bird.mercy <= 0) {
        item.used = true;
        hurtBird(state, audio, item.kind);
      }
    } else if (TREATS.has(item.kind)) {
      if (Math.abs(dx) < TUNE.grabRange && dy < TUNE.grabRange) collectItem(state, item, audio);
    } else if (COVER.has(item.kind)) {
      if (Math.abs(dx) < 90 && Math.abs(item.y - bird.baseY) < 96) state.cover = true;
    }
  }
}

function updateCoach(state) {
  if (state.coach.done || state.intro > 0) return;
  const next = LESSONS.find((lesson) => !state.coach.seen[lesson.key]);
  if (!next) {
    state.coach.done = true;
    state.coach.hint = 'Run free — chain pickups to spark a Harvest Cascade';
    return;
  }
  state.coach.hint = next.text;
  state.coach.index = LESSONS.indexOf(next);
}

function bankBest(state) {
  state.best = Math.max(state.best, Math.round(state.score));
  try {
    globalThis.localStorage?.setItem(RECORD_KEY, String(state.best));
  } catch {
    return;
  }
}

export function finishRun(state, result, audio) {
  if (state.mode !== 'play') return;
  state.outcome = result;
  if (result === 'escaped') {
    let bonus = state.lives * 760 + state.chain.peak * 210 + state.cascade.uses * 1400;
    for (const name of Object.keys(state.meters)) {
      const meter = state.meters[name];
      bonus += meter.uses * (300 + Math.round(meter.combo * 85));
    }
    bonus += state.chili.uses * 340 + state.smashes * 120 + state.sneaks * 60;
    award(state, bonus, 'ESCAPE BONUS +', INK.syrupLight, state.bird.x, state.bird.y - 80, state.meters);
    showBanner(state, 'YOU ESCAPED!', 'Thanksgiving is cancelled', INK.clover, 4);
    audio?.cue('win');
  } else {
    showBanner(state, 'CAUGHT!', 'The farmer wins this one', INK.alarm, 4);
    audio?.cue('lose');
  }
  bankBest(state);
  state.mode = 'end';
}

export function updateWorld(state, controls, delta, audio) {
  if (state.mode !== 'play') {
    state.fx.advance(delta);
    return;
  }
  if (state.freeze > 0) {
    state.freeze = Math.max(0, state.freeze - delta);
    state.fx.advance(delta);
    return;
  }

  steerBird(state, controls, delta, audio);
  tickState(state, delta);
  updateChapter(state, audio);

  state.pace = Math.min(TUNE.topPace, TUNE.beginPace + TUNE.extraPace * ramp(state.distance, 0, STAGE.goal));
  state.distance += state.pace * delta;
  state.progress = clamp(state.distance / STAGE.goal, 0, 1);
  state.score += state.pace * delta * TUNE.metresPoint * scoringFactor(state, state.meters);

  const bird = state.bird;
  if (running(state.meters, 'soar')) {
    const share = state.meters.soar.active / state.meters.soar.span;
    bird.lift = Math.sin(Math.PI * share) * 104;
  } else {
    bird.lift = approach(bird.lift, 0, 8, delta);
  }
  bird.y = approach(bird.y, bird.baseY - bird.lift - Math.sin(bird.bob) * 4, 14, delta);
  if (running(state.meters, 'halo') && state.dice.chance(0.35)) state.fx.trail(bird.x - 20, bird.y, INK.syrupLight, 2);

  state.cover = false;
  state.spawnTimer -= delta;
  if (state.spawnTimer <= 0) spawnProp(state);

  const farmerEvent = updateFarmer(state, delta, audio);
  if (farmerEvent === 'sneak') {
    award(state, 460, 'SNEAK +', INK.moss, bird.x, bird.y - 46, state.meters);
    chainUp(state, 1, 'SNEAK', audio);
    feedEverything(state, 'sneak', 1);
    audio?.cue('corn');
    teach(state, 'sneak');
  }
  moveItems(state, delta, audio);

  const farmer = state.farmer;
  const safe = farmerSafe(state) || state.cascade.active > 0;
  if (farmer.stun <= 0 && !safe && Math.abs(farmer.x - bird.x) < TUNE.grab && Math.abs(farmer.y - bird.y) < 58) {
    hurtBird(state, audio, 'the farmer');
  }

  updateCoach(state);
  if (state.distance >= STAGE.goal && state.mode === 'play') finishRun(state, 'escaped', audio);
}

function kindsPresent(state) {
  const listing = {};
  for (const item of state.props) listing[item.kind] = (listing[item.kind] || 0) + 1;
  return listing;
}

export function worldReport(state) {
  return {
    screen: state.mode === 'pause' ? 'paused' : state.mode,
    distance: Math.floor(state.distance),
    score: Math.floor(state.score),
    lives: state.lives,
    stage: state.act.id,
    spotted: Number(state.alert.toFixed(2)),
    nearCover: Boolean(state.cover),
    farmer: {
      x: Math.round(state.farmer.x),
      y: Math.round(state.farmer.y),
      state: state.farmer.mood,
      lunge: Number(state.farmer.lunge.toFixed(2))
    },
    turkey: {
      x: Math.round(state.bird.x),
      y: Math.round(state.bird.y),
      groundY: Math.round(state.bird.baseY),
      hidden: state.bird.hidden,
      dash: Number(state.bird.burst.toFixed(2)),
      invulnerable: Number(state.bird.mercy.toFixed(2))
    },
    chain: {
      count: state.chain.count,
      peak: state.chain.peak,
      multiplier: Number(state.chain.mult.toFixed(2)),
      timer: Number(state.chain.left.toFixed(2))
    },
    cascade: {
      spark: state.cascade.spark,
      active: Number(state.cascade.active.toFixed(2)),
      uses: state.cascade.uses,
      share: Number(cascadeShare(state).toFixed(2))
    },
    decoys: state.decoys.length,
    shield: state.bird.shield,
    golden: Number(state.golden.toFixed(2)),
    sneaks: state.sneaks,
    chili: { active: Number(state.chili.active.toFixed(2)), uses: state.chili.uses },
    rush: { active: Number(state.chili.active.toFixed(2)), uses: state.chili.uses },
    smashes: state.smashes,
    particles: state.fx.flecks.length + state.fx.wisps.length + state.fx.rings.length,
    hazards: { kinds: kindsPresent(state) },
    hazardProps: state.props.map((item) => ({
      x: Math.round(item.x),
      y: Math.round(item.y),
      kind: item.kind,
      lit: Boolean(item.lit),
      smashed: Boolean(item.smashed),
      used: Boolean(item.used)
    })),
    cooldowns: {
      hide: Number(state.bird.veilWait.toFixed(2)),
      dash: Number(state.bird.burstWait.toFixed(2)),
      decoy: Number(state.lureWait.toFixed(2)),
      gust: Number(state.meters.gust.wait.toFixed(2)),
      halo: Number(state.meters.halo.wait.toFixed(2)),
      fan: Number(state.meters.fan.wait.toFixed(2)),
      volley: Number(state.meters.volley.wait.toFixed(2)),
      feast: Number(state.meters.feast.wait.toFixed(2)),
      rally: Number(state.meters.rally.wait.toFixed(2))
    },
    tutorial: { ...state.coach.seen }
  };
}

export function debugReport(state, input) {
  const meters = describeMeters(state.meters);
  return {
    ...worldReport(state),
    ...meters,
    input,
    decoy: state.decoys.length,
    decoyCooldown: Number(state.lureWait.toFixed(2)),
    husk: meters.spin,
    wind: meters.gust,
    windLabel: 'AUTUMN GUST',
    autumn: 'molasses time'
  };
}

export { fillMeter, stageMeter };
