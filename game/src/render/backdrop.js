import { HUES, SCENES, VIEW } from '../config.js';
import { circle, ellipse, leaf, strokeLine } from './draw-utils.js';

function skyGradient(ctx, run) {
  const scene = run.scene || SCENES[0];
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 40);
  gradient.addColorStop(0, scene.skyTop);
  gradient.addColorStop(0.62, scene.skyBottom);
  gradient.addColorStop(1, '#7a4238');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.horizon + 40);
}

function moon(ctx, run, clock) {
  const x = 1050 - run.sceneIndex * 34;
  const y = 108 + Math.sin(clock * 0.7) * 4;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 86);
  glow.addColorStop(0, 'rgba(255,224,154,.42)');
  glow.addColorStop(1, 'rgba(255,224,154,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 86, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x, y, 34, '#ffe9b0');
  circle(ctx, x + 12, y - 6, 31, run.scene.skyTop);
}

function hills(ctx, clock) {
  ctx.fillStyle = '#5d3540';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon - 40);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, VIEW.horizon - 42 - Math.sin(x * 0.006 + clock * 0.08) * 28);
  }
  ctx.lineTo(VIEW.width, VIEW.horizon + 60);
  ctx.lineTo(0, VIEW.horizon + 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2f35';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.horizon - 8);
  for (let x = 0; x <= VIEW.width; x += 32) {
    ctx.lineTo(x, VIEW.horizon - 6 - Math.cos(x * 0.009 - clock * 0.06) * 20);
  }
  ctx.lineTo(VIEW.width, VIEW.horizon + 70);
  ctx.lineTo(0, VIEW.horizon + 70);
  ctx.closePath();
  ctx.fill();
}

function tree(ctx, x, base, scale, clock, phase) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#4a322b';
  ctx.fillRect(-10, -118, 20, 120);
  ctx.strokeStyle = '#4a322b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.lineTo(-38, -142);
  ctx.moveTo(0, -104);
  ctx.lineTo(42, -158);
  ctx.stroke();
  const colors = ['#a85a3d', '#c87442', '#e39b52', '#7f4b38'];
  for (let index = 0; index < 16; index += 1) {
    const angle = index * 2.399 + phase;
    const radius = 18 + (index % 5) * 12;
    const sway = Math.sin(clock * 1.1 + phase + index) * 3;
    leaf(ctx, Math.cos(angle) * radius + sway, -150 + Math.sin(angle) * radius * 0.7,
      17 + (index % 3) * 4, angle, colors[index % colors.length]);
  }
  ctx.restore();
}

function orchard(ctx, run, clock) {
  if (run.sceneIndex === 2) return;
  const shift = (run.distance * 0.16) % 240;
  for (let index = -1; index < 7; index += 1) {
    const x = index * 240 - shift;
    tree(ctx, x + 70, VIEW.horizon + 56, 0.86 + (index % 3) * 0.06, clock, index * 0.9);
  }
}

function barn(ctx, run, clock) {
  if (run.sceneIndex === 0) return;
  const x = 748 - ((run.distance * 0.08) % 80);
  ctx.save();
  ctx.translate(x, VIEW.horizon + 40);
  ctx.fillStyle = '#703b36';
  ctx.beginPath();
  ctx.moveTo(-130, 0);
  ctx.lineTo(-130, -150);
  ctx.lineTo(-95, -205);
  ctx.lineTo(95, -205);
  ctx.lineTo(130, -150);
  ctx.lineTo(130, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8d4a3e';
  ctx.fillRect(-96, -182, 192, 14);
  ctx.strokeStyle = HUES.creamDim;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-96, -182);
  ctx.lineTo(96, -22);
  ctx.moveTo(96, -182);
  ctx.lineTo(-96, -22);
  ctx.stroke();
  ctx.fillStyle = '#291a20';
  ctx.fillRect(-46, -104, 92, 104);
  ctx.strokeStyle = HUES.creamDim;
  ctx.lineWidth = 4;
  ctx.strokeRect(-46, -104, 92, 104);
  const lantern = 0.72 + Math.sin(clock * 4) * 0.22;
  ctx.globalAlpha = lantern;
  circle(ctx, -72, -120, 10, HUES.goldLight);
  circle(ctx, 72, -120, 10, HUES.goldLight);
  ctx.restore();
}

function kitchen(ctx, run, clock) {
  if (run.sceneIndex !== 2) return;
  ctx.fillStyle = '#48313a';
  ctx.fillRect(0, 150, VIEW.width, VIEW.horizon - 150);
  ctx.fillStyle = 'rgba(255,224,154,.07)';
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const x = col * 132 + (row % 2 ? 66 : 0);
      ctx.fillRect(x + 3, 172 + row * 62, 122, 52);
    }
  }
  ctx.fillStyle = '#2f2028';
  ctx.fillRect(0, 142, VIEW.width, 12);
  for (let index = 0; index < 11; index += 1) {
    const x = 70 + index * 116;
    strokeLine(ctx, x, 154, x, 190 + Math.sin(clock * 1.4 + index) * 4, HUES.metalDark, 4);
    if (index % 2 === 0) ellipse(ctx, x, 200, 15, 20, HUES.metal, HUES.metalDark, 3);
    else circle(ctx, x, 200, 12, HUES.metalDark);
  }
  ctx.fillStyle = '#65443d';
  ctx.fillRect(0, VIEW.horizon - 30, VIEW.width, 30);
  ctx.fillStyle = HUES.gold;
  ctx.globalAlpha = 0.5 + Math.sin(clock * 3) * 0.18;
  ctx.fillRect(0, VIEW.horizon - 32, VIEW.width, 3);
  ctx.globalAlpha = 1;
}

function floor(ctx, run, clock) {
  const gradient = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.height);
  gradient.addColorStop(0, run.scene.ground);
  gradient.addColorStop(1, '#39251f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, VIEW.horizon, VIEW.width, VIEW.height - VIEW.horizon);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,224,154,.08)';
  ctx.lineWidth = 2;
  const shift = (run.distance * 0.35) % 120;
  for (let index = -1; index < 14; index += 1) {
    const x = index * 120 - shift;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.horizon);
    ctx.lineTo(x - 60, VIEW.height);
    ctx.stroke();
  }
  for (let y = VIEW.horizon + 44; y < VIEW.height; y += 62) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function bunting(ctx, clock) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,224,154,.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.quadraticCurveTo(VIEW.width / 2, 118 + Math.sin(clock * 0.8) * 5, VIEW.width, 44);
  ctx.stroke();
  const colors = [HUES.gold, HUES.berry, HUES.moss, HUES.cream];
  for (let index = 0; index < 18; index += 1) {
    const t = (index + 0.5) / 18;
    const x = t * VIEW.width;
    const y = 44 + Math.sin(Math.PI * t) * (74 + Math.sin(clock * 0.8) * 5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(clock * 2 + index) * 0.1);
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 24);
    ctx.closePath();
    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function lanterns(ctx, clock) {
  for (let index = 0; index < 5; index += 1) {
    const x = 152 + index * 246;
    const y = 92 + Math.sin(clock * 1.1 + index) * 5;
    strokeLine(ctx, x, 0, x, y - 14, 'rgba(255,224,154,.32)', 2);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 44);
    glow.addColorStop(0, 'rgba(255,196,107,.34)');
    glow.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 44, y - 44, 88, 88);
    ellipse(ctx, x, y, 12, 16, HUES.pumpkin, HUES.goldLight, 2);
    strokeLine(ctx, x, y - 16, x, y - 22, HUES.moss, 3);
  }
}

export function drawBackdrop(ctx, run, clock) {
  skyGradient(ctx, run);
  moon(ctx, run, clock);
  hills(ctx, clock);
  orchard(ctx, run, clock);
  barn(ctx, run, clock);
  kitchen(ctx, run, clock);
  floor(ctx, run, clock);
  bunting(ctx, clock);
  lanterns(ctx, clock);
  ctx.fillStyle = 'rgba(27,16,24,.18)';
  ctx.fillRect(0, VIEW.horizon - 2, VIEW.width, 4);
}
