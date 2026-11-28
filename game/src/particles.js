import { HUES, SPECS } from './config.js';

const KINDS = {
  feather: { color: HUES.featherLight, size: 9, gravity: 120, drag: 1.4 },
  grain: { color: HUES.goldLight, size: 5, gravity: 210, drag: 1.1 },
  dust: { color: '#c7a98c', size: 12, gravity: -12, drag: 2.4 },
  bubble: { color: HUES.cider, size: 6, gravity: -110, drag: 1.2 },
  spark: { color: HUES.gold, size: 4, gravity: 40, drag: 0.9 },
  ring: { color: HUES.cream, size: 18, gravity: 0, drag: 0 },
  streak: { color: HUES.creamDim, size: 3, gravity: 0, drag: 0.4 }
};

export function makeParticles() {
  const items = [];

  function add(particle) {
    items.push(particle);
    if (items.length > SPECS.particleCap) items.splice(0, items.length - SPECS.particleCap);
  }

  function spew(kind, x, y, count, options) {
    const config = KINDS[kind] || KINDS.spark;
    const angle = options && options.angle !== undefined ? options.angle : -Math.PI / 2;
    const spread = options && options.spread !== undefined ? options.spread : Math.PI * 2;
    const speed = options && options.speed !== undefined ? options.speed : 220;
    const life = options && options.life !== undefined ? options.life : 0.75;
    const color = options && options.color !== undefined ? options.color : config.color;
    const size = options && options.size !== undefined ? options.size : config.size;
    for (let i = 0; i < count; i += 1) {
      const direction = angle + (Math.random() - 0.5) * spread;
      const pace = speed * (0.45 + Math.random() * 0.85);
      add({
        kind,
        x: x + (Math.random() - 0.5) * (options && options.jitter ? options.jitter : 18),
        y: y + (Math.random() - 0.5) * (options && options.jitter ? options.jitter : 18),
        vx: Math.cos(direction) * pace + (options && options.drift ? options.drift : 0),
        vy: Math.sin(direction) * pace,
        life: life * (0.6 + Math.random() * 0.8),
        span: life,
        size: size * (0.65 + Math.random() * 0.8),
        color,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 9,
        gravity: config.gravity,
        drag: config.drag
      });
    }
  }

  return {
    items,
    spew,
    featherBurst(x, y, count) {
      spew('feather', x, y, count || 9, { speed: 260, life: 1.1, spread: Math.PI * 2 });
    },
    grainBurst(x, y, count) {
      spew('grain', x, y, count || 14, { speed: 300, life: 0.8, spread: Math.PI * 2 });
    },
    dustCloud(x, y, count) {
      spew('dust', x, y, count || 12, { speed: 180, life: 0.7, spread: Math.PI * 2 });
    },
    streakCloud(x, y, count) {
      spew('streak', x, y, count || 10, { speed: 420, life: 0.34, angle: Math.PI, spread: 0.55, drift: -180 });
    },
    ciderBubbles(x, y, count) {
      spew('bubble', x, y, count || 13, { speed: 180, life: 0.85, spread: Math.PI * 2 });
    },
    pepperBlast(x, y, count) {
      spew('spark', x, y, count || 20, { speed: 430, life: 0.55, color: HUES.pepper, spread: Math.PI * 2 });
    },
    smashBurst(x, y, count) {
      spew('spark', x, y, count || 16, { speed: 480, life: 0.48, color: HUES.goldLight, spread: Math.PI * 2 });
    },
    cackleBurst(x, y, count) {
      spew('spark', x, y, count || 26, { speed: 520, life: 0.72, color: HUES.goldLight, spread: Math.PI * 2 });
      spew('feather', x, y, 8, { speed: 300, life: 1.15, spread: Math.PI * 2 });
      add({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.6, span: 0.6, size: 26, color: HUES.goldLight, rot: 0, spin: 0, gravity: 0, drag: 0 });
    },
    halo(x, y, color, size) {
      add({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.5, span: 0.5, size: size || 22, color: color || HUES.cream, rot: 0, spin: 0, gravity: 0, drag: 0 });
    },
    move(dt) {
      for (let i = items.length - 1; i >= 0; i -= 1) {
        const particle = items[i];
        particle.life -= dt;
        if (particle.life <= 0) {
          items.splice(i, 1);
          continue;
        }
        particle.vy += particle.gravity * dt;
        const slowdown = Math.max(0, 1 - particle.drag * dt);
        particle.vx *= slowdown;
        particle.vy *= slowdown;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.rot += particle.spin * dt;
      }
    }
  };
}
