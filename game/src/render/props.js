import { INK } from '../config.js';
import { bloom, dot, label, leaf, oval, plate, polyline, polygon, star } from './draw.js';

function groundShadow(ctx, x, y, width) {
  oval(ctx, x + 8, y + 38, width, 9, 'rgba(24,13,16,0.25)');
}

function knife(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 4 + item.phase) * 8;
  polyline(ctx, [[item.x, y - 34], [item.x + 4, y + 34]], '#5b3a32', 7);
  polygon(ctx, [[item.x - 7, y - 20], [item.x + 7, y - 20], [item.x + 19, y - 54], [item.x - 19, y - 54]], INK.steel, INK.steelDark, 2);
  polyline(ctx, [[item.x - 7, y - 37], [item.x + 7, y - 37]], 'rgba(255,255,255,0.8)', 2);
  dot(ctx, item.x + 3, y + 35, 5, INK.parchment);
}

function pan(ctx, item, clock) {
  const angle = Math.sin(clock * 3 + item.phase) * 0.42;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(angle);
  ctx.fillStyle = INK.steelDark;
  ctx.fillRect(15, -6, 42, 12);
  oval(ctx, 0, 0, 34, 28, '#2c2328');
  ctx.strokeStyle = INK.steel;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 28, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let index = 0; index < 3; index += 1) dot(ctx, -10 + index * 11, -3 + Math.sin(clock * 5 + index) * 3, 4, INK.butter);
  ctx.restore();
}

function oven(ctx, item, clock) {
  const glow = item.lit ? 0.42 + Math.sin(clock * 7 + item.phase) * 0.08 : 0.08;
  bloom(ctx, item.x + 34, 596, 126, INK.flame, glow);
  plate(ctx, item.x - 4, 560, 92, 102, 14, INK.oven, '#a16b62', 4);
  plate(ctx, item.x + 8, 578, 66, 60, 9, '#28191f', '#e09161', 3);
  for (let bar = 0; bar < 3; bar += 1) polyline(ctx, [[item.x + 16, 590 + bar * 17], [item.x + 66, 590 + bar * 17]], '#d49b72', 4);
  if (item.lit) {
    for (let index = 0; index < 4; index += 1) dot(ctx, item.x + 20 + index * 14, 624 - Math.sin(clock * 6 + index) * 6, 4, INK.flame);
  }
  ctx.fillStyle = INK.parchment;
  ctx.fillRect(item.x + 6, 552, 70, 7);
}

function steam(ctx, item, clock) {
  for (let index = 0; index < 5; index += 1) {
    const rise = (clock * 82 + index * 46) % 190;
    ctx.globalAlpha = Math.max(0, 0.6 - rise / 320);
    dot(ctx, item.x - 22 + index * 11, 648 - rise, 14 + index * 2, INK.steam);
  }
  ctx.globalAlpha = 1;
  plate(ctx, item.x - 34, 646, 68, 22, 8, '#8b6962', '#c49a84', 2);
  if (item.lit) bloom(ctx, item.x, 646, 58, INK.flame, 0.2);
}

function roller(ctx, item, clock) {
  groundShadow(ctx, item.x, 662, 48);
  ctx.save();
  ctx.translate(item.x, 636);
  ctx.rotate(clock * 4.4);
  dot(ctx, 0, 0, 30, INK.parchment);
  ctx.strokeStyle = '#b67d55';
  ctx.lineWidth = 4;
  for (let index = 0; index < 6; index += 1) {
    const angle = index * Math.PI / 3;
    polyline(ctx, [[Math.cos(angle) * 8, Math.sin(angle) * 8], [Math.cos(angle) * 28, Math.sin(angle) * 28]], '#b67d55', 4);
  }
  ctx.restore();
  polyline(ctx, [[item.x - 48, 668], [item.x + 48, 668]], '#6f4c3e', 6);
}

function rake(ctx, item, clock) {
  const tilt = Math.sin(clock * 2 + item.phase) * 0.12;
  ctx.save();
  ctx.translate(item.x, item.y + 20);
  ctx.rotate(tilt);
  polyline(ctx, [[0, -38], [0, 22]], '#6b4b3d', 7);
  polyline(ctx, [[-28, 22], [28, 22]], INK.faded, 6);
  for (let index = -24; index <= 24; index += 12) polyline(ctx, [[index, 22], [index - 3, 42]], '#7c5a4a', 4);
  ctx.restore();
}

function pie(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 3 + item.phase) * 4;
  groundShadow(ctx, item.x, y + 30, 30);
  oval(ctx, item.x, y + 12, 34, 14, '#b97b48');
  oval(ctx, item.x, y + 4, 34, 16, INK.parchment);
  for (let index = -1; index <= 1; index += 1) {
    ctx.strokeStyle = '#c58c58';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(item.x + index * 13 - 8, y - 4);
    ctx.quadraticCurveTo(item.x + index * 13, y - 15, item.x + index * 13 + 9, y - 4);
    ctx.stroke();
  }
  for (let index = 0; index < 3; index += 1) dot(ctx, item.x - 16 + index * 16, y - 10 - (index % 2) * 4, 3, INK.berryLight);
}

function corn(ctx, item, clock, golden) {
  const y = item.y + Math.sin(clock * 3.4 + item.phase) * 6;
  bloom(ctx, item.x, y, golden ? 54 : 34, golden ? INK.butter : INK.parchment, golden ? 0.5 : 0.28);
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(-0.24 + Math.sin(clock * 2 + item.phase) * 0.08);
  oval(ctx, 0, 0, 16, 24, golden ? INK.syrupLight : INK.gold);
  for (let row = -1; row <= 1; row += 1) {
    for (let column = -1; column <= 1; column += 1) dot(ctx, row * 8, column * 12, 3, golden ? INK.parchment : INK.cream);
  }
  leaf(ctx, -3, 26, 14, INK.moss, 0.4);
  leaf(ctx, 5, 25, 12, INK.leaf, -0.3);
  ctx.restore();
}

function shield(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 3 + item.phase) * 7;
  bloom(ctx, item.x, y, 52, INK.sky, 0.4);
  polygon(ctx, [[item.x, y - 27], [item.x + 22, y - 15], [item.x + 18, y + 15], [item.x, y + 29], [item.x - 18, y + 15], [item.x - 22, y - 15]], INK.sky, INK.steam, 3);
  star(ctx, item.x, y, 12, INK.parchment, 4);
}

function cider(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 3.2 + item.phase) * 6;
  bloom(ctx, item.x, y, 46, INK.cider, 0.34);
  plate(ctx, item.x - 13, y - 21, 26, 42, 8, INK.cider, INK.parchment, 2);
  plate(ctx, item.x - 5, y - 31, 10, 12, 3, INK.faded);
  label(ctx, 'CIDER', item.x, y + 4, 9, INK.cocoa, 'center', 800);
}

function chili(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 4 + item.phase) * 7;
  bloom(ctx, item.x, y, 50, INK.pepper, 0.38);
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(0.25);
  ctx.fillStyle = INK.pepper;
  ctx.beginPath();
  ctx.moveTo(-4, 20);
  ctx.quadraticCurveTo(19, 8, 4, -22);
  ctx.quadraticCurveTo(-13, -8, -4, 20);
  ctx.fill();
  polyline(ctx, [[2, -18], [-4, -30], [8, -34]], INK.clover, 4);
  ctx.restore();
}

function hay(ctx, item) {
  groundShadow(ctx, item.x, 640, 58);
  plate(ctx, item.x - 50, 588, 100, 58, 14, INK.wheat, INK.gold, 3);
  for (let index = 0; index < 6; index += 1) polyline(ctx, [[item.x - 42 + index * 16, 594], [item.x - 30 + index * 16, 640]], 'rgba(124,84,44,0.55)', 2);
  ctx.fillStyle = INK.parchment;
  ctx.fillRect(item.x - 42, 604, 84, 6);
}

function barrel(ctx, item) {
  groundShadow(ctx, item.x, 642, 48);
  plate(ctx, item.x - 38, 574, 76, 72, 12, '#9a683e', INK.gold, 3);
  polyline(ctx, [[item.x - 34, 592], [item.x + 34, 592]], '#674631', 5);
  polyline(ctx, [[item.x - 34, 630], [item.x + 34, 630]], '#674631', 5);
  dot(ctx, item.x, 610, 11, INK.parchment);
}

function drawKind(ctx, item, clock) {
  if (item.kind === 'knife') knife(ctx, item, clock);
  else if (item.kind === 'pan') pan(ctx, item, clock);
  else if (item.kind === 'oven') oven(ctx, item, clock);
  else if (item.kind === 'steam') steam(ctx, item, clock);
  else if (item.kind === 'roller') roller(ctx, item, clock);
  else if (item.kind === 'rake') rake(ctx, item, clock);
  else if (item.kind === 'pie') pie(ctx, item, clock);
  else if (item.kind === 'corn') corn(ctx, item, clock, false);
  else if (item.kind === 'golden') corn(ctx, item, clock, true);
  else if (item.kind === 'shield') shield(ctx, item, clock);
  else if (item.kind === 'cider') cider(ctx, item, clock);
  else if (item.kind === 'chili') chili(ctx, item, clock);
  else if (item.kind === 'hay') hay(ctx, item);
  else if (item.kind === 'barrel') barrel(ctx, item);
}

export function paintProps(ctx, run, clock) {
  for (const item of run.props) {
    if (item.x < -140 || item.x > 1420) continue;
    if (item.smashed || item.used) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      drawKind(ctx, item, clock);
      ctx.restore();
    } else {
      drawKind(ctx, item, clock);
    }
  }
}
