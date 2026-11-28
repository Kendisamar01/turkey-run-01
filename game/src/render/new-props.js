import { PALETTE, TUNING } from '../config.js';
import { easeOutCubic, pulse } from '../tween.js';
import { label, panel, roundedRect } from './draw-utils.js';

export function drawGoldenCorn(ctx, item, clock) {
  const bob = Math.sin(clock * 4 + item.phase) * 6;
  ctx.save();
  ctx.translate(item.x, item.y + bob);
  const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 66);
  halo.addColorStop(0, 'rgba(255, 231, 160, 0.85)');
  halo.addColorStop(0.55, 'rgba(243, 189, 87, 0.35)');
  halo.addColorStop(1, 'rgba(243, 189, 87, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-68, -68, 136, 136);
  ctx.rotate(-0.25 + Math.sin(clock * 2.5) * 0.08);
  ctx.fillStyle = '#7d9365';
  ctx.beginPath();
  ctx.ellipse(-16, 12, 14, 32, 0.7, 0, Math.PI * 2);
  ctx.ellipse(16, -12, 14, 32, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8782e';
  for (let row = -2; row <= 2; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.arc(col * 7, row * 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  panel(ctx, -25, -58, 50, 24, 'rgba(43, 26, 32, 0.86)', PALETTE.gold, 8);
  label(ctx, '2x', 0, -45, 16, PALETTE.gold, 900, 'center');
  ctx.restore();
}

export function drawShield(ctx, item, clock) {
  const scale = pulse(clock, 4.3, 0.05);
  ctx.save();
  ctx.translate(item.x, item.y + Math.sin(clock * 3 + item.phase) * 4);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 58);
  glow.addColorStop(0, 'rgba(255, 224, 138, 0.75)');
  glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-62, -62, 124, 124);
  ctx.fillStyle = '#4c7d43';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(6, -44, 17, -46);
  ctx.lineTo(14, -34);
  ctx.strokeStyle = '#7d9365';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#e97835';
  ctx.beginPath();
  ctx.ellipse(0, 2, 27, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9c4f2d';
  ctx.lineWidth = 3;
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.ellipse(index * 9, 2, 8, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7d9365';
  ctx.beginPath();
  ctx.ellipse(-7, -20, 13, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  panel(ctx, -30, -60, 60, 22, 'rgba(43, 26, 32, 0.86)', PALETTE.gold, 8);
  label(ctx, 'SHIELD', 0, -48, 11, PALETTE.gold, 900, 'center');
  ctx.restore();
}

export function drawPan(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  ctx.strokeStyle = 'rgba(255, 242, 212, 0.42)';
  ctx.lineWidth = 3;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(52 + index * 14, -8 + index * 7);
    ctx.lineTo(82 + index * 16, -8 + index * 7);
    ctx.stroke();
  }
  ctx.fillStyle = '#31242c';
  roundedRect(ctx, 14, -8, 66, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#b87342';
  roundedRect(ctx, 18, -5, 54, 10, 5);
  ctx.fill();
  const metal = ctx.createLinearGradient(-52, -26, 28, 26);
  metal.addColorStop(0, '#f4f8f6');
  metal.addColorStop(0.5, '#9fb1b4');
  metal.addColorStop(1, '#536a72');
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.ellipse(-18, 0, 46, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3c5059';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-28, -8, 18, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRollingPin(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(0, 32, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const wood = ctx.createLinearGradient(0, -22, 0, 22);
  wood.addColorStop(0, '#e8bb78');
  wood.addColorStop(0.5, '#b87342');
  wood.addColorStop(1, '#7b4a31');
  ctx.fillStyle = wood;
  roundedRect(ctx, -42, -20, 84, 40, 18);
  ctx.fill();
  ctx.strokeStyle = '#5c3340';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#d8a24a';
  roundedRect(ctx, -61, -9, 20, 18, 7);
  ctx.fill();
  roundedRect(ctx, 41, -9, 20, 18, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 242, 212, 0.35)';
  ctx.lineWidth = 2;
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-28, index * 9);
    ctx.lineTo(28, index * 9);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSteam(ctx, item, clock) {
  const progress = item.age % TUNING.steamCycle;
  const warning = progress < TUNING.steamWarn;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 44, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d9a9a';
  roundedRect(ctx, -36, -8, 72, 18, 7);
  ctx.fill();
  ctx.fillStyle = '#3f5260';
  for (let index = -2; index <= 2; index += 1) {
    ctx.fillRect(index * 13 - 3, -5, 6, 12);
  }
  if (warning) {
    const charge = easeOutCubic(progress / TUNING.steamWarn);
    ctx.globalAlpha = 0.32 + charge * 0.62;
    ctx.fillStyle = PALETTE.alert;
    ctx.beginPath();
    ctx.moveTo(-30, -12);
    ctx.lineTo(0, -12 - 44 * charge);
    ctx.lineTo(30, -12);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    label(ctx, '!', 0, -30 - 34 * charge, 24, PALETTE.cream, 900, 'center');
  } else {
    const active = Math.min(1, (progress - TUNING.steamWarn) / 0.18);
    const fade = progress > TUNING.steamWarn + TUNING.steamActive ? Math.max(0, 1 - (progress - TUNING.steamWarn - TUNING.steamActive) / 0.2) : 1;
    for (let plume = 0; plume < 5; plume += 1) {
      const sway = Math.sin(clock * 6 + plume * 1.7) * 13;
      ctx.globalAlpha = (0.55 - plume * 0.07) * active * fade;
      ctx.fillStyle = plume % 2 ? PALETTE.steam : PALETTE.cream;
      ctx.beginPath();
      ctx.ellipse(sway + (plume - 2) * 9, -40 - plume * 48, 24 + plume * 5, 42, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawDecoy(ctx, decoy, clock) {
  const scale = pulse(clock, 8, 0.05);
  const wobble = Math.sin(clock * 7 + decoy.phase) * 0.09;
  ctx.save();
  ctx.translate(decoy.x, decoy.y);
  ctx.globalAlpha = Math.min(1, decoy.life / 0.5) * 0.92;
  ctx.rotate(wobble);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.28)';
  ctx.beginPath();
  ctx.ellipse(2, 48, 45, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8472d';
  ctx.beginPath();
  ctx.ellipse(0, 6, 31, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a24a';
  ctx.beginPath();
  ctx.ellipse(7, 16, 19, 27, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e97835';
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.lineTo(48, 2);
  ctx.lineTo(26, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(19, -17, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(21, -17, 3, 0, Math.PI * 2);
  ctx.fill();
  panel(ctx, -35, -65, 70, 22, 'rgba(43, 26, 32, 0.8)', PALETTE.gold, 7);
  label(ctx, 'DECOY', 0, -53, 12, PALETTE.gold, 900, 'center');
  ctx.restore();
}
