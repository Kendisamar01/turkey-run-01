import { HUES, MENU } from '../config.js';
import { button, label, panel, pill, star, text } from './draw-utils.js';

function logo(ctx, x, y, clock) {
  const bob = Math.sin(clock * 2.4) * 7;
  ctx.save();
  ctx.translate(x, y + bob);
  const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 122);
  glow.addColorStop(0, 'rgba(243, 189, 87, 0.5)');
  glow.addColorStop(1, 'rgba(243, 189, 87, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-124, -124, 248, 248);
  star(ctx, -4, -6, 12, 84, 68, 'rgba(43, 26, 32, 0.32)', clock * 0.16);
  ctx.beginPath();
  ctx.ellipse(-10, 4, 60, 52, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#d8a24a';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, 6, 46, 42, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#e7b65d';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(34, -46);
  ctx.lineTo(84, -28);
  ctx.lineTo(40, -14);
  ctx.closePath();
  ctx.fillStyle = HUES.pumpkin;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(40, -28, 30, 0, Math.PI * 2);
  ctx.fillStyle = HUES.cream;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(54, -29, 6, 0, Math.PI * 2);
  ctx.fillStyle = HUES.ink;
  ctx.fill();
  ctx.restore();
}

const ROWS = Object.freeze([
  ['MOVE', 'Arrows / WASD', 'Dodge between lanes'],
  ['HIDE', 'Space', 'Vanish beside cover'],
  ['DASH', 'Shift', 'Slip through the net'],
  ['DECOY', 'F', 'Send the farmer after a fake'],
  ['FRENZY', 'G', 'Full meter · triple points'],
  ['SOAR', 'X', 'Full meter · rise above danger']
]);

function wideTitle(ctx, run, clock, ui) {
  panel(ctx, ui.x + 100, ui.y + 64, ui.w - 200, ui.h - 128, 'rgba(43, 26, 32, 0.86)', 'rgba(243, 189, 87, 0.72)');
  logo(ctx, ui.x + 272, ui.y + 244, clock);
  label(ctx, 'GOBBLE', ui.x + 402, ui.y + 160, 72, HUES.gold, 'left');
  label(ctx, 'GETAWAY', ui.x + 402, ui.y + 236, 72, HUES.cream, 'left');
  text(ctx, 'One turkey. One farmer. Nine hundred metres of bad decisions.',
    ui.x + 406, ui.y + 292, 18, HUES.paper, 'left', 600);

  ROWS.forEach((row, index) => {
    const y = ui.y + 350 + index * 37;
    const tint = row[0] === 'SOAR' ? HUES.ciderLight : row[0] === 'FRENZY' ? HUES.streak : HUES.gold;
    pill(ctx, ui.x + 406, y - 14, 118, 28, 'rgba(243, 189, 87, 0.14)', tint, 12);
    text(ctx, row[0], ui.x + 465, y, 12, tint, 'center', 800);
    text(ctx, row[1], ui.x + 544, y, 15, HUES.cream, 'left', 800);
    text(ctx, row[2], ui.x + 696, y, 14, HUES.paper, 'left', 600);
  });

  button(ctx, MENU.begin, 'START THE ESCAPE', HUES.pumpkin, false, 27);
  text(ctx, 'Corn fills frenzy · flasks fill soar · M mute · P pause · best saved on this device',
    ui.x + ui.w / 2, ui.y + ui.h - 82, 13, HUES.paper, 'center', 600);
}

function compactTitle(ctx, run, clock, ui) {
  panel(ctx, ui.x + 8, ui.y + 220, ui.w - 16, ui.h - 286, 'rgba(43, 26, 32, 0.88)', 'rgba(243, 189, 87, 0.7)');
  logo(ctx, ui.x + ui.w / 2, ui.y + 278, clock);
  label(ctx, 'GOBBLE', ui.x + ui.w / 2, ui.y + 342, 34, HUES.gold, 'center');
  label(ctx, 'GETAWAY', ui.x + ui.w / 2, ui.y + 374, 34, HUES.cream, 'center');
  const rows = [
    'MOVE · arrows / drag',
    'HIDE · Space     DASH · Shift',
    'DECOY · F     FRENZY · G',
    'SOAR · X  (fill the cider meter)',
    'Corn builds streak · flasks build soar'
  ];
  rows.forEach((row, index) => {
    text(ctx, row, ui.x + ui.w / 2, ui.y + 414 + index * 23, 11, index === 3 ? HUES.ciderLight : HUES.paper, 'center', 700);
  });
  button(ctx, { x: ui.x + 32, y: ui.y + ui.h - 150, w: ui.w - 64, h: 58 },
    'TAP TO RUN', HUES.pumpkin, false, 24);
}

export function drawTitle(ctx, run, clock, ui) {
  if (ui.w < 600) compactTitle(ctx, run, clock, ui);
  else wideTitle(ctx, run, clock, ui);
}

export function drawPause(ctx, run, clock, ui) {
  ctx.globalAlpha = 0.84;
  ctx.fillStyle = HUES.ink;
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
  ctx.globalAlpha = 1;
  const w = ui.w < 600 ? ui.w - 36 : 470;
  const h = ui.w < 600 ? 250 : 244;
  const x = ui.x + (ui.w - w) / 2;
  const y = ui.y + (ui.h - h) / 2;
  panel(ctx, x, y, w, h, 'rgba(65, 36, 58, 0.96)', HUES.gold);
  label(ctx, 'PAUSED', ui.x + ui.w / 2, y + 58, ui.w < 600 ? 34 : 48, HUES.gold, 'center');
  text(ctx, 'Take a breath. The farmer will wait. Almost.',
    ui.x + ui.w / 2, y + 106, ui.w < 600 ? 12 : 16, HUES.cream, 'center', 600);
  button(ctx, { x: ui.x + ui.w / 2 - 120, y: y + 132, w: 240, h: 54 },
    'KEEP RUNNING', HUES.pumpkin, false, 24);
  text(ctx, 'R starts a fresh run', ui.x + ui.w / 2, y + 214, 12, HUES.paper, 'center', 700);
}

export function drawEnd(ctx, run, ui) {
  const won = run.result === 'escaped';
  const w = ui.w < 600 ? ui.w - 24 : 580;
  const h = ui.w < 600 ? 286 : 300;
  const x = ui.x + (ui.w - w) / 2;
  const y = ui.y + (ui.h - h) / 2 - 22;
  panel(ctx, x, y, w, h, 'rgba(43, 26, 32, 0.9)', won ? HUES.gold : HUES.danger);
  label(ctx, won ? 'FREEDOM!' : 'TURKEY ROASTED', ui.x + ui.w / 2, y + 56,
    ui.w < 600 ? 30 : 46, won ? HUES.gold : HUES.danger, 'center');
  text(ctx, won ? 'Nobody is having turkey tonight' : 'The table is set. Try again.',
    ui.x + ui.w / 2, y + 100, ui.w < 600 ? 12 : 16, HUES.cream, 'center', 700);
  label(ctx, String(Math.floor(run.score)).padStart(6, '0'), ui.x + ui.w / 2, y + 148,
    ui.w < 600 ? 34 : 46, HUES.cream, 'center');
  text(ctx, `BEST ${Math.floor(Math.max(run.best, run.score))} · ${Math.floor(run.distance)} m · ${run.corns} corn · ${run.dodges} close calls`,
    ui.x + ui.w / 2, y + 190, ui.w < 600 ? 10 : 13, HUES.paper, 'center', 700);
  text(ctx, `SOAR ×${run.soar.uses} · FRENZY ×${run.frenzy.uses} · PEAK STREAK ×${run.streak.peak}`,
    ui.x + ui.w / 2, y + 214, ui.w < 600 ? 10 : 13, HUES.ciderLight, 'center', 700);
  button(ctx, { x: ui.x + ui.w / 2 - 130, y: y + h - 66, w: 260, h: 52 },
    'RUN AGAIN', HUES.pumpkin, false, 23);
}
