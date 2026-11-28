'use strict';

import { clamp } from '../config.js';
import { panel, strokeLine } from './draw-utils.js';

const PINK = '#ffb0be';
const BLUE = '#9fd9df';
const GOLD = '#ffd98a';

function pad(ctx, x, y, w, h, label, hint, tint, pressed, key) {
  ctx.save();
  ctx.globalAlpha = pressed ? 1 : 0.86;
  panel(ctx, x, y, w, h, 15, pressed ? tint : 'rgba(34,22,36,.82)', tint);
  ctx.globalAlpha = 1;
  ctx.font = '700 13px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#fff4df';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h * 0.38);
  ctx.font = '600 10px Trebuchet MS, sans-serif';
  ctx.fillStyle = hint;
  ctx.fillText(key, x + w / 2, y + h * 0.75);
  ctx.restore();
}

export function touchAt(x, y, ui) {
  if (!ui.compact) return null;
  const zones = [
    ['left', 8, 590, 92, 92],
    ['right', 108, 590, 92, 92],
    ['up', 58, 502, 92, 80],
    ['down', 58, 684, 92, 80],
    ['rally', ui.w - 112, 506, 92, 36],
    ['veil', ui.w - 112, 548, 92, 38],
    ['burst', ui.w - 112, 590, 92, 38],
    ['feast', ui.w - 112, 632, 92, 38],
    ['fan', ui.w - 112, 674, 92, 34],
    ['volley', ui.w - 112, 712, 92, 30],
    ['pause', ui.w / 2 - 26, 346, 52, 32]
  ];
  for (const [action, zoneX, zoneY, w, h] of zones) {
    if (x >= zoneX && x <= zoneX + w && y >= zoneY && y <= zoneY + h) return action;
  }
  return null;
}

export function drawTouch(ctx, ui, run, controls) {
  if (!ui.compact || run.screen !== 'play') return;
  const finger = controls.pointer;
  const clock = run.clock;
  const over = (x, y, w, h) => finger.down && finger.uiX >= x && finger.uiX <= x + w && finger.uiY >= y && finger.uiY <= y + h;

  ctx.save();
  ctx.globalAlpha = 0.18;
  panel(ctx, 8, 590, 192, 174, 20, '#120d14', null);
  ctx.restore();

  pad(ctx, 8, 590, 92, 92, '◀', 'MOVE', BLUE, over(8, 590, 92, 92), 'A / ←');
  pad(ctx, 108, 590, 92, 92, '▶', 'MOVE', BLUE, over(108, 590, 92, 92), 'D / →');
  pad(ctx, 58, 502, 92, 80, '▲', 'LIFT', BLUE, over(58, 502, 92, 80), 'W / ↑');
  pad(ctx, 58, 684, 92, 80, '▼', 'DROP', BLUE, over(58, 684, 92, 80), 'S / ↓');

  const x = ui.w - 112;
  const rallyReady = run.rally.charge >= 100 || run.rally.active > 0;
  pad(ctx, x, 506, 92, 36, 'RALLY', run.rally.active > 0 ? 'ON' : run.rally.charge >= 100 ? 'READY' : 'CHARGE',
    rallyReady ? GOLD : '#a98878', over(x, 506, 92, 36), 'U');
  pad(ctx, x, 548, 92, 38, 'HIDE', 'SNEAK', BLUE, over(x, 548, 92, 38) || controls.isDown('veil'), 'SPACE');
  pad(ctx, x, 590, 92, 38, 'DASH', 'BURST', GOLD, over(x, 590, 92, 38) || controls.isDown('burst'), 'SHIFT');
  const feastReady = run.feast.charge >= 100 || run.feast.active > 0;
  pad(ctx, x, 632, 92, 38, 'FEAST', run.feast.active > 0 ? 'ON' : 'GATHER', feastReady ? GOLD : '#a98878', over(x, 632, 92, 38), 'Y');
  pad(ctx, x, 674, 92, 34, 'FAN', run.fan.charge >= 100 ? 'READY' : 'CHARGE', PINK, over(x, 674, 92, 34), 'K');
  pad(ctx, x, 712, 92, 30, 'BERRY', run.volley.charge >= 100 ? 'READY' : 'CHARGE', '#ff93a5', over(x, 712, 92, 30), 'Z');

  const pauseX = ui.w / 2 - 26;
  panel(ctx, pauseX, 346, 52, 32, 11, 'rgba(34,22,36,.78)', BLUE);
  ctx.save();
  ctx.fillStyle = BLUE;
  ctx.font = '700 11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('II', pauseX + 26, 362);
  ctx.restore();

  const cut = clamp(10 + Math.sin(clock * 2) * 2, 7, 14);
  ctx.save();
  ctx.globalAlpha = 0.46;
  strokeLine(ctx, ui.w / 2 - 30, 342 - cut, ui.w / 2 + 30, 342 - cut, '#f6bd55', 2);
  ctx.restore();
}
