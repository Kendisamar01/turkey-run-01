import { CANVAS, PALETTE, RULES } from '../config.js';
import { POWER_NAMES, POWERS, isRunning } from '../powers.js';
import { aura, box, meter, sparkle, type } from './draw.js';

const ORDER = ['halo', 'frenzy', 'rally', 'feast', 'fan', 'volley', 'gust', 'cackle', 'spin', 'glide', 'soar'];

function heart(ctx, x, y, size, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? PALETTE.berry : 'rgba(255,230,200,0.16)';
  ctx.strokeStyle = full ? PALETTE.berryPale : 'rgba(255,230,200,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.8);
  ctx.bezierCurveTo(-size * 1.6, -size * 0.2, -size * 0.7, -size * 1.2, 0, -size * 0.45);
  ctx.bezierCurveTo(size * 0.7, -size * 1.2, size * 1.6, -size * 0.2, 0, size * 0.8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLives(ctx, run, x, y, scale) {
  for (let i = 0; i < 4; i += 1) heart(ctx, x + i * 24 * scale, y, 9 * scale, i < run.lives);
}

function drawProgress(ctx, run, x, y, width, compact) {
  const h = compact ? 9 : 13;
  box(ctx, x, y, width, h, h / 2, 'rgba(24,14,19,0.72)', 'rgba(255,231,183,0.25)', 1);
  const fill = Math.max(h, width * run.progress);
  box(ctx, x + 1, y + 1, fill - 2, h - 2, (h - 2) / 2, PALETTE.honey, null, 0);
  const positions = [300 / RULES.goal, 600 / RULES.goal];
  for (const position of positions) {
    ctx.fillStyle = 'rgba(255,240,210,0.72)';
    ctx.fillRect(x + width * position - 1, y - 3, 2, h + 6);
  }
  type(ctx, `${Math.floor(run.distance)}m`, x + width / 2, y + h / 2, compact ? 11 : 14, PALETTE.charcoal, 'center', 800);
}

function drawPowerStrip(ctx, run, x, y, compact) {
  const cellW = compact ? 31 : 47;
  const gap = compact ? 4 : 6;
  const cellH = compact ? 20 : 28;
  const cols = compact ? 6 : 11;
  ORDER.forEach((name, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const px = x + col * (cellW + gap);
    const py = y + row * (cellH + gap);
    const slot = run.powers[name];
    const spec = POWERS[name];
    const active = slot.active > 0;
    const full = slot.charge >= 100 && !active;
    const fill = active ? slot.active / spec.time : slot.charge / 100;
    box(
      ctx, px, py, cellW, cellH, 6,
      active ? 'rgba(255,225,150,0.3)' : 'rgba(21,12,17,0.72)',
      full ? PALETTE.honeyPale : active ? PALETTE.honey : 'rgba(255,232,192,0.22)',
      full || active ? 2 : 1
    );
    meter(ctx, px + 2, py + cellH - 5, cellW - 4, 3, fill, active ? PALETTE.honeyPale : full ? PALETTE.honey : PALETTE.toffee, 'rgba(255,255,255,0.09)');
    type(ctx, compact ? spec.short.slice(0, 3) : spec.short, px + cellW / 2, py + cellH / 2 - 2, compact ? 8 : 10, active ? PALETTE.charcoal : full ? PALETTE.honeyPale : PALETTE.parchmentDim, 'center', 800);
  });
}

function drawChain(ctx, run, x, y, compact) {
  if (run.chain.count <= 0) return;
  const width = compact ? 118 : 188;
  const pulse = 1 + run.chain.pulse * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  box(ctx, -width / 2, -14, width, 28, 14, 'rgba(31,17,23,0.82)', PALETTE.honey, 2);
  type(ctx, `CHAIN ${run.chain.count}  x${run.chain.mult.toFixed(1)}`, 0, 0, compact ? 11 : 14, PALETTE.honeyPale, 'center', 800);
  ctx.restore();
  meter(ctx, x - width / 2, y + 17, width, 4, run.chain.left / RULES.chainWindow, PALETTE.honeyPale, 'rgba(255,255,255,0.1)');
}

function drawBanner(ctx, run, cx, y, compact) {
  if (!run.banner) return;
  const arrival = Math.min(1, run.banner.age * 5);
  const fade = Math.min(1, run.banner.left * 2.2);
  ctx.save();
  ctx.globalAlpha = arrival * fade;
  const width = compact ? 330 : 620;
  box(ctx, cx - width / 2, y - 30, width, compact ? 62 : 72, 18, 'rgba(25,14,20,0.86)', PALETTE.honeyPale, 2);
  aura(ctx, cx, y, compact ? 160 : 260, run.banner.tint || PALETTE.honey, 0.16);
  type(ctx, run.banner.title, cx, y - 8, compact ? 20 : 31, run.banner.tint || PALETTE.honeyPale, 'center', 900);
  type(ctx, run.banner.note, cx, y + 18, compact ? 11 : 15, PALETTE.parchment, 'center', 600);
  ctx.restore();
}

function drawCoach(ctx, run, x, y, compact) {
  if (run.coach.gone) return;
  const alpha = Math.min(1, run.coach.time * 1.6 + 0.65);
  ctx.save();
  ctx.globalAlpha = alpha;
  const width = compact ? 286 : 440;
  box(ctx, x, y, width, compact ? 34 : 42, 12, 'rgba(25,14,20,0.78)', 'rgba(255,230,184,0.28)', 1);
  type(ctx, run.coach.hint, x + width / 2, y + (compact ? 17 : 21), compact ? 11 : 14, PALETTE.parchment, 'center', 700);
  ctx.restore();
}

function drawSlowOverlay(ctx, run, view, clock) {
  if (!isRunning(run.powers, 'halo')) return;
  const { cssW, cssH } = view;
  ctx.save();
  const tint = ctx.createRadialGradient(cssW / 2, cssH / 2, cssH * 0.16, cssW / 2, cssH / 2, cssH * 0.82);
  tint.addColorStop(0, 'rgba(255,226,151,0.03)');
  tint.addColorStop(1, 'rgba(232,158,62,0.32)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, cssW, cssH);
  const ring = 54 + Math.sin(clock * 5) * 5;
  ctx.strokeStyle = PALETTE.syrupPale;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cssW / 2, cssH / 2, ring, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const angle = clock * 0.8 + i * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(cssW / 2 + Math.cos(angle) * ring * 0.72, cssH / 2 + Math.sin(angle) * ring * 0.72);
    ctx.lineTo(cssW / 2 + Math.cos(angle) * ring * 0.94, cssH / 2 + Math.sin(angle) * ring * 0.94);
    ctx.stroke();
  }
  type(ctx, 'MOLASSES TIME  x3.4', cssW / 2, cssH / 2 + ring + 24, 16, PALETTE.syrupPale, 'center', 900);
  ctx.restore();
}

function addTarget(view, action, x, y, w, h, label, hot) {
  view.targets.push({ action, x, y, w, h, label, hot });
}

function drawTouchButton(ctx, view, action, x, y, w, h, label, hot, tint) {
  const hovered = view.pointer.uiX >= x && view.pointer.uiX <= x + w && view.pointer.uiY >= y && view.pointer.uiY <= y + h;
  box(
    ctx, x, y, w, h, 12,
    hot ? 'rgba(247,193,93,0.72)' : hovered ? 'rgba(255,231,171,0.34)' : 'rgba(27,16,22,0.72)',
    hot ? PALETTE.honeyPale : 'rgba(255,231,183,0.4)',
    hot ? 2 : 1
  );
  type(ctx, label, x + w / 2, y + h / 2, 11, hot ? PALETTE.charcoal : tint || PALETTE.parchment, 'center', 800);
  addTarget(view, action, x, y, w, h, label, hot);
}

function drawTouchControls(ctx, run, view) {
  view.targets = [];
  if (!view.portrait) return;
  drawTouchButton(ctx, view, 'left', 18, 690, 54, 54, '◀', false);
  drawTouchButton(ctx, view, 'right', 80, 690, 54, 54, '▶', false);
  drawTouchButton(ctx, view, 'up', 49, 630, 54, 54, '▲', false);
  drawTouchButton(ctx, view, 'down', 49, 748, 54, 54, '▼', false);
  drawTouchButton(ctx, view, 'dash', 152, 636, 74, 42, 'DASH', run.bird.dashWait <= 0);
  drawTouchButton(ctx, view, 'rally', 286, 538, 72, 44, 'RALLY', run.powers.rally.ready, PALETTE.convoyPale);
  drawTouchButton(ctx, view, 'hide', 286, 576, 72, 44, 'HIDE', run.bird.veilWait <= 0, PALETTE.straw);
  drawTouchButton(ctx, view, 'halo', 286, 614, 72, 44, 'SLOW', run.powers.halo.ready, PALETTE.syrupPale);
  drawTouchButton(ctx, view, 'fan', 286, 707, 72, 44, 'FAN', run.powers.fan.ready, PALETTE.parchment);
  drawTouchButton(ctx, view, 'volley', 286, 745, 72, 44, 'BERRY', run.powers.volley.ready, PALETTE.berryPale);
  drawTouchButton(ctx, view, 'pause', 334, 20, 44, 32, 'II', false);
}

export function paintHud(ctx, run, view, clock) {
  const { cssW, cssH } = view;
  const compact = view.portrait;
  drawTouchControls(ctx, run, view);
  drawSlowOverlay(ctx, run, view, clock);
  if (!compact) {
    box(ctx, 20, 18, 350, 68, 16, 'rgba(25,14,20,0.76)', 'rgba(255,231,183,0.24)', 1);
    type(ctx, 'THE GREAT GOBBLE GETAWAY', 38, 40, 16, PALETTE.honeyPale, 'left', 800);
    type(ctx, `${Math.floor(run.score).toLocaleString()}`, 38, 68, 27, PALETTE.parchment, 'left', 900);
    type(ctx, `BEST ${run.best.toLocaleString()}`, 218, 68, 13, PALETTE.parchmentDim, 'left', 700);
    drawLives(ctx, run, 332, 66, 1);
    drawProgress(ctx, run, 430, 30, 420, false);
    type(ctx, run.act.title, 640, 64, 14, PALETTE.honeyPale, 'center', 800);
    drawPowerStrip(ctx, run, 20, 104, false);
    drawChain(ctx, run, 1080, 46, false);
    drawBanner(ctx, run, cssW / 2, 154, false);
    drawCoach(ctx, run, 28, cssH - 60, false);
    if (run.spotted > 0.6) type(ctx, 'SPOTTED!', 1090, 94, 18, PALETTE.alarm, 'center', 900);
  } else {
    box(ctx, 12, 12, 252, 70, 14, 'rgba(25,14,20,0.78)', 'rgba(255,231,183,0.24)', 1);
    type(ctx, 'GOBBLE GETAWAY', 24, 30, 12, PALETTE.honeyPale, 'left', 800);
    type(ctx, Math.floor(run.score).toLocaleString(), 24, 58, 22, PALETTE.parchment, 'left', 900);
    type(ctx, `BEST ${run.best.toLocaleString()}`, 142, 58, 10, PALETTE.parchmentDim, 'left', 700);
    drawLives(ctx, run, 210, 58, 0.72);
    drawProgress(ctx, run, 14, 94, 280, true);
    drawPowerStrip(ctx, run, 12, 114, true);
    drawChain(ctx, run, 176, 184, true);
    drawBanner(ctx, run, cssW / 2, 254, true);
    drawCoach(ctx, run, 12, 300, true);
    if (run.spotted > 0.6) type(ctx, 'SPOTTED!', 330, 110, 13, PALETTE.alarm, 'center', 900);
  }
  if (run.scorePulse > 0) {
    ctx.save();
    ctx.globalAlpha = run.scorePulse * 0.4;
    ctx.strokeStyle = PALETTE.honeyPale;
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, cssW, cssH);
    ctx.restore();
  }
  if (run.bruise > 0) {
    ctx.save();
    ctx.globalAlpha = run.bruise * 0.7;
    ctx.fillStyle = PALETTE.alarm;
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.restore();
  }
}

export function paintTitle(ctx, run, view, clock) {
  const { cssW, cssH } = view;
  const compact = view.portrait;
  view.targets = [];
  ctx.save();
  ctx.fillStyle = 'rgba(22,12,18,0.34)';
  ctx.fillRect(0, 0, cssW, cssH);
  const titleY = compact ? 118 : 146;
  aura(ctx, cssW / 2, titleY, compact ? 220 : 400, PALETTE.honey, 0.28);
  type(ctx, 'THE GREAT', cssW / 2, titleY - (compact ? 30 : 44), compact ? 26 : 38, PALETTE.honeyPale, 'center', 900);
  type(ctx, 'GOBBLE GETAWAY', cssW / 2, titleY + (compact ? 8 : 14), compact ? 30 : 62, PALETTE.parchment, 'center', 900);
  type(ctx, '900m of farmyard chaos. One very determined turkey.', cssW / 2, titleY + (compact ? 47 : 72), compact ? 11 : 16, PALETTE.parchmentDim, 'center', 600);
  const panelY = compact ? 520 : 574;
  box(ctx, cssW / 2 - (compact ? 164 : 350), panelY, compact ? 328 : 700, compact ? 122 : 118, 20, 'rgba(24,14,20,0.82)', 'rgba(255,231,183,0.32)', 2);
  const lines = compact
    ? ['MOVE  arrows / WASD', 'HIDE  space   DASH  shift', 'H  molasses time · new!']
    : ['ARROWS / WASD  move    SPACE  hide    SHIFT  dash', 'F  decoy    G  frenzy    X  soar    V  cackle    T  husk', 'N  glide    K  fan    Z  volley    Y  feast    U  rally', 'B  autumn gust    H  MOLASSES TIME    P  pause    M  mute'];
  lines.forEach((line, index) => {
    type(ctx, line, cssW / 2, panelY + 24 + index * (compact ? 32 : 22), compact ? 11 : 14, index === lines.length - 1 ? PALETTE.syrupPale : PALETTE.parchment, 'center', 700);
  });
  const best = `PERSONAL BEST  ${run.best.toLocaleString()}`;
  type(ctx, best, cssW / 2, panelY + (compact ? 158 : 148), compact ? 12 : 16, PALETTE.honey, 'center', 800);
  const blink = 0.65 + Math.sin(clock * 4) * 0.25;
  ctx.globalAlpha = blink;
  type(ctx, compact ? 'TAP HERE TO RUN' : 'PRESS ENTER OR TAP TO RUN', cssW / 2, cssH - (compact ? 52 : 46), compact ? 16 : 20, PALETTE.honeyPale, 'center', 900);
  ctx.globalAlpha = 1;
  if (compact) drawTouchButton(ctx, view, 'start', cssW / 2 - 112, cssH - 76, 224, 48, 'START RUN', true, PALETTE.charcoal);
  else addTarget(view, 'start', cssW / 2 - 190, cssH - 76, 380, 48, 'START RUN', true);
  ctx.restore();
}

export function paintPause(ctx, run, view, clock) {
  const { cssW, cssH } = view;
  view.targets = [];
  ctx.save();
  ctx.fillStyle = 'rgba(17,10,16,0.66)';
  ctx.fillRect(0, 0, cssW, cssH);
  box(ctx, cssW / 2 - 210, cssH / 2 - 106, 420, 212, 24, 'rgba(28,16,23,0.94)', PALETTE.honeyPale, 2);
  type(ctx, 'PAUSED', cssW / 2, cssH / 2 - 56, 42, PALETTE.honeyPale, 'center', 900);
  type(ctx, `${Math.floor(run.score).toLocaleString()} points · ${Math.floor(run.distance)}m`, cssW / 2, cssH / 2 - 6, 16, PALETTE.parchment, 'center', 700);
  type(ctx, 'P / ESC  resume     R  restart', cssW / 2, cssH / 2 + 42, 14, PALETTE.parchmentDim, 'center', 700);
  type(ctx, `M  sound ${view.soundOn ? 'on' : 'off'}`, cssW / 2, cssH / 2 + 72, 12, PALETTE.parchmentDim, 'center', 600);
  ctx.restore();
}

export function paintEnd(ctx, run, view, clock) {
  const { cssW, cssH } = view;
  const compact = view.portrait;
  view.targets = [];
  ctx.save();
  ctx.fillStyle = 'rgba(18,10,16,0.6)';
  ctx.fillRect(0, 0, cssW, cssH);
  const width = compact ? 350 : 660;
  const height = compact ? 360 : 330;
  const x = cssW / 2 - width / 2;
  const y = cssH / 2 - height / 2;
  box(ctx, x, y, width, height, 24, 'rgba(30,17,24,0.94)', PALETTE.honeyPale, 2);
  const won = run.outcome === 'escaped';
  type(ctx, won ? 'YOU ESCAPED!' : 'CAUGHT!', cssW / 2, y + 54, compact ? 32 : 44, won ? PALETTE.clover : PALETTE.alarm, 'center', 900);
  type(ctx, `${Math.floor(run.score).toLocaleString()}`, cssW / 2, y + (compact ? 126 : 130), compact ? 44 : 58, PALETTE.parchment, 'center', 900);
  type(ctx, `BEST ${run.best.toLocaleString()}`, cssW / 2, y + (compact ? 166 : 174), compact ? 14 : 18, PALETTE.honey, 'center', 800);
  const stats = [
    `${Math.floor(run.distance)}m`,
    `${run.corns} corn`,
    `${run.smashes} smashes`,
    `chain x${run.chain.peak}`,
    `${run.sneaks} sneaks`,
    `${run.powers.halo.uses} slow-mo`
  ];
  stats.forEach((stat, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    type(ctx, stat, cssW / 2 - (compact ? 100 : 190) + col * (compact ? 100 : 190), y + (compact ? 214 : 226) + row * 28, compact ? 11 : 15, PALETTE.parchmentDim, 'center', 700);
  });
  if (won) for (let i = 0; i < 12; i += 1) sparkle(ctx, x + 30 + (i * 67) % (width - 60), y + 20 + Math.sin(clock * 2 + i) * 12, 5, i % 2 ? PALETTE.honeyPale : PALETTE.honey, 4);
  type(ctx, 'ENTER / TAP TO RUN AGAIN', cssW / 2, y + height - 36, compact ? 13 : 16, PALETTE.honeyPale, 'center', 900);
  addTarget(view, 'start', cssW / 2 - (compact ? 130 : 180), y + height - 58, compact ? 260 : 360, 46, 'RUN AGAIN', true);
  ctx.restore();
}

export { CANVAS };
