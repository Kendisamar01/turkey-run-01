import { PALETTE, VIEW } from '../config.js';
import { clamp01, pulse } from '../tween.js';
import { label, roundedRect } from './draw-utils.js';

function drawChainAura(ctx, world, clock) {
  if (world.chain.count < 3) return;
  const strength = Math.min(1, (world.chain.count - 2) / 7);
  const radius = 70 + strength * 26 + world.chain.pulse * 18;
  ctx.save();
  ctx.globalAlpha = 0.22 + strength * 0.35 + pulse(clock, 5, 0.08);
  ctx.strokeStyle = PALETTE.chain;
  ctx.lineWidth = 3 + strength * 3;
  ctx.beginPath();
  ctx.ellipse(world.turkey.x - 2, world.turkey.y - 6, radius, radius * 0.86, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let index = 0; index < Math.min(8, world.chain.count); index += 1) {
    const angle = clock * 2.2 + index * (Math.PI * 2 / Math.min(8, world.chain.count));
    const x = world.turkey.x + Math.cos(angle) * radius;
    const y = world.turkey.y - 8 + Math.sin(angle) * radius * 0.72;
    ctx.fillStyle = index % 2 ? PALETTE.gold : PALETTE.cream;
    ctx.beginPath();
    ctx.arc(x, y, 3 + strength * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSpeedLines(ctx, world, clock) {
  if (world.turkey.dashTimer <= 0 && world.chain.count < 7) return;
  const amount = world.turkey.dashTimer > 0 ? 9 : 5;
  ctx.save();
  ctx.globalAlpha = world.turkey.dashTimer > 0 ? 0.5 : 0.25;
  ctx.strokeStyle = world.chain.count >= 7 ? PALETTE.chain : PALETTE.cream;
  ctx.lineWidth = 3;
  for (let index = 0; index < amount; index += 1) {
    const lane = 330 + ((index * 97) % 320);
    const sweep = ((clock * 900 + index * 211) % 1200) + 80;
    const x = VIEW.width - sweep;
    ctx.beginPath();
    ctx.moveTo(x, lane);
    ctx.lineTo(x - 54, lane + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTelegraphs(ctx, world, clock) {
  ctx.save();
  for (const item of world.hazards.items) {
    if (item.x < 960 || item.x > 1380) continue;
    const danger = item.type === 'knife' || item.type === 'pan' || item.type === 'oven'
      || item.type === 'roller' || item.type === 'steam' || item.type === 'pie' || item.type === 'rake';
    if (!danger) continue;
    const blink = 0.3 + pulse(clock + item.phase, 4.4, 0.26);
    ctx.globalAlpha = blink;
    ctx.fillStyle = item.type === 'steam' && item.active ? PALETTE.cream : PALETTE.alert;
    ctx.beginPath();
    ctx.moveTo(1264, item.y - 12);
    ctx.lineTo(1236, item.y);
    ctx.lineTo(1264, item.y + 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPopups(ctx, world) {
  ctx.save();
  ctx.textBaseline = 'middle';
  for (const popup of world.popups) {
    const life = clamp01(popup.life / popup.ttl);
    const rise = (1 - life) * 16;
    ctx.globalAlpha = Math.min(1, life * 1.8);
    ctx.font = `900 ${popup.size || 19}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(43, 26, 32, 0.78)';
    ctx.strokeText(popup.text, popup.x, popup.y - rise);
    ctx.fillStyle = popup.color;
    ctx.fillText(popup.text, popup.x, popup.y - rise);
  }
  ctx.restore();
}

function drawHiddenMarker(ctx, world, clock) {
  if (!world.turkey.hidden) return;
  const x = world.turkey.x;
  const y = world.turkey.y - 112 + Math.sin(clock * 4) * 3;
  ctx.save();
  ctx.globalAlpha = 0.9;
  roundedRect(ctx, x - 42, y - 14, 84, 28, 9);
  ctx.fillStyle = 'rgba(125, 147, 101, 0.92)';
  ctx.fill();
  label(ctx, 'HIDDEN', x, y, 13, PALETTE.cream, 900, 'center');
  ctx.restore();
}

export function drawEffects(ctx, world, clock) {
  drawTelegraphs(ctx, world, clock);
  drawSpeedLines(ctx, world, clock);
  drawChainAura(ctx, world, clock);
  drawHiddenMarker(ctx, world, clock);
  drawPopups(ctx, world);
}
