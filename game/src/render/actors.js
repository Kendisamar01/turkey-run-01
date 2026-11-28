import { PALETTE } from '../config.js';
import { aura, box, leaflet, shape, sparkle, strokeLine, type } from './draw.js';

function drawTail(ctx, bird, clock) {
  const fan = Math.sin(bird.wing * 0.6) * 0.06;
  const feathers = [
    [-68, -18, 62, 'dark'],
    [-54, 6, 76, 'light'],
    [-28, 22, 58, 'mid']
  ];
  for (const [dx, dy, size, tone] of feathers) {
    ctx.save();
    ctx.translate(bird.x + dx, bird.y + dy + Math.sin(clock * 3 + dx) * 3);
    ctx.rotate(-0.42 + fan + dy * 0.008);
    ctx.fillStyle = tone === 'dark' ? '#a7653e' : tone === 'light' ? PALETTE.plumePale : PALETTE.plume;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-size * 0.7, -size * 0.5, -size, -size * 0.08);
    ctx.quadraticCurveTo(-size * 0.6, size * 0.34, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92,48,32,0.4)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
}

function drawBody(ctx, bird, clock) {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.lean * 0.11);
  ctx.scale(1 / bird.squash, bird.squash);
  ctx.fillStyle = '#7d4a31';
  ctx.beginPath();
  ctx.ellipse(-7, 10, 48, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.plume;
  ctx.beginPath();
  ctx.ellipse(2, -2, 43, 36, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.plumePale;
  ctx.beginPath();
  ctx.ellipse(12, -6, 29, 24, -0.1, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = 'rgba(129,73,49,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20 + i * 15, -26);
    ctx.quadraticCurveTo(-12 + i * 15, 0, -18 + i * 15, 22);
    ctx.stroke();
  }
  const flap = Math.sin(bird.wing * 2.3) * 13;
  ctx.fillStyle = '#b9784d';
  ctx.beginPath();
  ctx.ellipse(-12, -14 + flap * 0.3, 20, 10, -0.4 - flap * 0.01, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.plumePale;
  ctx.beginPath();
  ctx.ellipse(-10, -16 + flap * 0.4, 13, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  const legSwing = Math.sin(bird.stride) * 5;
  strokeLine(ctx, [[2, 27], [0 + legSwing, 45], [-8 + legSwing, 48]], '#df9446', 4);
  strokeLine(ctx, [[18, 25], [20 - legSwing, 43], [12 - legSwing, 47]], '#df9446', 4);
  ctx.restore();
}

function drawHead(ctx, bird, clock) {
  ctx.save();
  ctx.translate(bird.x + 38, bird.y - 29 - Math.sin(bird.bob * 1.2) * 2);
  ctx.rotate(bird.lean * 0.07);
  ctx.fillStyle = PALETTE.plumePale;
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 22, 0.1, 0, Math.PI * 2);
  ctx.fill();
  const snap = bird.burst > 0 ? 1.4 : 1;
  ctx.fillStyle = PALETTE.honey;
  shape(ctx, [[15 * snap, -3], [43 * snap, 4], [15 * snap, 11]], PALETTE.honey, '#b96f3a', 1.5);
  ctx.fillStyle = PALETTE.berry;
  shape(ctx, [[12, 4], [27, 2], [24, 12], [12, 12]], PALETTE.berry);
  shape(ctx, [[27, 3], [31, -12], [35, 3]], PALETTE.berryPale);
  ctx.fillStyle = '#2a1a1c';
  ctx.beginPath();
  ctx.arc(7, -8, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(8, -9, 0.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#b64e48';
  ctx.beginPath();
  ctx.ellipse(-9, -16 + Math.sin(clock * 3) * 0.6, 7, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.honeyPale;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-12 + i * 3, -18 + i * 2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTurkey(ctx, run, clock) {
  const bird = run.bird;
  if (bird.shield > 0) aura(ctx, bird.x, bird.y, 82 + Math.sin(clock * 8) * 6, PALETTE.frost, 0.32);
  if (bird.hidden) {
    aura(ctx, bird.x, bird.y, 78, PALETTE.straw, 0.3);
    for (let i = 0; i < 5; i += 1) {
      leaflet(ctx, bird.x - 46 + i * 22, bird.y - 20 + Math.sin(clock * 2 + i) * 5, 13, i % 2 ? PALETTE.straw : PALETTE.foliage, -0.4 + i * 0.2);
    }
    ctx.globalAlpha = 0.44;
  }
  if (bird.mercy > 0 && Math.floor(clock * 18) % 2 === 0) ctx.globalAlpha *= 0.52;
  drawTail(ctx, bird, clock);
  drawBody(ctx, bird, clock);
  drawHead(ctx, bird, clock);
  ctx.globalAlpha = 1;
  if (bird.dodge > 0) {
    ctx.globalAlpha = Math.min(0.85, bird.dodge);
    strokeLine(ctx, [[bird.x - 90, bird.y - 40], [bird.x - 25, bird.y - 10]], PALETTE.honeyPale, 5);
    strokeLine(ctx, [[bird.x - 110, bird.y + 30], [bird.x - 35, bird.y + 12]], PALETTE.parchment, 3);
    ctx.globalAlpha = 1;
  }
  if (bird.shieldGlow > 0) {
    ctx.globalAlpha = bird.shieldGlow;
    ctx.strokeStyle = PALETTE.frost;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, 74 - bird.shieldGlow * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawFarmer(ctx, run, clock) {
  const farmer = run.farmer;
  const bob = Math.sin(clock * 9 + farmer.x * 0.01) * 2.6;
  const confused = farmer.confuse > 0;
  const stunned = farmer.stun > 0;
  ctx.save();
  ctx.translate(farmer.x, farmer.y + bob);
  ctx.rotate(farmer.lean * 0.12);
  if (farmer.pounce > 0) ctx.rotate(-0.12);
  ctx.fillStyle = 'rgba(24,14,18,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 45, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  strokeLine(ctx, [[-14, 22], [-20, 52], [-30, 56]], '#4d3a35', 8);
  strokeLine(ctx, [[15, 22], [22, 52], [32, 56]], '#4d3a35', 8);
  ctx.fillStyle = '#6b4137';
  ctx.beginPath();
  ctx.moveTo(-26, -22);
  ctx.lineTo(24, -22);
  ctx.lineTo(32, 32);
  ctx.lineTo(-30, 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c5743';
  ctx.fillRect(-27, 0, 58, 7);
  ctx.fillStyle = PALETTE.honeyPale;
  ctx.beginPath();
  ctx.arc(0, -40, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#594036';
  ctx.beginPath();
  ctx.ellipse(2, -30, 19, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.straw;
  ctx.beginPath();
  ctx.moveTo(-28, -52);
  ctx.quadraticCurveTo(0, -78, 27, -50);
  ctx.lineTo(22, -46);
  ctx.quadraticCurveTo(0, -64, -24, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a1c';
  ctx.beginPath();
  ctx.arc(-8, -42, 2.8, 0, Math.PI * 2);
  ctx.arc(9, -42, 2.8, 0, Math.PI * 2);
  ctx.fill();
  if (confused) {
    ctx.fillStyle = PALETTE.honeyPale;
    type(ctx, '?', -8, -70, 22, PALETTE.honeyPale, 'center', 800);
    type(ctx, '?', 13, -62, 16, PALETTE.honeyPale, 'center', 800);
  }
  if (stunned) {
    ctx.fillStyle = PALETTE.honeyPale;
    for (let i = 0; i < 3; i += 1) sparkle(ctx, -18 + i * 18, -64 + Math.sin(clock * 5 + i) * 5, 6, PALETTE.honeyPale, 5);
  }
  strokeLine(ctx, [[24, -12], [48, 16], [58, 8]], '#8c5743', 7);
  ctx.fillStyle = '#3e5e66';
  ctx.beginPath();
  ctx.ellipse(62, 6, 15, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  strokeLine(ctx, [[64, 4], [74, -4]], '#d8d7c8', 2);
  strokeLine(ctx, [[64, 9], [76, 10]], '#d8d7c8', 2);
  ctx.restore();
  if (run.spotted > 0.6 && !confused && !stunned) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.8, (run.spotted - 0.6) * 0.6);
    aura(ctx, farmer.x + 10, farmer.y - 46, 56, PALETTE.alarm, 0.5);
    ctx.restore();
    type(ctx, '!', farmer.x + 10, farmer.y - 88, 26, PALETTE.alarm, 'center', 900);
  }
}

function drawDecoys(ctx, run, clock) {
  for (const lure of run.decoys) {
    const sway = Math.sin(clock * 5 + lure.sway) * 4;
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.translate(lure.x, lure.y + sway);
    ctx.fillStyle = PALETTE.plume;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.plumePale;
    ctx.beginPath();
    ctx.ellipse(9, -3, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.honey;
    shape(ctx, [[18, -2], [36, 3], [18, 8]], PALETTE.honey);
    ctx.strokeStyle = PALETTE.honeyPale;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + Math.sin(clock * 6) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawAuras(ctx, run, clock) {
  if (run.golden > 0) {
    aura(ctx, run.bird.x, run.bird.y, 116 + Math.sin(clock * 7) * 8, PALETTE.honey, 0.26);
    for (let i = 0; i < 4; i += 1) sparkle(ctx, run.bird.x - 38 + i * 24, run.bird.y - 54 + Math.sin(clock * 4 + i) * 8, 5, PALETTE.honeyPale, 4);
  }
  if (run.chili.active > 0) {
    aura(ctx, run.bird.x, run.bird.y, 102, PALETTE.chili, 0.22);
    strokeLine(ctx, [[run.bird.x - 70, run.bird.y + 4], [run.bird.x - 130, run.bird.y + 4]], PALETTE.chili, 5);
  }
  if (run.chili.flare > 0) {
    ctx.save();
    ctx.globalAlpha = run.chili.flare * 0.5;
    ctx.fillStyle = PALETTE.chili;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.restore();
  }
}

export function paintActors(ctx, run, clock) {
  drawAuras(ctx, run, clock);
  drawDecoys(ctx, run, clock);
  drawFarmer(ctx, run, clock);
  drawTurkey(ctx, run, clock);
  run.fx.paint(ctx);
  for (const pop of run.pops) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, pop.life * 2);
    type(ctx, pop.text, pop.x, pop.y - (1 - pop.life) * 36, 22, pop.tint, 'center', 800);
    ctx.restore();
  }
}

export function paintTitleBird(ctx, clock) {
  const sample = {
    bird: {
      x: 640 + Math.sin(clock * 1.4) * 26,
      y: 416 + Math.sin(clock * 2.2) * 9,
      wing: clock * 4, bob: clock * 2.8, lean: Math.sin(clock * 1.4) * 0.3,
      squash: 1 + Math.sin(clock * 3) * 0.03, stride: clock * 4,
      hidden: false, burst: 0, dodge: 0, mercy: 0, shield: 0, shieldGlow: 0
    },
    golden: 0, chili: { active: 0, flare: 0 },
    pops: [],
    fx: { paint() {} }
  };
  aura(ctx, sample.bird.x, sample.bird.y + 28, 140, PALETTE.honey, 0.2);
  drawTail(ctx, sample.bird, clock);
  drawBody(ctx, sample.bird, clock);
  drawHead(ctx, sample.bird, clock);
  const farmer = { x: 212 + Math.sin(clock * 1.5) * 28, y: 520, lean: Math.sin(clock * 1.5) * 0.3, pounce: 0, confuse: 0, stun: 0 };
  drawFarmer(ctx, { farmer, spotted: 0 }, clock);
  box(ctx, 70, 610, 1140, 72, 26, 'rgba(28,17,24,0.75)', 'rgba(255,231,171,0.32)', 2);
  type(ctx, 'ARROWS / WASD TO RUN   ·   SPACE TO HIDE   ·   H FOR MOLASSES TIME', 640, 646, 19, PALETTE.parchment, 'center', 700);
}
