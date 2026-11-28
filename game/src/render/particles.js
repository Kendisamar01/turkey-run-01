import { clamp01, easeOutCubic } from '../tween.js';

function drawSpark(ctx, particle, alpha) {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(Math.atan2(particle.vy, particle.vx));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = particle.color;
  ctx.fillRect(-particle.size * 1.5, -particle.size * 0.28, particle.size * 3, particle.size * 0.56);
  ctx.restore();
}

function drawFeather(ctx, particle, alpha) {
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = particle.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, particle.size * 0.42, particle.size, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 26, 32, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -particle.size * 0.9);
  ctx.lineTo(0, particle.size * 0.9);
  ctx.stroke();
  ctx.restore();
}

function drawDust(ctx, particle, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha * 0.55;
  ctx.fillStyle = particle.color;
  ctx.beginPath();
  ctx.arc(particle.x, particle.y, particle.size * (1.1 + (1 - particle.life / particle.ttl) * 0.9), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, particle, alpha) {
  const progress = easeOutCubic(1 - particle.life / particle.ttl);
  ctx.save();
  ctx.globalAlpha = alpha * (1 - progress);
  ctx.strokeStyle = particle.color;
  ctx.lineWidth = 5 * (1 - progress) + 1;
  ctx.beginPath();
  ctx.arc(particle.x, particle.y, particle.size * (0.4 + progress * 1.5), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const particle of particles.items) {
    const alpha = clamp01(particle.life / particle.ttl);
    if (particle.kind === 'feather') drawFeather(ctx, particle, alpha);
    else if (particle.kind === 'dust') drawDust(ctx, particle, alpha);
    else if (particle.kind === 'ring') drawRing(ctx, particle, alpha);
    else drawSpark(ctx, particle, alpha);
  }
  ctx.globalAlpha = 1;
}
