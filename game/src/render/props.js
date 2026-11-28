import { PALETTE } from '../config.js';
import { label, panel, roundedRect } from './draw-utils.js';
import { drawDecoy, drawGoldenCorn, drawPan, drawRollingPin, drawShield, drawSteam } from './new-props.js';

function drawHayBale(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(4, 52, 64, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  panel(ctx, -59, -48, 118, 96, '#d8a24a', '#8b5d3b', 18);
  ctx.strokeStyle = 'rgba(139, 93, 59, 0.65)';
  ctx.lineWidth = 3;
  for (let index = 0; index < 7; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-52, -35 + index * 12);
    ctx.lineTo(52, -35 + index * 12 + Math.sin(index) * 5);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8b5d3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-36, -44);
  ctx.lineTo(-36, 44);
  ctx.moveTo(36, -44);
  ctx.lineTo(36, 44);
  ctx.stroke();
  panel(ctx, -31, -13, 62, 28, PALETTE.cream, '#8b5d3b', 8);
  label(ctx, 'HIDE', 0, 2, 15, '#6b3b4c', 900, 'center');
  ctx.fillStyle = '#a8472d';
  for (let index = 0; index < 3; index += 1) {
    const x = -18 + index * 18 + Math.sin(clock * 2 + index) * 2;
    ctx.beginPath();
    ctx.ellipse(x, -56, 7, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCounter(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(2, 52, 68, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  panel(ctx, -62, -46, 124, 94, '#b87342', '#5c3340', 12);
  ctx.fillStyle = '#e0b27a';
  ctx.fillRect(-55, -39, 110, 15);
  ctx.fillStyle = '#6b3b4c';
  ctx.fillRect(-44, -14, 88, 46);
  ctx.fillStyle = '#f6dfb2';
  ctx.fillRect(-39, -9, 78, 6);
  panel(ctx, -30, 17, 60, 24, PALETTE.cream, '#5c3340', 6);
  label(ctx, 'HIDE', 0, 29, 13, '#6b3b4c', 900, 'center');
  ctx.restore();
}

function drawCover(ctx, item, clock, kitchen) {
  if (kitchen) drawCounter(ctx, item);
  else drawHayBale(ctx, item, clock);
}

function drawKnife(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.strokeStyle = 'rgba(255, 242, 212, 0.52)';
  ctx.lineWidth = 3;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(48 + index * 16, -12 + index * 9);
    ctx.lineTo(76 + index * 18, -12 + index * 9);
    ctx.stroke();
  }
  ctx.rotate(item.rotation);
  const blade = ctx.createLinearGradient(-48, -12, 22, 14);
  blade.addColorStop(0, '#f8fbfa');
  blade.addColorStop(0.55, '#b8c9cd');
  blade.addColorStop(1, '#71878f');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(10, -14);
  ctx.quadraticCurveTo(24, -10, 25, 0);
  ctx.lineTo(10, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3f5260';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.moveTo(-43, -2);
  ctx.lineTo(11, -9);
  ctx.lineTo(11, -5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6f422f';
  roundedRect(ctx, 23, -9, 40, 18, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(31, -9, 4, 18);
  ctx.fillRect(48, -9, 4, 18);
  ctx.restore();
}

function drawOven(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(4, 60, 72, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  panel(ctx, -69, -58, 138, 116, '#573845', '#2b1a20', 14);
  ctx.fillStyle = '#9a5f4b';
  ctx.fillRect(-58, -46, 116, 22);
  ctx.fillStyle = PALETTE.gold;
  for (let index = 0; index < 4; index += 1) {
    ctx.beginPath();
    ctx.arc(-45 + index * 30, -35, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(0, 14, 5, 0, 14, 80);
  glow.addColorStop(0, 'rgba(255, 222, 144, 0.95)');
  glow.addColorStop(0.55, 'rgba(233, 96, 50, 0.75)');
  glow.addColorStop(1, 'rgba(233, 96, 50, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-62, -18, 124, 78);
  ctx.fillStyle = '#2b1a20';
  roundedRect(ctx, -47, -14, 94, 62, 9);
  ctx.fill();
  ctx.strokeStyle = '#e97835';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 221, 144, 0.8)';
  ctx.lineWidth = 3;
  for (let index = 0; index < 3; index += 1) {
    const x = -28 + index * 26 + Math.sin(clock * 5 + index) * 5;
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.quadraticCurveTo(x + 12, 12, x - 6, -6);
    ctx.stroke();
  }
  label(ctx, 'HOT', 0, 52, 13, PALETTE.cream, 900, 'center');
  ctx.restore();
}

function drawPie(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(Math.sin(item.rotation) * 0.08);
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(3, 20, 39, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa7a8';
  ctx.beginPath();
  ctx.ellipse(0, 8, 38, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e5b771';
  ctx.beginPath();
  ctx.ellipse(0, 1, 33, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8482f';
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.arc(-22 + index * 11, -2 + Math.sin(index * 2) * 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRake(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.strokeStyle = '#8b5d3b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(44, -22);
  ctx.lineTo(-6, 16);
  ctx.stroke();
  ctx.lineWidth = 6;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.lineTo(-32 - index * 3, 4 + index * 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCorn(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y + Math.sin(clock * 4 + item.phase) * 5);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
  glow.addColorStop(0, 'rgba(255, 221, 144, 0.55)');
  glow.addColorStop(1, 'rgba(255, 221, 144, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-44, -44, 88, 88);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#7d9365';
  ctx.beginPath();
  ctx.ellipse(-15, 10, 13, 28, 0.7, 0, Math.PI * 2);
  ctx.ellipse(15, -10, 13, 28, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3bd57';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a24a';
  for (let row = -2; row <= 2; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.arc(col * 7, row * 9, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCoverProps(ctx, items, clock, kitchen) {
  for (const item of items) {
    if (item.type === 'cover') drawCover(ctx, item, clock, kitchen);
  }
}

export function drawActiveProps(ctx, items, clock) {
  for (const item of items) {
    if (item.type === 'cover') continue;
    if (item.type === 'knife') drawKnife(ctx, item);
    else if (item.type === 'oven') drawOven(ctx, item, clock);
    else if (item.type === 'pie') drawPie(ctx, item);
    else if (item.type === 'rake') drawRake(ctx, item);
    else if (item.type === 'corn') drawCorn(ctx, item, clock);
    else if (item.type === 'goldencorn') drawGoldenCorn(ctx, item, clock);
    else if (item.type === 'shield') drawShield(ctx, item, clock);
    else if (item.type === 'pan') drawPan(ctx, item, clock);
    else if (item.type === 'roller') drawRollingPin(ctx, item, clock);
    else if (item.type === 'steam') drawSteam(ctx, item, clock);
  }
}

export function drawDecoys(ctx, decoys, clock) {
  for (const decoy of decoys) drawDecoy(ctx, decoy, clock);
}
