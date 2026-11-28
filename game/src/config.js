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
  emberLight: '#ffb56b',
  chain: '#ffd166',
  mint: '#a8d5a2',
  flour: '#fffaf0'
});

export const TUNING = Object.freeze({
  step: 1 / 60,
  finishDistance: 900,
  baseSpeed: 12,
  speedGain: 5,
  maxSpeed: 19,
  scrollBase: 430,
  scrollGain: 150,
  moveX: 470,
  moveY: 370,
  minX: 120,
  maxX: 820,
  minY: 315,
  maxY: 660,
  lives: 4,
  invulnerable: 1.8,
  hideDuration: 2.2,
  hideCooldown: 3.1,
  dashDuration: 0.34,
  dashCooldown: 1.9,
  dashBoost: 360,
  decoyCooldown: 6.2,
  decoyLife: 3.3,
  decoyLureRange: 560,
  goldenDuration: 7,
  goldenMultiplier: 2,
  shieldGlow: 1.2,
  farmerStartX: -270,
  farmerMinX: -285,
  farmerMaxX: 330,
  farmerWalk: 190,
  farmerChase: 268,
  farmerLunge: 400,
  farmerSearch: 150,
  farmerSight: 620,
  farmerMemory: 2.6,
  farmerCatch: 42,
  scorePerMeter: 15,
  cornScore: 80,
  nearScore: 45,
  chainWindow: 4.5,
  chainMax: 12,
  chainBonus: 35,
  panSpeed: 210,
  rollerSpeed: 260,
  steamWarn: 1.1,
  steamActive: 0.85,
  steamCycle: 3.0,
  steamHeight: 250,
  tutorialTime: 13,
  introTime: 2.4,
  hitStop: 0.07,
  maxParticles: 240,
  portraitWidth: 560,
  heartbeatRange: 270
});

export const STAGES = Object.freeze([
  Object.freeze({ id: 'farmyard', name: 'AUTUMN FARMYARD', from: 0, to: 300, color: '#f3bd57', blurb: 'Corn · hay · a farmer with a net' }),
  Object.freeze({ id: 'barnyard', name: 'LANTERN BARN', from: 300, to: 600, color: '#e97835', blurb: 'Knives · pans · flying pies' }),
  Object.freeze({ id: 'kitchen', name: 'THE KITCHEN', from: 600, to: 900, color: '#ff5d53', blurb: 'Ovens · steam · rolling pins' })
]);

export const BUTTONS = Object.freeze({
  start: Object.freeze({ x: 470, y: 596, w: 340, h: 70 }),
  restart: Object.freeze({ x: 470, y: 628, w: 340, h: 66 })
});

export const BEST_KEY = 'gobble-getaway.best.v4';

export function stageAt(distance) {
  for (let index = STAGES.length - 1; index >= 0; index -= 1) {
    if (distance >= STAGES[index].from) return STAGES[index];
  }
  return STAGES[0];
}

export function chainMultiplier(count) {
  const tier = Math.floor(Math.min(TUNING.chainMax, count) / 3);
  return 1 + Math.min(2.5, tier * 0.25);
}
