import { PALETTE } from '../config.js';
import { panel, label, roundedRect } from './draw-utils.js';

function drawTurkeyTail(ctx, clock) {
  const colors = ['#a8472d', '#d9823f', '#f3bd57', '#8f9c58', '#e97835', '#d8a24a', '#b8482f'];
  for (let i = 0; i < 7; i += 1) {
    const angle = -1.18 + i * 0.39 + Math.sin(clock * 5 + i) * 0.02;
    ctx.save();
    ctx.translate(-20, -2);
    ctx.rotate(angle);
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.ellipse(-46, 0, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,26,32,0.38)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,242,212,0.35)';
    ctx.beginPath();
    ctx.ellipse(-62, -3, 25, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTurkeyLegs(ctx, turkey) {
  const swing = Math.sin(turkey.stride) * 9;
  ctx.strokeStyle = '#d98a3b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 36);
  ctx.lineTo(-14 + swing, 62);
  ctx.moveTo(14, 36);
  ctx.lineTo(18 - swing, 62);
  ctx.stroke();
  ctx.fillStyle = '#a8472d';
  ctx.beginPath();
  ctx.ellipse(-17 + swing, 64, 13, 5, -0.1, 0, Math.PI * 2);
  ctx.ellipse(21 - swing, 64, 13, 5, 0.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkeyFace(ctx, turkey) {
  ctx.fillStyle = '#a8472d';
  ctx.beginPath();
  ctx.ellipse(27, -34, 25, 27, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e97835';
  ctx.beginPath();
  ctx.moveTo(46, -39);
  ctx.lineTo(71, -31);
  ctx.lineTo(46, -23);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cf4b2f';
  ctx.beginPath();
  ctx.ellipse(45, -16, 8, 14, 0.1, 0, Math.PI * 2);
  ctx.fill();
  const eyeSize = turkey.hidden ? 2 : 5;
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(31, -43, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(34, -43, eyeSize, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -56);
  ctx.lineTo(39, -53);
  ctx.stroke();
}

export function drawTurkey(ctx, turkey, clock) {
  ctx.save();
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(turkey.x + 4, turkey.y + 68, 49, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(turkey.x, turkey.y + Math.sin(turkey.stride) * 2.4);
  if (turkey.hidden) {
    ctx.globalAlpha = 0.7;
    ctx.scale(1, 0.72);
  }
  if (turkey.invulnerable > 0 && Math.floor(clock * 16) % 2 === 0) ctx.globalAlpha *= 0.45;
  ctx.rotate(turkey.tilt * 0.18);

  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = 'rgba(255,242,212,0.65)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-62 - i * 20, -18 + i * 18);
      ctx.lineTo(-30 - i * 12, -18 + i * 18);
      ctx.stroke();
    }
  }

  drawTurkeyTail(ctx, clock);
  drawTurkeyLegs(ctx, turkey);

  const body = ctx.createLinearGradient(-40, -40, 40, 50);
  body.addColorStop(0, '#bf5a35');
  body.addColorStop(0.55, '#94402f');
  body.addColorStop(1, '#6f3230');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 4, 46, 53, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4c252a';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#e5b771';
  ctx.beginPath();
  ctx.ellipse(12, 17, 27, 36, -0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(-16, 8);
  ctx.rotate(Math.sin(turkey.stride * 0.8) * 0.18);
  ctx.fillStyle = '#7e3830';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 33, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawTurkeyFace(ctx, turkey);
  ctx.restore();
}

function drawSpotlight(ctx, farmer) {
  const beam = ctx.createLinearGradient(farmer.x, farmer.y - 40, farmer.x + 360, farmer.y - 40);
  beam.addColorStop(0, 'rgba(255,227,151,0.32)');
  beam.addColorStop(1, 'rgba(255,227,151,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 20, farmer.y - 55);
  ctx.lineTo(farmer.x + 380, farmer.y - 160);
  ctx.lineTo(farmer.x + 380, farmer.y + 90);
  ctx.closePath();
  ctx.fill();
}

function drawNet(ctx, farmer, clock) {
  ctx.save();
  ctx.translate(farmer.x + 52, farmer.y - 18 + Math.sin(clock * 9) * 4);
  ctx.rotate(farmer.netSwipe > 0 ? -0.8 : -0.25);
  ctx.strokeStyle = '#8b5d3b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-18, 62);
  ctx.lineTo(4, 8);
  ctx.stroke();
  ctx.strokeStyle = '#d9c79b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(10, -14, 34, 39, 0, 0, Math.PI * 2);
  ctx.moveTo(-20, -14);
  ctx.lineTo(40, -14);
  ctx.moveTo(10, -50);
  ctx.lineTo(10, 22);
  ctx.moveTo(-10, -40);
  ctx.lineTo(30, 12);
  ctx.moveTo(30, -40);
  ctx.lineTo(-10, 12);
  ctx.stroke();
  ctx.restore();
}

function drawFarmerFace(ctx, farmer) {
  ctx.fillStyle = '#e8a874';
  ctx.beginPath();
  ctx.ellipse(13, -76, 25, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4c332b';
  ctx.beginPath();
  ctx.ellipse(18, -65, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(7, -84, 7, 0, Math.PI * 2);
  ctx.arc(25, -84, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  const pupilX = farmer.state === 'chase' ? 5 : 0;
  ctx.beginPath();
  ctx.arc(9 + pupilX, -84, 3.2, 0, Math.PI * 2);
  ctx.arc(27 + pupilX, -84, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a65a';
  ctx.beginPath();
  ctx.ellipse(12, -102, 50, 12, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a96c3e';
  ctx.beginPath();
  ctx.ellipse(12, -111, 29, 22, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f422f';
  ctx.fillRect(-16, -117, 56, 7);
}

function drawAlertBubble(ctx, farmer, clock) {
  if (farmer.state === 'patrol') return;
  const mark = farmer.state === 'chase' ? '!' : '?';
  const color = farmer.state === 'chase' ? PALETTE.alert : PALETTE.gold;
  const y = farmer.y - 160 + Math.sin(clock * 5) * 4;
  ctx.save();
  ctx.globalAlpha = 0.96;
  panel(ctx, farmer.x - 2, y, 46, 46, PALETTE.cream, color, 14);
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 14, y + 42);
  ctx.lineTo(farmer.x + 26, y + 60);
  ctx.lineTo(farmer.x + 30, y + 42);
  ctx.fill();
  label(ctx, mark, farmer.x + 21, y + 23, 31, color, 900, 'center', 'Georgia, serif');
  ctx.restore();
}

export function drawFarmer(ctx, farmer, clock) {
  ctx.save();
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(farmer.x, farmer.y + 70, 56, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (farmer.sight > 0.05) {
    ctx.save();
    ctx.globalAlpha = farmer.sight;
    drawSpotlight(ctx, farmer);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  const swing = Math.sin(farmer.stride) * 10;
  ctx.strokeStyle = '#3b2b38';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 24);
  ctx.lineTo(-12 - swing, 68);
  ctx.moveTo(12, 24);
  ctx.lineTo(14 + swing, 68);
  ctx.stroke();
  ctx.fillStyle = '#2b1a20';
  ctx.fillRect(-30 - swing, 62, 32, 12);
  ctx.fillRect(2 + swing, 62, 32, 12);

  ctx.fillStyle = '#b8482f';
  ctx.beginPath();
  ctx.moveTo(-26, -44);
  ctx.lineTo(28, -44);
  ctx.lineTo(24, 34);
  ctx.lineTo(-24, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,242,212,0.35)';
  ctx.lineWidth = 2;
  for (let y = -32; y < 20; y += 16) {
    ctx.beginPath();
    ctx.moveTo(-24, y);
    ctx.lineTo(26, y);
    ctx.stroke();
  }

  ctx.fillStyle = PALETTE.denim;
  roundedRect(ctx, -20, -26, 40, 62, 8);
  ctx.fill();
  ctx.strokeStyle = '#2b3e55';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-13, -43);
  ctx.lineTo(-10, -16);
  ctx.moveTo(13, -43);
  ctx.lineTo(10, -16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(0, -14, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#e8a874';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-22, -35);
  ctx.lineTo(-39, 4);
  ctx.moveTo(24, -35);
  ctx.lineTo(40, 2);
  ctx.stroke();
  drawFarmerFace(ctx, farmer);
  ctx.restore();

  drawNet(ctx, farmer, clock);
  drawAlertBubble(ctx, farmer, clock);
}
