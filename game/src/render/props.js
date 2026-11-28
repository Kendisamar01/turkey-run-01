import { PALETTE } from '../config.js';
import { aura, box, leaflet, shape, sparkle, strokeLine } from './draw.js';

function shadow(ctx, x, y, width) {
  ctx.fillStyle = 'rgba(24,13,16,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 38, width, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawKnife(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 4 + item.phase) * 8;
  strokeLine(ctx, [[item.x, y - 34], [item.x + 4, y + 34]], '#5b3a32', 7);
  shape(
    ctx,
    [[item.x - 7, y - 20], [item.x + 7, y - 20], [item.x + 19, y - 54], [item.x - 19, y - 54]],
    PALETTE.steel,
    PALETTE.steelDark,
    2
  );
  strokeLine(ctx, [[item.x - 7, y - 37], [item.x + 7, y - 37]], 'rgba(255,255,255,0.8)', 2);
  ctx.fillStyle = PALETTE.honeyPale;
  ctx.beginPath();
  ctx.arc(item.x + 3, y + 35, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPan(ctx, item, clock) {
  const angle = Math.sin(clock * 3 + item.phase) * 0.42;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(15, -6, 42, 12);
  ctx.fillStyle = '#2c2328';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.steel;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.honey;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-10 + i * 11, -3 + Math.sin(clock * 5 + i) * 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOven(ctx, item, clock) {
  const glow = item.lit ? 0.44 + Math.sin(clock * 7 + item.phase) * 0.08 : 0.08;
  aura(ctx, item.x + 34, 596, 126, PALETTE.ember, glow);
  box(ctx, item.x - 4, 560, 92, 102, 14, PALETTE.stove, '#a16b62', 4);
  box(ctx, item.x + 8, 578, 66, 60, 9, '#28191f', '#e09161', 3);
  ctx.strokeStyle = '#d49b72';
  ctx.lineWidth = 4;
  for (let bar = 0; bar < 3; bar += 1) {
    ctx.beginPath();
    ctx.moveTo(item.x + 16, 590 + bar * 17);
    ctx.lineTo(item.x + 66, 590 + bar * 17);
    ctx.stroke();
  }
  if (item.lit) {
    ctx.fillStyle = PALETTE.ember;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(item.x + 20 + i * 14, 624 - Math.sin(clock * 6 + i) * 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.fillRect(item.x + 6, 552, 70, 7);
}

function drawSteam(ctx, item, clock) {
  for (let i = 0; i < 5; i += 1) {
    const rise = ((clock * 82 + i * 46) % 190);
    ctx.globalAlpha = Math.max(0, 0.6 - rise / 320);
    ctx.fillStyle = PALETTE.vapour;
    ctx.beginPath();
    ctx.arc(item.x - 22 + i * 11, 648 - rise, 14 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#8b6962';
  box(ctx, item.x - 34, 646, 68, 22, 8, '#8b6962', '#c49a84', 2);
  if (item.lit) aura(ctx, item.x, 646, 58, PALETTE.ember, 0.2);
}

function drawRoller(ctx, item, clock) {
  shadow(ctx, item.x, 662, 48);
  ctx.save();
  ctx.translate(item.x, 636);
  ctx.rotate(clock * 4.4);
  ctx.fillStyle = PALETTE.honeyPale;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b67d55';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i += 1) {
    const angle = i * Math.PI / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 8, Math.sin(angle) * 8);
    ctx.lineTo(Math.cos(angle) * 28, Math.sin(angle) * 28);
    ctx.stroke();
  }
  ctx.restore();
  strokeLine(ctx, [[item.x - 48, 668], [item.x + 48, 668]], '#6f4c3e', 6);
}

function drawRake(ctx, item, clock) {
  const tilt = Math.sin(clock * 2 + item.phase) * 0.12;
  ctx.save();
  ctx.translate(item.x, item.y + 20);
  ctx.rotate(tilt);
  strokeLine(ctx, [[0, -38], [0, 22]], '#6b4b3d', 7);
  strokeLine(ctx, [[-28, 22], [28, 22]], '#ccb59a', 6);
  for (let i = -24; i <= 24; i += 12) strokeLine(ctx, [[i, 22], [i - 3, 42]], '#7c5a4a', 4);
  ctx.restore();
}

function drawPie(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 3 + item.phase) * 4;
  shadow(ctx, item.x, y + 30, 30);
  ctx.fillStyle = '#b97b48';
  ctx.beginPath();
  ctx.ellipse(item.x, y + 12, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.honeyPale;
  ctx.beginPath();
  ctx.ellipse(item.x, y + 4, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c58c58';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(item.x + i * 13 - 8, y - 4);
    ctx.quadraticCurveTo(item.x + i * 13, y - 15, item.x + i * 13 + 9, y - 4);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.berryPale;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(item.x - 16 + i * 16, y - 10 - (i % 2) * 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCorn(ctx, item, clock, golden) {
  const y = item.y + Math.sin(clock * 3.4 + item.phase) * 6;
  aura(ctx, item.x, y, golden ? 54 : 34, golden ? PALETTE.honey : PALETTE.honeyPale, golden ? 0.5 : 0.28);
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(-0.24 + Math.sin(clock * 2 + item.phase) * 0.08);
  ctx.fillStyle = golden ? '#ffe9a0' : PALETTE.honey;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = golden ? PALETTE.honeyPale : '#ffe4a5';
  for (let row = -1; row <= 1; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.arc(row * 8, col * 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  leaflet(ctx, -3, 26, 14, PALETTE.olive, 0.4);
  leaflet(ctx, 5, 25, 12, PALETTE.foliage, -0.3);
  ctx.restore();
}

function drawShield(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 3 + item.phase) * 7;
  aura(ctx, item.x, y, 52, PALETTE.frost, 0.4);
  shape(
    ctx,
    [[item.x, y - 27], [item.x + 22, y - 15], [item.x + 18, y + 15], [item.x, y + 29], [item.x - 18, y + 15], [item.x - 22, y - 15]],
    PALETTE.frost,
    PALETTE.convoyPale,
    3
  );
  sparkle(ctx, item.x, y, 12, PALETTE.convoyPale, 4);
}

function drawCider(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 3.2 + item.phase) * 6;
  aura(ctx, item.x, y, 46, PALETTE.cider, 0.34);
  box(ctx, item.x - 13, y - 21, 26, 42, 8, PALETTE.cider, PALETTE.honeyPale, 2);
  box(ctx, item.x - 5, y - 31, 10, 12, 3, PALETTE.parchmentDim);
  ctx.fillStyle = '#7b4129';
  typeLabel(ctx, 'CIDER', item.x, y + 4, item.x);
}

function drawChili(ctx, item, clock) {
  const y = item.y + Math.sin(clock * 4 + item.phase) * 7;
  aura(ctx, item.x, y, 50, PALETTE.chili, 0.38);
  ctx.save();
  ctx.translate(item.x, y);
  ctx.rotate(0.25);
  ctx.fillStyle = PALETTE.chili;
  ctx.beginPath();
  ctx.moveTo(-4, 20);
  ctx.quadraticCurveTo(19, 8, 4, -22);
  ctx.quadraticCurveTo(-13, -8, -4, 20);
  ctx.fill();
  strokeLine(ctx, [[2, -18], [-4, -30], [8, -34]], PALETTE.breeze, 4);
  ctx.restore();
}

function typeLabel(ctx, text, x, y) {
  ctx.save();
  ctx.font = '700 9px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3a1e16';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawHay(ctx, item) {
  shadow(ctx, item.x, 640, 58);
  box(ctx, item.x - 50, 588, 100, 58, 14, PALETTE.straw, '#a67b45', 3);
  ctx.strokeStyle = 'rgba(124,84,44,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(item.x - 42 + i * 16, 594);
    ctx.lineTo(item.x - 30 + i * 16, 640);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.honeyPale;
  ctx.fillRect(item.x - 42, 604, 84, 6);
}

function drawBarrel(ctx, item) {
  shadow(ctx, item.x, 642, 48);
  box(ctx, item.x - 38, 574, 76, 72, 12, '#9a683e', '#cf9a5d', 3);
  ctx.strokeStyle = '#674631';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(item.x - 34, 592);
  ctx.lineTo(item.x + 34, 592);
  ctx.moveTo(item.x - 34, 630);
  ctx.lineTo(item.x + 34, 630);
  ctx.stroke();
  ctx.fillStyle = PALETTE.honeyPale;
  ctx.beginPath();
  ctx.arc(item.x, 610, 11, 0, Math.PI * 2);
  ctx.fill();
}

function drawProp(ctx, item, clock) {
  if (item.kind === 'knife') drawKnife(ctx, item, clock);
  else if (item.kind === 'pan') drawPan(ctx, item, clock);
  else if (item.kind === 'oven') drawOven(ctx, item, clock);
  else if (item.kind === 'steam') drawSteam(ctx, item, clock);
  else if (item.kind === 'roller') drawRoller(ctx, item, clock);
  else if (item.kind === 'rake') drawRake(ctx, item, clock);
  else if (item.kind === 'pie') drawPie(ctx, item, clock);
  else if (item.kind === 'corn') drawCorn(ctx, item, clock, false);
  else if (item.kind === 'golden') drawCorn(ctx, item, clock, true);
  else if (item.kind === 'shield') drawShield(ctx, item, clock);
  else if (item.kind === 'cider') drawCider(ctx, item, clock);
  else if (item.kind === 'chili') drawChili(ctx, item, clock);
  else if (item.kind === 'hay') drawHay(ctx, item);
  else if (item.kind === 'barrel') drawBarrel(ctx, item);
}

export function paintProps(ctx, run, clock) {
  for (const item of run.props) {
    if (item.x < -140 || item.x > 1400) continue;
    if (item.smashed || item.used) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      drawProp(ctx, item, clock);
      ctx.restore();
    } else {
      drawProp(ctx, item, clock);
    }
  }
}
