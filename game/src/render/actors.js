import { HUES } from '../config.js';
import { circle, ellipse, featherShape, glowLabel, leaf, roundRect, star, strokeLine } from './draw-utils.js';

function turkeyAura(ctx, bird, run, clock) {
  let color = null;
  let radius = 46;
  if (run.cackle.active > 0) { color = 'rgba(255,224,154,0.34)'; radius = 94; }
  else if (run.frenzy.active > 0) { color = 'rgba(246,189,85,0.32)'; radius = 82; }
  else if (run.rush.active > 0) { color = 'rgba(216,70,61,0.32)'; radius = 74; }
  else if (run.soar.active > 0) { color = 'rgba(239,143,158,0.3)'; radius = 72; }
  else if (run.power.golden > 0) { color = 'rgba(246,189,85,0.2)'; radius = 62; }
  if (!color) return;
  const gradient = ctx.createRadialGradient(bird.x, bird.y + 18, 8, bird.x, bird.y + 18, radius + Math.sin(clock * 6) * 5);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,224,154,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(bird.x - radius - 20, bird.y - radius - 20, radius * 2 + 40, radius * 2 + 40);
}

function tail(ctx, bird, clock) {
  const colors = ['#8d3529', '#b85434', '#cf6a32', '#e89b62'];
  ctx.save();
  ctx.translate(bird.x - 16, bird.y + 6);
  ctx.rotate(bird.lean * 0.35);
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate(-0.62 + i * 0.31 + Math.sin(clock * 4 + i) * 0.03);
    featherShape(ctx, 52 - i * 2, colors[i % colors.length], 'rgba(40,20,20,0.45)');
    ctx.restore();
  }
  ctx.restore();
}

function birdFeet(ctx, bird) {
  const stride = Math.sin(bird.stride) * 5;
  strokeLine(ctx, bird.x - 10, bird.y + 32, bird.x - 14 - stride, bird.groundY + 4, '#d88b3e', 5);
  strokeLine(ctx, bird.x + 10, bird.y + 32, bird.x + 14 + stride, bird.groundY + 4, '#d88b3e', 5);
  strokeLine(ctx, bird.x - 22 - stride, bird.groundY + 4, bird.x - 6 - stride, bird.groundY + 4, '#d88b3e', 4);
  strokeLine(ctx, bird.x + 6 + stride, bird.groundY + 4, bird.x + 22 + stride, bird.groundY + 4, '#d88b3e', 4);
}

export function drawTurkey(ctx, bird, run, clock) {
  const blink = bird.grace > 0 && Math.floor(clock * 16) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.48;
  const scale = 1 + Math.sin(bird.bob) * 0.018;
  ellipse(ctx, bird.x, bird.groundY + 8, 40 - run.soar.lift * 0.08, 9, 'rgba(18,10,16,0.34)');
  turkeyAura(ctx, bird, run, clock);
  if (bird.dodge > 0 || bird.burstLeft > 0 || run.rush.active > 0) {
    for (let i = 0; i < 5; i += 1) {
      strokeLine(ctx, bird.x - 54 - i * 16, bird.y + 8 + i * 5, bird.x - 18 - i * 9, bird.y + 8 + i * 5, 'rgba(255,243,214,0.28)', 3);
    }
  }

  ctx.save();
  ctx.translate(bird.x, bird.y + Math.sin(bird.bob) * 2);
  ctx.rotate(bird.lean * 0.3);
  ctx.scale(scale, scale);
  tail(ctx, bird, clock);
  ellipse(ctx, 0, 12, 37, 41, HUES.feather, '#6e3227', 3);
  ellipse(ctx, 10, 18, 22, 27, '#d77a4a');
  const flap = Math.sin(bird.wing) * 0.35;
  ctx.save();
  ctx.translate(-16, 8);
  ctx.rotate(-flap);
  ellipse(ctx, 0, 0, 13, 27, '#9c4932', '#6e3227', 2);
  ctx.restore();
  ctx.save();
  ctx.translate(18, 8);
  ctx.rotate(flap);
  ellipse(ctx, 0, 0, 11, 23, '#c8643c', '#6e3227', 2);
  ctx.restore();
  circle(ctx, 14, -28, 20, '#d97647', '#6e3227', 3);
  circle(ctx, 30, -32, 8, HUES.cream, '#6e3227', 2);
  circle(ctx, 32, -32, 2.5, HUES.ink);
  ctx.beginPath();
  ctx.moveTo(38, -30);
  ctx.lineTo(52, -26);
  ctx.lineTo(38, -22);
  ctx.closePath();
  ctx.fillStyle = HUES.gold;
  ctx.fill();
  strokeLine(ctx, 15, -46, 19, -58, '#d85a55', 5);
  strokeLine(ctx, 19, -58, 28, -54, '#d85a55', 4);
  ctx.restore();
  birdFeet(ctx, bird);

  if (bird.guard > 0) {
    ctx.save();
    ctx.translate(bird.x, bird.y + 8);
    ctx.rotate(clock * 0.8);
    ctx.strokeStyle = 'rgba(228,169,78,0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 52 + Math.sin(clock * 5) * 3, 0.2, 2.5);
    ctx.arc(0, 0, 52 + Math.sin(clock * 5) * 3, 3.3, 5.7);
    ctx.stroke();
    ctx.restore();
  }
  if (bird.veiled) {
    circle(ctx, bird.x, bird.y, 56 + Math.sin(clock * 6) * 3, 'rgba(200,226,180,0.08)', 'rgba(200,226,180,0.4)', 3);
    leaf(ctx, bird.x - 36, bird.y - 42, 12, clock, '#a9b56d');
    leaf(ctx, bird.x + 40, bird.y + 24, 10, -clock * 0.8, '#a9b56d');
  }
  if (run.cackle.active > 0) {
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(-clock * 2.4);
    star(ctx, 0, 0, 60, 4, 'rgba(255,224,154,0.18)');
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function sightCone(ctx, farmer, run) {
  if (farmer.sight < 0.05) return;
  const length = 300 * farmer.sight;
  const gradient = ctx.createLinearGradient(farmer.x, farmer.y, farmer.x + length, farmer.y);
  gradient.addColorStop(0, `rgba(239,106,94,${0.2 * farmer.sight})`);
  gradient.addColorStop(1, 'rgba(239,106,94,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(farmer.x + 20, farmer.y - 14);
  ctx.lineTo(farmer.x + length, farmer.y - 108);
  ctx.lineTo(farmer.x + length, farmer.y + 108);
  ctx.lineTo(farmer.x + 20, farmer.y + 14);
  ctx.closePath();
  ctx.fill();
}

export function drawFarmer(ctx, farmer, run, clock) {
  ellipse(ctx, farmer.x, farmer.y + 48, 40, 10, 'rgba(18,10,16,0.32)');
  sightCone(ctx, farmer, run);
  const bob = Math.sin(farmer.stride) * 3;
  ctx.save();
  ctx.translate(farmer.x, farmer.y + bob);
  const walking = farmer.state === 'chase' || farmer.state === 'search' || farmer.state === 'patrol';
  const step = walking ? Math.sin(farmer.stride) * 12 : 0;
  strokeLine(ctx, -8, 26, -12 - step, 60, HUES.farmerDark, 10);
  strokeLine(ctx, 10, 26, 14 + step, 60, HUES.farmerDark, 10);
  roundRect(ctx, -28, -10, 56, 52, 12);
  ctx.fillStyle = HUES.denim;
  ctx.fill();
  ctx.strokeStyle = HUES.farmerDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRect(ctx, -30, -20, 60, 24, 8);
  ctx.fillStyle = '#b45d3b';
  ctx.fill();
  strokeLine(ctx, -34, -8, -50 - step * 0.4, 24, HUES.skin, 9);
  strokeLine(ctx, 34, -8, 52 + step * 0.4, 16, HUES.skin, 9);
  circle(ctx, 0, -42, 24, HUES.skin, '#8c6149', 3);
  ellipse(ctx, 0, -52, 42, 8, '#8e6036', '#5b3c2a', 3);
  roundRect(ctx, -24, -84, 48, 32, 8);
  ctx.fillStyle = '#a87045';
  ctx.fill();
  ctx.strokeStyle = '#5b3c2a';
  ctx.stroke();
  circle(ctx, -9, -41, 2.6, HUES.ink);
  circle(ctx, 9, -41, 2.6, HUES.ink);
  ctx.restore();

  const net = farmer.net;
  if (net > 0.02) {
    ctx.save();
    ctx.translate(farmer.x + 42, farmer.y - 8);
    ctx.rotate(-0.8 + net * 1.5);
    strokeLine(ctx, 0, 0, 58, -18, '#8a6644', 6);
    ctx.strokeStyle = 'rgba(220,207,180,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(66, -20, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(48, -30);
    ctx.lineTo(84, -10);
    ctx.moveTo(48, -10);
    ctx.lineTo(84, -30);
    ctx.stroke();
    ctx.restore();
  }
  if (farmer.alert > 0.45 || farmer.lunge > 0) {
    glowLabel(ctx, '!', farmer.x, farmer.y - 112 - Math.sin(clock * 8) * 4, 38, HUES.bad, 'center', 14);
  }
  if (farmer.stun > 0) {
    for (let i = 0; i < 3; i += 1) {
      const angle = clock * 3 + i * 2.1;
      star(ctx, farmer.x + Math.cos(angle) * 34, farmer.y - 88 + Math.sin(angle) * 10, 7, 5, HUES.goldLight);
    }
  }
  if (farmer.confuse > 0) {
    ctx.strokeStyle = 'rgba(255,224,154,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(farmer.x, farmer.y - 92, 28, clock * 4, clock * 4 + 4.4);
    ctx.stroke();
  }
}

export function drawDecoys(ctx, run, clock) {
  for (const decoy of run.decoys) {
    const alpha = Math.min(1, decoy.life);
    ctx.save();
    ctx.globalAlpha = alpha * 0.82;
    const bob = Math.sin(decoy.phase) * 4;
    ellipse(ctx, decoy.x, decoy.y + 12, 28, 8, 'rgba(18,10,16,0.26)');
    ellipse(ctx, decoy.x, decoy.y + bob, 25, 30, '#9c4932', '#6e3227', 2);
    circle(ctx, decoy.x + 12, decoy.y - 20 + bob, 13, '#d97647', '#6e3227', 2);
    ctx.beginPath();
    ctx.moveTo(decoy.x + 24, decoy.y - 18 + bob);
    ctx.lineTo(decoy.x + 36, decoy.y - 15 + bob);
    ctx.lineTo(decoy.x + 24, decoy.y - 12 + bob);
    ctx.closePath();
    ctx.fillStyle = HUES.gold;
    ctx.fill();
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.translate(decoy.x - 12, decoy.y + 4 + bob);
      ctx.rotate(-0.5 + i * 0.5);
      featherShape(ctx, 22, '#8d4a32');
      ctx.restore();
    }
    ctx.restore();
  }
}
