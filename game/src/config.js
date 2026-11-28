export const VIEW = Object.freeze({ width: 1280, height: 800, horizon: 500, floor: 700 });

export const HUES = Object.freeze({
  night: '#1b1018',
  plum: '#33203a',
  plumLight: '#4b2a48',
  cream: '#fff3d6',
  creamDim: '#d7bfa6',
  gold: '#f6bd55',
  goldLight: '#ffe09a',
  amber: '#e9a85c',
  rust: '#b95f3c',
  leaf: '#d8894d',
  leafDeep: '#8f4f36',
  moss: '#687a49',
  wheat: '#d9b56e',
  feather: '#c98c5a',
  featherLight: '#fff0cd',
  farmer: '#4c6375',
  farmerDark: '#2d3f50',
  denim: '#3f5771',
  skin: '#e0aa80',
  metal: '#c9d0d2',
  metalDark: '#74818a',
  oven: '#4a3035',
  ovenGlow: '#ff9b52',
  steam: '#d7e4e6',
  rose: '#ef9fa2',
  cider: '#e6a24b',
  pepper: '#d84b46',
  shield: '#8fd0d0',
  good: '#a8d98b',
  bad: '#ff7272',
  berry: '#cf4d63',
  berryLight: '#ff8b9b',
  pumpkin: '#e8843c',
  pumpkinLight: '#ffc46b',
  rally: '#9fd9df',
  rallyLight: '#e2fbff',
  ink: '#120d14'
});

export const SPECS = Object.freeze({
  step: 1 / 60,
  finish: 900,
  startSpeed: 12.6,
  speedGain: 6.4,
  maxSpeed: 20.6,
  startDrift: 440,
  driftGain: 170,
  scorePerMetre: 26,
  birdXMin: 118,
  birdXMax: 828,
  birdYMin: 314,
  birdYMax: 662,
  birdSpeedX: 480,
  birdSpeedY: 382,
  veilTime: 2.4,
  veilCover: 1.65,
  veilCooldown: 3,
  burstTime: 0.4,
  burstCooldown: 1.75,
  dodgeTime: 0.52,
  decoyCooldown: 5.4,
  decoyLife: 3.8,
  decoyMax: 2,
  frenzyTime: 5,
  soarTime: 3.9,
  rushTime: 2.5,
  cackleTime: 3.1,
  fanTime: 3.4,
  fanCooldown: 4.4,
  fanReach: 268,
  fanBand: 150,
  volleyTime: 3.8,
  volleyCooldown: 4.1,
  volleyReach: 560,
  volleyBand: 196,
  volleyShotGap: 0.24,
  feastTime: 4.2,
  feastCooldown: 3.6,
  feastReach: 310,
  feastBand: 190,
  feastPickGap: 0.18,
  rallyTime: 5.4,
  rallyCooldown: 5.8,
  rallyReach: 360,
  rallyBand: 180,
  rallyBirdGap: 0.18,
  rallyRescueGap: 0.28,
  sneakScore: 340,
  sneakTick: 0.85,
  streakWindow: 5.8,
  streakCap: 18,
  grace: 1.9,
  guardFlash: 1.25,
  intro: 2.2,
  coach: 22,
  freeze: 0.075,
  particleCap: 320,
  farmerWalk: 190,
  farmerChase: 272,
  farmerPressure: 22,
  farmerLunge: 410,
  farmerLungeWait: 9,
  farmerGrab: 44,
  sight: 650,
  sightDodge: 230,
  pickupRadius: 64,
  nearRadius: 116,
  smashReach: 200,
  smashBand: 138,
  spawnLow: 1.55,
  spawnHigh: 2.16,
  spawnLowGain: 0.46,
  spawnHighGain: 0.5,
  waveFrom: 240,
  waveLow: 8.4,
  waveHigh: 11.4,
  kitchenWarn: 560,
  ovenFrom: 615,
  ovenLow: 6.8,
  ovenHigh: 9,
  steamFrom: 650,
  steamLow: 5.6,
  steamHigh: 7.6,
  rollerFrom: 720,
  rollerLow: 7.4,
  rollerHigh: 9.8,
  flaskFrom: 140,
  flaskLow: 9,
  flaskHigh: 12,
  pepperFrom: 360,
  pepperLow: 12,
  pepperHigh: 16
});

export const SCENES = Object.freeze([
  Object.freeze({
    id: 'farmyard',
    name: 'AUTUMN FARMYARD',
    note: 'The orchard is awake. Run!',
    from: 0,
    skyTop: '#57314b',
    skyBottom: '#c36a43',
    ground: '#6d4a32',
    accent: '#e9a85c'
  }),
  Object.freeze({
    id: 'barn',
    name: 'LANTERN BARN',
    note: 'Lanterns, hay and hungry eyes.',
    from: 300,
    skyTop: '#3d2436',
    skyBottom: '#9a563b',
    ground: '#5d3f2e',
    accent: '#f6bd55'
  }),
  Object.freeze({
    id: 'kitchen',
    name: 'THE KITCHEN',
    note: 'Ovens! Knives! Do not become dinner.',
    from: 600,
    skyTop: '#40232f',
    skyBottom: '#a34b3f',
    ground: '#6c4b42',
    accent: '#ff9b52'
  })
]);

export const RECORD_KEY = 'gobble-getaway.record.v11';

export function clamp(value, low, high) {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

export function sceneAt(distance) {
  for (let index = SCENES.length - 1; index >= 0; index -= 1) {
    if (distance >= SCENES[index].from) return SCENES[index];
  }
  return SCENES[0];
}

export function streakFactor(tally) {
  const capped = Math.min(SPECS.streakCap, Math.max(0, tally));
  return 1 + Math.min(6, Math.floor(capped / 3)) * 0.4;
}
