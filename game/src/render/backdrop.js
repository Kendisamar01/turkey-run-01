import { HUES, VIEW } from '../config.js';
import { circle, ellipse, leaf, panel, roundRect, strokeLine } from './draw-utils.js';

function sky(ctx, scene, clock) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, scene.skyTop);
  gradient.addColorStop(0.62, scene.skyBottom);
  gradient.addColorStop(1, '#2a1820');
  ctx.fillStyle = gradient;
  ctx.fillRect(-400, 0, 2200, VIEW.height);
  const glow = ctx.createRadialGradient(940, 170, 20, 940, 170, 280);
  glow.addColorStop(0, 'rgba(255,216,150,0.4)');
  glow.addColorStop(1, 'rgba(255,216,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(600, 0, 700, 480);
  circle(ctx, 940, 168, 58 + Math.sin(clock * 0.8) * 2, 'rgba(255,232,178,0.16)');
  circle(ctx, 940, 168, 38, HUES.goldLight);
}

function tree(ctx, x, base, scale, tone) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);
  roundRect(ctx, -12, -104, 24, 116, 8);
  ctx.fillStyle = '#5b3a2c';
  ctx.fill();
  circle(ctx, -32, -128, 46, tone);
  circle(ctx, 30, -136, 52, tone);
  circle(ctx, 0, -168, 54, tone);
  circle(ctx, -12, -142, 38, 'rgba(255,210,140,0.14)');
  ctx.restore();
}

function farmyard(ctx, run, clock) {
  const shift = (run.distance * 16) % 320;
  ctx.save();
  ctx.translate(-shift, 0);
  for (let i = -1; i < 8; i += 1) {
    tree(ctx, i * 320 + 80, 610, 1.02, i % 2 ? '#713c31' : '#8d4a32');
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(27,16,24,0.42)';
  ctx.beginPath();
  ctx.moveTo(-400, 610);
  ctx.lineTo(120, 480 + Math.sin(clock * 0.3) * 2);
  ctx.lineTo(460, 610);
  ctx.lineTo(680, 450);
  ctx.lineTo(1020, 610);
  ctx.lineTo(1360, 500);
  ctx.lineTo(1800, 610);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4b3029';
  ctx.fillRect(-400, 498, 2200, 14);
  ctx.fillStyle = '#7a5238';
  for (let x = -400; x < 1800; x += 84) ctx.fillRect(x - ((run.distance * 42) % 84), 498, 12, 208);
  ctx.strokeStyle = 'rgba(255,226,176,0.32)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-400, 520);
  ctx.lineTo(1800, 520);
  ctx.moveTo(-400, 566);
  ctx.lineTo(1800, 566);
  ctx.stroke();
  for (let i = 0; i < 22; i += 1) {
    const x = ((i * 137 + clock * (18 + i % 5) * 3) % 2000) - 400;
    const y = 120 + ((i * 71) % 390) + Math.sin(clock * 1.3 + i) * 12;
    leaf(ctx, x, y, 8 + (i % 3) * 3, clock * 0.7 + i, i % 2 ? 'rgba(239,162,91,0.5)' : 'rgba(255,214,145,0.35)');
  }
}

function lantern(ctx, x, y, clock, index) {
  const sway = Math.sin(clock * 1.2 + index) * 6;
  strokeLine(ctx, x, 0, x + sway, y - 18, 'rgba(30,20,26,0.8)', 3);
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.shadowColor = HUES.gold;
  ctx.shadowBlur = 26;
  panel(ctx, -13, -16, 26, 32, HUES.goldLight, '#6e4326', 6);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(-4, -10, 8, 20);
  ctx.restore();
}

function barn(ctx, run, clock) {
  const shift = (run.distance * 12) % 460;
  ctx.save();
  ctx.translate(-shift, 0);
  for (let i = -1; i < 6; i += 1) {
    const x = i * 460;
    ctx.fillStyle = '#3a2230';
    ctx.fillRect(x + 60, 260, 340, 250);
    ctx.beginPath();
    ctx.moveTo(x + 40, 264);
    ctx.lineTo(x + 230, 140);
    ctx.lineTo(x + 420, 264);
    ctx.closePath();
    ctx.fillStyle = '#4e2933';
    ctx.fill();
    ctx.fillStyle = '#f3b45f';
    ctx.fillRect(x + 142, 330, 60, 74);
    ctx.fillRect(x + 264, 330, 60, 74);
    ctx.strokeStyle = '#261620';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 172, 330);
    ctx.lineTo(x + 172, 404);
    ctx.moveTo(x + 294, 330);
    ctx.lineTo(x + 294, 404);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#392218';
  ctx.fillRect(-400, 470, 2200, 90);
  for (let i = 0; i < 5; i += 1) {
    lantern(ctx, 120 + i * 270, 210 + (i % 2) * 26, clock, i);
  }
  ctx.fillStyle = '#6d4931';
  for (let i = -1; i < 9; i += 1) {
    const x = i * 190 - ((run.distance * 32) % 190);
    roundRect(ctx, x, 590, 116, 74, 10);
    ctx.fill();
    ctx.strokeStyle = '#8e6341';
    ctx.lineWidth = 4;
    ctx.stroke();
    strokeLine(ctx, x + 16, 606, x + 100, 606, '#a97b4d', 3);
    strokeLine(ctx, x + 16, 646, x + 100, 646, '#a97b4d', 3);
  }
}

function kitchen(ctx, run, clock) {
  ctx.fillStyle = '#3b2330';
  ctx.fillRect(-400, 110, 2200, 390);
  ctx.fillStyle = '#4c2c36';
  for (let row = 0; row < 3; row += 1) {
    for (let i = -1; i < 11; i += 1) {
      const x = i * 180 + (row % 2) * 60;
      roundRect(ctx, x, 166 + row * 124, 148, 96, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,0.12)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#2b1822';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 118, 178 + row * 124);
      ctx.lineTo(x + 118, 250 + row * 124);
      ctx.stroke();
    }
  }
  const shift = (run.distance * 22) % 260;
  ctx.save();
  ctx.translate(-shift, 0);
  for (let i = -1; i < 9; i += 1) {
    const x = i * 260;
    circle(ctx, x + 70, 128, 18, '#caa48b', '#79584e', 3);
    circle(ctx, x + 150, 128, 22, '#e3bc82', '#79584e', 3);
    strokeLine(ctx, x + 70, 110, x + 70, 80, '#caa48b', 5);
    strokeLine(ctx, x + 150, 108, x + 150, 80, '#e3bc82', 5);
  }
  ctx.restore();
  for (let i = 0; i < 4; i += 1) {
    const x = 140 + i * 330;
    const sway = Math.sin(clock * 0.9 + i) * 5;
    strokeLine(ctx, x, 70, x + sway, 190, '#9aa4a8', 5);
    ellipse(ctx, x + sway, 206, 34, 13, '#9aa4a8', '#5e686d', 3);
  }
  for (let i = 0; i < 6; i += 1) {
    const x = 90 + i * 230;
    const drift = Math.sin(clock * 0.6 + i * 1.7) * 12;
    ctx.strokeStyle = `rgba(207,225,220,${0.06 + (i % 3) * 0.02})`;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(x + drift, 480);
    ctx.quadraticCurveTo(x - drift + 26, 400, x + drift, 320);
    ctx.stroke();
  }
}

function floor(ctx, run, clock) {
  const gradient = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.height);
  gradient.addColorStop(0, run.scene.ground);
  gradient.addColorStop(1, '#24151e');
  ctx.fillStyle = gradient;
  ctx.fillRect(-400, VIEW.horizon, 2200, VIEW.height - VIEW.horizon);
  ctx.fillStyle = 'rgba(255,222,170,0.09)';
  ctx.fillRect(-400, VIEW.horizon, 2200, 5);
  const shift = (run.distance * 58) % 120;
  ctx.save();
  ctx.translate(-shift, 0);
  for (let i = -4; i < 18; i += 1) {
    const x = i * 120;
    ctx.fillStyle = i % 2 ? 'rgba(255,225,180,0.045)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, VIEW.horizon + 18, 60, VIEW.height - VIEW.horizon);
  }
  ctx.restore();
  for (let i = 0; i < 8; i += 1) {
    const x = ((i * 210 + clock * 40) % 2200) - 400;
    ellipse(ctx, x, 714 + Math.sin(clock + i) * 4, 32, 8, 'rgba(20,13,20,0.22)');
  }
}

export function drawBackdrop(ctx, run, clock) {
  sky(ctx, run.scene, clock);
  if (run.sceneIndex === 0) farmyard(ctx, run, clock);
  else if (run.sceneIndex === 1) barn(ctx, run, clock);
  else kitchen(ctx, run, clock);
  floor(ctx, run, clock);
}
