import { HUES } from '../config.js';
import { circle, featherShape, glowLabel, label, leaf, panel, star } from './draw-utils.js';

const LEAF_TINTS = ['rgba(246,189,85,0.34)', 'rgba(207,106,50,0.3)', 'rgba(239,143,158,0.22)'];

export function createAutumnFlair() {
  const leaves = [];
  for (let i = 0; i < 30; i += 1) {
    leaves.push({
      x: (i * 193) % 1340 - 20,
      y: 48 + ((i * 127) % 610),
      size: 5 + (i % 4) * 2.5,
      phase: i * 1.31,
      speed: 14 + (i % 7) * 5,
      tint: LEAF_TINTS[i % LEAF_TINTS.length]
    });
  }
  const motes = [];
  for (let i = 0; i < 22; i += 1) {
    motes.push({
      x: (i * 271) % 1280,
      y: 180 + ((i * 97) % 430),
      phase: i * 0.77,
      radius: 1.5 + (i % 3) * 0.8
    });
  }
  return { leaves, motes, draft: 0, beacon: 0 };
}

export function advanceAutumnFlair(flair, run, dt) {
  flair.draft += dt;
  flair.beacon += dt * (run.screen === 'play' ? 1 : 0.45);
}

function driftingLeaves(ctx, flair, clock, alpha) {
  ctx.save();
  for (const item of flair.leaves) {
    const x = ((item.x + clock * item.speed) % 1340) - 30;
    const y = item.y + Math.sin(clock * 0.9 + item.phase) * 24;
    ctx.globalAlpha = alpha;
    leaf(ctx, x, y, item.size, Math.sin(clock * 1.3 + item.phase) * 1.6, item.tint);
  }
  ctx.restore();
}

function fireflyMotes(ctx, flair, clock, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const mote of flair.motes) {
    const glow = 0.4 + 0.6 * Math.abs(Math.sin(clock * 1.7 + mote.phase));
    ctx.globalAlpha = alpha * glow;
    ctx.beginPath();
    ctx.arc(mote.x + Math.sin(clock * 0.6 + mote.phase) * 22, mote.y + Math.cos(clock * 0.8 + mote.phase) * 16, mote.radius, 0, Math.PI * 2);
    ctx.fillStyle = HUES.goldLight;
    ctx.fill();
  }
  ctx.restore();
}

function ovenBreath(ctx, run, clock) {
  if (!run.props || !run.props.items) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (const item of run.props.items) {
    if (item.type !== 'oven' && item.type !== 'steam') continue;
    if (item.x < -60 || item.x > 1360) continue;
    const originX = item.x + (item.type === 'oven' ? 12 : 0);
    const originY = item.type === 'oven' ? item.y - 34 : item.y - 18;
    for (let strand = 0; strand < 3; strand += 1) {
      const sway = Math.sin(clock * 2.1 + item.x * 0.01 + strand) * 13;
      const lift = (clock * 38 + strand * 27 + item.x) % 92;
      ctx.globalAlpha = 0.19 * (1 - lift / 92);
      ctx.beginPath();
      ctx.moveTo(originX + strand * 7, originY - lift * 0.4);
      ctx.quadraticCurveTo(
        originX + strand * 7 + sway,
        originY - lift * 0.7,
        originX + strand * 7 + sway * 0.4,
        originY - lift
      );
      ctx.strokeStyle = HUES.steam;
      ctx.lineWidth = 3 + strand;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawAutumnWorld(ctx, run, flair, clock) {
  if (run.screen === 'title') return;
  driftingLeaves(ctx, flair, clock, run.sceneIndex === 2 ? 0.55 : 0.78);
  fireflyMotes(ctx, flair, clock, run.sceneIndex === 2 ? 0.5 : 0.8);
  if (run.sceneIndex === 2) ovenBreath(ctx, run, clock);
}

function bunting(ctx, ui, clock) {
  const span = ui.w;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 24 + Math.sin(clock * 1.2) * 3);
  ctx.quadraticCurveTo(span / 2, 62, span, 24 + Math.sin(clock * 1.2 + 1) * 3);
  ctx.strokeStyle = 'rgba(255,224,154,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const count = Math.max(9, Math.floor(span / 62));
  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const x = t * span;
    const y = 24 + 38 * t * (1 - t) * 2 + Math.sin(clock * 1.2) * 3;
    const tint = ['#f6bd55', '#ef8f9e', '#cf6a32', '#93c26b'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x, y + 20 + Math.sin(clock * 3 + i) * 2);
    ctx.closePath();
    ctx.fillStyle = tint;
    ctx.globalAlpha = 0.74;
    ctx.fill();
  }
  ctx.restore();
}

function lantern(ctx, x, y, clock, mirrored) {
  const bob = Math.sin(clock * 1.4 + (mirrored ? 1.8 : 0)) * 6;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.strokeStyle = 'rgba(255,243,214,0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -y - 10);
  ctx.lineTo(0, -22);
  ctx.stroke();
  ctx.shadowColor = HUES.gold;
  ctx.shadowBlur = 26;
  panel(ctx, -17, -22, 34, 44, 'rgba(246,189,85,0.92)', '#7a4d25', 10);
  ctx.shadowBlur = 0;
  label(ctx, '*', 0, 0, 22, '#7a4d25', 'center', true);
  ctx.restore();
}

function orbitingLeaves(ctx, clock, ui) {
  const cx = ui.w / 2;
  for (let i = 0; i < 11; i += 1) {
    const angle = clock * 0.42 + (i * Math.PI * 2) / 11;
    const x = cx + Math.cos(angle) * Math.min(520, ui.w * 0.46);
    const y = 392 + Math.sin(angle) * 128;
    leaf(ctx, x, y, 8 + (i % 3) * 3, angle * 1.7, LEAF_TINTS[i % LEAF_TINTS.length]);
  }
}

function fanBadge(ctx, x, y, clock) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5 + Math.sin(clock * 2) * 0.1);
  ctx.shadowColor = '#e89b62';
  ctx.shadowBlur = 18;
  featherShape(ctx, 15, '#e89b62', '#7a4d25');
  ctx.restore();
}

export function drawTitleFlair(ctx, flair, clock, ui) {
  bunting(ctx, ui, clock);
  const narrow = ui.w < 600;
  lantern(ctx, narrow ? 34 : 96, narrow ? 152 : 196, clock, false);
  lantern(ctx, narrow ? ui.w - 34 : ui.w - 96, narrow ? 152 : 196, clock, true);
  orbitingLeaves(ctx, clock, ui);

  const width = narrow ? 268 : 356;
  const left = ui.w / 2 - width / 2;
  const top = narrow ? 78 : 88;
  const beat = 0.9 + Math.sin(clock * 4) * 0.06;
  ctx.save();
  ctx.translate(ui.w / 2, top + 13);
  ctx.scale(beat, beat);
  ctx.translate(-ui.w / 2, -(top + 13));
  panel(ctx, left, top, width, 27, 'rgba(27,16,24,0.86)', HUES.gold, 12);
  label(ctx, 'NEW · FEATHER FAN [K]', ui.w / 2, top + 14, narrow ? 11 : 13, HUES.goldLight, 'center', true);
  ctx.restore();
  fanBadge(ctx, left + 14, top + 42, clock);
  fanBadge(ctx, left + width - 14, top + 42, clock + 1.4);

  const shine = 0.55 + 0.45 * Math.abs(Math.sin(clock * 2.6));
  ctx.save();
  ctx.globalAlpha = shine;
  star(ctx, ui.w / 2 - (narrow ? 92 : 210), narrow ? 322 : 342, 7, 5, HUES.goldLight, clock);
  star(ctx, ui.w / 2 + (narrow ? 92 : 210), narrow ? 322 : 342, 7, 5, HUES.goldLight, -clock);
  ctx.restore();
}

export function drawEndFlair(ctx, run, flair, clock, ui) {
  const escaped = run.result === 'escaped';
  const center = ui.w / 2;
  ctx.save();
  for (let i = 0; i < 28; i += 1) {
    const angle = (i * Math.PI * 2) / 28 + clock * (escaped ? 0.22 : -0.14);
    const radius = Math.min(ui.w * 0.42, 380) + Math.sin(clock * 2 + i) * 16;
    const x = center + Math.cos(angle) * radius;
    const y = 390 + Math.sin(angle) * radius * 0.6;
    ctx.globalAlpha = 0.2 + 0.26 * Math.abs(Math.sin(clock * 3 + i));
    if (escaped) star(ctx, x, y, 4 + (i % 3), 5, i % 2 ? HUES.goldLight : HUES.rose, angle);
    else circle(ctx, x, y, 2.5 + (i % 2), i % 3 ? HUES.featherLight : HUES.bad);
  }
  ctx.restore();

  const bonusLines = [];
  const glide = run.glide;
  const fan = run.fan;
  if (glide && glide.uses > 0 && glide.bonus > 0) bonusLines.push(`GRAVY BONUS +${glide.bonus}`);
  if (fan && fan.uses > 0 && fan.bonus > 0) bonusLines.push(`FAN BONUS +${fan.bonus}`);
  bonusLines.slice(0, 2).forEach((line, index) => {
    const y = (ui.w < 600 ? 560 : 578) + index * (ui.w < 600 ? 14 : 17);
    glowLabel(ctx, line, center, y, ui.w < 600 ? 10 : 12, index ? '#e89b62' : HUES.gold, 'center', 8);
  });
}
