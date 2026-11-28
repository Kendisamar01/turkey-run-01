export const VIEW = Object.freeze({ width: 1280, height: 720, ground: 624 });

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
  shadow: 'rgba(43, 26, 32, 0.28)',
  alert: '#ff5d53'
});

export const TUNING = Object.freeze({
  step: 1 / 60,
  finishDistance: 900,
  baseSpeed: 11,
  speedGain: 5,
  maxSpeed: 18,
  scrollBase: 430,
  scrollGain: 150,
  moveX: 430,
  moveY: 330,
  minX: 110,
  maxX: 760,
  minY: 292,
  maxY: 570,
  lives: 3,
  invulnerable: 1.45,
  hideDuration: 1.9,
  hideCooldown: 3.4,
  dashDuration: 0.28,
  dashCooldown: 2.4,
  dashBoost: 320,
  farmerStartX: -260,
  farmerMinX: -280,
  farmerMaxX: 720,
  farmerWalk: 205,
  farmerChase: 288,
  farmerLunge: 440,
  farmerSearch: 150,
  farmerSight: 620,
  farmerMemory: 2.8,
  farmerCatch: 58,
  scorePerMeter: 12,
  cornScore: 75,
  nearScore: 25
});

export const STAGES = Object.freeze([
  Object.freeze({ id: 'farmyard', name: 'FARMYARD', from: 0, to: 300, blurb: 'The cornfield is behind you' }),
  Object.freeze({ id: 'barnyard', name: 'BARNYARD', from: 300, to: 600, blurb: 'Knives in the rafters' }),
  Object.freeze({ id: 'kitchen', name: 'THE KITCHEN', from: 600, to: 900, blurb: 'Ovens ahead. Do not become dinner.' })
]);

export const BUTTONS = Object.freeze({
  start: Object.freeze({ x: 470, y: 474, w: 340, h: 70 }),
  restart: Object.freeze({ x: 470, y: 560, w: 340, h: 66 })
});

export const BEST_KEY = 'feathers-and-feast.best.v1';

export function stageAt(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}
