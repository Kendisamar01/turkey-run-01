import { HUES, SPECS, clamp } from './config.js';
import { label, meterBar, panel } from './render/draw-utils.js';

const FULL = 100;
const TINT = HUES.rally;
const GLOW = HUES.rallyLight;
const RESCUE_KINDS = new Set(['knife', 'pan', 'oven', 'steam', 'roller', 'pie', 'rake']);

const blank = () => ({
  charge: 0,
  active: 0,
  cooldown: 0,
  uses: 0,
  rescued: 0,
  streak: 0,
  peak: 0,
  bonus: 0,
  settled: false,
  pulse: 0,
  timer: 0,
  nextBird: 0,
  nextRescue: 0,
  phase: 0,
  birds: [],
  seen: { corn: 0, dodge: 0, smash: 0, sneak: 0 }
});

export function createRally() {
  return blank();
}

export function resetRally(rally, run) {
  Object.assign(rally, blank());
  rally.seen = {
    corn: run.corns,
    dodge: run.dodges,
    smash: run.smashes,
    sneak: run.sneaks
  };
}

export function fillRally(rally) {
  rally.charge = FULL;
  rally.cooldown = 0;
  rally.pulse = 1;
}

export function feedRally(rally, amount, sound) {
  if (amount <= 0 || rally.active > 0) return;
  const before = rally.charge;
  rally.charge = clamp(rally.charge + amount, 0, FULL);
  if (before < FULL && rally.charge >= FULL) {
    rally.pulse = 1;
    sound?.cue('meter');
  }
}

function observe(rally, run, sound) {
  const corn = Math.max(0, run.corns - rally.seen.corn) * 14;
  const dodge = Math.max(0, run.dodges - rally.seen.dodge) * 16;
  const smash = Math.max(0, run.smashes - rally.seen.smash) * 17;
  const sneak = Math.max(0, run.sneaks - rally.seen.sneak) * 19;
  rally.seen.corn = run.corns;
  rally.seen.dodge = run.dodges;
  rally.seen.smash = run.smashes;
  rally.seen.sneak = run.sneaks;
  feedRally(rally, corn + dodge + smash + sneak, sound);
}

function makeBird(rally, run, index) {
  const side = index % 2 ? 1 : -1;
  return {
    x: run.bird.x - 52 - Math.floor(index / 2) * 58,
    y: run.bird.y + side * (24 + (index % 3) * 16),
    phase: rally.phase + index * 1.7,
    life: 1.1,
    span: 1.1
  };
}

function ignite(rally, run, sound) {
  if (rally.charge < FULL || rally.active > 0 || rally.cooldown > 0) return false;
  rally.charge = 0;
  rally.active = SPECS.rallyTime;
  rally.cooldown = SPECS.rallyCooldown;
  rally.uses += 1;
  rally.streak = 0;
  rally.pulse = 1;
  rally.timer = 0;
  rally.nextBird = 0;
  rally.nextRescue = 0;
  rally.birds.length = 0;
  run.bird.grace = Math.max(run.bird.grace, 1.35);
  run.farmer.stun = Math.max(run.farmer.stun, 1.8);
  run.farmer.confused = Math.max(run.farmer.confused, SPECS.rallyTime * 0.68);
  run.spotted = 0;
  run.score += 1800 + run.streak.count * 120;
  run.particles.burst(34, run.bird.x, run.bird.y, 'spark', [GLOW, TINT, HUES.goldLight]);
  run.particles.ring(run.bird.x, run.bird.y, GLOW, 24);
  run.shake = Math.max(run.shake, 1.15);
  run.flash = Math.max(run.flash, 0.34);
  run.tutorial.used.rally = true;
  run.banner = { title: 'GOBBLE RALLY!', note: 'Convoy rescue · 2.8x points', tint: GLOW, left: 2.1, span: 2.1, age: 0 };
  sound?.cue('rally');
  return true;
}

function rescue(rally, run, sound) {
  let target = null;
  let nearest = Infinity;
  for (const prop of run.props) {
    if (prop.smashed || !RESCUE_KINDS.has(prop.kind)) continue;
    const ahead = prop.x - run.bird.x;
    if (ahead < 20 || ahead > SPECS.rallyReach) continue;
    if (Math.abs(prop.y - run.bird.y) > SPECS.rallyBand) continue;
    if (ahead < nearest) {
      nearest = ahead;
      target = prop;
    }
  }
  if (!target) return;
  target.smashed = true;
  target.flash = 1;
  run.smashes += 1;
  rally.rescued += 1;
  rally.streak = Math.min(24, rally.streak + 1);
  rally.peak = Math.max(rally.peak, rally.streak);
  const reward = 460 + rally.streak * 95;
  run.score += reward;
  run.popups.push({ text: `RESCUE x${rally.streak} +${reward}`, tint: GLOW, x: target.x, y: target.y - 24, life: 0.82, span: 0.82 });
  run.particles.burst(14, target.x, target.y, 'spark', [GLOW, TINT, HUES.cream]);
  run.particles.ring(target.x, target.y, GLOW, 12);
  run.shake = Math.max(run.shake, 0.42);
  sound?.cue('rallyHit');
}

function finish(rally, run, sound) {
  const reward = 1200 + rally.rescued * 210 + rally.streak * 130;
  run.score += reward;
  run.popups.push({ text: `RALLY BANKED +${reward}`, tint: GLOW, x: run.bird.x, y: run.bird.y - 72, life: 1.2, span: 1.2 });
  run.banner = { title: 'RALLY BANKED', note: `${rally.rescued} hazards rescued`, tint: GLOW, left: 1.5, span: 1.5, age: 0 };
  sound?.cue('rallyEnd');
}

export function advanceRally(rally, run, controls, dt, sound) {
  if (run.screen !== 'play') return;
  rally.cooldown = Math.max(0, rally.cooldown - dt);
  rally.pulse = Math.max(0, rally.pulse - dt * 1.5);
  rally.phase += dt * 5;
  observe(rally, run, sound);
  if (controls.take('rally')) ignite(rally, run, sound);

  for (const bird of rally.birds) bird.life -= dt;
  rally.birds = rally.birds.filter((bird) => bird.life > 0);
  if (rally.active <= 0) return;

  const wasActive = rally.active;
  rally.active = Math.max(0, rally.active - dt);
  rally.timer += dt;
  run.score += Math.round((1450 + rally.streak * 110) * dt);
  run.bird.grace = Math.max(run.bird.grace, 0.42);
  run.farmer.stun = Math.max(run.farmer.stun, 0.22);
  run.farmer.confused = Math.max(run.farmer.confused, 0.4);
  run.spotted = Math.max(0, run.spotted - dt * 0.75);

  if (rally.timer >= rally.nextBird) {
    rally.birds.push(makeBird(rally, run, rally.uses + rally.birds.length));
    if (rally.birds.length > 7) rally.birds.splice(0, rally.birds.length - 7);
    rally.nextBird = rally.timer + SPECS.rallyBirdGap;
  }
  if (rally.timer >= rally.nextRescue) {
    rescue(rally, run, sound);
    rally.nextRescue = rally.timer + SPECS.rallyRescueGap;
  }

  if (wasActive > 0 && rally.active <= 0) finish(rally, run, sound);
}

export function settleRally(rally, run) {
  if (rally.settled) return 0;
  rally.settled = true;
  rally.bonus = rally.uses * 1900 + rally.peak * 260 + rally.rescued * 120;
  run.score += rally.bonus;
  run.popups.push({ text: `RALLY BONUS +${rally.bonus}`, tint: GLOW, x: 640, y: 468, life: 1.4, span: 1.4 });
  return rally.bonus;
}

export function stageRally(rally, run, shot) {
  Object.assign(rally, blank());
  if (shot === 'title') {
    rally.charge = FULL;
    rally.pulse = 1;
    return;
  }
  if (run.screen === 'end') {
    rally.uses = run.result === 'escaped' ? 3 : 2;
    rally.peak = run.result === 'escaped' ? 12 : 8;
    rally.rescued = run.result === 'escaped' ? 18 : 11;
    rally.bonus = run.result === 'escaped' ? 9780 : 6120;
    rally.settled = true;
    return;
  }
  if (run.scene.id === 'kitchen') {
    rally.charge = 47;
    rally.active = 2.4;
    rally.cooldown = 1.6;
    rally.uses = 2;
    rally.rescued = 7;
    rally.streak = 5;
    rally.peak = 8;
    for (let index = 0; index < 6; index += 1) {
      rally.birds.push({
        x: run.bird.x - 58 - index * 26,
        y: run.bird.y + (index % 2 ? 1 : -1) * (26 + (index % 3) * 12),
        phase: index * 1.4,
        life: 1.1,
        span: 1.1
      });
    }
    run.tutorial.used.rally = true;
    return;
  }
  rally.charge = FULL;
  rally.uses = 1;
  rally.rescued = 3;
  rally.pulse = 1;
}

export function rallySnapshot(rally) {
  return {
    charge: Math.floor(rally.charge),
    active: Number(rally.active.toFixed(2)),
    cooldown: Number(rally.cooldown.toFixed(2)),
    uses: rally.uses,
    rescued: rally.rescued,
    streak: rally.streak,
    peak: rally.peak,
    bonus: rally.bonus,
    ready: rally.charge >= FULL && rally.active <= 0 && rally.cooldown <= 0
  };
}

export function drawRallyWorld(ctx, run, rally, clock) {
  if (rally.active <= 0 && rally.birds.length === 0 && rally.charge < FULL) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  if (rally.active > 0) {
    const pulse = 1 + Math.sin(clock * 8) * 0.08;
    const gradient = ctx.createRadialGradient(run.bird.x, run.bird.y, 20, run.bird.x, run.bird.y, SPECS.rallyReach * 0.62 * pulse);
    gradient.addColorStop(0, 'rgba(226,251,255,.2)');
    gradient.addColorStop(0.6, 'rgba(159,217,223,.09)');
    gradient.addColorStop(1, 'rgba(159,217,223,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(run.bird.x, run.bird.y, SPECS.rallyReach * 0.62 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = GLOW;
    ctx.globalAlpha = 0.32 + Math.sin(clock * 10) * 0.08;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(run.bird.x - 70, run.bird.y, 180, 88, 0, 0.3, 2.8);
    ctx.stroke();
  }
  for (const bird of rally.birds) {
    const age = 1 - Math.max(0, bird.life / bird.span);
    const flap = Math.sin(clock * 12 + bird.phase) * 7;
    ctx.save();
    ctx.translate(bird.x - age * 26, bird.y + Math.sin(clock * 4 + bird.phase) * 5);
    ctx.globalAlpha = Math.max(0, 1 - age) * 0.7;
    ctx.fillStyle = GLOW;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 12, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = TINT;
    ctx.beginPath();
    ctx.ellipse(-6, flap - 6, 13, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(8, -flap - 5, 12, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = HUES.pumpkin;
    ctx.beginPath();
    ctx.moveTo(15, -2);
    ctx.lineTo(26, 1);
    ctx.lineTo(15, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawRallyHud(ctx, rally, x, y, width) {
  panel(ctx, x, y, width, 56, 'rgba(26,16,24,.78)', rally.charge >= FULL ? TINT : 'rgba(159,217,223,.24)', 12);
  label(ctx, 'GOBBLE RALLY · U', x + 14, y + 18, 13, rally.charge >= FULL ? GLOW : HUES.creamDim, 'left', true);
  meterBar(ctx, x + 14, y + 29, width - 28, 12, rally.charge / FULL, GLOW, 'rgba(255,255,255,.1)');
}
