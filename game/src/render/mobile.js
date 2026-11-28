import { PALETTE, TUNING, VIEW } from '../config.js';
import { pulse } from '../tween.js';
import { featherIcon, keyCap, label, leaf, panel, roundedRect, shieldIcon } from './draw-utils.js';

export function mobileButtons(cameraX) {
  return [
    { action: 'hide', x: cameraX + 24, y: 700, w: 118, h: 58, text: 'HIDE' },
    { action: 'dash', x: cameraX + 152, y: 700, w: 118, h: 58, text: 'DASH' },
    { action: 'decoy', x: cameraX + 280, y: 700, w: 118, h: 58, text: 'DECOY' },
    { action: 'pause', x: cameraX + 428, y: 700, w: 92, h: 58, text: 'II' }
  ];
}

export function drawCompactHud(ctx, world, cameraX, clock, audioEnabled) {
  const left = cameraX + 16;
  panel(ctx, left, 16, 300, 66, 'rgba(43, 26, 32, 0.88)', PALETTE.gold, 12);
  label(ctx, 'SCORE', left + 14, 34, 13, PALETTE.gold, 900);
  label(ctx, String(Math.floor(world.score)).padStart(5, '0'), left + 14, 61, 25, PALETTE.cream, 900);
  label(ctx, `${Math.floor(world.distance)}m`, left + 286, 61, 16, PALETTE.cream, 800, 'right');

  panel(ctx, left, 88, 300, 62, 'rgba(43, 26, 32, 0.84)', PALETTE.gold, 10);
  for (let index = 0; index < TUNING.lives; index += 1) {
    featherIcon(ctx, left + 22 + index * 24, 110, 12, index < world.lives ? PALETTE.cream : 'rgba(255, 242, 212, 0.2)');
  }
  label(ctx, 'SPOTTED', left + 108, 102, 11, world.spotted > 0.5 ? PALETTE.alert : PALETTE.gold, 800);
  roundedRect(ctx, left + 108, 114, 126, 12, 6);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, left + 110, 116, Math.max(3, 122 * world.spotted), 8, 4);
  ctx.fillStyle = world.spotted > 0.6 ? PALETTE.alert : PALETTE.gold;
  ctx.fill();
  shieldIcon(ctx, left + 266, 110, 12, world.turkey.shield ? PALETTE.gold : 'rgba(255, 242, 212, 0.22)');

  panel(ctx, left, 158, 300, 54, 'rgba(43, 26, 32, 0.84)', PALETTE.chain, 10);
  label(ctx, 'FEAST STREAK', left + 14, 174, 11, PALETTE.gold, 900);
  label(ctx, `x${world.chain.multiplier.toFixed(2)}`, left + 14, 198, 21, PALETTE.chain, 900);
  label(ctx, `${world.chain.count}/${TUNING.chainMax}`, left + 286, 176, 12, PALETTE.cream, 800, 'right');
  const timer = Math.max(0, Math.min(1, world.chain.timer / TUNING.chainWindow));
  roundedRect(ctx, left + 14, 204, 272, 5, 3);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, left + 16, 205, Math.max(2, 268 * timer), 3, 2);
  ctx.fillStyle = PALETTE.chain;
  ctx.fill();

  if (world.power.golden > 0) {
    panel(ctx, left, 220, 168, 26, 'rgba(243, 189, 87, 0.92)', PALETTE.cream, 8);
    label(ctx, `GOLDEN 2x ${world.power.golden.toFixed(1)}s`, left + 84, 233, 13, PALETTE.ink, 900, 'center');
  }
  if (world.farmer.x < cameraX + 60 && world.farmer.state === 'chase') {
    const y = world.power.golden > 0 ? 252 : 220;
    panel(ctx, left, y, 192, 30, 'rgba(255, 93, 83, 0.9)', PALETTE.cream, 8);
    label(ctx, 'FARMER BEHIND!', left + 96, y + 15, 15, PALETTE.cream, 900, 'center');
  }
  if (world.banner.timer > 0) {
    const y = 290;
    panel(ctx, left, y, 300, 60, 'rgba(43, 26, 32, 0.82)', world.banner.color, 10);
    label(ctx, world.banner.text, left + 150, y + 21, 18, world.banner.color, 900, 'center', 'Georgia, serif');
    if (world.banner.sub) label(ctx, world.banner.sub, left + 150, y + 43, 11, PALETTE.cream, 700, 'center');
  }

  const buttons = mobileButtons(cameraX);
  const readiness = {
    hide: 1 - world.turkey.hideCooldown / TUNING.hideCooldown,
    dash: 1 - world.turkey.dashCooldown / TUNING.dashCooldown,
    decoy: 1 - world.power.decoyCooldown / TUNING.decoyCooldown,
    pause: 1
  };
  for (const button of buttons) {
    const ready = Math.max(0, Math.min(1, readiness[button.action]));
    panel(ctx, button.x, button.y, button.w, button.h, ready >= 1 ? 'rgba(243, 189, 87, 0.92)' : 'rgba(43, 26, 32, 0.86)', PALETTE.cream, 12);
    label(ctx, button.text, button.x + button.w / 2, button.y + 22, 16, ready >= 1 ? PALETTE.ink : PALETTE.gold, 900, 'center');
    roundedRect(ctx, button.x + 10, button.y + 41, button.w - 20, 8, 4);
    ctx.fillStyle = 'rgba(43, 26, 32, 0.4)';
    ctx.fill();
    roundedRect(ctx, button.x + 10, button.y + 41, (button.w - 20) * ready, 8, 4);
    ctx.fillStyle = PALETTE.rust;
    ctx.fill();
  }
  label(ctx, 'DRAG TO STEER', cameraX + 280, 724, 13, PALETTE.cream, 700, 'center');
  label(ctx, audioEnabled ? 'M SOUND ON' : 'M SOUND OFF', cameraX + 280, 748, 12, PALETTE.gold, 700, 'center');
}

export function drawMobileFrame(ctx, width, height, world, clock) {
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, '#2b1a20');
  background.addColorStop(0.5, '#41243a');
  background.addColorStop(1, '#1a1017');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  const colors = ['#a8472d', '#d8a24a', '#7d9365', '#e97835'];
  for (let index = 0; index < 18; index += 1) {
    const x = ((index * 79 + Math.sin(clock * 0.5 + index) * 30 + clock * 9) % (width + 80) + width + 80) % (width + 80) - 40;
    const y = ((index * 139 + clock * 17) % (height + 80) + height + 80) % (height + 80) - 40;
    leaf(ctx, x, y, 11 + (index % 3) * 3, clock + index, colors[index % colors.length]);
  }
  label(ctx, 'THE GREAT GOBBLE GETAWAY', width / 2, 30, 15, PALETTE.gold, 900, 'center');
  if (world.screen === 'play') {
    label(ctx, 'DRAG TO STEER  ·  TAP THE BUTTONS', width / 2, height - 20, 12, PALETTE.cream, 700, 'center');
  }
}

function drawMobileButton(ctx, x, y, width, text, clock) {
  panel(ctx, x, y, width, 62, PALETTE.pumpkin, PALETTE.ink, 14);
  ctx.strokeStyle = `rgba(243, 189, 87, ${0.4 + pulse(clock, 4, 0.25)})`;
  ctx.lineWidth = 3;
  roundedRect(ctx, x - 4, y - 4, width + 8, 70, 16);
  ctx.stroke();
  label(ctx, text, x + width / 2, y + 31, 19, PALETTE.ink, 900, 'center');
}

export function drawMobileOverlay(ctx, width, height, world, screen, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 32, 0.74)';
  ctx.fillRect(0, 0, width, height);
  const panelHeight = screen === 'end' ? 590 : 680;
  const top = Math.max(24, (height - panelHeight) / 2);
  panel(ctx, 14, top, width - 28, panelHeight, 'rgba(246, 223, 178, 0.97)', '#41243a', 22);
  if (screen === 'title') {
    label(ctx, 'ONE TURKEY · 900 METRES · NO DINNER', width / 2, top + 42, 12, '#8b5d3b', 900, 'center');
    label(ctx, 'THE GREAT', width / 2, top + 96, 30, '#a8472d', 900, 'center', 'Georgia, serif');
    label(ctx, 'GOBBLE GETAWAY', width / 2, top + 134, 25, '#41243a', 900, 'center', 'Georgia, serif');
    label(ctx, 'Outrun the farmer. Dodge ovens and knives.', width / 2, top + 176, 12, '#6b3b4c', 700, 'center');
    keyCap(ctx, 34, top + 208, 116, 'DRAG');
    label(ctx, 'steer the turkey', 166, top + 224, 13, '#6b3b4c', 700);
    keyCap(ctx, 34, top + 250, 116, 'TAP');
    label(ctx, 'hide · dash · decoy', 166, top + 266, 13, '#6b3b4c', 700);
    keyCap(ctx, 34, top + 292, 116, 'STREAK');
    label(ctx, 'chain corn for bonus points', 166, top + 308, 13, '#6b3b4c', 700);
    drawMobileButton(ctx, 36, top + 356, width - 72, 'START THE ESCAPE', clock);
    label(ctx, 'Tap anywhere or press Enter', width / 2, top + 452, 12, '#8b5d3b', 700, 'center');
    if (world.best) label(ctx, `BEST ${Math.floor(world.best)}`, width / 2, top + 490, 13, '#a8472d', 900, 'center');
  } else if (screen === 'paused') {
    label(ctx, 'PAUSED', width / 2, top + 120, 40, '#a8472d', 900, 'center', 'Georgia, serif');
    label(ctx, 'The farmer is pretending not to look.', width / 2, top + 174, 13, '#6b3b4c', 700, 'center');
    drawMobileButton(ctx, 36, top + 244, width - 72, 'KEEP RUNNING', clock);
    label(ctx, 'Tap anywhere to resume', width / 2, top + 344, 12, '#8b5d3b', 700, 'center');
  } else {
    const escaped = world.outcome === 'escaped';
    label(ctx, escaped ? 'YOU MADE IT!' : 'THE FARMER GOT YOU', width / 2, top + 42, 12, '#8b5d3b', 900, 'center');
    label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', width / 2, top + 104, 42, escaped ? '#a8472d' : '#cf4b2f', 900, 'center', 'Georgia, serif');
    label(ctx, `SCORE  ${Math.floor(world.score)}`, width / 2, top + 164, 24, '#41243a', 900, 'center');
    label(ctx, `${Math.floor(world.distance)}m  ·  ${world.corns} corn  ·  ${world.nearMisses} close calls`, width / 2, top + 206, 12, '#6b3b4c', 700, 'center');
    label(ctx, `BEST STREAK x${(1 + world.chain.peak / 3 * 0.25).toFixed(2)}`, width / 2, top + 238, 13, '#a8472d', 800, 'center');
    label(ctx, `BEST  ${Math.floor(world.best || world.score)}`, width / 2, top + 268, 15, '#a8472d', 900, 'center');
    drawMobileButton(ctx, 36, top + 310, width - 72, 'RUN AGAIN', clock);
    label(ctx, 'Tap anywhere or press R', width / 2, top + 408, 12, '#8b5d3b', 700, 'center');
  }
  ctx.restore();
}
