import { HUES, VIEW } from '../config.js';
import { ellipse, leaf, pill, rounded, sparkle, star, text } from './draw-utils.js';

function sky(ctx, scene, clock) {
  const top = scene === 'kitchen' ? '#3b2234' : scene === 'barnyard' ? '#5d3349' : '#7a5068';
  const middle = scene === 'kitchen' ? '#62374c' : scene === 'barnyard' ? '#9d4730' : '#bf725f';
  const wash = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 110);
  wash.addColorStop(0, top);
  wash.addColorStop(0.58, middle);
  wash.addColorStop(1, HUES.gold);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW.width, VIEW.horizon + 110);

  const sunX = scene === 'kitchen' ? 960 : 990;
  const halo = ctx.createRadialGradient(sunX, 168, 12, sunX, 168, 330);
  halo.addColorStop(0, scene === 'kitchen' ? 'rgba(255, 181, 113, 0.58)' : 'rgba(255, 234, 168, 0.6)');
  halo.addColorStop(1, 'rgba(255, 234, 168, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 340, 0, 680, 470);
  ellipse(ctx, sunX, 168, scene === 'kitchen' ? 54 : 74, scene === 'kitchen' ? 54 : 74,
    scene === 'kitchen' ? 'rgba(255, 181, 113, 0.34)' : 'rgba(255, 234, 168, 0.42)');

  for (let index = 0; index < 9; index += 1) {
    const x = 40 + index * 156 + Math.sin(clock * 0.12 + index * 2) * 20;
    const y = 74 + (index % 3) * 56;
    ctx.globalAlpha = 0.14;
    ellipse(ctx, x, y, 82, 20, HUES.cream);
    ellipse(ctx, x + 48, y - 11, 52, 18, HUES.cream);
    ctx.globalAlpha = 1;
  }
}

function orchard(ctx, clock) {
  for (let index = 0; index < 15; index += 1) {
    const x = -110 + index * 106 - ((clock * 11) % 106);
    const height = 54 + (index % 4) * 17;
    ctx.fillStyle = 'rgba(64, 36, 57, 0.52)';
    ctx.fillRect(x, VIEW.horizon - height, 82, height);
    ctx.beginPath();
    ctx.moveTo(x - 14, VIEW.horizon - height);
    ctx.lineTo(x + 41, VIEW.horizon - height - 52);
    ctx.lineTo(x + 96, VIEW.horizon - height);
    ctx.closePath();
    ctx.fillStyle = 'rgba(39, 24, 32, 0.58)';
    ctx.fill();
    if (index % 3 === 0) {
      ellipse(ctx, x + 24, VIEW.horizon - height - 16, 13, 15, 'rgba(233, 122, 56, 0.34)');
    }
  }
  ctx.fillStyle = 'rgba(39, 24, 32, 0.36)';
  ctx.fillRect(0, VIEW.horizon - 26, VIEW.width, 26);
}

function barns(ctx, clock) {
  for (let index = 0; index < 7; index += 1) {
    const x = -170 + index * 252 - ((clock * 15) % 252);
    ctx.fillStyle = 'rgba(64, 36, 57, 0.76)';
    ctx.fillRect(x, VIEW.horizon - 158, 220, 158);
    ctx.beginPath();
    ctx.moveTo(x - 22, VIEW.horizon - 158);
    ctx.lineTo(x + 110, VIEW.horizon - 242);
    ctx.lineTo(x + 242, VIEW.horizon - 158);
    ctx.closePath();
    ctx.fillStyle = 'rgba(39, 24, 32, 0.78)';
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 232, 164, 0.4)';
    ctx.fillRect(x + 82, VIEW.horizon - 112, 54, 52);
    ctx.strokeStyle = 'rgba(39, 24, 32, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 109, VIEW.horizon - 112);
    ctx.lineTo(x + 109, VIEW.horizon - 60);
    ctx.moveTo(x + 82, VIEW.horizon - 86);
    ctx.lineTo(x + 136, VIEW.horizon - 86);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(39, 24, 32, 0.54)';
  ctx.fillRect(0, VIEW.horizon - 20, VIEW.width, 20);
}

function kitchen(ctx, clock) {
  ctx.fillStyle = 'rgba(64, 36, 57, 0.9)';
  ctx.fillRect(0, VIEW.horizon - 200, VIEW.width, 200);
  for (let row = 0; row < 3; row += 1) {
    for (let index = 0; index < 9; index += 1) {
      const x = -120 + index * 172 - ((clock * 24) % 172) + (row % 2) * 86;
      rounded(ctx, x, VIEW.horizon - 180 + row * 56, 156, 48, 10);
      ctx.fillStyle = row % 2 ? 'rgba(203, 214, 212, 0.18)' : 'rgba(203, 214, 212, 0.24)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(39, 24, 32, 0.34)';
      ctx.lineWidth = 3;
      ctx.stroke();
      rounded(ctx, x + 18, VIEW.horizon - 168 + row * 56, 120, 24, 8);
      ctx.fillStyle = 'rgba(255, 232, 164, 0.16)';
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(39, 24, 32, 0.62)';
  ctx.fillRect(0, VIEW.horizon - 16, VIEW.width, 16);
}

function floor(ctx, run, clock) {
  const kitchenScene = run.scene.id === 'kitchen';
  const wash = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.height);
  wash.addColorStop(0, kitchenScene ? '#7c5a4e' : '#b68b57');
  wash.addColorStop(0.42, kitchenScene ? '#5f423f' : '#80986f');
  wash.addColorStop(1, kitchenScene ? '#36262a' : '#3d5747');
  ctx.fillStyle = wash;
  ctx.fillRect(0, VIEW.horizon, VIEW.width, VIEW.height - VIEW.horizon);

  const offset = (clock * run.drift) % 160;
  ctx.strokeStyle = 'rgba(255, 243, 216, 0.13)';
  ctx.lineWidth = 2;
  for (let x = -160; x < VIEW.width + 160; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x - offset * 0.5, VIEW.horizon);
    ctx.lineTo(x - offset, VIEW.height);
    ctx.stroke();
  }
  for (let index = 0; index < 7; index += 1) {
    const y = VIEW.horizon + 34 + index * index * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
}

function trackMarks(ctx, run, clock) {
  const offset = (clock * run.drift) % (run.scene.id === 'kitchen' ? 190 : 180);
  if (run.scene.id === 'kitchen') {
    ctx.fillStyle = 'rgba(203, 214, 212, 0.18)';
    for (let index = 0; index < 9; index += 1) {
      const x = -140 + index * 190 - offset;
      ctx.fillRect(x, 600, 128, 9);
      ctx.fillRect(x + 14, 706, 92, 6);
    }
    return;
  }
  ctx.fillStyle = 'rgba(255, 243, 216, 0.26)';
  for (let index = 0; index < 9; index += 1) {
    const x = -120 + index * 180 - offset;
    ctx.beginPath();
    ctx.moveTo(x, 682);
    ctx.lineTo(x + 86, 682);
    ctx.lineTo(x + 72, 694);
    ctx.lineTo(x - 14, 694);
    ctx.closePath();
    ctx.fill();
  }
}

function lanterns(ctx, run, clock) {
  if (run.scene.id === 'farmyard') return;
  for (let index = 0; index < 5; index += 1) {
    const x = 100 + index * 280 - ((clock * 46) % 280);
    const bob = Math.sin(clock * 2 + index) * 5;
    ctx.strokeStyle = 'rgba(39, 24, 32, 0.74)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 138 + bob);
    ctx.stroke();
    star(ctx, x, 156 + bob, 8, 34, 20, HUES.lantern, clock * 0.5 + index);
    const glow = ctx.createRadialGradient(x, 156 + bob, 4, x, 156 + bob, 96);
    glow.addColorStop(0, 'rgba(255, 234, 168, 0.38)');
    glow.addColorStop(1, 'rgba(255, 234, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 96, 60 + bob, 192, 192);
  }
}

function motes(ctx, clock) {
  for (let index = 0; index < 20; index += 1) {
    const x = ((index * 167 + clock * 54) % 1400) - 60;
    const y = 172 + ((index * 97 + clock * (22 + (index % 3) * 9)) % 500);
    const tint = index % 4 === 0 ? HUES.pumpkin : index % 3 === 0 ? HUES.wheat : HUES.paper;
    leaf(ctx, x, y, 6 + (index % 3) * 2, tint, clock * 0.7 + index);
    if (index % 5 === 0) sparkle(ctx, x + 28, y - 42, 4, HUES.lantern, clock + index);
  }
}

export function drawBackdrop(ctx, run, clock) {
  sky(ctx, run.scene.id, clock);
  if (run.scene.id === 'farmyard') orchard(ctx, clock);
  else if (run.scene.id === 'barnyard') barns(ctx, clock);
  else kitchen(ctx, clock);
  floor(ctx, run, clock);
  trackMarks(ctx, run, clock);
  lanterns(ctx, run, clock);
  motes(ctx, clock);
}
