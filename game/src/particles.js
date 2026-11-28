import { INK, TUNE } from './config.js';

export function makeParticles(dice) {
  const flecks = [];
  const wisps = [];
  const rings = [];

  function spark(x, y, colors, count, speed) {
    for (let i = 0; i < count; i += 1) {
      if (flecks.length >= TUNE.particleCap) flecks.shift();
      const angle = dice.angle();
      const velocity = (speed || 190) * dice.between(0.35, 1.15);
      const span = dice.between(0.35, 0.85);
      flecks.push({
        x, y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 40,
        life: span,
        span,
        size: dice.between(2, 5),
        tint: dice.choice(colors),
        spin: dice.between(-8, 8),
        drift: dice.between(-90, 90),
        shape: dice.chance(0.35) ? 'leaf' : 'dot'
      });
    }
  }

  function puff(x, y, tint, count) {
    for (let i = 0; i < count; i += 1) {
      if (wisps.length >= 80) wisps.shift();
      const span = dice.between(0.45, 0.95);
      wisps.push({
        x: x + dice.between(-12, 12),
        y: y + dice.between(-12, 12),
        vx: dice.between(-48, 48),
        vy: dice.between(-72, -18),
        size: dice.between(7, 18),
        span,
        life: span,
        tint: tint || INK.parchment
      });
    }
  }

  function halo(x, y, tint, radius) {
    rings.push({ x, y, radius: radius || 18, grow: 165, life: 0.55, span: 0.55, tint: tint || INK.butter });
    if (rings.length > 22) rings.shift();
  }

  function trail(x, y, tint, count) {
    for (let i = 0; i < (count || 3); i += 1) {
      spark(x - i * 9, y + dice.between(-10, 10), [tint || INK.cream], 1, 48);
    }
  }

  function advance(delta) {
    for (let i = flecks.length - 1; i >= 0; i -= 1) {
      const fleck = flecks[i];
      fleck.life -= delta;
      fleck.vy += 310 * delta;
      fleck.vx += fleck.drift * delta;
      fleck.x += fleck.vx * delta;
      fleck.y += fleck.vy * delta;
      fleck.spin += delta * 3;
      if (fleck.life <= 0) flecks.splice(i, 1);
    }
    for (let i = wisps.length - 1; i >= 0; i -= 1) {
      const wisp = wisps[i];
      wisp.life -= delta;
      wisp.x += wisp.vx * delta;
      wisp.y += wisp.vy * delta;
      wisp.size += delta * 14;
      if (wisp.life <= 0) wisps.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i -= 1) {
      const ring = rings[i];
      ring.life -= delta;
      ring.radius += ring.grow * delta;
      if (ring.life <= 0) rings.splice(i, 1);
    }
  }

  function clear() {
    flecks.length = 0;
    wisps.length = 0;
    rings.length = 0;
  }

  return { flecks, wisps, rings, spark, puff, halo, trail, advance, clear };
}
