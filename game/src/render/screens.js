import { BUTTONS, PALETTE, TUNING } from '../config.js';
import { drawFarmer, drawTurkey } from './actors.js';
import { featherIcon, hitButton, label, leaf, panel, roundedRect } from './draw-utils.js';

function drawMenuButton(ctx, rect, text, hover) {
  panel(ctx, rect.x + (hover ? 0 : 4), rect.y + (hover ? 0 : 5), rect.w, rect.h, hover ? '#f3bd57' : '#e97835', '#2b1a20', 16);
  label(ctx, text, rect.x + rect.w / 2 + (hover ? 0 : 4), rect.y + rect.h / 2 + (hover ? 0 : 5), 27, '#2b1a20', 900, 'center', 'Georgia, serif');
}

function drawTitleDecorations(ctx, clock) {
  const colors = ['#d9823f', '#b8482f', '#e9b34e', '#8f9c58'];
  for (let i = 0; i < 11; i += 1) {
    const x = 110 + ((i * 137 + clock * 12) % 1080);
    const y = 90 + ((i * 83 + clock * 9) % 500);
    leaf(ctx, x, y, 12 + (i % 3) * 3, clock + i, colors[i % colors.length]);
  }
  const farmer = { x: 230, y: 566, state: 'search', sight: 0, netSwipe: 0, stride: clock * 2 };
  drawFarmer(ctx, farmer, clock);
  const turkey = { x: 1020, y: 552, tilt: 0, stride: clock * 7, hidden: false, invulnerable: 0, dashTimer: 0 };
  drawTurkey(ctx, turkey, clock);
}

export function drawTitleScreen(ctx, world, pointer, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,32,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 170, 62, 940, 596, 'rgba(246,223,178,0.96)', '#41243a', 26);
  ctx.strokeStyle = 'rgba(168,71,45,0.35)';
  ctx.lineWidth = 4;
  roundedRect(ctx, 190, 82, 900, 556, 20);
  ctx.stroke();
  drawTitleDecorations(ctx, clock);

  label(ctx, 'ONE TURKEY. ONE DINNER DATE. ZERO INTENTIONS.', 640, 124, 17, '#8b5d3b', 900, 'center');
  label(ctx, 'THE GREAT', 640, 185, 48, '#a8472d', 900, 'center', 'Georgia, serif');
  label(ctx, 'GOBBLE GETAWAY', 640, 246, 68, '#41243a', 900, 'center', 'Georgia, serif');
  label(ctx, 'Outrun the farmer. Dodge the oven. Duck the carving knife.', 640, 306, 20, '#6b3b4c', 700, 'center');

  panel(ctx, 352, 344, 576, 108, 'rgba(43,26,32,0.9)', PALETTE.gold, 14);
  label(ctx, 'MOVE', 382, 371, 13, PALETTE.gold, 900);
  label(ctx, 'ARROWS / WASD / DRAG', 382, 397, 17, PALETTE.cream, 800);
  label(ctx, 'ESCAPE', 694, 371, 13, PALETTE.gold, 900);
  label(ctx, 'SPACE HIDE · SHIFT DASH', 694, 397, 16, PALETTE.cream, 800);
  label(ctx, 'Hide behind hay or counters. A close dodge earns bonus points.', 640, 434, 14, PALETTE.cream, 700, 'center');

  drawMenuButton(ctx, BUTTONS.start, 'START THE ESCAPE', hitButton(BUTTONS.start, pointer));
  label(ctx, 'Press Enter or click to begin · 900 m to freedom', 640, 584, 14, '#6b3b4c', 700, 'center');
  if (world.best) label(ctx, `BEST RUN  ${Math.floor(world.best)}`, 640, 615, 14, '#a8472d', 900, 'center');
  ctx.restore();
}

function drawConfetti(ctx, clock) {
  const colors = ['#f3bd57', '#e97835', '#8f9c58', '#fff2d4'];
  for (let i = 0; i < 34; i += 1) {
    const x = ((i * 151 + Math.sin(clock * 1.4 + i) * 80) % 1280 + 1280) % 1280;
    const y = ((i * 91 + clock * 58) % 720 + 720) % 720;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(clock * 2 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-5, -11, 10, 22);
    ctx.restore();
  }
}

function drawStatCard(ctx, x, y, title, value) {
  panel(ctx, x, y, 176, 82, 'rgba(43,26,32,0.86)', PALETTE.gold, 12);
  label(ctx, title, x + 88, y + 24, 13, PALETTE.gold, 800, 'center');
  label(ctx, String(value), x + 88, y + 55, 27, PALETTE.cream, 900, 'center');
}

export function drawEndScreen(ctx, world, pointer, clock) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,32,0.76)';
  ctx.fillRect(0, 0, 1280, 720);
  if (world.outcome === 'escaped') drawConfetti(ctx, clock);
  panel(ctx, 250, 88, 780, 566, 'rgba(246,223,178,0.97)', '#41243a', 26);
  const escaped = world.outcome === 'escaped';
  label(ctx, escaped ? 'YOU MADE IT!' : 'THE FARMER GOT YOU', 640, 152, 17, '#8b5d3b', 900, 'center');
  label(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 220, 68, escaped ? '#a8472d' : '#cf4b2f', 900, 'center', 'Georgia, serif');
  label(ctx, escaped ? 'No turkey on the menu tonight.' : 'The carving knife is already out.', 640, 270, 20, '#6b3b4c', 700, 'center');

  drawStatCard(ctx, 298, 308, 'SCORE', Math.floor(world.score));
  drawStatCard(ctx, 490, 308, 'DISTANCE', `${Math.floor(world.distance)}m`);
  drawStatCard(ctx, 682, 308, 'CORN', world.corns);
  drawStatCard(ctx, 874, 308, 'CLOSE CALLS', world.nearMisses);

  panel(ctx, 320, 418, 640, 92, 'rgba(43,26,32,0.86)', PALETTE.gold, 14);
  featherIcon(ctx, 364, 464, 17, PALETTE.cream);
  label(ctx, `${world.lives} feather${world.lives === 1 ? '' : 's'} left`, 390, 464, 19, PALETTE.cream, 800);
  label(ctx, `BEST  ${Math.floor(world.best || world.score)}`, 920, 464, 19, PALETTE.gold, 900, 'right');
  label(ctx, `${Math.floor(world.elapsed)} seconds on the run`, 640, 530, 15, '#6b3b4c', 700, 'center');

  drawMenuButton(ctx, BUTTONS.restart, 'RUN AGAIN', hitButton(BUTTONS.restart, pointer));
  label(ctx, 'Press R or Enter to try a different route', 640, 643, 15, '#6b3b4c', 700, 'center');
  ctx.restore();
}

export function drawPauseScreen(ctx, pointer) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,32,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 330, 180, 620, 420, 'rgba(246,223,178,0.96)', '#41243a', 26);
  label(ctx, 'PAUSED', 640, 270, 58, '#a8472d', 900, 'center', 'Georgia, serif');
  label(ctx, 'The farmer is pretending not to look.', 640, 330, 18, '#6b3b4c', 700, 'center');
  label(ctx, 'Space hides · Shift dashes · drag to steer', 640, 374, 16, '#6b3b4c', 700, 'center');
  drawMenuButton(ctx, BUTTONS.start, 'KEEP RUNNING', hitButton(BUTTONS.start, pointer));
  label(ctx, 'Press P or click to resume · R restarts', 640, 566, 15, '#6b3b4c', 700, 'center');
  ctx.restore();
}
