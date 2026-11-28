import { HUES, SPECS } from './config.js';
import { label, meterBar, panel } from './render/draw-utils.js';

const FULL = 100;
const TINT = '#e89b62';
const GLOW = '#ffe09a';

const blank = () => ({
  charge: 0,
  active: 0,
  cooldown: 0,
  uses: 0,
  volley: 0,
  peak: 0,
  bonus: 0,
  settled: false,
  pulse: 0,
  wings: [],
  seen: { corn: 0, dodge: 0, smash: 0 }
});

export function createFeatherFan() {
  return blank();
}

export function resetFeatherFan(fan, run) {
  Object.assign(fan, blank());
  fan.seen = { corn: run.corns, dodge: run.dodges, smash: run.smashes };
}

export function fillFeatherFan(fan) {
  fan.charge = FULL;
  fan.cooldown = 0;
  fan.pulse = 1;
}

export function feedFeatherFan(fan, amount, sound) {
  if (amount <= 0 || fan.active > 0) return;
  const before = fan.charge;
  fan.charge = Math.min(FULL, fan.charge + amount);
  if (before < FULL && fan.charge >= FULL) {
    fan.pulse = 1;
    sound?.cue('meter');
  }
}

function observe(fan, run, sound) {
  const corn = Math.max(0, run.corns - fan.seen.corn) * 15;
  const dodge = Math.max(0, run.dodges - fan.seen.dodge) * 17;
  const smash = Math.max(0, run.smashes - fan.seen.smash) * 18;
  fan.seen.corn = run.corns;
  fan.seen.dodge = run.dodges;
  fan.seen.smash = run.smashes;
  feedFeatherFan(fan, corn + dodge + smash, sound);
}

function ignite(fan, run, sound) {
  if (fan.charge < FULL || fan.active > 0 || fan.cooldown > 0) return false;
  fan.charge = 0;
  fan.active = SPECS.fanTime;
  fan.cooldown = SPECS.fanCooldown;
  fan.uses += 1;
  fan.volley = 0;
  fan.pulse = 1;
  run.bird.grace = Math.max(run.bird.grace, 0.82);
  run.farmer.confused = Math.max(run.farmer.confused, 2.35);
  run.spotted = Math.max(0, run.spotted - 0.6);
  run.score += 900 + run.streak.count * 85;
  run.particles.burst(30, run.bird.x, run.bird.y, 'leaf', ['#fff0cd', '#e89b62', '#f6bd55']);
  run.particles.ring(run.bird.x, run.bird.y, GLOW, 18);
  run.shake = Math.max(run.shake, 1.08);
  run.flash = Math.max(run.flash, 0.3);
  run.tutorial.used.fan = true;
  run.banner = { title: 'FEATHER FAN!', note: 'Double score · extended smash reach', tint: TINT, left: 1.7, span: 1.7, age: 0 };
  sound?.cue('fan');
  return true;
}

export function advanceFeatherFan(fan, run, controls, dt, sound) {
  if (run.screen !== 'play') return;
  observe(fan, run, sound);
  fan.cooldown = Math.max(0, fan.cooldown - dt);
  fan.pulse = Math.max(0, fan.pulse - dt * 1.6);
  if (controls.take('fan')) ignite(fan, run, sound);

  if (fan.active <= 0) {
    fan.wings = fan.wings.filter((wing) => {
      wing.life -= dt;
      return wing.life > 0;
    });
    return;
  }

  const wasActive = fan.active;
  fan.active = Math.max(0, fan.active - dt);
  run.score += Math.round((740 + fan.volley * 115) * dt);
  run.bird.grace = Math.max(run.bird.grace, 0.42);
  run.spotted = Math.max(0, run.spotted - dt * 0.5);
  fan.wings.push({ x: run.bird.x, y: run.bird.y, life: 0.68, span: 0.68, phase: fan.volley * 0.82 });
  if (fan.wings.length > 6) fan.wings.splice(0, fan.wings.length - 6);
  for (const wing of fan.wings) wing.life -= dt;
  fan.wings = fan.wings.filter((wing) => wing.life > 0);
  if (wasActive > 0 && fan.active <= 0) {
    run.banner = { title: 'FAN FOLDED', note: `${fan.volley} feathers launched`, tint: TINT, left: 1.1, span: 1.1, age: 0 };
    sound?.cue('fanEnd');
  }
}

export function countFanSmash(fan, run, sound) {
  if (fan.active <= 0) return;
  fan.volley += 1;
  fan.peak = Math.max(fan.peak, fan.volley);
  const reward = 360 + fan.volley * 95;
  run.score += reward;
  run.popups.push({ text: `FAN ${fan.volley} +${reward}`, tint: GLOW, x: run.bird.x, y: run.bird.y - 46, life: 0.8, span: 0.8 });
  run.particles.burst(12, run.bird.x + 40, run.bird.y, 'leaf', [GLOW, TINT]);
  run.shake = Math.max(run.shake, 0.45);
  sound?.cue('fanHit');
}

export function settleFeatherFan(fan, run) {
  if (fan.settled) return 0;
  fan.settled = true;
  fan.bonus = fan.uses * 1150 + fan.peak * 190;
  run.score += fan.bonus;
  run.popups.push({ text: `FAN BONUS +${fan.bonus}`, tint: GLOW, x: 640, y: 372, life: 1.4, span: 1.4 });
  return fan.bonus;
}

export function stageFeatherFan(fan, run, shot) {
  Object.assign(fan, blank());
  if (shot === 'title') {
    fan.charge = FULL;
    return;
  }
  if (run.screen === 'end') {
    fan.uses = 2;
    fan.peak = 6;
    fan.bonus = 3440;
    fan.settled = true;
    return;
  }
  if (run.scene.id === 'kitchen') {
    fan.charge = 42;
    fan.active = 2.2;
    fan.cooldown = 1.4;
    fan.uses = 2;
    fan.volley = 4;
    fan.peak = 7;
    for (let index = 0; index < 5; index += 1) {
      fan.wings.push({ x: run.bird.x - index * 34, y: run.bird.y - 10, life: 0.68, span: 0.68, phase: index * 0.7 });
    }
    run.tutorial.used.fan = true;
    return;
  }
  fan.charge = FULL;
  fan.uses = 1;
  fan.volley = 3;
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
  if (fan.active <= 0 && fan.wings.length === 0 && fan.charge < FULL) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const wing of fan.wings) {
    const age = 1 - Math.max(0, wing.life / wing.span);
    ctx.save();
    ctx.translate(wing.x, wing.y + Math.sin(clock * 9 + wing.phase) * 6);
    ctx.rotate(wing.phase + age * 1.3);
    ctx.globalAlpha = Math.max(0, 1 - age) * 0.5;
    ctx.fillStyle = GLOW;
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.ellipse(-22 - index * 20, Math.sin(index + wing.phase) * 12, 28, 8, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  if (fan.active > 0) {
    ctx.globalAlpha = 0.28 + Math.sin(clock * 10) * 0.08;
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(run.bird.x, run.bird.y, 70 + Math.sin(clock * 7) * 6, -2.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFeatherHud(ctx, fan, x, y, w) {
  panel(ctx, x, y, w, 52, 'rgba(26,16,24,.78)', fan.charge >= FULL ? TINT : 'rgba(232,155,98,.24)', 11);
  label(ctx, 'FEATHER FAN · K', x + 12, y + 19, 12, HUES.cream, 'left', true);
  meterBar(ctx, x + 12, y + 29, w - 24, 9, fan.charge / FULL, TINT, 'rgba(255,255,255,.1)');
}
