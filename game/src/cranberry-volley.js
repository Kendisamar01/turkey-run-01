import { HUES, SPECS, clamp } from './config.js';
import { label, meterBar, panel } from './render/draw-utils.js';

const FULL = 100;
const TINT = '#cf4d63';
const GLOW = '#ff8b9b';

const blank = () => ({
  charge: 0,
  active: 0,
  cooldown: 0,
  uses: 0,
  shots: 0,
  hits: 0,
  peak: 0,
  bonus: 0,
  settled: false,
  pulse: 0,
  timer: 0,
  nextShot: 0,
  pods: []
});

export function createVolley() {
  return blank();
}

export function resetVolley(volley) {
  Object.assign(volley, blank());
}

export function fillVolley(volley) {
  volley.charge = FULL;
  volley.cooldown = 0;
  volley.pulse = 1;
}

export function feedVolley(volley, amount, sound) {
  if (amount <= 0 || volley.active > 0) return;
  const before = volley.charge;
  volley.charge = clamp(volley.charge + amount, 0, FULL);
  if (before < FULL && volley.charge >= FULL) {
    volley.pulse = 1;
    sound?.cue('meter');
  }
}

function ignite(volley, run, sound) {
  if (volley.charge < FULL || volley.active > 0 || volley.cooldown > 0) return false;
  volley.charge = 0;
  volley.active = SPECS.volleyTime;
  volley.cooldown = SPECS.volleyCooldown;
  volley.uses += 1;
  volley.peak = Math.max(volley.peak, volley.hits);
  volley.pulse = 1;
  volley.timer = 0;
  volley.nextShot = 0;
  run.bird.grace = Math.max(run.bird.grace, 0.5);
  run.farmer.confused = Math.max(run.farmer.confused, 0.8);
  run.spotted = Math.max(0, run.spotted - 0.5);
  run.score += 780 + run.streak.count * 70;
  run.particles.burst(18, run.bird.x + 30, run.bird.y, 'spark', [GLOW, TINT, HUES.berryLight]);
  run.shake = Math.max(run.shake, 0.8);
  run.flash = Math.max(run.flash, 0.22);
  run.tutorial.used.volley = true;
  run.banner = { title: 'CRANBERRY VOLLEY!', note: 'Auto-fire at hazards ahead', tint: GLOW, left: 1.7, span: 1.7, age: 0 };
  sound?.cue('volley');
  return true;
}

function findTarget(run) {
  let target = null;
  let best = Infinity;
  for (const prop of run.props) {
    if (prop.smashed || prop.kind === 'hay' || prop.kind === 'barrel' || prop.kind === 'corn' || prop.kind === 'golden') continue;
    const ahead = prop.x - run.bird.x;
    if (ahead < 20 || ahead > SPECS.volleyReach) continue;
    if (Math.abs(prop.y - run.bird.y) > SPECS.volleyBand) continue;
    if (ahead < best) {
      best = ahead;
      target = prop;
    }
  }
  return target;
}

function fire(volley, run, sound) {
  const target = findTarget(run);
  const startX = run.bird.x + 34;
  const startY = run.bird.y - 26;
  const pod = {
    x: startX,
    y: startY,
    fromX: startX,
    fromY: startY,
    toX: target ? target.x : startX + SPECS.volleyReach,
    toY: target ? target.y : startY - 40,
    target,
    life: 0.42,
    span: 0.42,
    spin: 0
  };
  volley.pods.push(pod);
  volley.shots += 1;
  sound?.cue('volleyShot');
}

function land(volley, pod, run, sound) {
  volley.hits += 1;
  volley.peak = Math.max(volley.peak, volley.hits);
  if (pod.target && !pod.target.smashed) {
    pod.target.smashed = true;
    pod.target.flash = 1;
    run.smashes += 1;
  }
  const reward = 420 + volley.hits * 105;
  run.score += reward;
  run.popups.push({ text: `VOLLEY +${reward}`, tint: GLOW, x: pod.toX, y: pod.toY - 20, life: 0.72, span: 0.72 });
  run.particles.burst(12, pod.toX, pod.toY, 'spark', [GLOW, TINT, HUES.cream]);
  run.particles.ring(pod.toX, pod.toY, GLOW, 10);
  run.shake = Math.max(run.shake, 0.35);
  sound?.cue('volleyHit');
}

export function advanceVolley(run, volley, controls, dt, sound) {
  if (run.screen !== 'play') return;
  volley.cooldown = Math.max(0, volley.cooldown - dt);
  volley.pulse = Math.max(0, volley.pulse - dt * 1.7);
  if (controls.take('volley')) ignite(volley, run, sound);

  if (volley.active <= 0) {
    volley.pods.length = 0;
    return;
  }

  const wasActive = volley.active;
  volley.active = Math.max(0, volley.active - dt);
  volley.timer += dt;
  if (volley.timer >= volley.nextShot) {
    fire(volley, run, sound);
    volley.nextShot = volley.timer + SPECS.volleyShotGap;
  }

  for (let index = volley.pods.length - 1; index >= 0; index -= 1) {
    const pod = volley.pods[index];
    pod.life -= dt;
    pod.spin += dt * 18;
    if (pod.life <= 0) {
      land(volley, pod, run, sound);
      volley.pods.splice(index, 1);
    }
  }

  if (wasActive > 0 && volley.active <= 0) {
    run.banner = { title: 'VOLLEY SPENT', note: `${volley.hits} berries landed`, tint: TINT, left: 1.1, span: 1.1, age: 0 };
    volley.peak = Math.max(volley.peak, volley.hits);
    sound?.cue('volleyEnd');
  }
}

export function settleVolley(volley, run) {
  if (volley.settled) return 0;
  volley.settled = true;
  volley.bonus = volley.uses * 860 + volley.peak * 240;
  run.score += volley.bonus;
  run.popups.push({ text: `VOLLEY BONUS +${volley.bonus}`, tint: GLOW, x: 640, y: 405, life: 1.4, span: 1.4 });
  return volley.bonus;
}

export function stageVolley(volley, run, shot) {
  Object.assign(volley, blank());
  if (shot === 'title') {
    volley.charge = FULL;
    return;
  }
  if (run.screen === 'end') {
    volley.uses = 2;
    volley.peak = 6;
    volley.bonus = 3040;
    volley.settled = true;
    return;
  }
  if (run.scene.id === 'kitchen') {
    volley.charge = 44;
    volley.active = 2.6;
    volley.cooldown = 1.6;
    volley.uses = 2;
    volley.hits = 5;
    volley.peak = 7;
    volley.timer = 0.1;
    for (let index = 0; index < 4; index += 1) {
      const span = 0.42;
      volley.pods.push({
        x: run.bird.x + 40 + index * 70,
        y: run.bird.y - 26 - index * 8,
        fromX: run.bird.x + 34,
        fromY: run.bird.y - 26,
        toX: run.bird.x + 200 + index * 84,
        toY: run.bird.y - 10 - index * 12,
        target: null,
        life: span - index * 0.06,
        span,
        spin: index
      });
    }
    return;
  }
  volley.charge = FULL;
  volley.uses = 1;
  volley.hits = 3;
}

export function volleySnapshot(volley) {
  return {
    charge: Math.floor(volley.charge),
    active: Number(volley.active.toFixed(2)),
    cooldown: Number(volley.cooldown.toFixed(2)),
    uses: volley.uses,
    shots: volley.shots,
    hits: volley.hits,
    peak: volley.peak,
    bonus: volley.bonus,
    ready: volley.charge >= FULL && volley.active <= 0 && volley.cooldown <= 0
  };
}

export function drawVolleyWorld(ctx, run, volley, clock) {
  if (volley.active <= 0 && volley.pods.length === 0 && volley.charge < FULL) return;
  ctx.save();
  for (const pod of volley.pods) {
    const progress = 1 - Math.max(0, pod.life / pod.span);
    const x = pod.fromX + (pod.toX - pod.fromX) * progress;
    const y = pod.fromY + (pod.toY - pod.fromY) * progress - Math.sin(progress * Math.PI) * 46;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pod.spin);
    ctx.shadowBlur = 14;
    ctx.shadowColor = GLOW;
    ctx.fillStyle = TINT;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GLOW;
    ctx.beginPath();
    ctx.arc(-2, -3, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (volley.active > 0) {
    ctx.globalAlpha = 0.24 + Math.sin(clock * 11) * 0.07;
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(run.bird.x + 40, run.bird.y - 26);
    ctx.lineTo(run.bird.x + SPECS.volleyReach * 0.7, run.bird.y - 90);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawVolleyHud(ctx, volley, x, y, w) {
  panel(ctx, x, y, w, 52, 'rgba(26,16,24,.78)', volley.charge >= FULL ? TINT : 'rgba(207,77,99,.24)', 11);
  label(ctx, 'CRANBERRY VOLLEY · Z', x + 12, y + 19, 12, HUES.cream, 'left', true);
  meterBar(ctx, x + 12, y + 29, w - 24, 9, volley.charge / FULL, TINT, 'rgba(255,255,255,.1)');
}
