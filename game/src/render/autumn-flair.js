import { HUES } from '../config.js';
import { circle, featherShape, glowLabel, label, leaf, panel, star } from './draw-utils.js';

const COLORS = ['#d8894d', '#e9a85c', '#a75e3d', '#f6bd55', '#8f4f36'];

export function createAutumnFlair() {
  const motes = [];
  for (let index = 0; index < 34; index += 1) {
    motes.push({
      x: Math.random() * 1280,
      y: Math.random() * 760,
      depth: 0.4 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.8,
      size: 4 + Math.random() * 7,
      color: COLORS[index % COLORS.length]
    });
  }
  return { motes, phase: 0, titlePulse: 0, endPulse: 0 };
}

export function advanceAutumnFlair(flair, run, dt) {
  flair.phase += dt;
  flair.titlePulse = Math.sin(flair.phase * 2.4) * 0.5 + 0.5;
  flair.endPulse = Math.sin(flair.phase * 3.1) * 0.5 + 0.5;
  const speed = run.screen === 'play' ? run.speed * 0.42 : 16;
  for (const mote of flair.motes) {
    mote.x -= speed * mote.depth * dt;
    mote.y += Math.sin(flair.phase * mote.depth + mote.phase) * dt * 14;
    mote.phase += mote.spin * dt;
    if (mote.x < -40) {
      mote.x = 1320 + Math.random() * 80;
      mote.y = Math.random() * 720;
    }
    if (mote.y > 790) mote.y = 20;
    if (mote.y < 10) mote.y = 780;
  }
}

export function drawAutumnWorld(ctx, run, flair, clock) {
  ctx.save();
  for (const mote of flair.motes) {
    ctx.globalAlpha = 0.12 + mote.depth * 0.14;
    leaf(ctx, mote.x, mote.y, mote.size, mote.phase + clock * 0.5, mote.color);
  }
  ctx.restore();
}

export function drawTitleFlair(ctx, flair, clock, ui) {
  ctx.save();
  const cx = ui.compact ? ui.w / 2 : 640;
  const cy = ui.compact ? 420 : 408;
  ctx.globalAlpha = 0.42 + flair.titlePulse * 0.2;
  for (let index = 0; index < 12; index += 1) {
    const angle = clock * 0.32 + (index / 12) * Math.PI * 2;
    const radius = 190 + Math.sin(clock * 1.2 + index) * 18;
    leaf(ctx, cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius * 0.72,
      8 + (index % 3) * 3, angle + clock, COLORS[index % COLORS.length]);
  }
  ctx.globalAlpha = 0.5;
  star(ctx, cx - 290, 160, 12 + flair.titlePulse * 5, 5, HUES.goldLight, clock * 0.6);
  star(ctx, cx + 290, 160, 12 + (1 - flair.titlePulse) * 5, 5, HUES.goldLight, -clock * 0.6);
  ctx.restore();
}

export function drawEndFlair(ctx, run, flair, clock, ui) {
  ctx.save();
  const cx = ui.compact ? ui.w / 2 : 640;
  const won = run.result === 'escaped';
  const tint = won ? HUES.goldLight : HUES.bad;
  ctx.globalAlpha = 0.26 + flair.endPulse * 0.2;
  for (let index = 0; index < 16; index += 1) {
    const angle = clock * (won ? 0.7 : -0.4) + (index / 16) * Math.PI * 2;
    const radius = 250 + Math.sin(clock * 2 + index) * 22;
    if (won) leaf(ctx, cx + Math.cos(angle) * radius, 340 + Math.sin(angle) * radius * 0.8, 10, angle, COLORS[index % COLORS.length]);
    else circle(ctx, cx + Math.cos(angle) * radius, 340 + Math.sin(angle) * radius * 0.7, 4, HUES.bad);
  }
  ctx.globalAlpha = 0.5 + flair.endPulse * 0.36;
  glowLabel(ctx, won ? '★' : '✕', cx, 128, 34, tint, 'center', 18);
  ctx.restore();
}
