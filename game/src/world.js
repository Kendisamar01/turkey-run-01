import { ACTS, PALETTE, RECORD_KEY, RULES, actAt, actIndexAt, chainPower, limit, settle } from './config.js';
import { makeDice } from './random.js';
import { makeEmitter } from './particles.js';
import {
  advancePowers, boostFrom, feedPowers, ignitePower, isRunning,
  makePowers, reportPowers, resetPowers, stagePower
} from './powers.js';

const COACH = [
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

const POWER_TRIGGERS = {
  frenzy: 'frenzy', soar: 'soar', cackle: 'cackle', spin: 'spin',
  glide: 'glide', fan: 'fan', volley: 'volley', feast: 'feast',
  rally: 'rally', gust: 'gust', halo: 'halo'
};

const DANGERS = new Set(['knife', 'pan', 'oven', 'steam', 'roller', 'rake', 'pie']);
const TREATS = new Set(['corn', 'golden', 'shield', 'cider', 'chili']);
const SHELTER = new Set(['hay', 'barrel']);
const COMBO_POOLS = ['glide', 'fan', 'volley', 'feast', 'rally', 'halo'];

function savedBest() {
  try {
    const value = Number(globalThis.localStorage?.getItem(RECORD_KEY));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function makeBird() {
  return {
    x: 420, y: 520, baseY: 520,
    vx: 0, vy: 0, wing: 0, bob: 0, lean: 0, squash: 1, stride: 0,
    hidden: false, veil: 0, veilWait: 0,
    burst: 0, dodge: 0, dashWait: 0,
    mercy: 0, shield: 0, shieldGlow: 0, lift: 0
  };
}

function makeFarmer() {
  return {
    x: 150, y: 550, goalY: 550, mood: 'patrol',
    stun: 0, confuse: 0, pounce: 0, wait: 5, net: 0, lean: 0
  };
}

function makeState(seed) {
  const dice = makeDice(seed);
  return {
    seed,
    dice,
    mode: 'title',
    staged: false,
    outcome: '',
    elapsed: 0,
    distance: 0,
    progress: 0,
    score: 0,
    best: savedBest(),
    lives: 4,
    pace: RULES.pace,
    act: ACTS[0],
    actIndex: 0,
    spotted: 0,
    nearCover: false,
    smashes: 0,
    corns: 0,
    dodges: 0,
    sneaks: 0,
    golden: 0,
    lureWait: 0,
    intro: RULES.introTime,
    warned: false,
    chili: { active: 0, span: 2.5, uses: 0, flare: 0 },
    bird: makeBird(),
    farmer: makeFarmer(),
    props: [],
    spawn: 0.32,
    decoys: [],
    powers: makePowers(),
    fx: makeEmitter(makeDice(seed + 91)),
    chain: { count: 0, peak: 0, left: 0, mult: 1, pulse: 0, note: '' },
    pops: [],
    banner: null,
    coach: { used: {}, time: 0, gone: false, hint: COACH[0].text, index: 0 },
    scorePulse: 0,
    flare: 0,
    bruise: 0,
    tremor: 0,
    still: 0
  };
}

export function makeRun(seed) {
  return makeState(seed);
}

export function restartRun(run, seed) {
  Object.assign(run, makeState(seed));
  run.mode = 'play';
  announceBanner(run, 'GO!', 'Gobble corn · dodge the farmer · press H to slow time', PALETTE.honeyPale, 2.4);
}

export function resetBird(run) {
  Object.assign(run.bird, makeBird());
}

export function resetFarmer(run) {
  Object.assign(run.farmer, makeFarmer());
}

export function resetPowersForRun(run) {
  resetPowers(run.powers);
}

export function announceBanner(run, title, note, tint, span) {
  run.banner = { title, note, tint, left: span, span, age: 0 };
}

export function teach(run, key) {
  if (!run.coach.used[key]) {
    run.coach.used[key] = true;
    run.coach.time = 1.6;
  }
}

function addProp(run, kind, x, y, extras) {
  const prop = {
    kind, x, y,
    vx: 0,
    phase: run.dice.span(0, Math.PI * 2),
    cycle: run.dice.span(0.9, 1.25),
    lit: true,
    smashed: false,
    used: false,
    sway: run.dice.span(0, 6.28),
    size: run.dice.span(0.9, 1.1)
  };
  if (extras) Object.assign(prop, extras);
  run.props.push(prop);
  return prop;
}

export function seedProps(run, entries) {
  run.props.length = 0;
  for (const entry of entries) addProp(run, entry[0], entry[1], entry[2], entry[3]);
}

function spawnProp(run) {
  const ramp = limit(run.distance / RULES.goal, 0, 1);
  run.spawn = run.dice.span(RULES.spawnNear + RULES.spawnShrink * ramp, RULES.spawnFar + RULES.spawnShrink * ramp);
  const x = run.dice.span(1235, 1410);
  const y = run.dice.span(348, 650);
  const roll = run.dice.roll();
  if (run.distance > RULES.ovenFrom && roll < 0.14) {
    addProp(run, 'oven', x, 592, { cycle: run.dice.span(0.95, 1.18), phase: run.dice.span(0, 3) });
  } else if (run.distance > RULES.steamFrom && roll < 0.25) {
    addProp(run, 'steam', x, 650, { cycle: run.dice.span(0.9, 1.2), phase: run.dice.span(0, 3) });
  } else if (run.distance > RULES.rollerFrom && roll < 0.34) {
    addProp(run, 'roller', x, 636, { vx: -run.dice.span(40, 82) });
  } else if (run.distance > RULES.knifeFrom && roll < 0.47) {
    addProp(run, run.dice.choose(['knife', 'pan']), x, y, { cycle: run.dice.span(0.8, 1.4) });
  } else if (run.distance > 180 && roll < 0.55) {
    addProp(run, run.dice.choose(['rake', 'pie']), x, y);
  } else if (run.distance > RULES.ciderFrom && roll < 0.62) {
    addProp(run, 'cider', x, y);
  } else if (run.distance > RULES.chiliFrom && roll < 0.69) {
    addProp(run, 'chili', x, y);
  } else if (roll < 0.76) {
    addProp(run, run.dice.choose(['hay', 'barrel']), x, 610);
  } else if (roll < 0.82) {
    addProp(run, 'shield', x, y);
  } else if (roll < 0.9) {
    addProp(run, 'golden', x, y);
  } else {
    addProp(run, 'corn', x, y);
  }
}

export function scoreFactor(run) {
  return run.chain.mult *
    (run.golden > 0 ? 2 : 1) *
    (run.chili.active > 0 ? 1.8 : 1) *
    boostFrom(run.powers);
}

export function award(run, base, label, tint, x, y) {
  const gained = base * scoreFactor(run);
  run.score += gained;
  run.scorePulse = 1;
  if (label) {
    run.pops.push({ text: `${label}${Math.round(gained)}`, tint: tint || PALETTE.parchment, x, y, life: 1, span: 1 });
    if (run.pops.length > 30) run.pops.splice(0, run.pops.length - 30);
  }
  return gained;
}

function chainUp(run, amount, note) {
  run.chain.count = Math.min(RULES.chainMax, run.chain.count + amount);
  run.chain.peak = Math.max(run.chain.peak, run.chain.count);
  run.chain.left = RULES.chainWindow;
  run.chain.mult = chainPower(run.chain.count);
  run.chain.pulse = 1;
  if (note) run.chain.note = note;
}

function chainDrop(run) {
  run.chain.count = 0;
  run.chain.left = 0;
  run.chain.mult = 1;
  run.chain.pulse = 0;
  run.chain.note = '';
}

function chargeAll(run, event, amount) {
  feedPowers(run.powers, event, amount);
}

function poolBonus(run, extra) {
  for (const name of COMBO_POOLS) run.powers[name].items += extra;
}

function hurt(run, sound, cause) {
  const bird = run.bird;
  if (bird.mercy > 0) return;
  if (bird.shield > 0) {
    bird.shield = 0;
    bird.shieldGlow = RULES.shieldGlow;
    bird.mercy = 1.25;
    run.spotted = Math.max(0, run.spotted - 1.4);
    run.farmer.stun = Math.max(run.farmer.stun, 0.95);
    run.flare = Math.max(run.flare, 0.35);
    run.tremor = Math.max(run.tremor, 1);
    run.fx.halo(bird.x, bird.y, PALETTE.frost, 28);
    run.pops.push({ text: 'SHIELD SAVED YOU', tint: PALETTE.frost, x: bird.x, y: bird.y - 50, life: 1, span: 1 });
    sound?.cue('shield');
    return;
  }
  run.lives -= 1;
  bird.hidden = false;
  bird.veil = 0;
  bird.mercy = RULES.mercy;
  run.spotted = Math.max(run.spotted, 1.6);
  run.flare = Math.max(run.flare, 0.7);
  run.bruise = Math.max(run.bruise, 0.45);
  run.tremor = Math.max(run.tremor, 1.4);
  run.still = RULES.impactFreeze;
  chainDrop(run);
  run.fx.burst(18, bird.x, bird.y, 'leaf', [PALETTE.plume, PALETTE.plumePale, PALETTE.alarm]);
  announceBanner(run, 'OUCH!', `Watch out for ${cause || 'the farmer'}`, PALETTE.alarm, 1.15);
  sound?.cue('hit');
  if (run.lives <= 0) finishRun(run, 'caught', sound);
}

function collect(run, item, sound) {
  item.used = true;
  const x = item.x;
  const y = item.y - 18;
  if (item.kind === 'corn') {
    award(run, 270, 'CORN +', PALETTE.honeyPale, x, y);
    run.corns += 1;
    chainUp(run, 1);
    chargeAll(run, 'corn', 14);
    run.fx.burst(8, x, y, 'spark', [PALETTE.honeyPale, PALETTE.honey]);
    sound?.cue('corn');
  } else if (item.kind === 'golden') {
    award(run, 330, 'GOLDEN +', PALETTE.honeyPale, x, y);
    run.corns += 1;
    run.golden = 7.2;
    chainUp(run, 2, 'GOLDEN STREAK');
    chargeAll(run, 'corn', 30);
    run.fx.burst(20, x, y, 'spark', [PALETTE.honeyPale, PALETTE.honey, PALETTE.parchment]);
    run.fx.halo(x, y, PALETTE.honey, 18);
    sound?.cue('golden');
  } else if (item.kind === 'shield') {
    award(run, 230, 'SHIELD!', PALETTE.frost, x, y);
    run.bird.shield = 1;
    chainUp(run, 2);
    chargeAll(run, 'smash', 22);
    run.fx.halo(x, y, PALETTE.frost, 20);
    sound?.cue('shield');
  } else if (item.kind === 'cider') {
    award(run, 190, 'CIDER +', PALETTE.cider, x, y);
    chainUp(run, 1);
    feedPowers(run.powers, 'corn', 56);
    feedPowers(run.powers, 'near', 30);
    run.fx.puff(x, y, PALETTE.cider, 14);
    sound?.cue('cider');
  } else if (item.kind === 'chili') {
    award(run, 250, 'CHILI RUSH!', PALETTE.chili, x, y);
    run.chili.active = 2.5;
    run.chili.span = 2.5;
    run.chili.uses += 1;
    run.chili.flare = 1;
    run.bird.mercy = Math.max(run.bird.mercy, 0.6);
    run.farmer.stun = Math.max(run.farmer.stun, 0.55);
    chainUp(run, 2, 'CHILI RUSH');
    chargeAll(run, 'smash', 32);
    run.fx.burst(22, x, y, 'spark', [PALETTE.chili, PALETTE.honey]);
    run.tremor = Math.max(run.tremor, 0.85);
    sound?.cue('pepper');
    teach(run, 'chili');
  }
  poolBonus(run, 1);
}

function demolish(run, item, sound, tag) {
  if (item.smashed || item.used) return;
  item.smashed = true;
  award(run, 220, tag || 'SMASH +', PALETTE.honeyPale, item.x, item.y - 16);
  run.smashes += 1;
  chainUp(run, 1, tag || 'SMASH');
  chargeAll(run, 'smash', 20);
  run.fx.burst(16, item.x, item.y, 'spark', [PALETTE.honeyPale, PALETTE.honey, PALETTE.parchment]);
  run.tremor = Math.max(run.tremor, 0.55);
  sound?.cue('smash');
  poolBonus(run, 1);
}

function justMissed(run, item, sound) {
  if (item.used) return;
  item.used = true;
  award(run, 190, 'CLOSE!', PALETTE.parchment, item.x, item.y - 12);
  run.dodges += 1;
  chainUp(run, 1);
  chargeAll(run, 'near', 15);
  run.fx.puff(item.x, item.y, PALETTE.parchmentDim, 8);
  sound?.cue('near');
  poolBonus(run, 1);
}

function triggerPower(run, name, controls, sound) {
  if (!controls.take(POWER_TRIGGERS[name])) return;
  if (!ignitePower(run.powers, name, sound)) return;
  const bird = run.bird;
  run.fx.burst(26, bird.x, bird.y, 'spark', [PALETTE.parchment, PALETTE.honeyPale]);
  run.fx.halo(bird.x, bird.y, PALETTE.honeyPale, 30);
  run.tremor = Math.max(run.tremor, 1.15);
  run.flare = Math.max(run.flare, 0.36);
  teach(run, name);
  if (name === 'frenzy') {
    run.farmer.stun = Math.max(run.farmer.stun, 1);
    run.spotted = Math.max(0, run.spotted - 0.5);
    chainUp(run, 2, 'FRENZY');
    announceBanner(run, 'GOBBLE FRENZY!', 'Triple points · farmer stunned', PALETTE.honeyPale, 1.8);
  } else if (name === 'soar') {
    bird.hidden = false;
    bird.veil = 0;
    bird.mercy = Math.max(bird.mercy, 1.2);
    run.fx.puff(bird.x, bird.y, PALETTE.blush, 16);
    announceBanner(run, 'CIDER SOAR!', 'Float over the hazard lane', PALETTE.blush, 1.7);
  } else if (name === 'cackle') {
    run.farmer.confuse = Math.max(run.farmer.confuse, 3.1);
    run.farmer.mood = 'confused';
    run.spotted = 0;
    chainUp(run, 3, 'CACKLE');
    announceBanner(run, 'CACKLE BLAST!', 'Hazards ahead become points', PALETTE.parchment, 1.8);
  } else if (name === 'spin') {
    chainUp(run, 2, 'HUSK SPIN');
    announceBanner(run, 'HUSK SPIN!', 'Corn comes to you', PALETTE.straw, 1.7);
  } else if (name === 'glide') {
    chainUp(run, 2, 'GRAVY GLIDE');
    announceBanner(run, 'GRAVY GLIDE!', 'Skim the knives for a combo', PALETTE.toffee, 1.7);
  } else if (name === 'fan') {
    chainUp(run, 2, 'FEATHER FAN');
    announceBanner(run, 'FEATHER FAN!', '2.2x points · extended reach', PALETTE.parchment, 1.7);
  } else if (name === 'volley') {
    chainUp(run, 2, 'CRANBERRY VOLLEY');
    announceBanner(run, 'CRANBERRY VOLLEY!', 'Berries clear the lane', PALETTE.berryPale, 1.7);
  } else if (name === 'feast') {
    chainUp(run, 2, 'HARVEST FEAST');
    announceBanner(run, 'HARVEST FEAST!', '2.6x points · gather the harvest', PALETTE.honey, 1.7);
  } else if (name === 'rally') {
    run.farmer.stun = Math.max(run.farmer.stun, 1.6);
    run.farmer.confuse = Math.max(run.farmer.confuse, 1.6);
    chainUp(run, 3, 'GOBBLE RALLY');
    announceBanner(run, 'GOBBLE RALLY!', '2.8x points · convoy passage', PALETTE.convoyPale, 2);
  } else if (name === 'gust') {
    chainUp(run, 3, 'AUTUMN GUST');
    announceBanner(run, 'AUTUMN GUST!', 'Leaves sweep hazards away', PALETTE.breezePale, 2);
    for (const item of run.props) {
      if (item.used || item.smashed || item.x < bird.x || item.x > bird.x + 640) continue;
      item.x += 95;
      if (DANGERS.has(item.kind) && item.kind !== 'oven' && item.kind !== 'steam') demolish(run, item, sound, 'GUST SMASH');
    }
  } else if (name === 'halo') {
    chainUp(run, 3, 'MOLASSES TIME');
    announceBanner(run, 'MOLASSES TIME!', 'The world slows · 3.4x points', PALETTE.syrupPale, 2.2);
    for (const item of run.props) {
      if (item.x > bird.x - 80 && item.x < bird.x + 240 && TREATS.has(item.kind) && !item.used) {
        item.x = bird.x;
        item.y = bird.y;
      }
    }
  }
}

function steer(run, controls, sound) {
  const bird = run.bird;
  let axisX = 0;
  let axisY = 0;
  if (controls.held('left')) axisX -= 1;
  if (controls.held('right')) axisX += 1;
  if (controls.held('up')) axisY -= 1;
  if (controls.held('down')) axisY += 1;
  if (axisX || axisY) teach(run, 'move');
  bird.vx = settle(bird.vx, axisX * RULES.sideSpeed, 11, RULES.tick);
  bird.vy = settle(bird.vy, axisY * RULES.climbSpeed, 11, RULES.tick);
  bird.x = limit(bird.x + bird.vx * RULES.tick, RULES.leftEdge, RULES.rightEdge);
  bird.baseY = limit(bird.baseY + bird.vy * RULES.tick, RULES.topEdge, RULES.bottomEdge);
  bird.lean = settle(bird.lean, limit(bird.vx / 520, -1, 1), 8, RULES.tick);
  bird.wing += RULES.tick * (5.5 + Math.abs(bird.vy) / 120);
  bird.bob += RULES.tick * (3.6 + run.pace * 0.2);
  bird.stride += RULES.tick * (4 + Math.abs(bird.vy) / 110 + run.pace * 0.18);
  bird.squash = settle(bird.squash, 1 + Math.sin(bird.bob * 2) * 0.035, 9, RULES.tick);

  if (controls.take('hide') && bird.veilWait <= 0) {
    bird.hidden = true;
    bird.veil = RULES.coverTime * (run.nearCover ? RULES.coverBonus : 1);
    bird.veilWait = RULES.coverWait;
    run.spotted = Math.max(0, run.spotted - 0.55);
    run.fx.puff(bird.x, bird.y, run.nearCover ? PALETTE.straw : PALETTE.parchmentDim, 12);
    sound?.cue('hide');
    teach(run, 'hide');
  }

  if (controls.take('dash') && bird.dashWait <= 0) {
    bird.burst = RULES.dashTime;
    bird.dodge = RULES.dodgeTime;
    bird.mercy = Math.max(bird.mercy, 0.55);
    bird.dashWait = RULES.dashWait;
    bird.vx += 190;
    run.fx.burst(18, bird.x, bird.y, 'spark', [PALETTE.parchment, PALETTE.honeyPale]);
    run.tremor = Math.max(run.tremor, 0.65);
    sound?.cue('dash');
    teach(run, 'dash');
  }

  if (controls.take('lure') && run.lureWait <= 0 && run.decoys.length < RULES.lureLimit) {
    run.decoys.push({ x: bird.x - 20, y: bird.baseY, born: run.elapsed, life: RULES.lureTime, sway: run.dice.span(0, 6.28), used: false });
    run.lureWait = RULES.lureWait;
    run.fx.puff(bird.x, bird.y, PALETTE.parchmentDim, 9);
    sound?.cue('lure');
    teach(run, 'decoy');
    run.coach.used.decoy = true;
  }

  for (const name of Object.keys(POWER_TRIGGERS)) triggerPower(run, name, controls, sound);
}

function tickTimers(run, delta) {
  run.elapsed += delta;
  run.golden = Math.max(0, run.golden - delta);
  run.lureWait = Math.max(0, run.lureWait - delta);
  run.scorePulse = Math.max(0, run.scorePulse - delta * 2.6);
  run.flare = Math.max(0, run.flare - delta * 2.4);
  run.bruise = Math.max(0, run.bruise - delta * 2.6);
  run.tremor = Math.max(0, run.tremor - delta * 3.1);
  run.intro = Math.max(0, run.intro - delta);
  run.coach.time = Math.max(0, run.coach.time - delta);
  run.chain.pulse = Math.max(0, run.chain.pulse - delta * 1.8);
  run.chili.active = Math.max(0, run.chili.active - delta);
  run.chili.flare = Math.max(0, run.chili.flare - delta * 2);
  const bird = run.bird;
  bird.veil = Math.max(0, bird.veil - delta);
  bird.veilWait = Math.max(0, bird.veilWait - delta);
  bird.burst = Math.max(0, bird.burst - delta);
  bird.dodge = Math.max(0, bird.dodge - delta);
  bird.dashWait = Math.max(0, bird.dashWait - delta);
  bird.mercy = Math.max(0, bird.mercy - delta);
  bird.shieldGlow = Math.max(0, bird.shieldGlow - delta);
  if (bird.veil <= 0) bird.hidden = false;
  run.spotted = Math.max(0, run.spotted - delta * (bird.hidden ? 0.45 : 0.22));
  if (run.chain.left > 0) {
    run.chain.left = Math.max(0, run.chain.left - delta);
    if (run.chain.left <= 0) chainDrop(run);
  }
  advancePowers(run.powers, delta);
  for (let i = run.decoys.length - 1; i >= 0; i -= 1) {
    if (run.elapsed - run.decoys[i].born > run.decoys[i].life) run.decoys.splice(i, 1);
  }
  for (let i = run.pops.length - 1; i >= 0; i -= 1) {
    run.pops[i].life -= delta;
    if (run.pops[i].life <= 0) run.pops.splice(i, 1);
  }
  if (run.banner) {
    run.banner.age += delta;
    run.banner.left -= delta;
    if (run.banner.left <= 0) run.banner = null;
  }
  run.fx.advance(delta);
}

function chase(run, delta, sound) {
  const farmer = run.farmer;
  const bird = run.bird;
  const slow = isRunning(run.powers, 'halo') ? 0.38 : 1;
  const flow = delta * slow;
  farmer.stun = Math.max(0, farmer.stun - delta);
  farmer.confuse = Math.max(0, farmer.confuse - delta);
  farmer.wait = Math.max(0, farmer.wait - flow);
  farmer.pounce = Math.max(0, farmer.pounce - flow * 1.6);
  farmer.net = Math.max(0, farmer.net - flow * 1.8);
  let target = bird.x - 250;
  let speed = RULES.walkPace;
  if (farmer.stun > 0) {
    farmer.mood = 'stunned';
    speed = 0;
    target = farmer.x;
  } else if (farmer.confuse > 0) {
    farmer.mood = 'confused';
    target = bird.x + Math.sin(run.elapsed * 4) * 190;
    speed = RULES.walkPace * 0.55;
  } else if (run.decoys.length > 0) {
    const lure = run.decoys[run.decoys.length - 1];
    farmer.mood = 'search';
    target = lure.x - 30;
    speed = RULES.huntPace * 0.86;
    if (Math.abs(farmer.x - lure.x) < 46) lure.used = true;
  } else if (run.spotted > 0.18 || Math.abs(farmer.x - bird.x) < 420) {
    farmer.mood = 'chase';
    target = bird.x - 64;
    speed = RULES.huntPace + run.progress * RULES.huntRamp;
  } else {
    farmer.mood = 'patrol';
    target = bird.x - 260;
  }
  const step = limit(target - farmer.x, -speed * flow, speed * flow);
  farmer.x += step;
  farmer.y = settle(farmer.y, bird.baseY + 22, 5, flow);
  farmer.goalY = bird.baseY;
  farmer.lean = settle(farmer.lean, limit(step / (flow * 260 || 1), -1, 1), 6, flow);
  const gap = bird.x - farmer.x;
  if (!bird.hidden && gap > -40 && gap < RULES.eyesight && Math.abs(farmer.y - bird.baseY) < 160) {
    run.spotted = Math.min(2.2, run.spotted + flow * (gap < 260 ? 1.5 : 0.7));
  }
  if (bird.hidden && gap > -100 && gap < 230) {
    run.sneakTimer = (run.sneakTimer || 0) + flow;
    if (run.sneakTimer >= 0.85) {
      run.sneakTimer -= 0.85;
      run.sneaks += 1;
      award(run, 390, 'SNEAK +', PALETTE.olive, bird.x, bird.y - 46);
      chainUp(run, 1, 'SNEAK');
      chargeAll(run, 'sneak', 9);
      run.coach.used.sneak = true;
      sound?.cue('corn');
    }
  } else if (gap >= -100 && gap < 230 && !bird.hidden) {
    run.sneakTimer = 0;
  }
  if (farmer.wait <= 0 && farmer.mood === 'chase' && gap > 40 && gap < 170) {
    farmer.wait = RULES.pounceWait;
    farmer.pounce = 0.55;
    farmer.net = 1;
    run.tremor = Math.max(run.tremor, 0.5);
    sound?.cue('dash');
  }
  if (farmer.pounce > 0.3) farmer.x += RULES.pounce * flow * 0.5;
  const safe = isRunning(run.powers, 'rally') || isRunning(run.powers, 'halo') || bird.hidden;
  if (farmer.stun <= 0 && !safe && Math.abs(farmer.x - bird.x) < RULES.grabRange && Math.abs(farmer.y - bird.y) < 58) {
    hurt(run, sound, 'the farmer');
  }
}

function moveProps(run, delta, sound) {
  const bird = run.bird;
  const worldDelta = delta * (isRunning(run.powers, 'halo') ? 0.32 : 1);
  const safe = isRunning(run.powers, 'rally') || isRunning(run.powers, 'glide') || bird.mercy > 0 || bird.burst > 0;
  for (let i = run.props.length - 1; i >= 0; i -= 1) {
    const item = run.props[i];
    item.x -= (run.pace + item.vx) * worldDelta;
    if (isRunning(run.powers, 'gust') && item.x > bird.x && item.x < bird.x + 600) item.x += RULES.gustShove * worldDelta;
    if (isRunning(run.powers, 'halo') && TREATS.has(item.kind) && Math.abs(item.x - bird.x) < 300 && Math.abs(item.y - bird.y) < 220) {
      item.x = settle(item.x, bird.x, 3.4, worldDelta);
      item.y = settle(item.y, bird.y, 3.4, worldDelta);
    } else if (isRunning(run.powers, 'spin') && TREATS.has(item.kind) && Math.abs(item.x - bird.x) < 240 && Math.abs(item.y - bird.y) < 200) {
      item.x = settle(item.x, bird.x, 3, worldDelta);
      item.y = settle(item.y, bird.y, 3, worldDelta);
    }
    if (item.x < -80) {
      run.props.splice(i, 1);
      continue;
    }
    if (item.smashed || item.used) continue;
    const dx = item.x - bird.x;
    if (dx < -90 || dx > 520) continue;
    const band = item.kind === 'oven' || item.kind === 'steam' ? 92 : 56;
    const dy = Math.abs(item.y - (bird.y + bird.lift));
    if (DANGERS.has(item.kind)) {
      if (isRunning(run.powers, 'halo') && dx > -30 && dx < 100 && dy < band + 20) {
        demolish(run, item, sound, 'SYRUP SMASH');
        continue;
      }
      const fanReach = isRunning(run.powers, 'fan') && dx > -40 && dx < 268 && dy < 150;
      const volleyReach = isRunning(run.powers, 'volley') && dx > 0 && dx < 560 && dy < 196;
      const feastReach = isRunning(run.powers, 'feast') && dx > -40 && dx < 310 && dy < 190;
      const cackleReach = isRunning(run.powers, 'cackle') && dx > 0 && dx < 540 && dy < 200;
      if (fanReach || volleyReach || feastReach || cackleReach || run.chili.active > 0) {
        demolish(run, item, sound, cackleReach ? 'CACKLE +' : volleyReach ? 'BERRY +' : 'SMASH +');
        continue;
      }
      if (dx > 36 && dx < 110 && dy > band && dy < band + 52) justMissed(run, item, sound);
      if (Math.abs(dx) < 50 && dy < band && !safe && bird.mercy <= 0) {
        item.used = true;
        hurt(run, sound, item.kind);
      }
    } else if (TREATS.has(item.kind)) {
      if (Math.abs(dx) < RULES.pickupRange && dy < RULES.pickupRange) collect(run, item, sound);
    } else if (SHELTER.has(item.kind)) {
      if (Math.abs(dx) < 90 && Math.abs(item.y - bird.baseY) < 96) run.nearCover = true;
    }
  }
}

function updateCoach(run) {
  if (run.coach.gone || run.intro > 0) return;
  const next = COACH.find((step) => !run.coach.used[step.key]);
  if (!next) {
    run.coach.gone = true;
    run.coach.hint = 'Run free — chain close calls for more points';
    return;
  }
  run.coach.hint = next.text;
  run.coach.index = COACH.indexOf(next);
}

function updateAct(run, sound) {
  const next = actIndexAt(run.distance);
  if (next > run.actIndex) {
    run.actIndex = next;
    run.act = actAt(run.distance);
    announceBanner(run, run.act.title, run.act.blurb, PALETTE.honeyPale, 2.6);
    run.flare = Math.max(run.flare, 0.28);
    run.tremor = Math.max(run.tremor, 0.8);
    run.fx.burst(24, run.bird.x, run.bird.y, 'leaf', [PALETTE.foliage, PALETTE.straw, PALETTE.honey]);
    sound?.cue('stage');
  }
  if (!run.warned && run.distance > RULES.kitchenHint && run.actIndex < 2) {
    run.warned = true;
    announceBanner(run, 'KITCHEN AHEAD!', 'Ovens and carving knives coming up', PALETTE.ember, 2.4);
  }
}

function bankRecord(run) {
  run.best = Math.max(run.best, Math.round(run.score));
  try {
    globalThis.localStorage?.setItem(RECORD_KEY, String(run.best));
  } catch {
    return;
  }
}

export function finishRun(run, result, sound) {
  if (run.mode !== 'play') return;
  run.outcome = result;
  if (result === 'escaped') {
    let bonus = run.lives * 640 + run.chain.peak * 170;
    for (const name of Object.keys(run.powers)) {
      const meter = run.powers[name];
      bonus += meter.uses * (250 + Math.round(meter.items * 75));
    }
    bonus += run.chili.uses * 280 + run.smashes * 95 + run.sneaks * 45;
    award(run, bonus, 'ESCAPE BONUS +', PALETTE.honeyPale, run.bird.x, run.bird.y - 80);
    announceBanner(run, 'YOU ESCAPED!', 'Thanksgiving is cancelled', PALETTE.clover, 4);
    sound?.cue('win');
  } else {
    announceBanner(run, 'CAUGHT!', 'The farmer wins this one', PALETTE.alarm, 4);
    sound?.cue('lose');
  }
  bankRecord(run);
  run.mode = 'end';
}

export function updateWorld(run, controls, delta, sound) {
  if (run.mode !== 'play') {
    run.fx.advance(delta);
    return;
  }
  if (run.still > 0) {
    run.still = Math.max(0, run.still - delta);
    run.fx.advance(delta);
    return;
  }
  steer(run, controls, sound);
  tickTimers(run, delta);
  updateAct(run, sound);
  const ramp = limit(run.distance / RULES.goal, 0, 1);
  run.pace = Math.min(RULES.paceTop, RULES.pace + RULES.paceGain * ramp);
  run.distance += run.pace * delta;
  run.progress = limit(run.distance / RULES.goal, 0, 1);
  run.score += run.pace * delta * RULES.metresScore * scoreFactor(run);
  const bird = run.bird;
  if (isRunning(run.powers, 'soar')) {
    const portion = run.powers.soar.active / run.powers.soar.span;
    bird.lift = Math.sin(Math.PI * portion) * 104;
  } else {
    bird.lift = settle(bird.lift, 0, 8, delta);
  }
  bird.y = settle(bird.y, bird.baseY - bird.lift - Math.sin(bird.bob) * 4, 14, delta);
  if (isRunning(run.powers, 'halo') && Math.random() < 0.35) {
    run.fx.trace(bird.x - 20, bird.y, PALETTE.syrupPale, 12);
  }
  run.nearCover = false;
  run.spawn -= delta;
  if (run.spawn <= 0) spawnProp(run);
  chase(run, delta, sound);
  moveProps(run, delta, sound);
  updateCoach(run);
  if (run.distance >= RULES.goal && run.mode === 'play') finishRun(run, 'escaped', sound);
}

function hazardKinds(run) {
  const kinds = {};
  for (const item of run.props) kinds[item.kind] = (kinds[item.kind] || 0) + 1;
  return kinds;
}

export function worldReport(run) {
  return {
    screen: run.mode === 'pause' ? 'paused' : run.mode,
    distance: Math.floor(run.distance),
    score: Math.floor(run.score),
    lives: run.lives,
    stage: run.act.id,
    spotted: Number(run.spotted.toFixed(2)),
    nearCover: Boolean(run.nearCover),
    farmer: {
      x: Math.round(run.farmer.x),
      y: Math.round(run.farmer.y),
      state: run.farmer.mood,
      lunge: Number(run.farmer.pounce.toFixed(2))
    },
    turkey: {
      x: Math.round(run.bird.x),
      y: Math.round(run.bird.y),
      groundY: Math.round(run.bird.baseY),
      hidden: run.bird.hidden,
      dash: Number(run.bird.burst.toFixed(2)),
      invulnerable: Number(run.bird.mercy.toFixed(2))
    },
    chain: {
      count: run.chain.count,
      peak: run.chain.peak,
      multiplier: Number(run.chain.mult.toFixed(2)),
      timer: Number(run.chain.left.toFixed(2))
    },
    decoys: run.decoys.length,
    shield: run.bird.shield,
    golden: Number(run.golden.toFixed(2)),
    sneaks: run.sneaks,
    chili: { active: Number(run.chili.active.toFixed(2)), uses: run.chili.uses },
    rush: { active: Number(run.chili.active.toFixed(2)), uses: run.chili.uses },
    smashes: run.smashes,
    particles: run.fx.flecks.length + run.fx.wisps.length,
    hazards: { kinds: hazardKinds(run) },
    hazardProps: run.props.map((item) => ({
      x: Math.round(item.x),
      y: Math.round(item.y),
      kind: item.kind,
      lit: Boolean(item.lit),
      smashed: Boolean(item.smashed),
      used: Boolean(item.used)
    })),
    cooldowns: {
      hide: Number(run.bird.veilWait.toFixed(2)),
      dash: Number(run.bird.dashWait.toFixed(2)),
      decoy: Number(run.lureWait.toFixed(2)),
      gust: Number(run.powers.gust.wait.toFixed(2)),
      halo: Number(run.powers.halo.wait.toFixed(2)),
      fan: Number(run.powers.fan.wait.toFixed(2)),
      volley: Number(run.powers.volley.wait.toFixed(2)),
      feast: Number(run.powers.feast.wait.toFixed(2)),
      rally: Number(run.powers.rally.wait.toFixed(2))
    },
    tutorial: { ...run.coach.used }
  };
}

export function debugSnapshot(run, input) {
  return {
    ...worldReport(run),
    ...reportPowers(run.powers),
    input,
    decoy: run.decoys.length,
    decoyCooldown: Number(run.lureWait.toFixed(2)),
    husk: reportPowers(run.powers).spin,
    gust: reportPowers(run.powers).gust,
    wind: reportPowers(run.powers).gust,
    windLabel: 'AUTUMN GUST',
    autumn: 'molasses time'
  };
}

export { stagePower };
