import { INK } from '../config.js';
import { bloom, dot, label, leaf, oval, plate, polyline, polygon, star } from './draw.js';

function tailFeathers(ctx, bird, clock) {
  const spread = Math.sin(bird.wing * 0.6) * 0.06;
  const feathers = [[-68, -18, 62, INK.rust], [-54, 6, 76, INK.cream], [-28, 22, 58, INK.amber]];
  for (const [dx, dy, size, color] of feathers) {
    ctx.save();
    ctx.translate(bird.x + dx, bird.y + dy + Math.sin(clock * 3 + dx) * 3);
    ctx.rotate(-0.42 + spread + dy * 0.008);
    ctx.fillStyle = color;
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

function birdBody(ctx, bird, clock) {
  ctx.save();
  ctx.translate(bird.x, bird.y - bird.lift * 0.15);
  ctx.rotate(bird.lean * 0.11);
  ctx.scale(1 / bird.squash, bird.squash);
  oval(ctx, -7, 10, 48, 8, 'rgba(74,38,30,0.3)');
  oval(ctx, 2, -2, 43, 36, INK.rust);
  oval(ctx, 12, -6, 29, 24, INK.cream);
  for (let index = 0; index < 3; index += 1) {
    ctx.strokeStyle = 'rgba(129,73,49,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20 + index * 15, -26);
    ctx.quadraticCurveTo(-12 + index * 15, 0, -18 + index * 15, 22);
    ctx.stroke();
  }
  const flap = Math.sin(bird.wing * 2.3) * 13;
  oval(ctx, -12, -14 + flap * 0.3, 20, 10, '#b9784d', -0.4 - flap * 0.01);
  oval(ctx, -10, -16 + flap * 0.4, 13, 6, INK.cream, -0.4);
  const swing = Math.sin(bird.stride) * 5;
  polyline(ctx, [[2, 27], [swing, 45], [-8 + swing, 48]], INK.gold, 4);
  polyline(ctx, [[18, 25], [20 - swing, 43], [12 - swing, 47]], INK.gold, 4);
  ctx.restore();
}

function birdHead(ctx, bird, clock) {
  ctx.save();
  ctx.translate(bird.x + 38, bird.y - 29 - Math.sin(bird.bob * 1.2) * 2 - bird.lift * 0.15);
  ctx.rotate(bird.lean * 0.07);
  oval(ctx, 0, 0, 23, 22, INK.cream, 0.1);
  const snap = bird.burst > 0 ? 1.4 : 1;
  polygon(ctx, [[15 * snap, -3], [43 * snap, 4], [15 * snap, 11]], INK.gold, '#b96f3a', 1.5);
  polygon(ctx, [[12, 4], [27, 2], [24, 12], [12, 12]], INK.berry);
  polygon(ctx, [[27, 3], [31, -12], [35, 3]], INK.berryLight);
  dot(ctx, 7, -8, 3.3, INK.cocoa);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(8, -9, 0.8, 0, Math.PI * 2);
  ctx.stroke();
  oval(ctx, -9, -16 + Math.sin(clock * 3) * 0.6, 7, 9, INK.pepper, -0.3);
  for (let index = 0; index < 3; index += 1) dot(ctx, -12 + index * 3, -18 + index * 2, 1.2, INK.parchment);
  ctx.restore();
}

function drawBird(ctx, run, clock) {
  const bird = run.bird;
  if (bird.shield > 0) bloom(ctx, bird.x, bird.y, 82 + Math.sin(clock * 8) * 6, INK.sky, 0.32);
  if (run.cascade.active > 0) bloom(ctx, bird.x, bird.y, 132 + Math.sin(clock * 9) * 10, INK.syrupLight, 0.24);
  if (bird.hidden) {
    bloom(ctx, bird.x, bird.y, 78, INK.wheat, 0.3);
    for (let index = 0; index < 5; index += 1) {
      leaf(ctx, bird.x - 46 + index * 22, bird.y - 20 + Math.sin(clock * 2 + index) * 5, 13, index % 2 ? INK.wheat : INK.leaf, -0.4 + index * 0.2);
    }
    ctx.save();
    ctx.globalAlpha = 0.44;
  }
  if (bird.mercy > 0 && Math.floor(clock * 18) % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.52;
  }
  tailFeathers(ctx, bird, clock);
  birdBody(ctx, bird, clock);
  birdHead(ctx, bird, clock);
  ctx.globalAlpha = 1;
  if (bird.dodge > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, bird.dodge);
    polyline(ctx, [[bird.x - 90, bird.y - 40], [bird.x - 25, bird.y - 10]], INK.parchment, 5);
    polyline(ctx, [[bird.x - 110, bird.y + 30], [bird.x - 35, bird.y + 12]], INK.faded, 3);
    ctx.restore();
  }
  if (bird.shieldGlow > 0) {
    ctx.save();
    ctx.globalAlpha = bird.shieldGlow;
    ctx.strokeStyle = INK.sky;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, 74 - bird.shieldGlow * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFarmer(ctx, run, clock) {
  const farmer = run.farmer;
  const bob = Math.sin(clock * 9 + farmer.x * 0.01) * 2.6;
  const confused = farmer.confuse > 0;
  const stunned = farmer.stun > 0;
  ctx.save();
  ctx.translate(farmer.x, farmer.y + bob);
  ctx.rotate(farmer.lean * 0.12 + farmer.lunge * -0.12);
  oval(ctx, 0, 45, 42, 10, 'rgba(24,14,18,0.28)');
  polyline(ctx, [[-14, 22], [-20, 52], [-30, 56]], '#4d3a35', 8);
  polyline(ctx, [[15, 22], [22, 52], [32, 56]], '#4d3a35', 8);
  polygon(ctx, [[-26, -22], [24, -22], [32, 32], [-30, 32]], '#6b4137');
  ctx.fillStyle = '#8c5743';
  ctx.fillRect(-27, 0, 58, 7);
  dot(ctx, 0, -40, 24, INK.parchment);
  oval(ctx, 2, -30, 19, 9, '#594036');
  polygon(ctx, [[-28, -52], [0, -78], [27, -50], [22, -46], [0, -64], [-24, -46]], INK.wheat);
  dot(ctx, -8, -42, 2.8, INK.cocoa);
  dot(ctx, 9, -42, 2.8, INK.cocoa);
  if (confused) {
    label(ctx, '?', -8, -70, 22, INK.parchment, 'center', 900);
    label(ctx, '?', 13, -62, 16, INK.parchment, 'center', 900);
  }
  if (stunned) {
    for (let index = 0; index < 3; index += 1) star(ctx, -18 + index * 18, -64 + Math.sin(clock * 5 + index) * 5, 6, INK.parchment, 5);
  }
  polyline(ctx, [[24, -12], [48, 16], [58, 8]], '#8c5743', 7);
  oval(ctx, 62, 6, 15, 11, INK.slate, -0.3);
  polyline(ctx, [[64, 4], [74, -4]], INK.steam, 2);
  polyline(ctx, [[64, 9], [76, 10]], INK.steam, 2);
  if (farmer.net > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.8, farmer.net);
    ctx.strokeStyle = INK.faded;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(82, -8, 34, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let index = -2; index <= 2; index += 1) {
      polyline(ctx, [[82 + index * 12, -38], [82 + index * 12, 22]], 'rgba(255,240,210,0.4)', 1);
    }
    ctx.restore();
  }
  ctx.restore();
  if (run.alert > 0.6 && !confused && !stunned) {
    bloom(ctx, farmer.x + 10, farmer.y - 46, 56, INK.alarm, Math.min(0.5, (run.alert - 0.6) * 0.6));
    label(ctx, '!', farmer.x + 10, farmer.y - 88, 26, INK.alarm, 'center', 900);
  }
}

function drawDecoys(ctx, run, clock) {
  for (const lure of run.decoys) {
    const sway = Math.sin(clock * 5 + lure.sway) * 4;
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.translate(lure.x, lure.y + sway);
    oval(ctx, 0, 0, 26, 18, INK.rust);
    oval(ctx, 9, -3, 15, 12, INK.cream);
    polygon(ctx, [[18, -2], [36, 3], [18, 8]], INK.gold);
    ctx.strokeStyle = INK.parchment;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + Math.sin(clock * 6) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawAuras(ctx, run, clock) {
  if (run.golden > 0) {
    bloom(ctx, run.bird.x, run.bird.y, 116 + Math.sin(clock * 7) * 8, INK.butter, 0.26);
    for (let index = 0; index < 4; index += 1) star(ctx, run.bird.x - 38 + index * 24, run.bird.y - 54 + Math.sin(clock * 4 + index) * 8, 5, INK.parchment, 4);
  }
  if (run.chili.active > 0) {
    bloom(ctx, run.bird.x, run.bird.y, 102, INK.pepper, 0.22);
    polyline(ctx, [[run.bird.x - 70, run.bird.y + 4], [run.bird.x - 130, run.bird.y + 4]], INK.pepper, 5);
  }
  if (run.chili.flare > 0) {
    ctx.save();
    ctx.globalAlpha = run.chili.flare * 0.5;
    ctx.fillStyle = INK.pepper;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.restore();
  }
}

function drawEffects(ctx, fx) {
  for (const wisp of fx.wisps) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, wisp.life / wisp.span) * 0.45;
    dot(ctx, wisp.x, wisp.y, wisp.size, wisp.tint);
    ctx.restore();
  }
  for (const ring of fx.rings) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ring.life / ring.span) * 0.7;
    ctx.strokeStyle = ring.tint;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const fleck of fx.flecks) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, fleck.life / fleck.span);
    ctx.translate(fleck.x, fleck.y);
    ctx.rotate(fleck.spin);
    if (fleck.shape === 'leaf') leaf(ctx, 0, 0, fleck.size, fleck.tint, 0);
    else dot(ctx, 0, 0, fleck.size, fleck.tint);
    ctx.restore();
  }
}

export function paintActors(ctx, run, clock) {
  drawAuras(ctx, run, clock);
  drawDecoys(ctx, run, clock);
  drawFarmer(ctx, run, clock);
  drawBird(ctx, run, clock);
  drawEffects(ctx, run.fx);
  for (const pop of run.pops) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, pop.life * 2);
    label(ctx, pop.text, pop.x, pop.y - (1 - pop.life) * 36, 22, pop.tint, 'center', 900);
    ctx.restore();
  }
}

export function paintTitleBird(ctx, clock) {
  const bird = {
    x: 640 + Math.sin(clock * 1.4) * 26,
    y: 416 + Math.sin(clock * 2.2) * 9,
    wing: clock * 4, bob: clock * 2.8, lean: Math.sin(clock * 1.4) * 0.3,
    squash: 1 + Math.sin(clock * 3) * 0.03, stride: clock * 4,
    hidden: false, burst: 0, dodge: 0, mercy: 0, shield: 0, shieldGlow: 0, lift: 0
  };
  bloom(ctx, bird.x, bird.y + 28, 140, INK.butter, 0.2);
  tailFeathers(ctx, bird, clock);
  birdBody(ctx, bird, clock);
  birdHead(ctx, bird, clock);
  const sample = {
    farmer: { x: 212 + Math.sin(clock * 1.5) * 28, y: 520, lean: Math.sin(clock * 1.5) * 0.3, lunge: 0, net: 0, confuse: 0, stun: 0 },
    alert: 0
  };
  drawFarmer(ctx, sample, clock);
  plate(ctx, 70, 610, 1140, 72, 26, 'rgba(28,17,24,0.75)', 'rgba(255,231,171,0.32)', 2);
  label(ctx, 'ARROWS / WASD  —  RUN      SPACE  —  HIDE      H  —  MOLASSES TIME', 640, 646, 19, INK.parchment, 'center', 700);
}
