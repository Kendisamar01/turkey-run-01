import { HUES, SPECS, clamp } from './config.js';
import { label, meterBar, panel } from './render/draw-utils.js';

const FULL = 100;
const TINT = '#e8843c';
const GLOW = '#ffc46b';

const blank = () => ({
  charge: 0,
  active: 0,
  cooldown: 0,
  uses: 0,
  sweep: 0,
  streak: 0,
  peak: 0,
  bonus: 0,
  settled: false,
  pulse: 0,
  timer: 0,
  kernels: []
});

export function createHarvestFeast() {
  return blank();
}

export function resetHarvestFeast(feast) {
  Object.assign(feast, blank());
}

export function fillHarvestFeast(feast) {
  feast.charge = FULL;
  feast.cooldown = 0;
  feast.pulse = 1;
}

export function feedHarvestFeast(feast, amount, sound) {
  if (amount <= 0 || feast.active > 0) return;
  const before = feast.charge;
  feast.charge = clamp(feast.charge + amount, 0, FULL);
  if (before < FULL && feast.charge >= FULL) {
    feast.pulse = 1;
    sound?.cue('meter');
  }
}

function ignite(feast, run, sound) {
  if (feast.charge < FULL || feast.active > 0 || feast.cooldown > 0) return false;
  feast.charge = 0;
  feast.active = SPECS.feastTime;
  feast.cooldown = SPECS.feastCooldown;
  feast.uses += 1;
  feast.sweep = 0;
  feast.streak = 0;
  feast.pulse = 1;
  feast.timer = 0;
  run.bird.grace = Math.max(run.bird.grace, 0.7);
  run.farmer.confused = Math.max(run.farmer.confused, SPECS.feastTime * 0.6);
  run.spotted = Math.max(0, run.spotted - 0.7);
  run.score += 1100 + run.streak.count * 95;
  run.particles.burst(26, run.bird.x, run.bird.y, 'leaf', [GLOW, TINT, HUES.goldLight]);
  run.particles.ring(run.bird.x, run.bird.y, GLOW, 22);
  run.shake = Math.max(run.shake, 0.95);
  run.flash = Math.max(run.flash, 0.28);
  run.tutorial.used.feast = true;
  run.banner = { title: 'HARVEST FEAST!', note: 'Auto-gather · bonus multiplier · Y', tint: GLOW, left: 2, span: 2, age: 0 };
  sound?.cue('feast');
  return true;
}

export function advanceHarvestFeast(run, feast, controls, dt, sound) {
  if (run.screen !== 'play') return;
  feast.cooldown = Math.max(0, feast.cooldown - dt);
  feast.pulse = Math.max(0, feast.pulse - dt * 1.6);
  if (controls.take('feast')) ignite(feast, run, sound);

  if (feast.active <= 0) {
    feast.kernels = feast.kernels.filter((kernel) => {
      kernel.life -= dt;
      return kernel.life > 0;
    });
    return;
  }

  const wasActive = feast.active;
  feast.active = Math.max(0, feast.active - dt);
  feast.timer += dt;
  run.score += Math.round(1180 * dt * (1 + Math.min(1.1, feast.streak * 0.09)));
  run.spotted = Math.max(0, run.spotted - dt * 0.3);
  run.farmer.confused = Math.max(run.farmer.confused, 0.35);
  if (Math.random() < dt * 22) {
    feast.kernels.push({
      x: run.bird.x + 18 + Math.random() * SPECS.feastReach,
      y: run.bird.y - 30 + Math.random() * SPECS.feastBand,
      phase: Math.random() * Math.PI * 2,
      life: 0.55,
      span: 0.55
    });
  }
  if (feast.kernels.length > 24) feast.kernels.splice(0, feast.kernels.length - 24);
  for (const kernel of feast.kernels) kernel.life -= dt;
  feast.kernels = feast.kernels.filter((kernel) => kernel.life > 0);

  if (wasActive > 0 && feast.active <= 0) {
    const reward = 900 + feast.sweep * 210 + feast.peak * 165;
    run.score += reward;
    run.popups.push({ text: `FEAST CLEARED +${reward}`, tint: GLOW, x: run.bird.x, y: run.bird.y - 70, life: 1.2, span: 1.2 });
    run.banner = { title: 'FEAST BANKED', note: `${feast.sweep} gathered`, tint: GLOW, left: 1.4, span: 1.4, age: 0 };
    feast.peak = Math.max(feast.peak, feast.streak);
    sound?.cue('feastEnd');
  }
}

export function countFeastSweep(feast, run, sound, x, y) {
  if (feast.active <= 0) return;
  feast.sweep += 1;
  feast.streak += 1;
  feast.peak = Math.max(feast.peak, feast.streak);
  const reward = 320 + feast.streak * 75;
  run.score += reward;
  run.popups.push({ text: `FEAST x${feast.streak} +${reward}`, tint: GLOW, x, y: y - 24, life: 0.7, span: 0.7 });
  run.particles.burst(8, x, y, 'spark', [GLOW, HUES.goldLight]);
  sound?.cue('feastPick');
}

export function settleHarvestFeast(feast, run) {
  if (feast.settled) return 0;
  feast.settled = true;
  feast.bonus = feast.uses * 1320 + feast.peak * 230;
  run.score += feast.bonus;
  run.popups.push({ text: `FEAST BONUS +${feast.bonus}`, tint: GLOW, x: 640, y: 437, life: 1.4, span: 1.4 });
  return feast.bonus;
}

export function stageHarvestFeast(feast, run, shot) {
  Object.assign(feast, blank());
  if (shot === 'title') {
    feast.charge = FULL;
    return;
  }
  if (run.screen === 'end') {
    feast.uses = 2;
    feast.peak = 8;
    feast.bonus = 3860;
    feast.settled = true;
    return;
  }
  if (run.scene.id === 'kitchen') {
    feast.charge = 35;
    feast.active = 2.5;
    feast.cooldown = 1.8;
    feast.uses = 2;
    feast.sweep = 6;
    feast.streak = 4;
    feast.peak = 8;
    for (let index = 0; index < 12; index += 1) {
      feast.kernels.push({
        x: run.bird.x + 30 + index * 24,
        y: run.bird.y - 34 + Math.sin(index * 1.3) * 42,
        phase: index * 0.6,
        life: 0.5,
        span: 0.5
      });
    }
    run.tutorial.used.feast = true;
    return;
  }
  feast.charge = FULL;
  feast.uses = 1;
  feast.sweep = 4;
}

export function harvestSnapshot(feast) {
  return {
    charge: Math.floor(feast.charge),
    active: Number(feast.active.toFixed(2)),
    cooldown: Number(feast.cooldown.toFixed(2)),
    uses: feast.uses,
    sweep: feast.sweep,
    streak: feast.streak,
    peak: feast.peak,
    bonus: feast.bonus,
    ready: feast.charge >= FULL && feast.active <= 0 && feast.cooldown <= 0
  };
}

export function drawHarvestWorld(ctx, run, feast, clock) {
  if (feast.active <= 0 && feast.kernels.length === 0 && feast.charge < FULL) return;
  ctx.save();
  if (feast.active > 0) {
    ctx.globalCompositeOperation = 'screen';
    const pulse = 1 + Math.sin(clock * 9) * 0.06;
    const gradient = ctx.createRadialGradient(run.bird.x, run.bird.y, 16, run.bird.x, run.bird.y, SPECS.feastReach * 0.8 * pulse);
    gradient.addColorStop(0, 'rgba(255,196,107,.28)');
    gradient.addColorStop(0.55, 'rgba(232,132,60,.12)');
    gradient.addColorStop(1, 'rgba(232,132,60,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(run.bird.x, run.bird.y, SPECS.feastReach * 0.8 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = GLOW;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(run.bird.x + 60, run.bird.y, SPECS.feastReach * 0.62, SPECS.feastBand * 0.66, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const kernel of feast.kernels) {
    const alpha = Math.max(0, kernel.life / kernel.span);
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = HUES.goldLight;
    ctx.save();
    ctx.translate(kernel.x, kernel.y - (1 - alpha) * 42);
    ctx.rotate(kernel.phase + clock * 4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawHarvestHud(ctx, feast, x, y, w) {
  panel(ctx, x, y, w, 52, 'rgba(26,16,24,.78)', feast.charge >= FULL ? TINT : 'rgba(232,132,60,.24)', 11);
  label(ctx, 'HARVEST FEAST · Y', x + 12, y + 19, 12, HUES.cream, 'left', true);
  meterBar(ctx, x + 12, y + 29, w - 24, 9, feast.charge / FULL, TINT, 'rgba(255,255,255,.1)');
}
