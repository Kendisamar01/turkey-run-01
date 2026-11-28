export const STAGE = Object.freeze({
  width: 1280,
  height: 800,
  hedge: 486,
  floor: 560,
  goal: 900,
  tick: 1 / 60
});

export const INK = Object.freeze({
  night: '#170e13',
  cocoa: '#2a1823',
  aubergine: '#43283c',
  parchment: '#fff3d7',
  faded: '#ddc4a6',
  butter: '#ffd06e',
  gold: '#f5b64f',
  amber: '#f08b48',
  rust: '#c96740',
  leaf: '#d8894c',
  leafDark: '#8d5033',
  moss: '#7d8b4f',
  wheat: '#e4c179',
  cream: '#fff0cc',
  slate: '#3c576d',
  blue: '#6f93a7',
  steel: '#d8dee0',
  steelDark: '#7b888e',
  oven: '#4c3136',
  flame: '#ff9247',
  steam: '#dbe9e8',
  blush: '#eaa6a0',
  cider: '#d99a45',
  pepper: '#d85a50',
  clover: '#a9d68f',
  alarm: '#ff7775',
  berry: '#cf5369',
  berryLight: '#ff95a5',
  gourd: '#e78b3e',
  gourdLight: '#ffc774',
  mint: '#a8dcc2',
  syrup: '#f2c66c',
  syrupLight: '#fff1bd',
  sky: '#9fc6cd'
});

export const TUNE = Object.freeze({
  beginPace: 12.6,
  extraPace: 6.4,
  topPace: 19.7,
  metresPoint: 52,
  minX: 112,
  maxX: 834,
  minY: 310,
  maxY: 666,
  strafe: 492,
  climb: 398,
  hideTime: 2.5,
  hideWait: 2.9,
  hideBoost: 1.7,
  dashTime: 0.44,
  dashWait: 1.6,
  dodgeTime: 0.58,
  lureWait: 5.0,
  lureLife: 3.8,
  lureCap: 2,
  chainTime: 6.2,
  chainCap: 18,
  mercyTime: 1.9,
  shieldFlash: 1.2,
  introTime: 2.2,
  hitStop: 0.075,
  particleCap: 360,
  stroll: 196,
  hurry: 274,
  hurryGain: 26,
  pounce: 418,
  pounceWait: 8.4,
  grab: 47,
  sight: 670,
  grabRange: 66,
  firstKnife: 236,
  firstCider: 138,
  firstChili: 356,
  firstOven: 612,
  firstSteam: 646,
  firstRoller: 718,
  kitchenWarning: 552,
  spawnStart: 1.5,
  spawnEnd: 1.05,
  spawnJitter: 0.55,
  cascadeNeed: 10,
  cascadeTime: 5.4,
  cascadeBoost: 2.2
});

export const ACTS = Object.freeze([
  Object.freeze({ id: 'orchard', name: 'AUTUMN ORCHARD', hint: 'The farm is awake — fly!', from: 0, upper: '#58344a', lower: '#bb7046', earth: '#6b4932', trim: '#eab060' }),
  Object.freeze({ id: 'barn', name: 'LANTERN BARN', hint: 'Hay, lanterns and watching eyes.', from: 300, upper: '#3f283b', lower: '#9b5a40', earth: '#5e4230', trim: '#f5c561' }),
  Object.freeze({ id: 'kitchen', name: 'THE KITCHEN', hint: 'Ovens, pans and carving knives!', from: 600, upper: '#442733', lower: '#a15043', earth: '#6b4c43', trim: '#ff9d57' })
]);

export const RECORD_KEY = 'great-gobble-getaway.record.v14';

export function clamp(number, low, high) {
  return number < low ? low : number > high ? high : number;
}

export function blend(start, end, share) {
  return start + (end - start) * share;
}

export function smooth01(number) {
  const t = clamp(number, 0, 1);
  return t * t * (3 - 2 * t);
}

export function ramp(number, low, high) {
  return smooth01((number - low) / (high - low));
}

export function actFor(metres) {
  let found = ACTS[0];
  for (const act of ACTS) if (metres >= act.from) found = act;
  return found;
}

export function actNumber(metres) {
  let found = 0;
  ACTS.forEach((act, index) => {
    if (metres >= act.from) found = index;
  });
  return found;
}

export function chainMultiplier(tally) {
  return 1 + Math.min(6, Math.floor(clamp(tally, 0, TUNE.chainCap) / 3)) * 0.44;
}
