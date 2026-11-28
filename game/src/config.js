export const VIEW = Object.freeze({
  width: 1280,
  height: 800,
  horizon: 520,
  ground: 700
});

export const PALETTE = Object.freeze({
  ink: '#2b1a20',
  cream: '#fff2d4',
  parchment: '#f6dfb2',
  pumpkin: '#e97835',
  ember: '#cf4b2f',
  gold: '#f3bd57',
  wheat: '#d8a24a',
  rust: '#a8472d',
  plum: '#41243a',
  dusk: '#6b3b4c',
  sage: '#7d9365',
  deepSage: '#405a46',
  denim: '#3f5878',
  copper: '#b86b3c',
  steel: '#c7d3d3',
  shadow: 'rgba(43, 26, 32, 0.30)',
  alert: '#ff5d53',
  steam: '#d9ece8',
  spotlight: '#ffe8a4',
  emberLight: '#ffb56b'
});

export const TUNING = Object.freeze({
  step: 1 / 60,
  finishDistance: 900,
  baseSpeed: 11.5,
  speedGain: 5.5,
  maxSpeed: 18.5,
  scrollBase: 430,
  scrollGain: 150,
  moveX: 430,
  moveY: 340,
  minX: 130,
  maxX: 780,
  minY: 310,
  maxY: 660,
  lives: 3,
  invulnerable: 1.5,
  hideDuration: 1.9,
  hideCooldown: 3.2,
  dashDuration: 0.30,
  dashCooldown: 2.2,
  dashBoost: 330,
  decoyCooldown: 7,
  decoyLife: 3,
  decoyLureRange: 520,
  goldenDuration: 7,
  goldenMultiplier: 2,
  shieldGlow: 1.2,
  farmerStartX: -270,
  farmerMinX: -285,
  farmerMaxX: 750,
  farmerWalk: 205,
  farmerChase: 292,
  farmerLunge: 450,
  farmerSearch: 155,
  farmerSight: 620,
  farmerMemory: 2.8,
  farmerCatch: 58,
  scorePerMeter: 12,
  cornScore: 75,
  nearScore: 25,
  panSpeed: 210,
  rollerSpeed: 260,
  steamWarn: 0.90,
  steamActive: 1.0,
  steamCycle: 3.0,
  steamHeight: 250,
  tutorialTime: 14,
  hitStop: 0.06,
  maxParticles: 220,
  portraitWidth: 560,
  heartbeatRange: 260
});

export const STAGES = Object.freeze([
  Object.freeze({ id: 'farmyard', name: 'FARMYARD', from: 0, to: 300, color: '#f3bd57', blurb: 'Corn · decoys · hay bales' }),
  Object.freeze({ id: 'barnyard', name: 'BARNYARD', from: 300, to: 600, color: '#e97835', blurb: 'Lanterns · pans · knives' }),
  Object.freeze({ id: 'kitchen', name: 'THE KITCHEN', from: 600, to: 900, color: '#ff5d53', blurb: 'Ovens · steam · rolling pins' })
]);

export const BUTTONS = Object.freeze({
  start: Object.freeze({ x: 470, y: 596, w: 340, h: 70 }),
  restart: Object.freeze({ x: 470, y: 628, w: 340, h: 66 })
});

export const BEST_KEY = 'gobble-getaway.best.v3';

export function stageAt(distance) {
  for (let index = STAGES.length - 1; index >= 0; index -= 1) {
    if (distance >= STAGES[index].from) return STAGES[index];
  }
  return STAGES[0];
}
