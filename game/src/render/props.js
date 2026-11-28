import { HUES, SPECS } from '../config.js';
import { ellipse, label, pill, rounded, star, text } from './draw-utils.js';

function knife(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  rounded(ctx, -38, -11, 62, 22, 8);
  ctx.fillStyle = '#c7d3d3';
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(-30, -8, 42, 5);
  pill(ctx, 18, -8, 28, 16, '#41243a', null, 7);
  ctx.restore();
}

function pan(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation * 0.3);
  pill(ctx, -14, -7, 62, 14, '#41243a', null, 7);
  ellipse(ctx, -42, 0, 34, 26, '#2b1a20');
  ellipse(ctx, -42, -2, 28, 20, '#c7d3d3');
  ctx.restore();
}

function oven(ctx, item, clock) {
  ctx.save();
  ctx.translate(item.x, item.y);
  rounded(ctx, -70, -58, 140, 116, 20);
  ctx.fillStyle = item.struck ? '#6b3b4c' : '#c7d3d3';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#41243a';
  ctx.stroke();
  rounded(ctx, -52, -34, 104, 62, 12);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  const glow = ctx.createRadialGradient(0, 4, 4, 0, 4, 58);
  glow.addColorStop(0, 'rgba(255, 181, 107, 0.92)');
  glow.addColorStop(1, 'rgba(233, 120, 53, 0.08)');
  ctx.fillStyle = glow;
  ctx.fillRect(-52, -34, 104, 62);
  pill(ctx, -48, -48, 96, 8, '#41243a', null, 4);
  for (let index = 0; index < 3; index += 1) {
    ellipse(ctx, -30 + index * 30, -48, 4, 4, HUES.gold);
  }
  if (Math.floor(clock * 7) % 2 === 0) {
    label(ctx, '!', 0, -76, 26, HUES.danger, 'center');
  }
  ctx.restore();
}

function pie(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  ellipse(ctx, 0, 4, 36, 16, '#b86b3c');
  ellipse(ctx, 0, 0, 36, 15, '#f6dfb2');
  for (let index = -2; index <= 2; index += 1) {
    ellipse(ctx, index * 12, -3 + Math.abs(index) * 2, 4, 2.5, '#a8472d');
  }
  ctx.restore();
}

function rake(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  pill(ctx, -48, -6, 96, 12, '#b86b3c', null, 6);
  for (let index = -3; index <= 3; index += 1) {
    pill(ctx, index * 13 - 3, 2, 6, 30, '#7d9365', null, 3);
  }
  ctx.restore();
}

function roller(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation * 0.16);
  pill(ctx, -58, -14, 116, 28, '#f6dfb2', '#b86b3c', 14);
  pill(ctx, -78, -6, 24, 12, '#b86b3c', null, 6);
  pill(ctx, 54, -6, 24, 12, '#b86b3c', null, 6);
  ctx.restore();
}

function cover(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ellipse(ctx, 0, 44, 60, 10, 'rgba(43, 26, 32, 0.26)');
  rounded(ctx, -54, -44, 108, 88, 14);
  ctx.fillStyle = '#d8a24a';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#a8472d';
  ctx.stroke();
  for (let index = 0; index < 4; index += 1) {
    ctx.fillStyle = index % 2 ? '#f3bd57' : '#b86b3c';
    ctx.fillRect(-48, -36 + index * 21, 96, 8);
  }
  text(ctx, 'COVER', 0, 0, 14, HUES.ink, 'center', 800);
  ctx.restore();
}

function collectible(ctx, item, clock) {
  const golden = item.type === 'goldencorn';
  const shield = item.type === 'shield';
  const bob = Math.sin(clock * 5 + item.phase) * 5;
  ctx.save();
  ctx.translate(item.x, item.y + bob);
  if (golden || shield) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    glow.addColorStop(0, golden ? 'rgba(243, 189, 87, 0.62)' : 'rgba(168, 213, 162, 0.58)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-48, -48, 96, 96);
  }
  if (shield) {
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(26, -16);
    ctx.lineTo(22, 14);
    ctx.lineTo(0, 30);
    ctx.lineTo(-22, 14);
    ctx.lineTo(-26, -16);
    ctx.closePath();
    ctx.fillStyle = HUES.mint;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = HUES.cream;
    ctx.stroke();
    star(ctx, 0, 0, 5, 11, 5, HUES.cream, clock);
  } else {
    ellipse(ctx, 0, 0, 18, 26, golden ? HUES.streak : HUES.gold);
    ctx.strokeStyle = '#b86b3c';
    ctx.lineWidth = 2;
    for (let index = -2; index <= 2; index += 1) {
      ctx.beginPath();
      ctx.moveTo(index * 6, -22);
      ctx.lineTo(index * 6, 22);
      ctx.stroke();
    }
    pill(ctx, -4, -28, 8, 12, '#7d9365', null, 4);
    if (golden) star(ctx, 0, -34, 6, 8, 3, HUES.flour, clock);
  }
  ctx.restore();
}

function steam(ctx, item, clock) {
  const y = item.y;
  if (item.live) {
    const height = SPECS.steamReach;
    const sway = Math.sin(clock * 5 + item.phase) * 12;
    ctx.globalAlpha = 0.55;
    for (let index = 0; index < 4; index += 1) {
      const width = 22 + index * 9;
      pill(ctx, item.x - 26 - index * 4 + sway * 0.4, y - height + index * 46,
        width, 70, index % 2 ? HUES.steam : HUES.flour, null, width / 2);
    }
    ctx.globalAlpha = 1;
    label(ctx, 'HOT!', item.x, y - height - 22, 22, HUES.danger, 'center');
  } else {
    ctx.globalAlpha = 0.5;
    ellipse(ctx, item.x, y, 34, 14, HUES.steel);
    ctx.globalAlpha = 1;
    pill(ctx, item.x - 34, y - 8, 68, 16, HUES.steel, HUES.ink, 8);
    label(ctx, '!', item.x, y - 30, 20, HUES.gold, 'center');
  }
}

export function drawProps(ctx, run, clock) {
  for (const item of run.props.items) {
    if (item.spent) continue;
    if (item.type === 'knife') knife(ctx, item);
    else if (item.type === 'pan') pan(ctx, item);
    else if (item.type === 'oven') oven(ctx, item, clock);
    else if (item.type === 'pie') pie(ctx, item);
    else if (item.type === 'rake') rake(ctx, item);
    else if (item.type === 'roller') roller(ctx, item);
    else if (item.type === 'cover') cover(ctx, item);
    else if (item.type === 'steam') steam(ctx, item, clock);
    else collectible(ctx, item, clock);
  }
}
