export const CANVAS = Object.freeze({ w: 1280, h: 800, fence: 486, floor: 560 });

export const PALETTE = Object.freeze({
  charcoal: '#160e14',
  dusk: '#20121c',
  aubergine: '#3a2238',
  parchment: '#fff4d8',
  parchmentDim: '#dfc6a8',
  honey: '#f7c15d',
  honeyPale: '#ffe7ab',
  toffee: '#ea9f58',
  maple: '#c06a42',
  foliage: '#d98a50',
  foliageDark: '#935137',
  olive: '#74864f',
  straw: '#e0be7a',
  plume: '#ca8d5b',
  plumePale: '#fff1d0',
  indigo: '#435f7b',
  indigoDeep: '#273d53',
  peach: '#e3ad84',
  steel: '#d0d7d9',
  steelDark: '#7d8b92',
  stove: '#4a3136',
  ember: '#ff9d55',
  vapour: '#d9e7e8',
  blush: '#f1a4a7',
  cider: '#e7a44d',
  chili: '#dc504a',
  frost: '#90cfd0',
  clover: '#aadb8e',
  alarm: '#ff7373',
  berry: '#d15168',
  berryPale: '#ff90a0',
  gourd: '#e9873d',
  gourdPale: '#ffc66d',
  convoy: '#a3dbe0',
  convoyPale: '#e5fcff',
  breeze: '#abe2b7',
  breezePale: '#e6ffe9',
  syrup: '#f3c977',
  syrupPale: '#fff1c2'
});

export const RULES = Object.freeze({
  tick: 1 / 60,
  goal: 900,
  pace: 12.8,
  paceGain: 6.2,
  paceTop: 20.8,
  metresScore: 46,
  leftEdge: 116,
  rightEdge: 830,
  topEdge: 312,
  bottomEdge: 664,
  sideSpeed: 486,
  climbSpeed: 390,
  coverTime: 2.45,
  coverBonus: 1.65,
  coverWait: 3.0,
  dashTime: 0.42,
  dashWait: 1.7,
  dodgeTime: 0.55,
  lureWait: 5.2,
  lureTime: 3.9,
  lureLimit: 2,
  gustTime: 3.2,
  gustWait: 5.3,
  gustShove: 205,
  chainWindow: 6,
  chainMax: 18,
  mercy: 1.9,
  shieldGlow: 1.25,
  introTime: 2.1,
  impactFreeze: 0.075,
  particleLimit: 380,
  walkPace: 195,
  huntPace: 278,
  huntRamp: 24,
  pounce: 415,
  pounceWait: 8.5,
  grabRange: 46,
  eyesight: 660,
  pickupRange: 66,
  driftStart: 440,
  driftGain: 175,
  spawnNear: 1.45,
  spawnFar: 2.0,
  spawnShrink: 0.4,
  knifeFrom: 240,
  ovenFrom: 615,
  steamFrom: 650,
  rollerFrom: 720,
  ciderFrom: 140,
  chiliFrom: 360,
  kitchenHint: 555
});

export const ACTS = Object.freeze([
  Object.freeze({ id: 'orchard', title: 'AUTUMN ORCHARD', blurb: 'The farm is awake. Fly!', from: 0, top: '#59334d', bottom: '#c66e44', soil: '#704b34', trim: '#eaaa60' }),
  Object.freeze({ id: 'barn', title: 'LANTERN BARN', blurb: 'Hay, lanterns and hungry eyes.', from: 300, top: '#3f2739', bottom: '#9a573e', soil: '#60422f', trim: '#f7c15d' }),
  Object.freeze({ id: 'kitchen', title: 'THE KITCHEN', blurb: 'Ovens, pans and carving knives!', from: 600, top: '#422530', bottom: '#a64e40', soil: '#6d4d43', trim: '#ff9d55' })
]);

export const RECORD_KEY = 'great-gobble-getaway.best.v13';

export function limit(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function mix(first, second, portion) {
  return first + (second - first) * portion;
}

export function settle(current, target, rate, delta) {
  return mix(current, target, 1 - Math.exp(-rate * delta));
}

export function actAt(metres) {
  for (let i = ACTS.length - 1; i >= 0; i -= 1) if (metres >= ACTS[i].from) return ACTS[i];
  return ACTS[0];
}

export function actIndexAt(metres) {
  for (let i = ACTS.length - 1; i >= 0; i -= 1) if (metres >= ACTS[i].from) return i;
  return 0;
}

export function chainPower(tally) {
  return 1 + Math.min(6, Math.floor(Math.min(RULES.chainMax, Math.max(0, tally)) / 3)) * 0.42;
}
