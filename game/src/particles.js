import { SPECS } from './config.js';

export function makeSparks() {
  return { items: [], total: 0 };
}

function keep(system, particle) {
  if (system.items.length >= SPECS.particleCap) system.items.shift();
  system.items.push(particle);
  system.total += 1;
}

export function spray(system, random, setup) {
  const count = setup.count || 8;
  const shades = setup.colors || ['#fff3d8'];
  const arc = setup.spread === undefined ? Math.PI * 2 : setup.spread;
  const heading = setup.angle === undefined ? 0 : setup.angle;
  for (let index = 0; index < count; index += 1) {
    const direction = heading + (random() - 0.5) * arc;
    const speed = (setup.speed || 140) * (0.42 + random() * 0.88);
    const life = (setup.life || 0.6) * (0.7 + random() * 0.6);
    keep(system, {
      kind: setup.kind || 'spark',
      x: setup.x + (random() - 0.5) * (setup.jitter || 0),
      y: setup.y + (random() - 0.5) * (setup.jitter || 0),
      vx: Math.cos(direction) * speed + (setup.vx || 0),
      vy: Math.sin(direction) * speed + (setup.vy || 0),
      life,
      ttl: life,
      size: (setup.size || 6) * (0.65 + random() * 0.8),
      color: shades[index % shades.length],
      gravity: setup.gravity || 0,
      drag: setup.drag === undefined ? 1.4 : setup.drag,
      rotation: random() * Math.PI * 2,
      spin: (random() - 0.5) * 8
    });
  }
}

export function halo(system, x, y, color, size, life) {
  const span = life || 0.44;
  keep(system, {
    kind: 'halo', x, y, vx: 0, vy: 0, life: span, ttl: span,
    size: size || 24, color, gravity: 0, drag: 0, rotation: 0, spin: 0
  });
}

export function ring(system, x, y, color, size, life) {
  const span = life || 0.5;
  keep(system, {
    kind: 'ring', x, y, vx: 0, vy: 0, life: span, ttl: span,
    size: size || 30, color, gravity: 0, drag: 0, rotation: 0, spin: 0
  });
}

export function featherBurst(system, random, x, y) {
  spray(system, random, {
    kind: 'feather', x, y, count: 22, speed: 240, life: 1.15, size: 10,
    gravity: 290, drag: 1.05, colors: ['#fff3d8', '#d9a44c', '#a94a30', '#ea7a38']
  });
  halo(system, x, y, '#ff6559', 40);
}

export function grainBurst(system, random, x, y) {
  spray(system, random, {
    x, y, count: 26, speed: 205, life: 0.76, size: 6,
    gravity: -50, drag: 1.8, colors: ['#fff3d8', '#f5c25c', '#ffe1a0']
  });
  halo(system, x, y, '#f5c25c', 36);
}

export function guardBurst(system, random, x, y) {
  spray(system, random, {
    x, y, count: 29, speed: 250, life: 0.82, size: 7,
    gravity: 60, drag: 1.2, colors: ['#ffe3a0', '#ea7a38', '#fff3d8']
  });
  ring(system, x, y, '#f5c25c', 52);
  halo(system, x, y, '#ea7a38', 32, 0.34);
}

export function dustCloud(system, random, x, y, colors) {
  spray(system, random, {
    kind: 'dust', x, y, count: 14, speed: 132, life: 0.74, size: 8,
    gravity: -40, drag: 1.5, colors: colors || ['#fff3d8', '#d9a44c', '#88a06f']
  });
}

export function streakCloud(system, random, x, y, tier) {
  const shades = tier > 6 ? ['#ffd470', '#ffe3a0'] : ['#fff3d8', '#ea7a38'];
  spray(system, random, {
    kind: 'spark', x, y, count: 4, speed: 108, angle: Math.PI, spread: 0.8,
    life: 0.44, size: 5, gravity: 30, drag: 2.4, colors: shades
  });
}

export function streakBurst(system, random, x, y, tier) {
  const shades = ['#ffd470', '#fff3d8', '#ffe3a0', '#f5c25c'];
  spray(system, random, {
    x, y, count: 10 + Math.min(12, tier * 2), speed: 150 + tier * 22,
    angle: -Math.PI / 2, spread: 2.4, life: 0.58, size: 5,
    gravity: -90, drag: 1.6, colors: shades
  });
  if (tier > 1) ring(system, x, y, '#ffd470', 30 + tier * 6, 0.5);
}

export function frenzyBurst(system, random, x, y) {
  spray(system, random, {
    x, y, count: 38, speed: 320, life: 0.92, size: 7,
    gravity: -20, drag: 1.1, colors: ['#ffe3a0', '#ea7a38', '#fff3d8', '#ff6559']
  });
  ring(system, x, y, '#ffd470', 62, 0.65);
  halo(system, x, y, '#ea7a38', 92, 0.8);
}

export function steamCloud(system, random, x, y) {
  spray(system, random, {
    kind: 'dust', x, y, count: 18, speed: 190, angle: -Math.PI / 2, spread: 1.1,
    life: 0.9, size: 13, gravity: -120, drag: 1.1,
    colors: ['#e2f0eb', '#fffaf0', '#cbd6d4']
  });
}

export function ciderBubbles(system, random, x, y) {
  spray(system, random, {
    kind: 'bubble', x, y, count: 18, speed: 150, angle: -Math.PI / 2, spread: 1.8,
    life: 0.9, size: 8, gravity: -140, drag: 0.9,
    colors: ['#f0a8d0', '#c66aa6', '#fff3d8']
  });
  ring(system, x, y, '#f0a8d0', 48, 0.6);
}

export function soarBurst(system, random, x, y) {
  spray(system, random, {
    kind: 'feather', x, y, count: 26, speed: 260, angle: -Math.PI / 2, spread: 2.6,
    life: 1.05, size: 9, gravity: -60, drag: 1.1,
    colors: ['#f0a8d0', '#fff3d8', '#ffe3a0', '#c66aa6']
  });
  ring(system, x, y, '#f0a8d0', 72, 0.72);
}

export function clearSparks(system) {
  system.items.length = 0;
  system.total = 0;
}

export function moveSparks(system, dt) {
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
