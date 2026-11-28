import { PALETTE } from '../config.js';
import { pulse } from '../tween.js';
import { label, panel, roundedRect } from './draw-utils.js';

function drawGroundShadow(ctx, x, y, width) {
  ctx.save();
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 68, width, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTail(ctx, turkey, clock) {
  const colors = ['#a8472d', '#d9823f', '#f3bd57', '#8f9c58', '#e97835', '#d8a24a', '#b8482f'];
  const spread = turkey.dashTimer > 0 ? 1.16 : 1;
  for (let index = 0; index < 7; index += 1) {
    const angle = -1.22 + index * 0.41 + Math.sin(clock * 5.5 + index) * 0.025;
    ctx.save();
    ctx.translate(-22, -2);
    ctx.rotate(angle);
    ctx.scale(spread, 1);
    ctx.fillStyle = colors[index];
    ctx.beginPath();
    ctx.ellipse(-48, 0, 56, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43, 26, 32, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 242, 212, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-63, -4, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawLegs(ctx, turkey) {
  const swing = Math.sin(turkey.stride) * 10;
  ctx.strokeStyle = '#d98a3b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 36);
  ctx.lineTo(-14 + swing, 64);
  ctx.moveTo(14, 36);
  ctx.lineTo(18 - swing, 64);
  ctx.stroke();
  ctx.fillStyle = '#a8472d';
  ctx.beginPath();
  ctx.ellipse(-17 + swing, 66, 13, 5, -0.1, 0, Math.PI * 2);
  ctx.ellipse(21 - swing, 66, 13, 5, 0.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawFace(ctx, turkey) {
  ctx.fillStyle = '#a8472d';
  ctx.beginPath();
  ctx.ellipse(27, -35, 25, 27, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e97835';
  ctx.beginPath();
  ctx.moveTo(46, -40);
  ctx.lineTo(72, -32);
  ctx.lineTo(46, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cf4b2f';
  ctx.beginPath();
  ctx.ellipse(45, -16, 8, 14, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(31, -44, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(34 + (turkey.dashTimer > 0 ? 3 : 0), -44, turkey.hidden ? 2 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -57);
  ctx.lineTo(39, -54);
  ctx.stroke();
  if (turkey.dashTimer > 0) {
    ctx.fillStyle = PALETTE.alert;
    ctx.beginPath();
    ctx.arc(49, -52, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShield(ctx, turkey, clock) {
  if (!turkey.shield) return;
  const glow = 0.5 + Math.sin(clock * 5) * 0.08 + (turkey.shieldFlash || 0) * 0.4;
  ctx.save();
  ctx.globalAlpha = glow;
  const aura = ctx.createRadialGradient(0, 0, 36, 0, 0, 82);
  aura.addColorStop(0, 'rgba(255, 224, 138, 0)');
  aura.addColorStop(0.68, 'rgba(255, 224, 138, 0.20)');
  aura.addColorStop(1, 'rgba(255, 224, 138, 0.72)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.ellipse(-2, -1, 78, 86, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-2, -1, 70, 78, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#e97835';
  ctx.beginPath();
  ctx.moveTo(-10, -86);
  ctx.quadraticCurveTo(14, -82, 18, -62);
  ctx.lineTo(12, -54);
  ctx.quadraticCurveTo(-2, -60, -16, -54);
  ctx.lineTo(-22, -64);
  ctx.quadraticCurveTo(-22, -78, -10, -86);
  ctx.fill();
  ctx.strokeStyle = '#7d9365';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-2, -84);
  ctx.lineTo(-2, -94);
  ctx.stroke();
  ctx.restore();
}

export function drawTurkey(ctx, turkey, clock) {
  drawGroundShadow(ctx, turkey.x, turkey.y, 49);
  ctx.save();
  ctx.translate(turkey.x, turkey.y + Math.sin(turkey.stride) * 2.4);
  if (turkey.hidden) {
    ctx.globalAlpha = 0.68;
    ctx.scale(1, 0.72);
  }
  if (turkey.invulnerable > 0 && Math.floor(clock * 16) % 2 === 0) ctx.globalAlpha *= 0.42;
  ctx.rotate(turkey.tilt * 0.18);

  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = 'rgba(255, 242, 212, 0.68)';
    ctx.lineWidth = 5;
    for (let index = 0; index < 3; index += 1) {
      const length = 36 + index * 12;
      ctx.beginPath();
      ctx.moveTo(-68 - index * 20, -18 + index * 18);
      ctx.lineTo(-68 + length - index * 20, -18 + index * 18);
      ctx.stroke();
    }
  }

  drawTail(ctx, turkey, clock);
  drawLegs(ctx, turkey);

  const body = ctx.createLinearGradient(-40, -42, 40, 52);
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

  drawFace(ctx, turkey);
  drawShield(ctx, turkey, clock);
  ctx.restore();
}

function drawSpotlight(ctx, farmer, clock) {
  const strength = 0.2 + Math.sin(clock * 5) * 0.03;
  const beam = ctx.createLinearGradient(farmer.x, farmer.y - 50, farmer.x + 420, farmer.y - 50);
  beam.addColorStop(0, `rgba(255, 232, 164, ${strength + 0.16})`);
  beam.addColorStop(1, 'rgba(255, 232, 164, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 26, farmer.y - 58);
  ctx.lineTo(farmer.x + 420, farmer.y - 170);
  ctx.lineTo(farmer.x + 420, farmer.y + 96);
  ctx.closePath();
  ctx.fill();
}

function drawNet(ctx, farmer, clock) {
  ctx.save();
  ctx.translate(farmer.x + 54, farmer.y - 18 + Math.sin(clock * 9) * 4);
  ctx.rotate(farmer.netSwipe > 0 ? -0.92 : -0.25);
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
  ctx.ellipse(13, -77, 25, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4c332b';
  ctx.beginPath();
  ctx.ellipse(18, -66, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(7, -85, 7, 0, Math.PI * 2);
  ctx.arc(25, -85, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  const pupilX = farmer.state === 'chase' || farmer.lunge > 0 ? 5 : 0;
  ctx.beginPath();
  ctx.arc(9 + pupilX, -85, 3.2, 0, Math.PI * 2);
  ctx.arc(27 + pupilX, -85, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a65a';
  ctx.beginPath();
  ctx.ellipse(12, -103, 50, 12, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a96c3e';
  ctx.beginPath();
  ctx.ellipse(12, -112, 29, 22, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f422f';
  ctx.fillRect(-16, -118, 56, 7);
}

function drawAlert(ctx, farmer, clock) {
  if (!farmer.state || farmer.state === 'patrol') return;
  const mark = farmer.lunge > 0 ? '!!' : farmer.state === 'chase' ? '!' : '?';
  const color = farmer.state === 'chase' ? PALETTE.alert : PALETTE.gold;
  const y = farmer.y - 164 + Math.sin(clock * 5) * 4;
  ctx.save();
  ctx.globalAlpha = 0.96;
  panel(ctx, farmer.x - 4, y, mark.length > 1 ? 62 : 46, 46, PALETTE.cream, color, 14);
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 14, y + 42);
  ctx.lineTo(farmer.x + 26, y + 60);
  ctx.lineTo(farmer.x + 30, y + 42);
  ctx.fill();
  label(ctx, mark, farmer.x + (mark.length > 1 ? 27 : 21), y + 23, mark.length > 1 ? 25 : 31, color, 900, 'center', 'Georgia, serif');
  ctx.restore();
}

export function drawFarmer(ctx, farmer, clock) {
  drawGroundShadow(ctx, farmer.x, farmer.y, 56);
  if (farmer.sight > 0.05) {
    ctx.save();
    ctx.globalAlpha = farmer.sight;
    drawSpotlight(ctx, farmer, clock);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  const swing = Math.sin(farmer.stride || 0) * 10;
  if (farmer.stun > 0) ctx.rotate(Math.sin(clock * 22) * 0.05);
  if (farmer.lunge > 0) ctx.rotate(0.09);
  ctx.strokeStyle = '#3b2b38';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 24);
  ctx.lineTo(-12 - swing, 70);
  ctx.moveTo(12, 24);
  ctx.lineTo(14 + swing, 70);
  ctx.stroke();
  ctx.fillStyle = '#2b1a20';
  ctx.fillRect(-30 - swing, 64, 32, 12);
  ctx.fillRect(2 + swing, 64, 32, 12);

  ctx.fillStyle = '#b8482f';
  ctx.beginPath();
  ctx.moveTo(-26, -44);
  ctx.lineTo(28, -44);
  ctx.lineTo(24, 34);
  ctx.lineTo(-24, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 242, 212, 0.35)';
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
  drawAlert(ctx, farmer, clock);
  if (farmer.lunge > 0) {
    ctx.save();
    ctx.globalAlpha = 0.3 + pulse(clock, 12, 0.15);
    ctx.strokeStyle = PALETTE.alert;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(farmer.x + 44, farmer.y - 96);
    ctx.lineTo(farmer.x + 86, farmer.y - 62);
    ctx.moveTo(farmer.x + 44, farmer.y - 52);
    ctx.lineTo(farmer.x + 100, farmer.y - 60);
    ctx.stroke();
    ctx.restore();
  }
}
