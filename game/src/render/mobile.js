import { PALETTE, TUNING } from '../config.js';
import { pulse } from '../tween.js';
import { featherIcon, keyCap, label, leaf, panel, roundedRect } from './draw-utils.js';

export function mobileButtons(cameraX) {
  return [
    { action: 'hide', x: cameraX + 34, y: 626, w: 126, h: 60, text: 'HIDE' },
    { action: 'dash', x: cameraX + 172, y: 626, w: 126, h: 60, text: 'DASH' },
    { action: 'decoy', x: cameraX + 310, y: 626, w: 126, h: 60, text: 'DECOY' },
    { action: 'pause', x: cameraX + 560, y: 626, w: 92, h: 60, text: 'II' }
  ];
}

export function drawCompactHud(ctx, world, cameraX, clock, audioEnabled) {
  const left = cameraX + 18;
  panel(ctx, left, 16, 296, 64, 'rgba(43,26,32,0.88)', PALETTE.gold, 12);
  label(ctx, 'SCORE', left + 14, 34, 13, PALETTE.gold, 900);
  label(ctx, String(Math.floor(world.score)).padStart(5, '0'), left + 14, 61, 25, PALETTE.cream, 900);
  label(ctx, `${Math.floor(world.distance)}m`, left + 282, 61, 16, PALETTE.cream, 800, 'right');
  panel(ctx, left, 84, 296, 52, 'rgba(43,26,32,0.82)', PALETTE.gold, 10);
  for (let index = 0; index < TUNING.lives; index += 1) {
    featherIcon(ctx, left + 22 + index * 24, 110, 12, index < world.lives ? PALETTE.cream : 'rgba(255,242,212,0.2)');
  }
  const meterX = left + 108;
  label(ctx, 'SPOTTED', meterX, 98, 11, world.spotted > 0.5 ? PALETTE.alert : PALETTE.gold, 800);
  roundedRect(ctx, meterX, 108, 168, 12, 6);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, meterX + 2, 110, Math.max(3, 164 * world.spotted), 8, 4);
  ctx.fillStyle = world.spotted > 0.6 ? PALETTE.alert : PALETTE.gold;
  ctx.fill();
  if (world.power.golden > 0) {
    panel(ctx, left, 142, 152, 28, 'rgba(243,189,87,0.92)', PALETTE.cream, 8);
    label(ctx, `GOLDEN 2x ${world.power.golden.toFixed(1)}s`, left + 76, 156, 13, PALETTE.ink, 900, 'center');
  }
  if (world.farmer.x < cameraX + 60 && world.farmer.state === 'chase') {
    panel(ctx, left, 180, 180, 32, 'rgba(255,93,83,0.9)', PALETTE.cream, 8);
    label(ctx, 'FARMER BEHIND!', left + 90, 196, 15, PALETTE.cream, 900, 'center');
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
    panel(ctx, button.x, button.y, button.w, button.h, ready >= 1 ? 'rgba(243,189,87,0.92)' : 'rgba(43,26,32,0.86)', PALETTE.cream, 12);
    label(ctx, button.text, button.x + button.w / 2, button.y + 23, 17, ready >= 1 ? PALETTE.ink : PALETTE.gold, 900, 'center');
    roundedRect(ctx, button.x + 10, button.y + 43, button.w - 20, 8, 4);
    ctx.fillStyle = 'rgba(43,26,32,0.4)';
    ctx.fill();
    roundedRect(ctx, button.x + 10, button.y + 43, (button.w - 20) * ready, 8, 4);
    ctx.fillStyle = PALETTE.rust;
    ctx.fill();
  }
  label(ctx, 'DRAG TO STEER', cameraX + 462, 656, 14, PALETTE.cream, 700, 'center');
  label(ctx, audioEnabled ? 'M SOUND ON' : 'M SOUND OFF', cameraX + 462, 678, 12, PALETTE.gold, 700, 'center');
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
  label(ctx, 'THE GREAT GOBBLE GETAWAY', width / 2, 34, 17, PALETTE.gold, 900, 'center');
  if (world.screen === 'play') {
    label(ctx, 'DRAG TO STEER  ·  TAP THE BUTTONS', width / 2, height - 26, 13, PALETTE.cream, 700, 'center');
  }
}

function drawMobileButton(ctx, x, y, width, text, hoverClock) {
  panel(ctx, x, y, width, 62, '#e97835', PALETTE.ink, 14);
  ctx.strokeStyle = `rgba(243,189,87,${0.4 + pulse(hoverClock, 4, 0.25)})`;
  ctx.lineWidth = 3;
  roundedRect(ctx, x - 4, y - 4, width + 8, 70, 16);
  ctx.stroke();
  label(ctx, text, x + width / 2, y + 31, 20, PALETTE.ink, 900, 'center');
}

export function drawMobileOverlay(ctx, width, height, world, screen, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,32,0.72)';
  ctx.fillRect(0, 0, width, height);
  const panelHeight = screen === 'end' ? 520 : 590;
  const top = Math.max(28, (height - panelHeight) / 2);
  panel(ctx, 18, top, width - 36, panelHeight, 'rgba(246,223,178,0.97)', '#41243a', 22);
  if (screen === 'title') {
    label(ctx, 'ONE TURKEY · 900 METRES · NO DINNER', width / 2, top + 46, 13, '#8b5d3b', 900, 'center');
    label(ctx, 'THE GREAT', width / 2, top + 100, 32, '#a8472d', 900, 'center', 'Georgia, serif');
    label(ctx, 'GOBBLE GETAWAY', width / 2, top + 140, 27, '#41243a', 900, 'center', 'Georgia, serif');
    label(ctx, 'Outrun the farmer. Dodge ovens and knives.', width / 2, top + 182, 13, '#6b3b4c', 700, 'center');
    keyCap(ctx, 42, top + 212, 126, 'DRAG');
    label(ctx, 'steer the turkey', 182, top + 228, 14, '#6b3b4c', 700);
    keyCap(ctx, 42, top + 256, 126, 'TAP');
    label(ctx, 'hide · dash · decoy', 182, top + 272, 14, '#6b3b4c', 700);
    keyCap(ctx, 42, top + 300, 126, 'F / E');
    label(ctx, 'drop a decoy on keyboard', 182, top + 316, 13, '#6b3b4c', 700);
    drawMobileButton(ctx, 46, top + 372, width - 92, 'START THE ESCAPE', clock);
    label(ctx, 'Tap anywhere or press Enter', width / 2, top + 466, 13, '#8b5d3b', 700, 'center');
    if (world.best) label(ctx, `BEST ${Math.floor(world.best)}`, width / 2, top + 500, 13, '#a8472d', 900, 'center');
  } else if (screen === 'paused') {
    label(ctx, 'PAUSED', width / 2, top + 110, 40, '#a8472d', 900, 'center', 'Georgia, serif');
    label(ctx, 'The farmer is pretending not to look.', width / 2, top + 164, 14, '#6b3b4c', 700, 'center');
    drawMobileButton(ctx, 46, top + 230, width - 92, 'KEEP RUNNING', clock);
    label(ctx, 'Tap anywhere to resume', width / 2, top + 330, 13, '#8b5d3b', 700, 'center');
  } else {
    const escaped = world.outcome === 'escaped';
    label(ctx, escaped ? 'YOU MADE IT!' : 'THE FARMER GOT YOU', width / 2, top + 44, 13, '#8b5d3b', 900, 'center');
    label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', width / 2, top + 106, 44, escaped ? '#a8472d' : '#cf4b2f', 900, 'center', 'Georgia, serif');
    label(ctx, `SCORE  ${Math.floor(world.score)}`, width / 2, top + 164, 24, '#41243a', 900, 'center');
    label(ctx, `${Math.floor(world.distance)}m  ·  ${world.corns} corn  ·  ${world.nearMisses} close calls`, width / 2, top + 206, 13, '#6b3b4c', 700, 'center');
    label(ctx, `BEST ${Math.floor(world.best || world.score)}`, width / 2, top + 244, 15, '#a8472d', 900, 'center');
    drawMobileButton(ctx, 46, top + 296, width - 92, 'RUN AGAIN', clock);
    label(ctx, 'Tap anywhere or press R', width / 2, top + 394, 13, '#8b5d3b', 700, 'center');
  }
  ctx.restore();
}
