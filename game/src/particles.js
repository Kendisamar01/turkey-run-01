import { PALETTE, RULES } from './config.js';

export function makeEmitter(dice) {
  const flecks = [];
  const halos = [];
  const wisps = [];

  function trim() {
    if (flecks.length > RULES.particleLimit) flecks.splice(0, flecks.length - RULES.particleLimit);
    if (halos.length > 32) halos.splice(0, halos.length - 32);
    if (wisps.length > 64) wisps.splice(0, wisps.length - 64);
  }

  function addFleck(x, y, angle, speed, span, size, color, style) {
    flecks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 24,
      life: span,
      span,
      size,
      color,
      style: style || 'spark',
      spin: dice.span(-7, 7),
      angle
    });
    trim();
  }

  return {
    flecks,
    halos,
    wisps,
    burst(count, x, y, style, colors) {
      const palette = colors || [PALETTE.parchment, PALETTE.honey];
      for (let i = 0; i < count; i += 1) {
        addFleck(
          x, y,
          dice.span(0, Math.PI * 2),
          dice.span(45, 268),
          dice.span(0.32, 0.95),
          dice.span(2.4, 7.2),
          palette[i % palette.length],
          style
        );
      }
    },
    puff(x, y, color, count) {
      for (let i = 0; i < count; i += 1) {
        const span = dice.span(0.45, 1.15);
        wisps.push({
          x: x + dice.span(-26, 26),
          y: y + dice.span(-20, 20),
          vx: dice.span(-38, 38),
          vy: dice.span(-74, -18),
          life: span,
          span,
          size: dice.span(8, 21),
          color: color || PALETTE.parchmentDim
        });
      }
      trim();
    },
    halo(x, y, color, radius) {
      halos.push({ x, y, radius: 9, goal: radius || 64, life: 0.52, span: 0.52, color: color || PALETTE.honeyPale });
      trim();
    },
    trace(x, y, color, size) {
      wisps.push({ x, y, vx: -30, vy: 0, life: 0.32, span: 0.32, size: size || 12, color: color || PALETTE.parchment });
      trim();
    },
    advance(delta) {
      for (let i = flecks.length - 1; i >= 0; i -= 1) {
        const bit = flecks[i];
        bit.life -= delta;
        if (bit.life <= 0) {
          flecks.splice(i, 1);
          continue;
        }
        bit.x += bit.vx * delta;
        bit.y += bit.vy * delta;
        bit.vy += (bit.style === 'smoke' ? -12 : 420) * delta;
        bit.vx *= 1 - delta * 0.85;
        bit.angle += bit.spin * delta;
      }
      for (let i = halos.length - 1; i >= 0; i -= 1) {
        const ring = halos[i];
        ring.life -= delta;
        if (ring.life <= 0) {
          halos.splice(i, 1);
          continue;
        }
        ring.radius += (ring.goal - ring.radius) * Math.min(1, delta * 9);
      }
      for (let i = wisps.length - 1; i >= 0; i -= 1) {
        const wisp = wisps[i];
        wisp.life -= delta;
        if (wisp.life <= 0) {
          wisps.splice(i, 1);
          continue;
        }
        wisp.x += wisp.vx * delta;
        wisp.y += wisp.vy * delta;
      }
    },
    paint(context) {
      context.save();
      for (const wisp of wisps) {
        const alpha = Math.max(0, wisp.life / wisp.span);
        context.globalAlpha = alpha * 0.42;
        context.fillStyle = wisp.color;
        context.beginPath();
        context.arc(wisp.x, wisp.y, wisp.size * (0.5 + alpha * 0.55), 0, Math.PI * 2);
        context.fill();
      }
      for (const ring of halos) {
        const alpha = Math.max(0, ring.life / ring.span);
        context.globalAlpha = alpha * 0.82;
        context.strokeStyle = ring.color;
        context.lineWidth = 2 + alpha * 4.5;
        context.beginPath();
        context.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        context.stroke();
      }
      for (const bit of flecks) {
        const alpha = Math.max(0, bit.life / bit.span);
        context.globalAlpha = alpha;
        context.fillStyle = bit.color;
        if (bit.style === 'smoke') {
          context.beginPath();
          context.arc(bit.x, bit.y, bit.size * (1.2 - alpha * 0.45), 0, Math.PI * 2);
          context.fill();
        } else if (bit.style === 'leaf') {
          context.save();
          context.translate(bit.x, bit.y);
          context.rotate(bit.angle);
          context.beginPath();
          context.ellipse(0, 0, bit.size, bit.size * 0.42, 0, 0, Math.PI * 2);
          context.fill();
          context.restore();
        } else {
          context.save();
          context.translate(bit.x, bit.y);
          context.rotate(bit.angle);
          context.fillRect(-bit.size / 2, -bit.size / 2, bit.size, bit.size * 0.7);
          context.restore();
        }
      }
      context.restore();
    }
  };
}
