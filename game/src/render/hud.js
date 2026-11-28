import { ACTS, INK, STAGE, TUNE } from '../config.js';
import { POWER_NAMES, POWERS, running } from '../powers.js';
import { cascadeShare } from '../scoring.js';
import { bloom, dot, fillBar, label, plate, star } from './draw.js';

const ORDER = ['halo', 'frenzy', 'rally', 'feast', 'fan', 'volley', 'gust', 'cackle', 'spin', 'glide', 'soar'];

function heart(ctx, x, y, size, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? INK.berry : 'rgba(255,230,200,0.16)';
  ctx.strokeStyle = full ? INK.berryLight : 'rgba(255,230,200,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.8);
  ctx.bezierCurveTo(-size * 1.6, -size * 0.2, -size * 0.7, -size * 1.2, 0, -size * 0.45);
  ctx.bezierCurveTo(size * 0.7, -size * 1.2, size * 1.6, -size * 0.2, 0, size * 0.8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function lives(ctx, run, x, y, scale) {
  for (let index = 0; index < 4; index += 1) heart(ctx, x + index * 24 * scale, y, 9 * scale, index < run.lives);
}

function progression(ctx, run, x, y, width, compact) {
  const height = compact ? 9 : 13;
  plate(ctx, x, y, width, height, height / 2, 'rgba(24,14,19,0.72)', 'rgba(255,231,183,0.25)', 1);
  const span = Math.max(height, (width - 2) * run.progress);
  if (span > height) plate(ctx, x + 1, y + 1, span - 2, height - 2, (height - 2) / 2, INK.gold, null, 0);
  for (const act of ACTS.slice(1)) {
    const px = x + width * (act.from / STAGE.goal);
    ctx.fillStyle = 'rgba(255,240,210,0.72)';
    ctx.fillRect(px - 1, y - 3, 2, height + 6);
  }
  label(ctx, `${Math.floor(run.distance)}m`, x + width / 2, y + height / 2, compact ? 11 : 14, INK.cocoa, 'center', 900);
}

function powerStrip(ctx, run, x, y, compact) {
  const cellW = compact ? 31 : 47;
  const gap = compact ? 4 : 6;
  const cellH = compact ? 20 : 28;
  const columns = compact ? 6 : 11;
  ORDER.forEach((name, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const px = x + column * (cellW + gap);
    const py = y + row * (cellH + gap);
    const meter = run.meters[name];
    const spec = POWERS[name];
    const active = meter.active > 0;
    const ready = meter.ready;
    const share = active ? meter.active / spec.duration : meter.charge / 100;
    plate(
      ctx, px, py, cellW, cellH, 6,
      active ? 'rgba(255,225,150,0.3)' : 'rgba(21,12,17,0.72)',
      ready ? INK.parchment : active ? INK.butter : 'rgba(255,232,192,0.22)',
      ready || active ? 2 : 1
    );
    fillBar(ctx, px + 2, py + cellH - 5, cellW - 4, 3, share, active ? INK.parchment : ready ? INK.butter : INK.amber, 'rgba(255,255,255,0.09)');
    label(ctx, compact ? spec.badge.slice(0, 3) : spec.badge, px + cellW / 2, py + cellH / 2 - 2, compact ? 8 : 10, active ? INK.cocoa : ready ? INK.parchment : INK.faded, 'center', 900);
  });
}

function chainMeter(ctx, run, x, y, compact) {
  const chain = run.chain;
  if (chain.count <= 0 && run.cascade.spark <= 0 && run.cascade.active <= 0) return;
  const width = compact ? 150 : 224;
  const pulse = 1 + chain.pulse * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  plate(ctx, -width / 2, -16, width, 32, 16, 'rgba(31,17,23,0.82)', run.cascade.active > 0 ? INK.syrupLight : INK.gold, 2);
  const title = run.cascade.active > 0 ? `CASCADE x${TUNE.cascadeBoost.toFixed(1)}` : `CHAIN ${chain.count}  x${chain.mult.toFixed(1)}`;
  label(ctx, title, 0, -2, compact ? 10 : 13, run.cascade.active > 0 ? INK.syrupLight : INK.parchment, 'center', 900);
  fillBar(ctx, -width / 2 + 4, 7, width - 8, 4, run.cascade.active > 0 ? run.cascade.active / TUNE.cascadeTime : cascadeShare(run), INK.syrupLight, 'rgba(255,255,255,0.1)');
  ctx.restore();
}

function banner(ctx, run, centerX, y, compact) {
  if (!run.banner) return;
  const arrival = Math.min(1, run.banner.age * 5);
  const fade = Math.min(1, run.banner.left * 2.2);
  ctx.save();
  ctx.globalAlpha = arrival * fade;
  const width = compact ? 336 : 620;
  plate(ctx, centerX - width / 2, y - 30, width, compact ? 62 : 72, 18, 'rgba(25,14,20,0.86)', run.banner.tint || INK.parchment, 2);
  bloom(ctx, centerX, y, compact ? 160 : 260, run.banner.tint || INK.butter, 0.16);
  label(ctx, run.banner.title, centerX, y - 8, compact ? 20 : 31, run.banner.tint || INK.parchment, 'center', 900);
  label(ctx, run.banner.note, centerX, y + 18, compact ? 11 : 15, INK.parchment, 'center', 600);
  ctx.restore();
}

function coach(ctx, run, x, y, compact) {
  if (run.coach.done) return;
  const alpha = Math.min(1, run.coach.time * 1.6 + 0.65);
  ctx.save();
  ctx.globalAlpha = alpha;
  const width = compact ? 286 : 440;
  plate(ctx, x, y, width, compact ? 34 : 42, 12, 'rgba(25,14,20,0.78)', 'rgba(255,230,184,0.28)', 1);
  label(ctx, run.coach.hint, x + width / 2, y + (compact ? 17 : 21), compact ? 11 : 14, INK.parchment, 'center', 700);
  ctx.restore();
}

function slowOverlay(ctx, run, view, clock) {
  if (!running(run.meters, 'halo')) return;
  const { cssW, cssH } = view;
  ctx.save();
  const tint = ctx.createRadialGradient(cssW / 2, cssH / 2, cssH * 0.16, cssW / 2, cssH / 2, cssH * 0.82);
  tint.addColorStop(0, 'rgba(255,226,151,0.03)');
  tint.addColorStop(1, 'rgba(232,158,62,0.32)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, cssW, cssH);
  const ring = 54 + Math.sin(clock * 5) * 5;
  ctx.strokeStyle = INK.syrupLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cssW / 2, cssH / 2, ring, 0, Math.PI * 2);
  ctx.stroke();
  for (let index = 0; index < 12; index += 1) {
    const angle = clock * 0.8 + index * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(cssW / 2 + Math.cos(angle) * ring * 0.72, cssH / 2 + Math.sin(angle) * ring * 0.72);
    ctx.lineTo(cssW / 2 + Math.cos(angle) * ring * 0.94, cssH / 2 + Math.sin(angle) * ring * 0.94);
    ctx.stroke();
  }
  label(ctx, 'MOLASSES TIME  x3.4', cssW / 2, cssH / 2 + ring + 24, 16, INK.syrupLight, 'center', 900);
  ctx.restore();
}

function cascadeOverlay(ctx, run, view, clock) {
  if (run.cascade.active <= 0) return;
  const { cssW, cssH } = view;
  ctx.save();
  ctx.globalAlpha = 0.16 + Math.sin(clock * 8) * 0.04;
  ctx.strokeStyle = INK.syrupLight;
  ctx.lineWidth = 8;
  for (let index = 0; index < 5; index += 1) {
    const radius = 70 + index * 46 + (clock * 24) % 46;
    ctx.beginPath();
    ctx.arc(cssW / 2, cssH / 2, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, 'HARVEST CASCADE  x2.2', cssW / 2, cssH - (view.portrait ? 112 : 42), view.portrait ? 15 : 20, INK.syrupLight, 'center', 900);
}

function target(ctx, view, action, x, y, width, height, text, hot, tint) {
  const hovered = view.pointer.uiX >= x && view.pointer.uiX <= x + width && view.pointer.uiY >= y && view.pointer.uiY <= y + height;
  plate(
    ctx, x, y, width, height, 12,
    hot ? 'rgba(247,193,93,0.72)' : hovered ? 'rgba(255,231,171,0.34)' : 'rgba(27,16,22,0.72)',
    hot ? INK.parchment : 'rgba(255,231,183,0.4)',
    hot ? 2 : 1
  );
  label(ctx, text, x + width / 2, y + height / 2, 11, hot ? INK.cocoa : tint || INK.parchment, 'center', 900);
  view.targets.push({ action, x, y, w: width, h: height, label: text, hot });
}

function touchControls(ctx, run, view) {
  if (!view.portrait) return;
  target(ctx, view,'left', 18, 690, 54, 54, '◀');
  target(ctx, view,'right', 80, 690, 54, 54, '▶');
  target(ctx, view,'up', 49, 630, 54, 54, '▲');
  target(ctx, view,'down', 49, 748, 54, 54, '▼');
  target(ctx, view,'dash', 152, 636, 74, 42, 'DASH', run.bird.burstWait <= 0);
  target(ctx, view,'rally', 284, 538, 72, 44, 'RALLY', run.meters.rally.ready, INK.sky);
  target(ctx, view,'hide', 284, 576, 72, 44, 'HIDE', run.bird.veilWait <= 0, INK.wheat);
  target(ctx, view,'halo', 284, 614, 72, 44, 'SLOW', run.meters.halo.ready, INK.syrupLight);
  target(ctx, view,'fan', 284, 707, 72, 44, 'FAN', run.meters.fan.ready, INK.parchment);
  target(ctx, view,'volley', 284, 745, 72, 44, 'BERRY', run.meters.volley.ready, INK.berryLight);
  target(ctx, view,'pause', 344, 20, 40, 32, 'II');
}

export function paintHud(ctx, run, view, clock) {
  const { cssW, cssH } = view;
  const compact = view.portrait;
  view.targets = [];
  touchControls(ctx, run, view);
  slowOverlay(ctx, run, view, clock);
  cascadeOverlay(ctx, run, view, clock);
  if (!compact) {
    plate(ctx, 20, 18, 350, 68, 16, 'rgba(25,14,20,0.76)', 'rgba(255,231,183,0.24)', 1);
    label(ctx, 'THE GREAT GOBBLE GETAWAY', 38, 40, 16, INK.parchment, 'left', 900);
    label(ctx, Math.floor(run.score).toLocaleString(), 38, 68, 27, INK.parchment, 'left', 900);
    label(ctx, `BEST ${run.best.toLocaleString()}`, 218, 68, 13, INK.faded, 'left', 700);
    lives(ctx, run, 332, 66, 1);
    progression(ctx, run, 430, 30, 420, false);
    label(ctx, run.act.name, 640, 64, 14, INK.parchment, 'center', 900);
    powerStrip(ctx, run, 20, 104, false);
    chainMeter(ctx, run, 1080, 48, false);
    banner(ctx, run, cssW / 2, 154, false);
    coach(ctx, run, 28, cssH - 60, false);
    if (run.alert > 0.6) label(ctx, 'SPOTTED!', 1090, 94, 18, INK.alarm, 'center', 900);
  } else {
    plate(ctx, 12, 12, 252, 70, 14, 'rgba(25,14,20,0.78)', 'rgba(255,231,183,0.24)', 1);
    label(ctx, 'GOBBLE GETAWAY', 24, 30, 12, INK.parchment, 'left', 900);
    label(ctx, Math.floor(run.score).toLocaleString(), 24, 58, 22, INK.parchment, 'left', 900);
    label(ctx, `BEST ${run.best.toLocaleString()}`, 142, 58, 10, INK.faded, 'left', 700);
    lives(ctx, run, 210, 58, 0.72);
    progression(ctx, run, 14, 94, 280, true);
    powerStrip(ctx, run, 12, 112, true);
    chainMeter(ctx, run, 176, 184, true);
    banner(ctx, run, cssW / 2, 254, true);
    coach(ctx, run, 12, 300, true);
    if (run.alert > 0.6) label(ctx, 'SPOTTED!', 330, 110, 13, INK.alarm, 'center', 900);
  }
  if (run.scorePulse > 0) {
    ctx.save();
    ctx.globalAlpha = run.scorePulse * 0.4;
    ctx.strokeStyle = INK.parchment;
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, cssW, cssH);
    ctx.restore();
  }
  if (run.flash > 0) {
    ctx.save();
    ctx.globalAlpha = run.flash * 0.5;
    ctx.fillStyle = INK.parchment;
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.restore();
  }
  if (run.bruise > 0) {
    ctx.save();
    ctx.globalAlpha = run.bruise * 0.7;
    ctx.fillStyle = INK.alarm;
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
  bloom(ctx, cssW / 2, titleY, compact ? 220 : 400, INK.butter, 0.28);
  label(ctx, 'THE GREAT', cssW / 2, titleY - (compact ? 30 : 44), compact ? 26 : 38, INK.parchment, 'center', 900);
  label(ctx, 'GOBBLE GETAWAY', cssW / 2, titleY + (compact ? 8 : 14), compact ? 30 : 62, INK.parchment, 'center', 900);
  label(ctx, '900m of farmyard chaos. One very determined turkey.', cssW / 2, titleY + (compact ? 47 : 72), compact ? 11 : 16, INK.faded, 'center', 600);
  const panelY = compact ? 520 : 574;
  plate(ctx, cssW / 2 - (compact ? 164 : 350), panelY, compact ? 328 : 700, compact ? 122 : 118, 20, 'rgba(24,14,20,0.82)', 'rgba(255,231,183,0.32)', 2);
  const lines = compact
    ? ['MOVE  arrows / WASD', 'HIDE  space   DASH  shift', 'CHAIN ten hits — harvest cascade!']
    : ['ARROWS / WASD  move    SPACE  hide    SHIFT  dash', 'F  decoy    G  frenzy    X  soar    V  cackle    T  husk', 'N  glide  K  fan  Z  volley  Y  feast  U  rally', 'B  gust   H  MOLASSES TIME   CHAIN 10 → CASCADE'];
  lines.forEach((line, index) => {
    const tint = index === lines.length - 1 ? INK.syrupLight : INK.parchment;
    label(ctx, line, cssW / 2, panelY + 24 + index * (compact ? 32 : 22), compact ? 11 : 14, tint, 'center', 700);
  });
  label(ctx, `PERSONAL BEST  ${run.best.toLocaleString()}`, cssW / 2, panelY + (compact ? 158 : 148), compact ? 12 : 16, INK.gold, 'center', 900);
  const blink = 0.65 + Math.sin(clock * 4) * 0.25;
  ctx.globalAlpha = blink;
  label(ctx, compact ? 'TAP HERE TO RUN' : 'PRESS ENTER OR TAP TO RUN', cssW / 2, cssH - 46, compact ? 16 : 20, INK.parchment, 'center', 900);
  ctx.globalAlpha = 1;
  if (compact) {
    plate(ctx, cssW / 2 - 112, cssH - 76, 224, 48, 20, 'rgba(242,198,108,0.82)', INK.parchment, 2);
    label(ctx, 'START RUN', cssW / 2, cssH - 52, 16, INK.cocoa, 'center', 900);
  }
  view.targets.push({ action: 'start', x: cssW / 2 - (compact ? 112 : 190), y: cssH - 76, w: compact ? 224 : 380, h: 48, label: 'START RUN', hot: true });
  ctx.restore();
}

export function paintPause(ctx, run, view, clock) {
  const { cssW, cssH } = view;
  view.targets = [];
  ctx.save();
  ctx.fillStyle = 'rgba(17,10,16,0.66)';
  ctx.fillRect(0, 0, cssW, cssH);
  plate(ctx, cssW / 2 - 210, cssH / 2 - 106, 420, 212, 24, 'rgba(28,16,23,0.94)', INK.parchment, 2);
  label(ctx, 'PAUSED', cssW / 2, cssH / 2 - 56, 42, INK.parchment, 'center', 900);
  label(ctx, `${Math.floor(run.score).toLocaleString()} points · ${Math.floor(run.distance)}m`, cssW / 2, cssH / 2 - 6, 16, INK.parchment, 'center', 700);
  label(ctx, 'P / ESC  resume     R  restart', cssW / 2, cssH / 2 + 42, 14, INK.faded, 'center', 700);
  label(ctx, `M  sound ${view.soundOn ? 'on' : 'off'}`, cssW / 2, cssH / 2 + 72, 12, INK.faded, 'center', 600);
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
  plate(ctx, x, y, width, height, 24, 'rgba(30,17,24,0.94)', INK.parchment, 2);
  const won = run.outcome === 'escaped';
  label(ctx, won ? 'YOU ESCAPED!' : 'CAUGHT!', cssW / 2, y + 54, compact ? 32 : 44, won ? INK.clover : INK.alarm, 'center', 900);
  label(ctx, Math.floor(run.score).toLocaleString(), cssW / 2, y + (compact ? 126 : 130), compact ? 44 : 58, INK.parchment, 'center', 900);
  label(ctx, `BEST ${run.best.toLocaleString()}`, cssW / 2, y + (compact ? 166 : 174), compact ? 14 : 18, INK.gold, 'center', 900);
  const stats = [
    `${Math.floor(run.distance)}m`, `${run.corns} corn`, `${run.smashes} smashes`,
    `chain x${run.chain.peak}`, `${run.sneaks} sneaks`,
    `${run.cascade.uses} cascades`, `${run.meters.halo.uses} slow-mo`,
    `${run.meters.rally.uses} rally`
  ];
  stats.forEach((stat, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    label(ctx, stat, cssW / 2 - (compact ? 100 : 190) + column * (compact ? 100 : 190), y + (compact ? 208 : 222) + row * 28, compact ? 11 : 15, INK.faded, 'center', 700);
  });
  if (won) {
    for (let index = 0; index < 12; index += 1) star(ctx, x + 30 + (index * 67) % (width - 60), y + 20 + Math.sin(clock * 2 + index) * 12, 5, index % 2 ? INK.parchment : INK.gold, 4);
  }
  label(ctx, 'ENTER / TAP TO RUN AGAIN', cssW / 2, y + height - 36, compact ? 13 : 16, INK.parchment, 'center', 900);
  view.targets.push({ action: 'start', x: cssW / 2 - (compact ? 130 : 180), y: y + height - 58, w: compact ? 260 : 360, h: 46, label: 'RUN AGAIN', hot: true });
  ctx.restore();
}

export { dot, star };
