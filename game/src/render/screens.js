import { BUTTONS, PALETTE, TUNING, VIEW } from '../config.js';
import { easeOutBack, pulse } from '../tween.js';
import { drawFarmer, drawTurkey } from './actors.js';
import { featherIcon, hitButton, label, leaf, panel, roundedRect, shieldIcon } from './draw-utils.js';

function drawMenuButton(ctx, rect, text, hover, clock) {
  const shine = pulse(clock, 3.2, 0.08);
  panel(ctx, rect.x + (hover ? 0 : 4), rect.y + (hover ? 0 : 5), rect.w, rect.h, hover ? '#f3bd57' : '#e97835', '#2b1a20', 16);
  ctx.save();
  ctx.globalAlpha = 0.18 + shine;
  ctx.fillStyle = PALETTE.cream;
  roundedRect(ctx, rect.x + 12, rect.y + 9 + (hover ? 0 : 5), rect.w - 24, 12, 6);
  ctx.fill();
  ctx.restore();
  label(ctx, text, rect.x + rect.w / 2 + (hover ? 0 : 4), rect.y + rect.h / 2 + (hover ? 0 : 5), 27, PALETTE.ink, 900, 'center', 'Georgia, serif');
}

function drawTitleDecorations(ctx, clock) {
  const colors = ['#d9823f', '#b8482f', '#e9b34e', '#8f9c58'];
  for (let index = 0; index < 13; index += 1) {
    const x = 110 + ((index * 137 + clock * 12) % 1080);
    const y = 90 + ((index * 83 + clock * 9) % 600);
    leaf(ctx, x, y, 12 + (index % 3) * 3, clock + index, colors[index % colors.length]);
  }
  const bob = Math.sin(clock * 1.6) * 4;
  const farmer = { x: 230 + Math.sin(clock * 0.7) * 12, y: 636 + bob, state: 'search', sight: 0, netSwipe: 0, lunge: 0, stride: clock * 2, stun: 0 };
  drawFarmer(ctx, farmer, clock);
  const turkey = {
    x: 1010 + Math.cos(clock * 0.8) * 14,
    y: 612 + bob,
    tilt: Math.sin(clock * 2) * 0.06,
    stride: clock * 7,
    hidden: false,
    invulnerable: 0,
    dashTimer: 0,
    shield: 1,
    shieldFlash: 0.4
  };
  drawTurkey(ctx, turkey, clock);
}

export function drawTitleScreen(ctx, world, pointer, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 32, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 160, 58, 960, 682, 'rgba(246, 223, 178, 0.96)', '#41243a', 26);
  ctx.strokeStyle = 'rgba(168, 71, 45, 0.35)';
  ctx.lineWidth = 4;
  roundedRect(ctx, 182, 80, 916, 638, 20);
  ctx.stroke();
  drawTitleDecorations(ctx, clock);

  label(ctx, 'ONE TURKEY. ONE DINNER DATE. ZERO INTENTIONS.', VIEW.width / 2, 122, 17, '#8b5d3b', 900, 'center');
  ctx.save();
  const titleScale = 0.98 + easeOutBack(Math.min(1, clock / 1.2)) * 0.02;
  ctx.translate(VIEW.width / 2, 214);
  ctx.scale(titleScale, titleScale + Math.sin(clock * 1.8) * 0.006);
  ctx.translate(-VIEW.width / 2, -214);
  label(ctx, 'THE GREAT', VIEW.width / 2, 184, 48, '#a8472d', 900, 'center', 'Georgia, serif');
  label(ctx, 'GOBBLE GETAWAY', VIEW.width / 2, 246, 68, '#41243a', 900, 'center', 'Georgia, serif');
  ctx.restore();
  label(ctx, 'Outrun the farmer. Dodge ovens and knives. Build a FEAST STREAK.', VIEW.width / 2, 306, 19, '#6b3b4c', 700, 'center');

  panel(ctx, 306, 344, 668, 120, 'rgba(43, 26, 32, 0.9)', PALETTE.gold, 14);
  label(ctx, 'MOVE', 330, 368, 12, PALETTE.gold, 900);
  label(ctx, 'ARROWS / WASD / DRAG', 330, 392, 15, PALETTE.cream, 800);
  label(ctx, 'ESCAPE', 650, 368, 12, PALETTE.gold, 900);
  label(ctx, 'SPACE HIDE · SHIFT DASH', 650, 392, 15, PALETTE.cream, 800);
  shieldIcon(ctx, 344, 437, 13, PALETTE.gold);
  label(ctx, 'F DROPS A DECOY · CORN AND CLOSE CALLS MULTIPLY SCORE', 640, 437, 14, PALETTE.chain, 900, 'center');

  drawMenuButton(ctx, BUTTONS.start, 'START THE ESCAPE', hitButton(BUTTONS.start, pointer), clock);
  label(ctx, 'Press Enter or click to begin · 900 m to freedom', VIEW.width / 2, 590, 14, '#6b3b4c', 700, 'center');
  if (world.best) label(ctx, `BEST RUN  ${Math.floor(world.best)}`, VIEW.width / 2, 690, 14, '#a8472d', 900, 'center');
  ctx.restore();
}

function drawConfetti(ctx, clock) {
  const colors = ['#f3bd57', '#e97835', '#8f9c58', '#fff2d4'];
  for (let index = 0; index < 38; index += 1) {
    const x = ((index * 151 + Math.sin(clock * 1.4 + index) * 80) % VIEW.width + VIEW.width) % VIEW.width;
    const y = ((index * 91 + clock * 58) % VIEW.height + VIEW.height) % VIEW.height;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(clock * 2 + index);
    ctx.fillStyle = colors[index % colors.length];
    ctx.fillRect(-5, -11, 10, 22);
    ctx.restore();
  }
}

function drawStatCard(ctx, x, y, title, value, color) {
  panel(ctx, x, y, 176, 82, 'rgba(43, 26, 32, 0.86)', color || PALETTE.gold, 12);
  label(ctx, title, x + 88, y + 24, 13, color || PALETTE.gold, 800, 'center');
  label(ctx, String(value), x + 88, y + 55, 27, PALETTE.cream, 900, 'center');
}

export function drawEndScreen(ctx, world, pointer, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 32, 0.76)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const escaped = world.outcome === 'escaped';
  if (escaped) drawConfetti(ctx, clock);
  panel(ctx, 250, 92, 780, 626, 'rgba(246, 223, 178, 0.97)', '#41243a', 26);
  label(ctx, escaped ? 'YOU MADE IT!' : 'THE FARMER GOT YOU', VIEW.width / 2, 158, 17, '#8b5d3b', 900, 'center');
  label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 226, 68, escaped ? '#a8472d' : '#cf4b2f', 900, 'center', 'Georgia, serif');
  label(ctx, escaped ? 'No turkey on the menu tonight.' : 'The carving knife is already out.', VIEW.width / 2, 278, 20, '#6b3b4c', 700, 'center');

  drawStatCard(ctx, 298, 322, 'SCORE', Math.floor(world.score));
  drawStatCard(ctx, 490, 322, 'DISTANCE', `${Math.floor(world.distance)}m`);
  drawStatCard(ctx, 682, 322, 'CORN', world.corns);
  drawStatCard(ctx, 874, 322, 'CLOSE CALLS', world.nearMisses);

  panel(ctx, 320, 434, 640, 92, 'rgba(43, 26, 32, 0.86)', PALETTE.chain, 14);
  featherIcon(ctx, 364, 480, 17, PALETTE.cream);
  label(ctx, `${world.lives} feather${world.lives === 1 ? '' : 's'} left`, 392, 480, 19, PALETTE.cream, 800);
  label(ctx, `BEST STREAK x${(1 + Math.min(TUNING.chainMax, world.chain.peak) / 3 * 0.25).toFixed(2)}`, 920, 466, 16, PALETTE.chain, 900, 'right');
  label(ctx, `BEST  ${Math.floor(world.best || world.score)}`, 920, 494, 17, PALETTE.gold, 900, 'right');
  label(ctx, `${Math.floor(world.elapsed)} seconds on the run`, VIEW.width / 2, 566, 15, '#6b3b4c', 700, 'center');

  drawMenuButton(ctx, BUTTONS.restart, 'RUN AGAIN', hitButton(BUTTONS.restart, pointer), clock);
  label(ctx, 'Press R or Enter to try a different route · P pauses a live run', VIEW.width / 2, 672, 14, '#6b3b4c', 700, 'center');
  ctx.restore();
}

export function drawPauseScreen(ctx, pointer, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 32, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 330, 200, 620, 440, 'rgba(246, 223, 178, 0.96)', '#41243a', 26);
  label(ctx, 'PAUSED', VIEW.width / 2, 290, 58, '#a8472d', 900, 'center', 'Georgia, serif');
  label(ctx, 'The farmer is pretending not to look.', VIEW.width / 2, 352, 18, '#6b3b4c', 700, 'center');
  label(ctx, 'Space hides · Shift dashes · F drops a decoy · drag to steer', VIEW.width / 2, 396, 16, '#6b3b4c', 700, 'center');
  label(ctx, 'Chain corn and close calls for up to 3.5× score', VIEW.width / 2, 430, 15, '#a8472d', 800, 'center');
  drawMenuButton(ctx, BUTTONS.start, 'KEEP RUNNING', hitButton(BUTTONS.start, pointer), clock);
  label(ctx, 'Press P or click to resume · R restarts', VIEW.width / 2, 588, 15, '#6b3b4c', 700, 'center');
  ctx.restore();
}
