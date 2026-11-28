import { ellipse } from './draw-utils.js';

export function drawSparks(ctx, sparks) {
  for (const particle of sparks.items) {
    const fade = Math.max(0, particle.life / particle.ttl);
    ctx.globalAlpha = fade * (particle.kind === 'halo' ? 0.42 : 0.92);
    if (particle.kind === 'halo') {
      const size = particle.size * (1 + (1 - fade) * 1.6);
      ellipse(ctx, particle.x, particle.y, size, size * 0.9, particle.color);
    } else if (particle.kind === 'feather') {
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      ellipse(ctx, 0, 0, particle.size, particle.size * 0.42, particle.color);
      ctx.restore();
    } else if (particle.kind === 'dust') {
      ellipse(ctx, particle.x, particle.y, particle.size * (1.4 - fade * 0.4), particle.size * 0.7, particle.color);
    } else {
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      ctx.fillStyle = particle.color;
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.7);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
