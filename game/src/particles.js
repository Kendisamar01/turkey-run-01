import { TUNING } from './config.js';

export function createParticles() {
  return { items: [], emitted: 0 };
}

function append(system, particle) {
  if (system.items.length >= TUNING.maxParticles) system.items.shift();
  system.items.push(particle);
  system.emitted += 1;
}

export function emit(system, random, settings) {
  const count = settings.count || 8;
  const colors = settings.colors || ['#fff2d4'];
  const spread = settings.spread === undefined ? Math.PI * 2 : settings.spread;
  const angle = settings.angle === undefined ? 0 : settings.angle;
  for (let index = 0; index < count; index += 1) {
    const direction = angle + (random() - 0.5) * spread;
    const speed = (settings.speed || 140) * (0.45 + random() * 0.85);
    const lifetime = (settings.life || 0.6) * (0.7 + random() * 0.6);
    append(system, {
      kind: settings.kind || 'spark',
      x: settings.x + (random() - 0.5) * (settings.jitter || 0),
      y: settings.y + (random() - 0.5) * (settings.jitter || 0),
      vx: Math.cos(direction) * speed + (settings.vx || 0),
      vy: Math.sin(direction) * speed + (settings.vy || 0),
      life: lifetime,
      ttl: lifetime,
      size: (settings.size || 6) * (0.65 + random() * 0.8),
      color: colors[index % colors.length],
      gravity: settings.gravity || 0,
      drag: settings.drag === undefined ? 1.4 : settings.drag,
      rotation: random() * Math.PI * 2,
      spin: (random() - 0.5) * 8
    });
  }
}

export function emitRing(system, x, y, color, size) {
  append(system, {
    kind: 'ring',
    x, y,
    vx: 0,
    vy: 0,
    life: 0.42,
    ttl: 0.42,
    size: size || 24,
    color,
    gravity: 0,
    drag: 0,
    rotation: 0,
    spin: 0
  });
}

export function emitFeathers(system, random, x, y) {
  emit(system, random, {
    kind: 'feather',
    x, y,
    count: 14,
    colors: ['#fff2d4', '#d8a24a', '#a8472d', '#e97835'],
    speed: 210,
    life: 1.1,
    size: 10,
    gravity: 280,
    drag: 1.1
  });
  emitRing(system, x, y, '#ff5d53', 36);
}

export function emitGold(system, random, x, y) {
  emit(system, random, {
    kind: 'spark',
    x, y,
    count: 22,
    colors: ['#fff2d4', '#f3bd57', '#ffd98a'],
    speed: 190,
    life: 0.7,
    size: 6,
    gravity: -40,
    drag: 1.8
  });
  emitRing(system, x, y, '#f3bd57', 32);
}

export function emitShield(system, random, x, y) {
  emit(system, random, {
    kind: 'spark',
    x, y,
    count: 24,
    colors: ['#ffe08a', '#e97835', '#fff2d4'],
    speed: 240,
    life: 0.8,
    size: 7,
    gravity: 60,
    drag: 1.2
  });
  emitRing(system, x, y, '#f3bd57', 46);
  emitRing(system, x, y, '#e97835', 30);
}

export function emitDust(system, random, x, y, colors) {
  emit(system, random, {
    kind: 'dust',
    x, y,
    count: 12,
    colors: colors || ['#fff2d4', '#d8a24a', '#7d9365'],
    speed: 120,
    life: 0.7,
    size: 8,
    gravity: -40,
    drag: 1.5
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
