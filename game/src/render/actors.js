import { HUES } from '../config.js';
import { ellipse, label, pill, rounded, star, text } from './draw-utils.js';

function legs(ctx, farmer) {
  const swing = Math.sin(farmer.stride) * 16;
  ctx.strokeStyle = '#2b1a20';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(farmer.x - 18, farmer.y + 42);
  ctx.lineTo(farmer.x - 22 + swing, farmer.y + 82);
  ctx.moveTo(farmer.x + 16, farmer.y + 42);
  ctx.lineTo(farmer.x + 20 - swing, farmer.y + 82);
  ctx.stroke();
}

function net(ctx, farmer, clock) {
  if (farmer.lunge <= 0 && farmer.net <= 0) return;
  const reach = farmer.lunge > 0 ? 104 : 64;
  const swing = farmer.lunge > 0 ? Math.sin(clock * 22) * 12 : Math.sin(clock * 7) * 7;
  const x = farmer.x + 46 + reach * 0.55;
  const y = farmer.y - 26 + swing;
  ctx.strokeStyle = '#3f5878';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 30, farmer.y - 18);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 242, 212, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + 24, y, 46, 34, swing * 0.01, 0, Math.PI * 2);
  ctx.stroke();
  for (let index = -2; index <= 2; index += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 18 + index * 18, y - 30);
    ctx.lineTo(x + 18 + index * 12, y + 30);
    ctx.stroke();
  }
}

export function drawFarmer(ctx, run, clock) {
  const farmer = run.farmer;
  const stunned = farmer.stun > 0;
  const hot = farmer.state === 'chase';
  ctx.save();
  if (stunned) {
    ctx.globalAlpha = 0.72 + Math.sin(clock * 18) * 0.12;
    ctx.translate(farmer.x, farmer.y);
    ctx.rotate(Math.sin(clock * 9) * 0.08);
    ctx.translate(-farmer.x, -farmer.y);
  }

  ellipse(ctx, farmer.x, farmer.y + 86, 54, 12, 'rgba(43, 26, 32, 0.30)');
  legs(ctx, farmer);

  ctx.fillStyle = hot ? '#a8472d' : '#3f5878';
  rounded(ctx, farmer.x - 34, farmer.y - 26, 68, 76, 20);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 242, 212, 0.18)';
  rounded(ctx, farmer.x - 22, farmer.y - 16, 12, 58, 6);
  ctx.fill();

  ctx.fillStyle = HUES.paper;
  ellipse(ctx, farmer.x, farmer.y - 54, 28, 30, HUES.paper);
  ctx.fillStyle = '#b86b3c';
  ellipse(ctx, farmer.x, farmer.y - 76, 42, 11, '#b86b3c');
  rounded(ctx, farmer.x - 25, farmer.y - 100, 50, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#7d9365';
  pill(ctx, farmer.x - 30, farmer.y - 78, 60, 9, '#7d9365', null, 4);

  if (stunned) {
    for (let index = 0; index < 3; index += 1) {
      const angle = clock * 5 + (index * Math.PI * 2) / 3;
      star(ctx, farmer.x + Math.cos(angle) * 40, farmer.y - 104 + Math.sin(angle) * 12,
        4, 7, 3, HUES.gold, angle);
    }
  } else {
    const eye = hot ? HUES.danger : HUES.ink;
    ellipse(ctx, farmer.x - 10, farmer.y - 55, 4, hot ? 7 : 5, eye);
    ellipse(ctx, farmer.x + 10, farmer.y - 55, 4, hot ? 7 : 5, eye);
    ctx.strokeStyle = eye;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(farmer.x - 17, farmer.y - 67);
    ctx.lineTo(farmer.x - 4, farmer.y - (hot ? 63 : 64));
    ctx.moveTo(farmer.x + 4, farmer.y - (hot ? 64 : 63));
    ctx.lineTo(farmer.x + 17, farmer.y - 67);
    ctx.stroke();
  }

  net(ctx, farmer, clock);
  ctx.restore();

  if (hot && farmer.sight > 0.4) {
    ctx.globalAlpha = farmer.sight * 0.25;
    ellipse(ctx, farmer.x + 120, farmer.y - 28, 170, 62, HUES.danger);
    ctx.globalAlpha = 1;
    label(ctx, '!', farmer.x + 6, farmer.y - 138, 38, HUES.danger, 'center');
  }
}

function feathers(ctx, bird, clock) {
  const stride = Math.sin(bird.stride) * 5;
  for (let index = 0; index < 4; index += 1) {
    ctx.save();
    ctx.translate(bird.x - 22 - index * 13, bird.y - 10 + index * 11 + stride * 0.4);
    ctx.rotate(-0.4 + Math.sin(bird.stride + index) * 0.16);
    ellipse(ctx, 0, 0, 19, 11, index % 2 ? '#b86b3c' : '#d8a24a');
    ctx.restore();
  }
}

function feet(ctx, bird) {
  const swing = Math.sin(bird.stride) * 12;
  ctx.strokeStyle = HUES.gold;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bird.x - 8, bird.y + 32);
  ctx.lineTo(bird.x - 12 + swing, bird.y + 60);
  ctx.lineTo(bird.x + 2 + swing, bird.y + 62);
  ctx.moveTo(bird.x + 10, bird.y + 32);
  ctx.lineTo(bird.x + 14 - swing, bird.y + 60);
  ctx.lineTo(bird.x + 28 - swing, bird.y + 62);
  ctx.stroke();
}

export function drawBird(ctx, run, clock) {
  const bird = run.bird;
  const veil = bird.veiled;
  const frenzy = run.frenzy.active > 0;
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.lean * 0.18);
  ctx.translate(-bird.x, -bird.y);

  ellipse(ctx, bird.x, bird.y + 68, 46, 12, 'rgba(43, 26, 32, 0.28)');
  if (frenzy) {
    const glow = ctx.createRadialGradient(bird.x, bird.y - 16, 8, bird.x, bird.y - 16, 94);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.6)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bird.x - 100, bird.y - 120, 200, 200);
  }

  feet(ctx, bird);
  feathers(ctx, bird, clock);

  ctx.globalAlpha = veil ? 0.48 : 1;
  ellipse(ctx, bird.x, bird.y, 43, 40, '#b86b3c');
  ellipse(ctx, bird.x + 8, bird.y - 4, 34, 32, '#d8a24a');
  ellipse(ctx, bird.x + 4, bird.y + 12, 24, 20, '#e7b65d');

  ctx.fillStyle = HUES.pumpkin;
  ctx.beginPath();
  ctx.moveTo(bird.x + 26, bird.y - 52);
  ctx.lineTo(bird.x + 55, bird.y - 44);
  ctx.lineTo(bird.x + 30, bird.y - 34);
  ctx.closePath();
  ctx.fill();

  ellipse(ctx, bird.x + 28, bird.y - 44, 21, 20, HUES.cream);
  ellipse(ctx, bird.x + 39, bird.y - 45, 5, 5, HUES.ink);
  ellipse(ctx, bird.x + 40.5, bird.y - 46, 1.8, 1.8, HUES.flour);
  ctx.fillStyle = HUES.pumpkin;
  ctx.beginPath();
  ctx.moveTo(bird.x + 47, bird.y - 42);
  ctx.lineTo(bird.x + 65, bird.y - 38);
  ctx.lineTo(bird.x + 47, bird.y - 34);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#7d9365';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bird.x - 20, bird.y - 28);
  ctx.quadraticCurveTo(bird.x - 34, bird.y - 56, bird.x - 10, bird.y - 58);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (bird.guard > 0) {
    ctx.globalAlpha = 0.58 + Math.sin(clock * 8) * 0.12;
    ellipse(ctx, bird.x, bird.y - 4, 66, 60, 'rgba(243, 189, 87, 0.42)');
    ctx.globalAlpha = 1;
    ellipse(ctx, bird.x - 34, bird.y - 8, 12, 22, HUES.gold);
    ellipse(ctx, bird.x + 34, bird.y - 8, 12, 22, HUES.gold);
  }

  if (bird.grace > 0 && Math.floor(clock * 16) % 2 === 0) {
    ctx.globalAlpha = 0.5;
    ellipse(ctx, bird.x, bird.y - 10, 52, 48, HUES.danger);
    ctx.globalAlpha = 1;
  }

  if (bird.burstLeft > 0) {
    for (let index = 0; index < 5; index += 1) {
      ctx.globalAlpha = 0.5 - index * 0.07;
      ellipse(ctx, bird.x - 54 - index * 26, bird.y + Math.sin(clock * 20 + index) * 12,
        22 - index * 3, 12 - index, HUES.cream);
    }
    ctx.globalAlpha = 1;
  }

  if (veil) {
    ctx.globalAlpha = 0.72;
    pill(ctx, bird.x - 48, bird.y - 64, 96, 20, 'rgba(216, 162, 74, 0.84)', null, 10);
    text(ctx, 'HIDDEN', bird.x, bird.y - 50, 13, HUES.ink, 'center', 800);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (frenzy) {
    label(ctx, 'FRENZY', bird.x, bird.y - 92 + Math.sin(clock * 11) * 3, 18, HUES.streak, 'center');
  }
}

export function drawDecoys(ctx, run, clock) {
  for (const decoy of run.decoys) {
    const wobble = Math.sin(clock * 7 + decoy.phase) * 4;
    ctx.save();
    ctx.translate(decoy.x, decoy.y + wobble);
    ellipse(ctx, 0, 34, 30, 8, 'rgba(43, 26, 32, 0.26)');
    ellipse(ctx, 0, 0, 26, 24, '#d8a24a');
    ellipse(ctx, 8, -18, 17, 14, HUES.cream);
    ctx.fillStyle = HUES.pumpkin;
    ctx.beginPath();
    ctx.moveTo(18, -26);
    ctx.lineTo(38, -22);
    ctx.lineTo(19, -17);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 16, -20, 3, 3, HUES.ink);
    ctx.globalAlpha = 0.5 + Math.sin(clock * 10) * 0.25;
    ellipse(ctx, 0, 0, 46, 42, HUES.mint);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
