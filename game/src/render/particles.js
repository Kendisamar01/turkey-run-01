export function drawParticles(ctx, particles) {
  if (!particles) return;
  if (typeof particles.draw === 'function') {
    particles.draw(ctx, 0);
    return;
  }
  const items = Array.isArray(particles) ? particles : particles.items || [];
  for (const item of items) {
    ctx.globalAlpha = Math.max(0, Math.min(1, item.life / (item.ttl || 1)));
    ctx.fillStyle = item.color || '#fff3d6';
    ctx.beginPath();
    ctx.arc(item.x || 0, item.y || 0, item.size || 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
