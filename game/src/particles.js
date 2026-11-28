import { SPECS } from './config.js';

const SHAPES = new Set(['spark', 'dust', 'leaf', 'crumb', 'ring', 'trail', 'smoke']);
const TRAIL_COLORS = ['#ffdb8a', '#fff0c0', '#e69b55', '#9c5b42'];

export function createParticles() {
  const particles = [];
  const trails = [];

  const keep = () => {
    if (particles.length > SPECS.particleCap) particles.splice(0, particles.length - SPECS.particleCap);
    if (trails.length > 80) trails.splice(0, trails.length - 80);
  };

  const add = (particle) => {
    if (!SHAPES.has(particle.shape)) particle.shape = 'spark';
    particles.push({
      x: particle.x,
      y: particle.y,
      vx: particle.vx || 0,
      vy: particle.vy || 0,
      life: particle.life || 0.6,
      ttl: particle.ttl || particle.life || 0.6,
      size: particle.size || 3,
      color: particle.color || '#fff3d6',
      shape: particle.shape,
      spin: particle.spin || 0,
      rot: particle.rot || 0,
      gravity: particle.gravity || 0,
      drag: particle.drag === undefined ? 0.9 : particle.drag,
      glow: particle.glow || 0
    });
    keep();
  };

  const burst = (count, x, y, type, palette) => {
    const colors = palette || ['#fff3d6', '#f6bd55', '#e9a85c'];
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * (type === 'smoke' ? 180 : 250);
      add({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (type === 'spark' ? 60 : 0),
        life: 0.35 + Math.random() * 0.55,
        size: 2 + Math.random() * (type === 'crumb' ? 5 : 4),
        color: colors[index % colors.length],
        shape: type === 'smoke' ? 'smoke' : type === 'leaf' ? 'leaf' : type === 'crumb' ? 'crumb' : 'spark',
        spin: (Math.random() - 0.5) * 9,
        gravity: type === 'leaf' ? 70 : type === 'smoke' ? -22 : 210,
        drag: type === 'smoke' ? 0.96 : 0.9,
        glow: type === 'spark' ? 0.7 : 0
      });
    }
  };

  const ring = (x, y, color, count) => {
    const total = count || 18;
    for (let index = 0; index < total; index += 1) {
      const angle = (index / total) * Math.PI * 2;
      add({
        x,
        y,
        vx: Math.cos(angle) * 230,
        vy: Math.sin(angle) * 190,
        life: 0.42,
        size: 3,
        color,
        shape: 'ring',
        gravity: 0,
        drag: 0.92,
        glow: 0.5
      });
    }
  };

  const wash = (x, y, color, count) => {
    const total = count || 12;
    for (let index = 0; index < total; index += 1) {
      add({
        x: x + (Math.random() - 0.5) * 80,
        y: y + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 120,
        vy: -60 - Math.random() * 160,
        life: 0.7 + Math.random() * 0.4,
        size: 5 + Math.random() * 7,
        color,
        shape: 'smoke',
        gravity: -18,
        drag: 0.97,
        glow: 0.2
      });
    }
  };

  const leafBurst = (x, y, count) => burst(count || 16, x, y, 'leaf', ['#d8894d', '#e9a85c', '#a75e3d', '#f6bd55']);

  const trail = (x, y, type) => {
    trails.push({
      x,
      y,
      type,
      life: type === 'glide' ? 0.38 : 0.28,
      ttl: type === 'glide' ? 0.38 : 0.28,
      color: TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)],
      size: 3 + Math.random() * 4
    });
    keep();
  };

  const update = (dt) => {
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      const damping = Math.pow(particle.drag, dt * 60);
      particle.vx *= damping;
      particle.vy = particle.vy * damping + particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.rot += particle.spin * dt;
    }
    for (let index = trails.length - 1; index >= 0; index -= 1) {
      const mark = trails[index];
      mark.life -= dt;
      mark.y -= dt * 24;
      if (mark.life <= 0) trails.splice(index, 1);
    }
  };

  const drawMark = (ctx, mark, scrollX) => {
    const alpha = Math.max(0, mark.life / mark.ttl);
    ctx.globalAlpha = alpha * 0.72;
    ctx.fillStyle = mark.color;
    ctx.beginPath();
    ctx.ellipse(mark.x - scrollX, mark.y, mark.size, mark.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  const draw = (ctx, scrollX) => {
    ctx.save();
    for (const mark of trails) drawMark(ctx, mark, scrollX || 0);
    for (const particle of particles) {
      const alpha = Math.max(0, particle.life / particle.ttl);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.strokeStyle = particle.color;
      const x = particle.x - (scrollX || 0);
      const y = particle.y;
      if (particle.glow) {
        ctx.shadowBlur = 12 * particle.glow * alpha;
        ctx.shadowColor = particle.color;
      }
      if (particle.shape === 'ring') {
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, particle.size * (1 + (1 - alpha) * 2.4), 0, Math.PI * 2);
        ctx.stroke();
      } else if (particle.shape === 'leaf') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(particle.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, particle.size * 1.7, particle.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (particle.shape === 'smoke') {
        ctx.globalAlpha = alpha * 0.28;
        ctx.beginPath();
        ctx.arc(x, y, particle.size * (1.4 - alpha * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(particle.rot);
        ctx.fillRect(-particle.size * 0.5, -particle.size * 0.5, particle.size, particle.size);
        ctx.restore();
      }
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  };

  return {
    particles,
    trails,
    burst,
    ring,
    wash,
    leafBurst,
    trail,
    update,
    draw,
    drawWorld: draw,
    snapshot() {
      return { count: particles.length, trails: trails.length };
    }
  };
}
