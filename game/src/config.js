export const VIEW = Object.freeze({ width: 1280, height: 800, horizon: 500, floor: 700 });

export const HUES = Object.freeze({
  night: '#1b1018',
  plum: '#2b1826',
  plumLight: '#43253c',
  cream: '#fff3d6',
  creamDim: '#d9c8ad',
  gold: '#f6bd55',
  goldLight: '#ffe09a',
  amber: '#e98b36',
  rust: '#b85434',
  leaf: '#cf6a32',
  leafDeep: '#8d3529',
  moss: '#65743a',
  wheat: '#d9a65a',
  feather: '#b45b38',
  featherLight: '#e89b62',
  farmer: '#54708a',
  farmerDark: '#31465e',
  denim: '#5b7590',
  skin: '#d99c72',
  metal: '#aeb7bd',
  metalDark: '#66727b',
  oven: '#4c3136',
  ovenGlow: '#ff8e42',
  steam: '#cfe1dc',
  rose: '#ef8f9e',
  cider: '#e2a24b',
  pepper: '#d8463d',
  shield: '#e4a94e',
  good: '#93c26b',
  bad: '#ef6a5e',
  ink: '#140d14'
});

export const SPECS = Object.freeze({
  step: 1 / 60,
  finish: 900,
  startSpeed: 12.6,
  speedGain: 6.4,
  maxSpeed: 20.6,
  startDrift: 440,
  driftGain: 170,
  scorePerMetre: 25,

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

  streakWindow: 5.8,
  streakCap: 18,
  grace: 1.9,
  guardFlash: 1.25,
  intro: 2.2,
  coach: 22,
  freeze: 0.075,
  particleCap: 280,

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
  {
    id: 'farmyard',
    name: 'AUTUMN FARMYARD',
    note: 'The orchard is awake. Run!',
    from: 0,
    skyTop: '#57314b',
    skyBottom: '#c36a43',
    ground: '#6d4a32',
    accent: '#e9a85c'
  },
  {
    id: 'barn',
    name: 'LANTERN BARN',
    note: 'Lanterns, hay and hungry eyes.',
    from: 300,
    skyTop: '#2f1b30',
    skyBottom: '#8a4a35',
    ground: '#59382b',
    accent: '#f2b767'
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    note: 'Ovens! Knives! Do not become dinner.',
    from: 600,
    skyTop: '#281722',
    skyBottom: '#70403b',
    ground: '#513038',
    accent: '#f0a15a'
  }
]);

export const MENU = Object.freeze({
  start: { x: 512, y: 558, w: 256, h: 58 },
  resume: { x: 512, y: 506, w: 256, h: 54 },
  again: { x: 512, y: 612, w: 256, h: 54 }
});

export const RECORD_KEY = 'gobble-getaway.record.v9';

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function sceneAt(distance) {
  let index = 0;
  for (let i = 1; i < SCENES.length; i += 1) {
    if (distance >= SCENES[i].from) index = i;
  }
  return SCENES[index];
}

export function streakFactor(tally) {
  const steps = Math.min(6, Math.floor(Math.min(SPECS.streakCap, tally) / 3));
  return 1 + steps * 0.4;
}
