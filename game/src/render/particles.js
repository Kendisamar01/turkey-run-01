import { circle, ellipse, featherShape, star, strokeLine } from './draw-utils.js';

export function drawParticles(ctx, particles) {
  for (const particle of particles.items) {
    const alpha = Math.max(0, particle.life / particle.span);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (particle.kind === 'ring') {
      const growth = 1 + (1 - alpha) * 2.3;
      ctx.strokeStyle = particle.color;
      ctx.lineWidth = 4 * alpha + 1;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * growth, 0, Math.PI * 2);
      ctx.stroke();
    } else if (particle.kind === 'feather') {
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rot);
      featherShape(ctx, particle.size, particle.color, 'rgba(40,20,20,0.35)');
    } else if (particle.kind === 'dust') {
      ctx.strokeStyle = particle.color;
      ctx.lineWidth = particle.size * 0.5 * alpha;
      ctx.lineCap = 'round';
      strokeLine(ctx, particle.x - particle.size, particle.y, particle.x + particle.size, particle.y, particle.color, particle.size * 0.5 * alpha);
    } else if (particle.kind === 'bubble') {
      circle(ctx, particle.x, particle.y, particle.size, 'rgba(226,162,75,0.22)', particle.color, 2);
      circle(ctx, particle.x - particle.size * 0.3, particle.y - particle.size * 0.3, particle.size * 0.25, 'rgba(255,243,214,0.7)');
    } else if (particle.kind === 'streak') {
      strokeLine(ctx, particle.x, particle.y, particle.x + particle.size * 3, particle.y, particle.color, 2);
    } else if (particle.kind === 'grain') {
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rot);
      ellipse(ctx, 0, 0, particle.size * 0.6, particle.size, particle.color);
    } else {
      star(ctx, particle.x, particle.y, particle.size, 4, particle.color, particle.rot);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
