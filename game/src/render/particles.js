export function drawSparks(ctx, sparks) {
  for (const particle of sparks.items) {
    const fade = Math.max(0, particle.life / particle.ttl);
    ctx.globalAlpha = fade * (particle.kind === 'halo' ? 0.4 : 0.92);
    if (particle.kind === 'halo') {
      const size = particle.size * (1 + (1 - fade) * 1.6);
      ctx.beginPath();
      ctx.ellipse(particle.x, particle.y, size, size * 0.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.fill();
    } else if (particle.kind === 'ring') {
      const radius = particle.size * (1 + (1 - fade) * 1.2);
      ctx.globalAlpha = fade * 0.64;
      ctx.lineWidth = 3;
      ctx.strokeStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (particle.kind === 'bubble') {
      ctx.lineWidth = 2;
      ctx.strokeStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = fade * 0.5;
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.arc(particle.x - particle.size * 0.3, particle.y - particle.size * 0.35,
        Math.max(1, particle.size * 0.24), 0, Math.PI * 2);
      ctx.fill();
    } else if (particle.kind === 'feather') {
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      ctx.beginPath();
      ctx.ellipse(0, 0, particle.size, particle.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.fill();
      ctx.restore();
    } else if (particle.kind === 'dust') {
      ctx.beginPath();
      ctx.ellipse(particle.x, particle.y, particle.size * (1.4 - fade * 0.4),
        particle.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fillStyle = particle.color;
      ctx.fill();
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
