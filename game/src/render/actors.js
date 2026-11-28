import { HUES } from '../config.js';
import { circle, ellipse, featherShape, label, star, strokeLine } from './draw-utils.js';

function drawSightCone(ctx, run, farmer, clock) {
  const alert = farmer.spotted ? 1 : farmer.pressure;
  if (alert <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = 0.08 + alert * 0.18;
  const gradient = ctx.createLinearGradient(farmer.x, farmer.y, farmer.x - 520, farmer.y);
  gradient.addColorStop(0, HUES.goldLight);
  gradient.addColorStop(1, 'rgba(246,189,85,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(farmer.x - 32, farmer.y - 18);
  ctx.lineTo(farmer.x - 560, farmer.y - 170 + Math.sin(clock * 3) * 12);
  ctx.lineTo(farmer.x - 560, farmer.y + 170 + Math.sin(clock * 3) * 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFarmerBody(ctx, farmer, run, clock) {
  const stride = Math.sin(clock * (farmer.state === 'chase' ? 14 : 8));
  const bob = Math.abs(stride) * 5;
  const lean = farmer.lean * 0.22;
  ctx.save();
  ctx.translate(farmer.x, farmer.y + bob);
  ctx.rotate(lean);
  ellipse(ctx, 0, 72, 58, 16, 'rgba(20,12,18,.25)');

  ctx.strokeStyle = HUES.farmerDark;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(-12, 38);
  ctx.lineTo(-20 + stride * 12, 72);
  ctx.moveTo(12, 38);
  ctx.lineTo(20 - stride * 12, 72);
  ctx.stroke();

  ctx.fillStyle = HUES.denim;
  ctx.beginPath();
  ctx.moveTo(-30, -30);
  ctx.lineTo(30, -30);
  ctx.lineTo(26, 46);
  ctx.lineTo(-26, 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HUES.farmer;
  ctx.beginPath();
  ctx.moveTo(-28, -28);
  ctx.lineTo(28, -28);
  ctx.lineTo(22, 18);
  ctx.lineTo(-22, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HUES.creamDim;
  ctx.fillRect(-4, -28, 8, 48);

  ctx.strokeStyle = HUES.farmer;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(18, -16);
  ctx.lineTo(50 - stride * 8, 18);
  ctx.moveTo(-18, -16);
  ctx.lineTo(-48 + stride * 8, 12);
  ctx.stroke();

  circle(ctx, 0, -62, 27, HUES.skin);
  ctx.fillStyle = HUES.straw || '#d8a45b';
  ctx.beginPath();
  ctx.ellipse(0, -78, 38, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-32, -78);
  ctx.lineTo(-20, -106);
  ctx.lineTo(22, -106);
  ctx.lineTo(33, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7c5133';
  ctx.fillRect(-31, -82, 62, 7);

  const eye = farmer.spotted ? HUES.bad : HUES.ink;
  circle(ctx, -10, -64, 3.2, eye);
  circle(ctx, 10, -64, 3.2, eye);
  ctx.strokeStyle = HUES.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (farmer.spotted) ctx.arc(0, -52, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(0, -50, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  if (farmer.net > 0.05) {
    ctx.save();
    ctx.globalAlpha = farmer.net;
    ctx.translate(52 - stride * 8, 20);
    ctx.rotate(-0.5 + stride * 0.1);
    strokeLine(ctx, 0, 0, 64, -28, HUES.metalDark, 5);
    ctx.strokeStyle = HUES.metal;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(72, -32, 22, 14, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    for (let index = -2; index <= 2; index += 1) {
      ctx.beginPath();
      ctx.moveTo(55 + index * 5, -45);
      ctx.lineTo(83 + index * 4, -20);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (farmer.stun > 0) {
    for (let index = 0; index < 3; index += 1) {
      const angle = clock * 6 + index * 2.1;
      star(ctx, Math.cos(angle) * 34, -100 + Math.sin(angle) * 10, 7, 4, HUES.goldLight, angle);
    }
  }
  ctx.restore();
}

export function drawFarmer(ctx, farmer, run, clock) {
  drawSightCone(ctx, run, farmer, clock);
  drawFarmerBody(ctx, farmer, run, clock);
  if (farmer.spotted && !farmer.stun) {
    ctx.save();
    ctx.globalAlpha = 0.72 + Math.sin(clock * 12) * 0.24;
    label(ctx, '!', farmer.x, farmer.y - 132, 36, HUES.bad, 'center', true);
    ctx.restore();
  }
}

export function drawDecoys(ctx, run, clock) {
  for (const decoy of run.decoys) {
    const wobble = Math.sin(clock * 8 + decoy.sway) * 0.12;
    ctx.save();
    ctx.translate(decoy.x, decoy.y);
    ctx.rotate(wobble);
    ellipse(ctx, 0, 24, 34, 10, 'rgba(20,12,18,.25)');
    ellipse(ctx, 0, -6, 24, 30, HUES.feather);
    ellipse(ctx, -14, -20, 11, 18, HUES.featherLight, null, 0, -0.4);
    ellipse(ctx, 14, -20, 11, 18, HUES.featherLight, null, 0, 0.4);
    circle(ctx, 0, -40, 17, HUES.featherLight);
    ctx.fillStyle = HUES.pumpkin;
    ctx.beginPath();
    ctx.moveTo(16, -42);
    ctx.lineTo(30, -36);
    ctx.lineTo(16, -32);
    ctx.closePath();
    ctx.fill();
    circle(ctx, -6, -43, 2.5, HUES.ink);
    ctx.restore();
  }
}

function drawTurkeyBody(ctx, bird, run, clock) {
  const flap = Math.sin(bird.wing) * (bird.veiled ? 0.18 : 0.5);
  const tilt = bird.tilt * 0.12;
  const squash = bird.squash;
  ctx.save();
  ctx.translate(bird.x, bird.y + Math.sin(bird.bob) * 2);
  ctx.rotate(tilt + bird.lean * 0.12);
  ctx.scale(1 / squash, squash);
  ellipse(ctx, 0, 46, 40, 11, 'rgba(20,12,18,.24)');

  const tailColors = ['#9d5b3d', '#c27c4a', '#e0a35e', '#7e4934'];
  for (let index = 0; index < 7; index += 1) {
    const angle = -0.9 + index * 0.3;
    ctx.save();
    ctx.rotate(angle + Math.sin(clock * 6 + index) * 0.03);
    ctx.translate(-42, -6);
    featherShape(ctx, 32 + (index % 3) * 5, tailColors[index % tailColors.length], 'rgba(50,25,20,.3)');
    ctx.restore();
  }

  ctx.save();
  ctx.translate(-8, 4);
  ctx.rotate(-0.16 + flap);
  ellipse(ctx, -16, 0, 20, 30, HUES.feather);
  for (let index = 0; index < 3; index += 1) {
    ellipse(ctx, -22, -14 + index * 13, 15, 7, HUES.featherLight, null, 0, 0.4);
  }
  ctx.restore();

  ellipse(ctx, 2, 6, 33, 38, HUES.feather, '#6d3f2e', 2);
  ellipse(ctx, -6, 18, 24, 24, '#a96843');
  circle(ctx, 8, -32, 24, HUES.featherLight);

  ctx.fillStyle = HUES.gold;
  ctx.beginPath();
  ctx.moveTo(29, -34);
  ctx.lineTo(46, -27);
  ctx.lineTo(28, -21);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 18, -39, 3.4, HUES.ink);
  circle(ctx, 29, -49, 7, HUES.berry);
  circle(ctx, 31, -49, 3.4, HUES.berryLight);

  ctx.save();
  ctx.translate(4, -54);
  ctx.rotate(-0.08);
  ctx.fillStyle = HUES.metalDark;
  ctx.fillRect(-22, -6, 44, 7);
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-9, -26);
  ctx.lineTo(10, -26);
  ctx.lineTo(16, -6);
  ctx.closePath();
  ctx.fillStyle = HUES.denim;
  ctx.fill();
  ctx.fillStyle = HUES.gold;
  ctx.fillRect(-13, -11, 26, 4);
  ctx.restore();

  if (bird.guard > 0 || bird.guardFlash > 0) {
    ctx.save();
    ctx.globalAlpha = bird.guard > 0 ? 0.36 + Math.sin(clock * 8) * 0.08 : bird.guardFlash * 0.5;
    ctx.strokeStyle = HUES.shield;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(2, 0, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (bird.burst > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.7, bird.burst * 1.8);
    ctx.strokeStyle = HUES.goldLight;
    ctx.lineWidth = 3;
    for (let index = 0; index < 4; index += 1) {
      const y = -22 + index * 18;
      ctx.beginPath();
      ctx.moveTo(-38, y);
      ctx.lineTo(-70 - index * 8, y + Math.sin(clock * 18 + index) * 5);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawTurkey(ctx, bird, run, clock) {
  if (bird.veiled) {
    ctx.save();
    ctx.globalAlpha = 0.62 + Math.sin(clock * 6) * 0.08;
    ellipse(ctx, bird.x, bird.y - 2, 50, 58, 'rgba(143,208,208,.14)', HUES.shield, 2);
    ctx.restore();
  }
  if (bird.grace > 0 && Math.floor(clock * 14) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.restore();
  }
  drawTurkeyBody(ctx, bird, run, clock);
  if (run.feast.active > 0) {
    ctx.save();
    ctx.translate(bird.x, bird.y - 58);
    ctx.rotate(Math.sin(clock * 5) * 0.12);
    ellipse(ctx, 0, 0, 13, 11, HUES.pumpkin, HUES.goldLight, 2);
    strokeLine(ctx, 0, -11, 0, -17, HUES.moss, 3);
    ctx.fillStyle = HUES.goldLight;
    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(-2, 1);
    ctx.lineTo(2, -3);
    ctx.lineTo(6, 1);
    ctx.lineTo(6, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
