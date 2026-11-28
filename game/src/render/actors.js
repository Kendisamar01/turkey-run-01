import { HUES } from '../config.js';
import { ellipse, label, pill, rounded, sparkle, star, text } from './draw-utils.js';

function boots(ctx, farmer) {
  const swing = Math.sin(farmer.stride) * 16;
  ctx.strokeStyle = '#271820';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(farmer.x - 18, farmer.y + 42);
  ctx.lineTo(farmer.x - 22 + swing, farmer.y + 82);
  ctx.moveTo(farmer.x + 16, farmer.y + 42);
  ctx.lineTo(farmer.x + 20 - swing, farmer.y + 82);
  ctx.stroke();
}

function netSwing(ctx, farmer, clock) {
  if (farmer.lunge <= 0 && farmer.net <= 0) return;
  const reach = farmer.lunge > 0 ? 108 : 66;
  const sway = farmer.lunge > 0 ? Math.sin(clock * 22) * 12 : Math.sin(clock * 7) * 7;
  const x = farmer.x + 46 + reach * 0.55;
  const y = farmer.y - 26 + sway;
  ctx.strokeStyle = '#405a7b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 30, farmer.y - 18);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 243, 216, 0.74)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + 24, y, 46, 34, sway * 0.01, 0, Math.PI * 2);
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
  const hunting = farmer.state === 'chase';
  ctx.save();
  if (stunned) {
    ctx.globalAlpha = 0.72 + Math.sin(clock * 18) * 0.12;
    ctx.translate(farmer.x, farmer.y);
    ctx.rotate(Math.sin(clock * 9) * 0.08);
    ctx.translate(-farmer.x, -farmer.y);
  }

  ellipse(ctx, farmer.x, farmer.y + 86, 54, 12, 'rgba(39, 24, 32, 0.3)');
  boots(ctx, farmer);

  ctx.fillStyle = hunting ? '#a94a30' : '#405a7b';
  rounded(ctx, farmer.x - 34, farmer.y - 26, 68, 76, 20);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 216, 0.18)';
  rounded(ctx, farmer.x - 22, farmer.y - 16, 12, 58, 6);
  ctx.fill();

  ellipse(ctx, farmer.x, farmer.y - 54, 28, 30, HUES.paper);
  ctx.fillStyle = '#b9703f';
  ellipse(ctx, farmer.x, farmer.y - 76, 42, 11, '#b9703f');
  rounded(ctx, farmer.x - 25, farmer.y - 100, 50, 32, 16);
  ctx.fill();
  pill(ctx, farmer.x - 30, farmer.y - 78, 60, 9, '#88a06f', null, 4);

  if (stunned) {
    for (let index = 0; index < 3; index += 1) {
      const angle = clock * 5 + (index * Math.PI * 2) / 3;
      star(ctx, farmer.x + Math.cos(angle) * 40, farmer.y - 104 + Math.sin(angle) * 12,
        4, 7, 3, HUES.gold, angle);
    }
  } else {
    const eye = hunting ? HUES.danger : HUES.ink;
    ellipse(ctx, farmer.x - 10, farmer.y - 55, 4, hunting ? 7 : 5, eye);
    ellipse(ctx, farmer.x + 10, farmer.y - 55, 4, hunting ? 7 : 5, eye);
    ctx.strokeStyle = eye;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(farmer.x - 17, farmer.y - 67);
    ctx.lineTo(farmer.x - 4, farmer.y - (hunting ? 63 : 64));
    ctx.moveTo(farmer.x + 4, farmer.y - (hunting ? 64 : 63));
    ctx.lineTo(farmer.x + 17, farmer.y - 67);
    ctx.stroke();
  }

  netSwing(ctx, farmer, clock);
  ctx.restore();

  if (hunting && farmer.sight > 0.4) {
    ctx.globalAlpha = farmer.sight * 0.24;
    ellipse(ctx, farmer.x + 124, farmer.y - 28, 172, 62, HUES.danger);
    ctx.globalAlpha = 1;
    label(ctx, '!', farmer.x + 6, farmer.y - 138, 38, HUES.danger, 'center');
  }
}

function tailFeathers(ctx, bird) {
  const swing = Math.sin(bird.stride) * 5;
  for (let index = 0; index < 4; index += 1) {
    ctx.save();
    ctx.translate(bird.x - 22 - index * 13, bird.y - 10 + index * 11 + swing * 0.4);
    ctx.rotate(-0.4 + Math.sin(bird.stride + index) * 0.16);
    ellipse(ctx, 0, 0, 19, 11, index % 2 ? '#b9703f' : '#d9a44c');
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

function flyingWings(ctx, bird, clock) {
  const flap = Math.sin(bird.wing) * 15;
  ctx.fillStyle = '#f7e2b8';
  ctx.beginPath();
  ctx.moveTo(bird.x - 8, bird.y - 24);
  ctx.quadraticCurveTo(bird.x - 76, bird.y - 74 - flap, bird.x - 112, bird.y - 18 - flap * 0.5);
  ctx.quadraticCurveTo(bird.x - 70, bird.y + 4, bird.x - 8, bird.y - 2);
  ctx.fill();
  ctx.fillStyle = '#d9a44c';
  ctx.beginPath();
  ctx.moveTo(bird.x + 6, bird.y - 22);
  ctx.quadraticCurveTo(bird.x + 54, bird.y - 68 + flap, bird.x + 92, bird.y - 24 + flap * 0.4);
  ctx.quadraticCurveTo(bird.x + 52, bird.y + 2, bird.x + 6, bird.y);
  ctx.fill();
  for (let index = 0; index < 3; index += 1) {
    sparkle(ctx, bird.x - 84 + index * 24, bird.y - 40 - flap * 0.6 + (index % 2) * 18,
      5, HUES.ciderLight, clock + index);
  }
}

export function drawBird(ctx, run, clock) {
  const bird = run.bird;
  const veiled = bird.veiled;
  const airborne = run.soar.active > 0 || run.soar.lift > 12;
  const frenzy = run.frenzy.active > 0;
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.lean * 0.18);
  ctx.translate(-bird.x, -bird.y);

  ellipse(ctx, bird.x, bird.groundY + 68, 44 - run.soar.lift * 0.1, 12, 'rgba(39, 24, 32, 0.24)');
  if (frenzy) {
    const glow = ctx.createRadialGradient(bird.x, bird.y - 16, 8, bird.x, bird.y - 16, 96);
    glow.addColorStop(0, 'rgba(255, 212, 112, 0.62)');
    glow.addColorStop(1, 'rgba(255, 212, 112, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bird.x - 100, bird.y - 120, 200, 200);
  }
  if (airborne) {
    const aura = ctx.createRadialGradient(bird.x, bird.y, 8, bird.x, bird.y, 118);
    aura.addColorStop(0, 'rgba(240, 168, 208, 0.42)');
    aura.addColorStop(1, 'rgba(240, 168, 208, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(bird.x - 120, bird.y - 120, 240, 240);
    flyingWings(ctx, bird, clock);
  }

  feet(ctx, bird);
  tailFeathers(ctx, bird);

  ctx.globalAlpha = veiled ? 0.46 : 1;
  ellipse(ctx, bird.x, bird.y, 43, 40, '#b9703f');
  ellipse(ctx, bird.x + 8, bird.y - 4, 34, 32, '#d9a44c');
  ellipse(ctx, bird.x + 4, bird.y + 12, 24, 20, '#e7b75f');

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

  ctx.strokeStyle = '#88a06f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bird.x - 20, bird.y - 28);
  ctx.quadraticCurveTo(bird.x - 34, bird.y - 56, bird.x - 10, bird.y - 58);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (bird.guard > 0) {
    ctx.globalAlpha = 0.58 + Math.sin(clock * 8) * 0.12;
    ellipse(ctx, bird.x, bird.y - 4, 66, 60, 'rgba(245, 194, 92, 0.42)');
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

  if (veiled) {
    ctx.globalAlpha = 0.74;
    pill(ctx, bird.x - 48, bird.y - 64, 96, 20, 'rgba(216, 164, 76, 0.86)', null, 10);
    text(ctx, 'HIDDEN', bird.x, bird.y - 50, 13, HUES.ink, 'center', 800);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (frenzy) label(ctx, 'FRENZY', bird.x, bird.y - 92 + Math.sin(clock * 11) * 3, 18, HUES.streak, 'center');
  if (airborne) label(ctx, 'SOARING', bird.x, bird.y - 116 + Math.sin(clock * 9) * 3, 17, HUES.ciderLight, 'center');
}

export function drawDecoys(ctx, run, clock) {
  for (const decoy of run.decoys) {
    const wobble = Math.sin(clock * 7 + decoy.phase) * 4;
    ctx.save();
    ctx.translate(decoy.x, decoy.y + wobble);
    ellipse(ctx, 0, 34, 30, 8, 'rgba(39, 24, 32, 0.26)');
    ellipse(ctx, 0, 0, 26, 24, '#d9a44c');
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
