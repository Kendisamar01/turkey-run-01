import { HUES } from '../config.js';
import { circle, ellipse, glowLabel, label, leaf, roundRect, star, strokeLine } from './draw-utils.js';

function knife(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot);
  roundRect(ctx, -42, -9, 64, 18, 6);
  ctx.fillStyle = '#d8e0e3';
  ctx.fill();
  ctx.strokeStyle = '#6f7a80';
  ctx.lineWidth = 2;
  ctx.stroke();
  roundRect(ctx, 18, -7, 36, 14, 5);
  ctx.fillStyle = '#6b432d';
  ctx.fill();
  ctx.restore();
}

function pan(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot);
  roundRect(ctx, 12, -7, 52, 14, 6);
  ctx.fillStyle = '#6b432d';
  ctx.fill();
  ellipse(ctx, -12, 0, 34, 26, '#8e979b', '#4e585d', 4);
  ellipse(ctx, -12, 0, 25, 18, '#3d4348');
  ctx.restore();
}

function roller(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot);
  roundRect(ctx, -48, -14, 96, 28, 12);
  ctx.fillStyle = '#d7a872';
  ctx.fill();
  ctx.strokeStyle = '#8b5b39';
  ctx.lineWidth = 3;
  ctx.stroke();
  strokeLine(ctx, -58, 0, -46, 0, '#8b5b39', 9);
  strokeLine(ctx, 46, 0, 58, 0, '#8b5b39', 9);
  ctx.restore();
}

function pie(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot);
  ellipse(ctx, 0, 8, 42, 19, '#8e5b3c');
  ellipse(ctx, 0, 0, 42, 20, '#e0a765', '#a06c42', 3);
  for (let i = -2; i <= 2; i += 1) strokeLine(ctx, i * 14 - 12, -17, i * 14 + 8, 17, '#c98a4f', 4);
  ctx.restore();
}

function rake(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot * 0.2);
  strokeLine(ctx, -46, -34, 26, 28, '#a97848', 8);
  roundRect(ctx, 20, 20, 48, 12, 4);
  ctx.fillStyle = '#9aa4a8';
  ctx.fill();
  for (let i = 0; i < 4; i += 1) strokeLine(ctx, 26 + i * 12, 30, 24 + i * 12, 48, '#9aa4a8', 5);
  ctx.restore();
}

function oven(ctx, item, run, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  roundRect(ctx, -68, -58, 136, 116, 16);
  ctx.fillStyle = HUES.oven;
  ctx.fill();
  ctx.strokeStyle = '#2b1a21';
  ctx.lineWidth = 5;
  ctx.stroke();
  roundRect(ctx, -48, -34, 96, 78, 10);
  ctx.fillStyle = '#2c1b24';
  ctx.fill();
  const heat = ctx.createRadialGradient(0, 10, 4, 0, 10, 70);
  heat.addColorStop(0, 'rgba(255,142,66,0.95)');
  heat.addColorStop(1, 'rgba(255,142,66,0)');
  ctx.fillStyle = heat;
  ctx.fillRect(-56, -42, 112, 94);
  for (let i = 0; i < 3; i += 1) {
    const sway = Math.sin(clock * 5 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(-22 + i * 22, 36);
    ctx.quadraticCurveTo(-18 + i * 22 + sway, 6, -22 + i * 22, -18);
    ctx.strokeStyle = 'rgba(255,205,120,0.85)';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  strokeLine(ctx, -48, -44, 48, -44, '#b3b9bb', 6);
  circle(ctx, 48, -44, 5, HUES.goldLight);
  if (run.sceneIndex === 2) glowLabel(ctx, 'HOT', 0, -70, 16, HUES.ovenGlow, 'center', 10);
  ctx.restore();
}

function steam(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  roundRect(ctx, -34, -8, 68, 18, 6);
  ctx.fillStyle = '#7e878a';
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    const wobble = Math.sin(clock * 3 + i * 1.7) * 14;
    const alpha = item.live ? 0.24 : item.warning ? 0.13 : 0.05;
    ctx.fillStyle = `rgba(207,225,220,${alpha})`;
    roundRect(ctx, -30 + i * 12 + wobble, -40 - i * 44, 26, 58, 13);
    ctx.fill();
  }
  if (item.warning) label(ctx, 'HSS!', 0, -84, 24, HUES.steam, 'center', true);
  if (item.live) glowLabel(ctx, 'STEAM', 0, -108, 22, HUES.steam, 'center', 12);
  ctx.restore();
}

function cover(ctx, item, run) {
  ctx.save();
  ctx.translate(item.x, item.y);
  if (run.sceneIndex === 2) {
    roundRect(ctx, -58, -42, 116, 84, 10);
    ctx.fillStyle = '#936b53';
    ctx.fill();
    ctx.strokeStyle = '#5f4338';
    ctx.lineWidth = 4;
    ctx.stroke();
    strokeLine(ctx, -48, -24, 48, -24, '#6c4c3c', 5);
    roundRect(ctx, -30, -8, 60, 36, 6);
    ctx.fillStyle = '#6c4c3c';
    ctx.fill();
    label(ctx, 'HIDE', 0, 10, 15, HUES.creamDim, 'center', true);
  } else {
    ellipse(ctx, 0, 12, 58, 40, '#c79a55', '#8b6238', 4);
    for (let i = -2; i <= 2; i += 1) strokeLine(ctx, i * 20 - 8, -18, i * 20 + 8, 40, '#a97b43', 4);
    strokeLine(ctx, -48, -6, 48, -6, '#7d5833', 6);
    strokeLine(ctx, -48, 20, 48, 20, '#7d5833', 6);
  }
  ctx.restore();
}

function corn(ctx, item, golden) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot * 0.4);
  if (golden) {
    ctx.shadowColor = HUES.gold;
    ctx.shadowBlur = 24;
  }
  ellipse(ctx, 0, 0, 15, 27, golden ? HUES.goldLight : '#f0c463', '#a9743b', 3);
  for (let row = -2; row <= 2; row += 1) {
    for (let col = -1; col <= 1; col += 1) circle(ctx, col * 7, row * 8 + (col % 2) * 3, 3, golden ? '#fff3c8' : '#ffe09a');
  }
  ctx.shadowBlur = 0;
  leaf(ctx, -16, 10, 17, -0.7, '#7f9846');
  leaf(ctx, 16, 12, 17, 0.7, '#93ad52');
  ctx.restore();
}

function shield(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot * 0.2);
  ctx.shadowColor = HUES.shield;
  ctx.shadowBlur = 18;
  ellipse(ctx, 0, 4, 28, 25, HUES.shield, '#a66a31', 3);
  ctx.shadowBlur = 0;
  strokeLine(ctx, 0, -22, 0, -32, '#6e853f', 5);
  star(ctx, 0, 2, 12, 5, '#fff0c4');
  ctx.restore();
}

function flask(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot * 0.2);
  roundRect(ctx, -10, -26, 20, 18, 4);
  ctx.fillStyle = '#b8c3c0';
  ctx.fill();
  roundRect(ctx, -17, -8, 34, 44, 10);
  ctx.fillStyle = 'rgba(226,162,75,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#e8d6ae';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,243,214,0.65)';
  ctx.fillRect(-9, 4, 5, 20);
  ctx.restore();
}

function pepper(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rot * 0.3 + Math.sin(clock * 4) * 0.1);
  ctx.shadowColor = HUES.pepper;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.bezierCurveTo(24, -16, 22, 22, -2, 30);
  ctx.bezierCurveTo(-18, 20, -18, -12, -4, -24);
  ctx.fillStyle = HUES.pepper;
  ctx.fill();
  ctx.shadowBlur = 0;
  strokeLine(ctx, -4, -24, -8, -34, '#6e853f', 6);
  leaf(ctx, -14, -34, 10, -0.5, '#6e853f');
  star(ctx, 8, -6, 6, 4, '#ffb0a0');
  ctx.restore();
}

export function drawProps(ctx, run, clock) {
  for (const item of run.props.items) {
    if (item.spent && item.type !== 'steam') continue;
    if (item.type === 'knife') knife(ctx, item);
    else if (item.type === 'pan') pan(ctx, item);
    else if (item.type === 'roller') roller(ctx, item);
    else if (item.type === 'pie') pie(ctx, item);
    else if (item.type === 'rake') rake(ctx, item);
    else if (item.type === 'oven') oven(ctx, item, run, clock);
    else if (item.type === 'steam') steam(ctx, item, clock);
    else if (item.type === 'cover') cover(ctx, item, run);
    else if (item.type === 'corn') corn(ctx, item, false);
    else if (item.type === 'goldencorn') corn(ctx, item, true);
    else if (item.type === 'shield') shield(ctx, item);
    else if (item.type === 'flask') flask(ctx, item);
    else if (item.type === 'pepper') pepper(ctx, item, clock);
  }
}
