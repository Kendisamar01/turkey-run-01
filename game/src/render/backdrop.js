import { HUES, VIEW } from '../config.js';
import { ellipse, pill, rounded, star, text } from './draw-utils.js';

function sky(ctx, run, clock) {
  const scene = run.scene.id;
  const top = scene === 'kitchen' ? '#41243a' : scene === 'barnyard' ? '#6b3b4c' : '#80556a';
  const middle = scene === 'kitchen' ? '#6b3b4c' : scene === 'barnyard' ? '#a8472d' : '#c87761';
  const fill = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  fill.addColorStop(0, top);
  fill.addColorStop(0.62, middle);
  fill.addColorStop(1, HUES.gold);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, VIEW.width, VIEW.horizon + 90);

  const glow = ctx.createRadialGradient(910, 180, 20, 910, 180, 340);
  glow.addColorStop(0, scene === 'kitchen' ? 'rgba(255, 181, 107, 0.62)' : 'rgba(255, 232, 164, 0.58)');
  glow.addColorStop(1, 'rgba(255, 232, 164, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(420, 0, 860, 460);

  for (let index = 0; index < 7; index += 1) {
    const x = 90 + index * 196 + Math.sin(clock * 0.14 + index) * 18;
    const y = 82 + (index % 3) * 54;
    ctx.globalAlpha = 0.16;
    ellipse(ctx, x, y, 78, 23, HUES.cream);
    ellipse(ctx, x + 44, y - 12, 48, 20, HUES.cream);
    ctx.globalAlpha = 1;
  }
}

function distantFarm(ctx, clock) {
  for (let index = 0; index < 13; index += 1) {
    const x = -80 + index * 118 - ((clock * 9) % 118);
    const height = 58 + (index % 4) * 16;
    ctx.fillStyle = 'rgba(65, 36, 58, 0.48)';
    ctx.fillRect(x, VIEW.horizon - height, 88, height);
    ctx.beginPath();
    ctx.moveTo(x - 12, VIEW.horizon - height);
    ctx.lineTo(x + 44, VIEW.horizon - height - 48);
    ctx.lineTo(x + 100, VIEW.horizon - height);
    ctx.closePath();
    ctx.fillStyle = 'rgba(43, 26, 32, 0.56)';
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(43, 26, 32, 0.35)';
  ctx.fillRect(0, VIEW.horizon - 28, VIEW.width, 28);
}

function distantBarn(ctx, clock) {
  for (let index = 0; index < 7; index += 1) {
    const x = -160 + index * 250 - ((clock * 14) % 250);
    ctx.fillStyle = 'rgba(65, 36, 58, 0.72)';
    ctx.fillRect(x, VIEW.horizon - 156, 218, 156);
    ctx.beginPath();
    ctx.moveTo(x - 20, VIEW.horizon - 156);
    ctx.lineTo(x + 109, VIEW.horizon - 238);
    ctx.lineTo(x + 238, VIEW.horizon - 156);
    ctx.closePath();
    ctx.fillStyle = 'rgba(43, 26, 32, 0.76)';
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 145, 0.48)';
    ctx.fillRect(x + 82, VIEW.horizon - 112, 52, 50);
  }
  ctx.fillStyle = 'rgba(43, 26, 32, 0.52)';
  ctx.fillRect(0, VIEW.horizon - 22, VIEW.width, 22);
}

function distantKitchen(ctx, clock) {
  ctx.fillStyle = 'rgba(65, 36, 58, 0.86)';
  ctx.fillRect(0, VIEW.horizon - 196, VIEW.width, 196);
  for (let index = 0; index < 8; index += 1) {
    const x = -110 + index * 192 - ((clock * 22) % 192);
    rounded(ctx, x, VIEW.horizon - 166, 142, 120, 16);
    ctx.fillStyle = 'rgba(199, 211, 211, 0.22)';
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 232, 164, 0.18)';
    ctx.fillRect(x + 20, VIEW.horizon - 146, 102, 82);
    ctx.fillStyle = 'rgba(43, 26, 32, 0.48)';
    ctx.fillRect(x + 18, VIEW.horizon - 56, 106, 10);
  }
  ctx.fillStyle = 'rgba(43, 26, 32, 0.56)';
  ctx.fillRect(0, VIEW.horizon - 18, VIEW.width, 18);
}

function floor(ctx, run, clock) {
  const scene = run.scene.id;
  const fill = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.height);
  fill.addColorStop(0, scene === 'kitchen' ? '#7d5a4d' : '#b58a56');
  fill.addColorStop(0.42, scene === 'kitchen' ? '#5f423e' : '#7d9365');
  fill.addColorStop(1, scene === 'kitchen' ? '#38282a' : '#405a46');
  ctx.fillStyle = fill;
  ctx.fillRect(0, VIEW.horizon, VIEW.width, VIEW.height - VIEW.horizon);

  const offset = (clock * run.drift) % 160;
  ctx.strokeStyle = 'rgba(255, 242, 212, 0.12)';
  ctx.lineWidth = 2;
  for (let x = -160; x < VIEW.width + 160; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x - offset * 0.5, VIEW.horizon);
    ctx.lineTo(x - offset, VIEW.height);
    ctx.stroke();
  }
  for (let index = 0; index < 7; index += 1) {
    const y = VIEW.horizon + 36 + index * index * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
}

function roadMarks(ctx, run, clock) {
  if (run.scene.id === 'kitchen') {
    ctx.fillStyle = 'rgba(199, 211, 211, 0.16)';
    for (let index = 0; index < 8; index += 1) {
      const x = -140 + index * 190 - ((clock * run.drift) % 190);
      ctx.fillRect(x, 602, 132, 9);
      ctx.fillRect(x + 14, 704, 92, 6);
    }
    return;
  }
  ctx.fillStyle = 'rgba(255, 242, 212, 0.28)';
  for (let index = 0; index < 8; index += 1) {
    const x = -120 + index * 180 - ((clock * run.drift) % 180);
    ctx.beginPath();
    ctx.moveTo(x, 684);
    ctx.lineTo(x + 86, 684);
    ctx.lineTo(x + 72, 694);
    ctx.lineTo(x - 14, 694);
    ctx.closePath();
    ctx.fill();
  }
}

function lanterns(ctx, run, clock) {
  if (run.scene.id === 'farmyard') return;
  for (let index = 0; index < 5; index += 1) {
    const x = 100 + index * 280 - ((clock * 44) % 280);
    const bob = Math.sin(clock * 2 + index) * 5;
    ctx.strokeStyle = 'rgba(43, 26, 32, 0.72)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 138 + bob);
    ctx.stroke();
    star(ctx, x, 156 + bob, 8, 34, 20, HUES.lantern, clock * 0.5 + index);
    const glow = ctx.createRadialGradient(x, 156 + bob, 4, x, 156 + bob, 92);
    glow.addColorStop(0, 'rgba(255, 232, 164, 0.36)');
    glow.addColorStop(1, 'rgba(255, 232, 164, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 92, 64 + bob, 184, 184);
  }
}

function driftingLeaves(ctx, run, clock) {
  for (let index = 0; index < 16; index += 1) {
    const x = ((index * 167 + clock * 52) % 1400) - 60;
    const y = 190 + ((index * 97 + clock * (22 + (index % 3) * 9)) % 470);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(clock * 0.7 + index);
    pill(ctx, -9, -4, 18, 8, index % 3 ? HUES.wheat : HUES.pumpkin, null, 4);
    ctx.restore();
  }
}

export function drawBackdrop(ctx, run, clock) {
  sky(ctx, run, clock);
  if (run.scene.id === 'farmyard') distantFarm(ctx, clock);
  else if (run.scene.id === 'barnyard') distantBarn(ctx, clock);
  else distantKitchen(ctx, clock);
  floor(ctx, run, clock);
  roadMarks(ctx, run, clock);
  lanterns(ctx, run, clock);
  driftingLeaves(ctx, run, clock);
}
