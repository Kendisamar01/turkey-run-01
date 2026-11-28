export const VIEW = Object.freeze({ width: 1280, height: 800, horizon: 520, ground: 700 });

export const HUES = Object.freeze({
  ink: '#2b1a20',
  cream: '#fff2d4',
  paper: '#f6dfb2',
  pumpkin: '#e97835',
  ember: '#cf4b2f',
  gold: '#f3bd57',
  wheat: '#d8a24a',
  rust: '#a8472d',
  plum: '#41243a',
  dusk: '#6b3b4c',
  sage: '#7d9365',
  pine: '#405a46',
  denim: '#3f5878',
  copper: '#b86b3c',
  steel: '#c7d3d3',
  smoke: 'rgba(43, 26, 32, 0.30)',
  danger: '#ff5d53',
  steam: '#d9ece8',
  lantern: '#ffe8a4',
  flame: '#ffb56b',
  streak: '#ffd166',
  mint: '#a8d5a2',
  flour: '#fffaf0'
});

export const SPECS = Object.freeze({
  step: 1 / 60,
  goal: 900,
  cruise: 12,
  climb: 5,
  topSpeed: 19,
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
  veilTime: 2.2,
  veilCooldown: 3.1,
  burstTime: 0.34,
  burstCooldown: 1.9,
  burstPush: 360,
  lureCooldown: 6.2,
  lureLife: 3.3,
  lureReach: 560,
  goldTime: 7,
  goldFactor: 2,
  frenzyCost: 100,
  frenzyTime: 4.6,
  frenzyFactor: 3,
  farmerStart: -270,
  farmerLeft: -285,
  farmerRight: 330,
  farmerWalk: 190,
  farmerRun: 268,
  farmerLunge: 400,
  farmerSeek: 150,
  farmerEyes: 620,
  farmerRecall: 2.6,
  farmerGrab: 42,
  metrePoints: 18,
  cobPoints: 110,
  dodgePoints: 65,
  streakWindow: 4.8,
  streakCap: 12,
  panSpeed: 210,
  rollerSpeed: 260,
  steamWarn: 1.1,
  steamBlast: 0.85,
  steamCycle: 3.0,
  steamReach: 250,
  coachTime: 14,
  introTime: 2.4,
  freeze: 0.07,
  particleCap: 240,
  phoneWidth: 560,
  pulseRange: 270
});

export const SCENES = Object.freeze([
  Object.freeze({ id: 'farmyard', name: 'AUTUMN FARMYARD', from: 0, to: 300, tint: '#f3bd57', note: 'Corn · hay · a farmer with a net' }),
  Object.freeze({ id: 'barnyard', name: 'LANTERN BARN', from: 300, to: 600, tint: '#e97835', note: 'Knives · pans · flying pies' }),
  Object.freeze({ id: 'kitchen', name: 'THE KITCHEN', from: 600, to: 900, tint: '#ff5d53', note: 'Ovens · steam · rolling pins' })
]);

export const MENU = Object.freeze({
  begin: Object.freeze({ x: 470, y: 596, w: 340, h: 70 }),
  again: Object.freeze({ x: 470, y: 628, w: 340, h: 66 })
});

export const RECORD_KEY = 'gobble-getaway.record.v5';

export function sceneAt(metres) {
  for (let index = SCENES.length - 1; index >= 0; index -= 1) {
    if (metres >= SCENES[index].from) return SCENES[index];
  }
  return SCENES[0];
}

export function streakFactor(tally) {
  const steps = Math.floor(Math.min(SPECS.streakCap, tally) / 3);
  return 1 + Math.min(2.5, steps * 0.375);
}
