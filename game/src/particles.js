import { TUNING } from './config.js';

export function createParticles() {
  return { items: [], emitted: 0 };
}

function push(system, particle) {
  if (system.items.length >= TUNING.maxParticles) system.items.shift();
  system.items.push(particle);
  system.emitted += 1;
}

export function emit(system, random, settings) {
  const total = settings.count || 8;
  const colors = settings.colors || ['#fff2d4'];
  const spread = settings.spread === undefined ? Math.PI * 2 : settings.spread;
  const heading = settings.angle === undefined ? 0 : settings.angle;
  for (let index = 0; index < total; index += 1) {
    const direction = heading + (random() - 0.5) * spread;
    const speed = (settings.speed || 140) * (0.45 + random() * 0.85);
    const life = (settings.life || 0.6) * (0.7 + random() * 0.6);
    push(system, {
      kind: settings.kind || 'spark',
      x: settings.x + (random() - 0.5) * (settings.jitter || 0),
      y: settings.y + (random() - 0.5) * (settings.jitter || 0),
      vx: Math.cos(direction) * speed + (settings.vx || 0),
      vy: Math.sin(direction) * speed + (settings.vy || 0),
      life,
      ttl: life,
      size: (settings.size || 6) * (0.65 + random() * 0.8),
      color: colors[index % colors.length],
      gravity: settings.gravity || 0,
      drag: settings.drag === undefined ? 1.4 : settings.drag,
      rotation: random() * Math.PI * 2,
      spin: (random() - 0.5) * 8
    });
  }
}

export function emitRing(system, x, y, color, size, life) {
  const duration = life || 0.42;
  push(system, {
    kind: 'ring', x, y, vx: 0, vy: 0,
    life: duration, ttl: duration,
    size: size || 24, color,
    gravity: 0, drag: 0, rotation: 0, spin: 0
  });
}

export function emitFeathers(system, random, x, y) {
  emit(system, random, {
    kind: 'feather', x, y, count: 16,
    colors: ['#fff2d4', '#d8a24a', '#a8472d', '#e97835'],
    speed: 220, life: 1.1, size: 10, gravity: 280, drag: 1.1
  });
  emitRing(system, x, y, '#ff5d53', 38);
}

export function emitGold(system, random, x, y) {
  emit(system, random, {
    x, y, count: 24,
    colors: ['#fff2d4', '#f3bd57', '#ffd98a'],
    speed: 200, life: 0.72, size: 6, gravity: -50, drag: 1.8
  });
  emitRing(system, x, y, '#f3bd57', 34);
}

export function emitShield(system, random, x, y) {
  emit(system, random, {
    x, y, count: 26,
    colors: ['#ffe08a', '#e97835', '#fff2d4'],
    speed: 245, life: 0.8, size: 7, gravity: 60, drag: 1.2
  });
  emitRing(system, x, y, '#f3bd57', 48);
  emitRing(system, x, y, '#e97835', 30, 0.32);
}

export function emitDust(system, random, x, y, colors) {
  emit(system, random, {
    kind: 'dust', x, y, count: 12,
    colors: colors || ['#fff2d4', '#d8a24a', '#7d9365'],
    speed: 125, life: 0.7, size: 8, gravity: -40, drag: 1.5
  });
}

export function emitChain(system, random, x, y, tier) {
  const shades = ['#ffd166', '#fff2d4', '#ffe08a', '#f3bd57'];
  emit(system, random, {
    x, y, count: 8 + Math.min(10, tier * 2),
    colors: shades,
    speed: 150 + tier * 22,
    angle: -Math.PI / 2,
    spread: 2.4,
    life: 0.55,
    size: 5,
    gravity: -90,
    drag: 1.6
  });
  if (tier > 1) emitRing(system, x, y, '#ffd166', 26 + tier * 6, 0.5);
}

export function emitSteamBurst(system, random, x, y) {
  emit(system, random, {
    kind: 'dust', x, y, count: 16,
    colors: ['#d9ece8', '#fffaf0', '#c7d3d3'],
    speed: 190, angle: -Math.PI / 2, spread: 1.1,
    life: 0.85, size: 13, gravity: -120, drag: 1.1
  });
}

export function resetParticles(system) {
  system.items.length = 0;
  system.emitted = 0;
}

export function updateParticles(system, dt) {
  const items = system.items;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const particle = items[index];
    particle.life -= dt;
    if (particle.life <= 0) {
      items.splice(index, 1);
      continue;
    }
    const damping = Math.exp(-particle.drag * dt);
    particle.vx *= damping;
    particle.vy = particle.vy * damping + particle.gravity * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.rotation += particle.spin * dt;
  }
}
