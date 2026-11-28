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
  const shades = setup.colors || ['#fff2d4'];
  const arc = setup.spread === undefined ? Math.PI * 2 : setup.spread;
  const heading = setup.angle === undefined ? 0 : setup.angle;
  for (let index = 0; index < count; index += 1) {
    const direction = heading + (random() - 0.5) * arc;
    const speed = (setup.speed || 140) * (0.45 + random() * 0.85);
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
  const span = life || 0.42;
  keep(system, {
    kind: 'halo', x, y, vx: 0, vy: 0, life: span, ttl: span,
    size: size || 24, color, gravity: 0, drag: 0, rotation: 0, spin: 0
  });
}

export function featherBurst(system, random, x, y) {
  spray(system, random, {
    kind: 'feather', x, y, count: 18, speed: 230, life: 1.1, size: 10,
    gravity: 290, drag: 1.1, colors: ['#fff2d4', '#d8a24a', '#a8472d', '#e97835']
  });
  halo(system, x, y, '#ff5d53', 38);
}

export function grainBurst(system, random, x, y) {
  spray(system, random, {
    x, y, count: 24, speed: 205, life: 0.72, size: 6,
    gravity: -50, drag: 1.8, colors: ['#fff2d4', '#f3bd57', '#ffd98a']
  });
  halo(system, x, y, '#f3bd57', 34);
}

export function guardBurst(system, random, x, y) {
  spray(system, random, {
    x, y, count: 27, speed: 250, life: 0.8, size: 7,
    gravity: 60, drag: 1.2, colors: ['#ffe08a', '#e97835', '#fff2d4']
  });
  halo(system, x, y, '#f3bd57', 48);
  halo(system, x, y, '#e97835', 30, 0.32);
}

export function dustCloud(system, random, x, y, colors) {
  spray(system, random, {
    kind: 'dust', x, y, count: 12, speed: 130, life: 0.7, size: 8,
    gravity: -40, drag: 1.5, colors: colors || ['#fff2d4', '#d8a24a', '#7d9365']
  });
}

export function streakCloud(system, random, x, y, tier) {
  const shades = tier > 6 ? ['#ffd166', '#ffe08a'] : ['#fff2d4', '#e97835'];
  spray(system, random, {
    kind: 'spark', x, y, count: 3, speed: 105, angle: Math.PI, spread: 0.8,
    life: 0.42, size: 5, gravity: 30, drag: 2.4, colors: shades
  });
}

export function streakBurst(system, random, x, y, tier) {
  const shades = ['#ffd166', '#fff2d4', '#ffe08a', '#f3bd57'];
  spray(system, random, {
    x, y, count: 8 + Math.min(10, tier * 2), speed: 150 + tier * 22,
    angle: -Math.PI / 2, spread: 2.4, life: 0.55, size: 5,
    gravity: -90, drag: 1.6, colors: shades
  });
  if (tier > 1) halo(system, x, y, '#ffd166', 26 + tier * 6, 0.5);
}

export function frenzyBurst(system, random, x, y) {
  spray(system, random, {
    x, y, count: 34, speed: 320, life: 0.9, size: 7,
    gravity: -20, drag: 1.1, colors: ['#ffe08a', '#e97835', '#fff2d4', '#ff5d53']
  });
  halo(system, x, y, '#ffd166', 60, 0.65);
  halo(system, x, y, '#e97835', 88, 0.8);
}

export function steamCloud(system, random, x, y) {
  spray(system, random, {
    kind: 'dust', x, y, count: 16, speed: 190, angle: -Math.PI / 2, spread: 1.1,
    life: 0.85, size: 13, gravity: -120, drag: 1.1,
    colors: ['#d9ece8', '#fffaf0', '#c7d3d3']
  });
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
