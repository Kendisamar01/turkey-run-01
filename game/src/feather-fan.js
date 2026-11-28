import { clamp, HUES, SPECS } from './config.js';
import { commitRecord, setBanner } from './world.js';

const FULL = 100;
const FAN_TINT = '#e89b62';
const GLOW_TINT = '#ffe09a';

function freshSeen(run) {
  return { corn: run.corns, dodge: run.dodges, smash: run.smashes };
}

export function createFeatherFan() {
  return {
    charge: 0,
    active: 0,
    cooldown: 0,
    uses: 0,
    volley: 0,
    peak: 0,
    bonus: 0,
    settled: false,
    seen: freshSeen({ corns: 0, dodges: 0, smashes: 0 }),
    wings: []
  };
}

export function resetFeatherFan(fan, run) {
  fan.charge = 0;
  fan.active = 0;
  fan.cooldown = 0;
  fan.uses = 0;
  fan.volley = 0;
  fan.peak = 0;
  fan.bonus = 0;
  fan.settled = false;
  fan.seen = freshSeen(run);
  fan.wings.length = 0;
}

export function fillFeatherFan(fan) {
  fan.charge = FULL;
  fan.cooldown = 0;
}

function feed(fan, amount, sound) {
  if (fan.active > 0) return;
  const before = fan.charge;
  fan.charge = clamp(fan.charge + amount, 0, FULL);
  if (before < FULL && fan.charge >= FULL && sound) sound.cue('meter');
}

function observeHarvest(fan, run, sound) {
  const seen = fan.seen;
  const corn = Math.max(0, run.corns - seen.corn);
  const dodge = Math.max(0, run.dodges - seen.dodge);
  const smash = Math.max(0, run.smashes - seen.smash);
  if (corn + dodge + smash > 0) {
    feed(fan, corn * 15 + dodge * 17 + smash * 18, sound);
    seen.corn = run.corns;
    seen.dodge = run.dodges;
    seen.smash = run.smashes;
  }
}

function ignite(fan, run, sound) {
  fan.charge = 0;
  fan.active = SPECS.fanTime;
  fan.cooldown = SPECS.fanCooldown;
  fan.uses += 1;
  fan.volley = 0;
  run.bird.grace = Math.max(run.bird.grace, 0.82);
  run.farmer.confuse = Math.max(run.farmer.confuse, 2.35);
  run.spotted = Math.max(0, run.spotted - 0.6);
  run.score += 900 + run.streak.count * 85;
  run.particles.featherBurst(run.bird.x, run.bird.y, 30);
  run.particles.halo(run.bird.x, run.bird.y, FAN_TINT, 52);
  run.particles.streakCloud(run.bird.x - 28, run.bird.y, 14);
  run.shake = Math.max(run.shake, 1.08);
  run.flash = Math.max(run.flash, 0.3);
  run.tutorial.used.fan = true;
  setBanner(run, 'FEATHER FAN!', 'Close calls strike back · 2.2x score', FAN_TINT, 2.1);
  if (sound) sound.cue('fan');
}

export function advanceFeatherFan(fan, run, controls, dt, sound) {
  if (run.screen !== 'play') return;
  fan.cooldown = Math.max(0, fan.cooldown - dt);
  observeHarvest(fan, run, sound);
  if (controls.take('fan') && fan.charge >= FULL && fan.active <= 0 && fan.cooldown <= 0) ignite(fan, run, sound);

  if (fan.active > 0) {
    run.score += Math.round((740 + fan.volley * 115) * dt);
    run.bird.grace = Math.max(run.bird.grace, 0.42);
    run.spotted = Math.max(0, run.spotted - dt * 0.5);
    fan.wings.push({ age: 0, phase: run.clock + fan.uses });
    if (fan.wings.length > 6) fan.wings.shift();
    fan.active = Math.max(0, fan.active - dt);
    if (fan.active === 0) {
      setBanner(run, 'FAN FOLDED', `${fan.volley} feathers turned aside`, FAN_TINT, 1.35);
      if (sound) sound.cue('fanEnd');
    }
  }
  for (let i = fan.wings.length - 1; i >= 0; i -= 1) {
    fan.wings[i].age += dt;
    if (fan.wings[i].age > 0.68) fan.wings.splice(i, 1);
  }
}

export function countFanSmash(fan, run, sound) {
  if (fan.active <= 0) return;
  fan.volley += 1;
  fan.peak = Math.max(fan.peak, fan.volley);
  const reward = 360 + fan.volley * 95;
  run.score += reward;
  run.popups.push({
    text: `FAN ${fan.volley} +${reward}`,
    tint: GLOW_TINT,
    x: run.bird.x + 46,
    y: run.bird.y - 44,
    life: 0.85,
    span: 0.85
  });
  run.particles.smashBurst(run.bird.x + 80, run.bird.y, 12);
  run.shake = Math.max(run.shake, 0.45);
  if (sound) sound.cue('fanHit');
}

export function settleFeatherFan(fan, run) {
  if (fan.settled || run.screen !== 'end') return;
  fan.settled = true;
  fan.bonus = fan.uses * 1150 + fan.peak * 190;
  if (fan.bonus <= 0) return;
  run.score += fan.bonus;
  run.popups.push({
    text: `FAN BONUS +${fan.bonus}`,
    tint: FAN_TINT,
    x: 640,
    y: 372,
    life: 1.5,
    span: 1.5
  });
  commitRecord(run);
}

export function stageFeatherFan(fan, run, shot) {
  resetFeatherFan(fan, run);
  if (!shot) return;
  if (shot === 'kitchen') {
    fan.charge = 42;
    fan.active = 2.2;
    fan.cooldown = 1.4;
    fan.uses = 2;
    fan.volley = 4;
    fan.peak = 7;
    run.tutorial.used.fan = true;
    for (let i = 0; i < 5; i += 1) fan.wings.push({ age: i * 0.12, phase: i * 0.7 });
  } else if (shot === 'farmyard' || shot === 'cover') {
    fan.charge = FULL;
    fan.uses = 1;
    fan.peak = 3;
    run.tutorial.used.fan = true;
  } else if (shot === 'end' || shot === 'escaped' || shot === 'caught') {
    fan.uses = 2;
    fan.peak = 6;
    fan.bonus = 3440;
    fan.settled = true;
  } else if (shot === 'title') {
    fan.charge = FULL;
  }
}

export function featherSnapshot(fan) {
  return {
    charge: Math.floor(fan.charge),
    active: Number(fan.active.toFixed(2)),
    cooldown: Number(fan.cooldown.toFixed(2)),
    uses: fan.uses,
    volley: fan.volley,
    peak: fan.peak,
    bonus: fan.bonus,
    ready: fan.charge >= FULL && fan.active <= 0 && fan.cooldown <= 0
  };
}

export function drawFeatherWorld(ctx, run, fan, clock) {
  if (run.screen === 'title') return;
  const bird = run.bird;

  for (const wing of fan.wings) {
    const progress = wing.age / 0.68;
    const spread = 28 + progress * 86;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.52 * (1 - progress));
    ctx.strokeStyle = FAN_TINT;
    ctx.lineWidth = 4 - progress * 2;
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.ellipse(bird.x + 14, bird.y + 4, spread, spread * 0.42, side * (0.24 + Math.sin(wing.phase + clock * 5) * 0.08), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (fan.active > 0) {
    const beat = Math.sin(clock * 11) * 0.1;
    ctx.save();
    ctx.translate(bird.x + 10, bird.y + 4);
    ctx.scale(1 + beat, 1 + beat);
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 24, -0.12, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232,155,98,0.78)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 17, 0.12, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,224,154,0.46)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 7; i += 1) {
      const angle = clock * 4.3 + (i * Math.PI * 2) / 7;
      const px = bird.x + 10 + Math.cos(angle) * 62;
      const py = bird.y + 4 + Math.sin(angle) * 27;
      ctx.beginPath();
      ctx.ellipse(px, py, 6, 3, angle, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? FAN_TINT : HUES.goldLight;
      ctx.fill();
    }
  } else if (fan.charge >= FULL && fan.cooldown <= 0 && run.screen === 'play') {
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(232,155,98,0.56)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(bird.x + 10, bird.y + 8, 40 + Math.sin(clock * 6) * 4, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
