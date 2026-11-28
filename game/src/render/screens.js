import { HUES, MENU } from '../config.js';
import { button, label, panel, pill, rounded, star, text } from './draw-utils.js';

function logo(ctx, x, y, clock) {
  const bob = Math.sin(clock * 2.4) * 7;
  ctx.save();
  ctx.translate(x, y + bob);
  const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
  glow.addColorStop(0, 'rgba(243, 189, 87, 0.48)');
  glow.addColorStop(1, 'rgba(243, 189, 87, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-120, -120, 240, 240);
  star(ctx, -4, -6, 12, 82, 68, 'rgba(43, 26, 32, 0.32)', clock * 0.16);
  ctx.beginPath();
  ctx.ellipse(-8, 4, 58, 50, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#d8a24a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, 6, 44, 40, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#e7b65d';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(34, -44);
  ctx.lineTo(82, -28);
  ctx.lineTo(40, -16);
  ctx.closePath();
  ctx.fillStyle = HUES.pumpkin;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(40, -28, 28, 0, Math.PI * 2);
  ctx.fillStyle = HUES.cream;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(53, -29, 6, 0, Math.PI * 2);
  ctx.fillStyle = HUES.ink;
  ctx.fill();
  ctx.restore();
}

function wideTitle(ctx, run, clock, ui) {
  panel(ctx, ui.x + 110, ui.y + 72, ui.w - 220, ui.h - 144, 'rgba(43, 26, 32, 0.82)', 'rgba(243, 189, 87, 0.7)');
  logo(ctx, ui.x + 280, ui.y + 250, clock);
  label(ctx, 'GOBBLE', ui.x + 410, ui.y + 172, 76, HUES.gold, 'left');
  label(ctx, 'GETAWAY', ui.x + 410, ui.y + 252, 76, HUES.cream, 'left');
  text(ctx, 'A turkey. A farmer. Nine hundred metres of bad decisions.',
    ui.x + 414, ui.y + 306, 18, HUES.paper, 'left', 600);

  const rows = [
    ['MOVE', 'Arrows / WASD', 'Dodge between lanes'],
    ['HIDE', 'Space', 'Vanish near cover longer'],
    ['DASH', 'Shift', 'Slip through the net'],
    ['DECOY', 'F', 'Send the farmer chasing a fake'],
    ['FRENZY', 'G', '100% charge · triple points']
  ];
  rows.forEach((row, index) => {
    const y = ui.y + 370 + index * 38;
    pill(ctx, ui.x + 414, y - 14, 116, 28, 'rgba(243, 189, 87, 0.18)', HUES.gold, 12);
    text(ctx, row[0], ui.x + 472, y, 12, HUES.gold, 'center', 800);
    text(ctx, row[1], ui.x + 548, y, 15, HUES.cream, 'left', 800);
    text(ctx, row[2], ui.x + 692, y, 14, HUES.paper, 'left', 600);
  });

  button(ctx, MENU.begin, 'START THE ESCAPE', HUES.pumpkin, false);
  text(ctx, 'M mute · P pause · best kept on this device', ui.x + ui.w / 2, ui.y + ui.h - 96,
    14, HUES.paper, 'center', 600);
}

function compactTitle(ctx, run, clock, ui) {
  panel(ctx, ui.x + 10, ui.y + 228, ui.w - 20, ui.h - 300, 'rgba(43, 26, 32, 0.84)', 'rgba(243, 189, 87, 0.7)');
  logo(ctx, ui.x + ui.w / 2, ui.y + 288, clock);
  label(ctx, 'GOBBLE', ui.x + ui.w / 2, ui.y + 352, 36, HUES.gold, 'center');
  label(ctx, 'GETAWAY', ui.x + ui.w / 2, ui.y + 384, 36, HUES.cream, 'center');
  const rows = [
    'MOVE · arrows / drag',
    'HIDE · Space   DASH · Shift',
    'DECOY · F   FRENZY · G',
    'Corn builds streak + charge'
  ];
  rows.forEach((row, index) => {
    text(ctx, row, ui.x + ui.w / 2, ui.y + 424 + index * 24, 12, HUES.paper, 'center', 700);
  });
  button(ctx, { x: ui.x + 34, y: ui.y + ui.h - 160, w: ui.w - 68, h: 58 },
    'TAP TO RUN', HUES.pumpkin, false);
}

export function drawTitle(ctx, run, clock, ui) {
  if (ui.w < 600) compactTitle(ctx, run, clock, ui);
  else wideTitle(ctx, run, clock, ui);
}

export function drawPause(ctx, run, clock, ui) {
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = HUES.ink;
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
  ctx.globalAlpha = 1;
  panel(ctx, ui.x + ui.w / 2 - (ui.w < 600 ? 140 : 230), ui.y + ui.h / 2 - 116,
    ui.w < 600 ? 280 : 460, 232, 'rgba(65, 36, 58, 0.94)', HUES.gold);
  label(ctx, 'PAUSED', ui.x + ui.w / 2, ui.y + ui.h / 2 - 64, ui.w < 600 ? 34 : 48, HUES.gold, 'center');
  text(ctx, 'Take a breath. The farmer will wait. Almost.',
    ui.x + ui.w / 2, ui.y + ui.h / 2 - 18, ui.w < 600 ? 12 : 16, HUES.cream, 'center', 600);
  button(ctx, { x: ui.x + ui.w / 2 - 120, y: ui.y + ui.h / 2 + 12, w: 240, h: 54 },
    'KEEP RUNNING', HUES.pumpkin, false);
  text(ctx, 'R starts a fresh run', ui.x + ui.w / 2, ui.y + ui.h / 2 + 88, 12, HUES.paper, 'center', 700);
}
