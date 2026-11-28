export const VIEW = Object.freeze({ width: 1280, height: 800, horizon: 510, ground: 700 });

export const HUES = Object.freeze({
  ink: '#271820',
  cream: '#fff3d8',
  paper: '#f7e2b8',
  pumpkin: '#ea7a38',
  ember: '#cf4b2f',
  gold: '#f5c25c',
  wheat: '#d9a44c',
  rust: '#a94a30',
  plum: '#402339',
  dusk: '#704057',
  sage: '#88a06f',
  pine: '#3c5949',
  denim: '#405a7b',
  copper: '#b9703f',
  steel: '#cbd6d4',
  danger: '#ff6559',
  steam: '#e2f0eb',
  lantern: '#ffeaa8',
  flame: '#ffb571',
  streak: '#ffd470',
  mint: '#aad9a4',
  flour: '#fffaf0',
  cider: '#c66aa6',
  ciderLight: '#f0a8d0'
});

export const SPECS = Object.freeze({
  step: 1 / 60,
  goal: 900,
  cruise: 12,
  climb: 5.4,
  topSpeed: 19.5,
  drift: 430,
  driftGain: 150,
  steerX: 470,
  steerY: 370,
  leftEdge: 120,
  rightEdge: 820,
  topEdge: 315,
  bottomEdge: 660,
  feathers: 4,
  grace: 1.8,
  veilTime: 2.3,
  veilCooldown: 3,
  burstTime: 0.36,
  burstCooldown: 1.8,
  burstPush: 360,
  lureCooldown: 5.8,
  lureLife: 3.4,
  lureReach: 580,
  goldTime: 7,
  goldFactor: 2,
  frenzyCost: 100,
  frenzyTime: 4.8,
  frenzyFactor: 3,
  soarCost: 100,
  soarTime: 3.6,
  soarLift: 156,
  soarFactor: 1.5,
  flaskCharge: 45,
  farmerStart: -270,
  farmerLeft: -285,
  farmerRight: 330,
  farmerWalk: 185,
  farmerRun: 260,
  farmerLunge: 398,
  farmerSeek: 150,
  farmerEyes: 620,
  farmerRecall: 2.6,
  farmerGrab: 42,
  metrePoints: 24,
  cobPoints: 160,
  dodgePoints: 95,
  streakWindow: 5,
  streakCap: 12,
  panSpeed: 210,
  rollerSpeed: 260,
  steamWarn: 1.1,
  steamBlast: 0.85,
  steamCycle: 3,
  steamReach: 250,
  coachTime: 18,
  introTime: 3.4,
  freeze: 0.075,
  particleCap: 260,
  phoneWidth: 560,
  pulseRange: 270
});

export const SCENES = Object.freeze([
  Object.freeze({ id: 'farmyard', name: 'AUTUMN FARMYARD', from: 0, to: 300, tint: '#f5c25c', note: 'Corn · hay · a farmer with a net' }),
  Object.freeze({ id: 'barnyard', name: 'LANTERN BARN', from: 300, to: 600, tint: '#ea7a38', note: 'Knives · pans · flying pies' }),
  Object.freeze({ id: 'kitchen', name: 'THE KITCHEN', from: 600, to: 900, tint: '#ff6559', note: 'Ovens · steam · rolling pins' })
]);

export const MENU = Object.freeze({
  begin: Object.freeze({ x: 470, y: 596, w: 340, h: 70 }),
  again: Object.freeze({ x: 470, y: 628, w: 340, h: 66 })
});

export const RECORD_KEY = 'gobble-getaway.record.v6';

export function sceneAt(metres) {
  for (let index = SCENES.length - 1; index >= 0; index -= 1) {
    if (metres >= SCENES[index].from) return SCENES[index];
  }
  return SCENES[0];
}

export function streakFactor(tally) {
  const steps = Math.floor(Math.min(SPECS.streakCap, tally) / 3);
  return 1 + Math.min(3, steps * 0.45);
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}
