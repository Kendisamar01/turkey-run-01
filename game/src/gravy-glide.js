import { HUES } from './config.js';
import { label, meterBar, panel } from './render/draw-utils.js';

const FULL = 100;
const RIDE = 4.7;
const LOCK = 0.32;
const TRAIL_LIFE = 0.9;

const blank = () => ({
  charge: 0,
  active: 0,
  lock: 0,
  uses: 0,
  combo: 0,
  peak: 0,
  spark: 0,
  bonus: 0,
  settled: false,
  trail: [],
  seen: { corn: 0, dodge: 0, smash: 0, streak: 0 }
});

export function createGravyGlide() {
  return blank();
}

export function resetGravyGlide(glide, run) {
  Object.assign(glide, blank());
  glide.seen = {
    corn: run.corns,
    dodge: run.dodges,
    smash: run.smashes,
    streak: run.streak.count
  };
}

export function fillGravyGlide(glide) {
  glide.charge = FULL;
  glide.lock = 0;
  glide.spark = 1;
}

function launch(glide, run, sound) {
  if (glide.charge < FULL || glide.active > 0 || glide.lock > 0) return false;
  glide.charge = 0;
  glide.active = RIDE;
  glide.lock = LOCK;
  glide.uses += 1;
  glide.combo = 0;
  glide.spark = 1;
  run.bird.grace = Math.max(run.bird.grace, 0.34);
  run.farmer.confused = Math.max(run.farmer.confused, 0.55);
  run.tutorial.used.glide = true;
  run.particles.ring(run.bird.x, run.bird.y, HUES.gold, 18);
  run.particles.wash(run.bird.x, run.bird.y, HUES.creamDim, 12);
  run.shake = Math.max(run.shake, 0.72);
  run.flash = Math.max(run.flash, 0.22);
  run.banner = { title: 'GRAVY GLIDE!', note: 'Skim the hazards · bank the combo', tint: HUES.gold, left: 1.6, span: 1.6, age: 0 };
  sound?.cue('gravy');
  return true;
}

export function advanceGravyGlide(run, glide, controls, dt, sound) {
  if (run.screen !== 'play') return;
  glide.lock = Math.max(0, glide.lock - dt);
  glide.spark = Math.max(0, glide.spark - dt * 1.8);

  const cornGain = Math.max(0, run.corns - glide.seen.corn) * 14;
  const dodgeGain = Math.max(0, run.dodges - glide.seen.dodge) * 10;
  const smashGain = Math.max(0, run.smashes - glide.seen.smash) * 13;
  const streakGain = Math.max(0, run.streak.count - glide.seen.streak) * 1.8;
  glide.seen.corn = run.corns;
  glide.seen.dodge = run.dodges;
  glide.seen.smash = run.smashes;
  glide.seen.streak = run.streak.count;
  if (glide.active <= 0) glide.charge = Math.min(FULL, glide.charge + dt * 1.6 + cornGain + dodgeGain + smashGain + streakGain);

  if (controls.take('glide')) launch(glide, run, sound);

  if (glide.active <= 0) {
    glide.trail = glide.trail.filter((fleck) => {
      fleck.life -= dt;
      return fleck.life > 0;
    });
    return;
  }

  const wasActive = glide.active;
  glide.active = Math.max(0, glide.active - dt);
  const lift = 1 + Math.min(0.72, glide.combo * 0.055);
  run.score += Math.round(run.speed * dt * 26 * 1.85 * lift);
  run.bird.grace = Math.max(run.bird.grace, 0.34);
  run.farmer.confused = Math.max(run.farmer.confused, 0.55);
  run.spotted = Math.max(0, run.spotted - dt * 0.36);
  glide.trail.push({ x: run.bird.x, y: run.bird.y + 12, life: TRAIL_LIFE, span: TRAIL_LIFE, phase: glide.combo * 0.4 });
  if (glide.trail.length > 30) glide.trail.splice(0, glide.trail.length - 30);
  for (const fleck of glide.trail) fleck.life -= dt;
  glide.trail = glide.trail.filter((fleck) => fleck.life > 0);
  if (wasActive > 0 && glide.active <= 0) {
    run.banner = { title: 'GLIDE LANDED', note: `Combo ${glide.combo} · +${glide.combo * 150}`, tint: HUES.gold, left: 1.2, span: 1.2, age: 0 };
    sound?.cue('gravyEnd');
  }
}

export function countGravyCombo(glide, run) {
  if (glide.active <= 0) return;
  glide.combo += 1;
  glide.peak = Math.max(glide.peak, glide.combo);
  run.popups.push({ text: `GLIDE x${glide.combo}`, tint: HUES.goldLight, x: run.bird.x, y: run.bird.y - 40, life: 0.72, span: 0.72 });
}

export function settleGravyGlide(glide, run) {
  if (glide.settled) return 0;
  glide.settled = true;
  glide.bonus = glide.uses * 980 + glide.peak * 150;
  run.score += glide.bonus;
  run.popups.push({ text: `GLIDE BONUS +${glide.bonus}`, tint: HUES.goldLight, x: 640, y: 332, life: 1.4, span: 1.4 });
  return glide.bonus;
}

export function stageGravyGlide(glide, run, shot) {
  Object.assign(glide, blank());
  if (shot === 'title') {
    glide.charge = FULL;
    return;
  }
  if (run.screen === 'end') {
    glide.uses = 2;
    glide.peak = 8;
    glide.bonus = 3160;
    glide.settled = true;
    return;
  }
  if (run.scene.id === 'kitchen') {
    glide.charge = 38;
    glide.active = 2.4;
    glide.uses = 2;
    glide.combo = 5;
    glide.peak = 8;
    for (let index = 0; index < 18; index += 1) {
      glide.trail.push({ x: run.bird.x - index * 24, y: run.bird.y + 8 + Math.sin(index) * 9, life: TRAIL_LIFE, span: TRAIL_LIFE, phase: index * 0.5 });
    }
    return;
  }
  glide.charge = FULL;
  glide.uses = 1;
}

export function gravySnapshot(glide) {
  return {
    charge: Math.floor(glide.charge),
    active: Number(glide.active.toFixed(2)),
    uses: glide.uses,
    combo: glide.combo,
    peak: glide.peak,
    bonus: glide.bonus,
    ready: glide.charge >= FULL && glide.active <= 0
  };
}

export function drawGravyWorld(ctx, run, glide, clock) {
  if (glide.active <= 0 && glide.trail.length === 0) return;
  ctx.save();
  for (const fleck of glide.trail) {
    const alpha = Math.max(0, fleck.life / fleck.span);
    ctx.globalAlpha = alpha * 0.6;
    ctx.fillStyle = HUES.gold;
    ctx.beginPath();
    ctx.ellipse(fleck.x, fleck.y + Math.sin(clock * 8 + fleck.phase) * 5, 12 + fleck.phase * 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (glide.active > 0) {
    ctx.globalAlpha = 0.3 + Math.sin(clock * 12) * 0.08;
    ctx.strokeStyle = HUES.goldLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(run.bird.x, run.bird.y + 26, 62, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGravyHud(ctx, glide, x, y, w) {
  panel(ctx, x, y, w, 52, 'rgba(26,16,24,.78)', glide.charge >= FULL ? HUES.gold : 'rgba(255,224,154,.24)', 11);
  label(ctx, 'GRAVY GLIDE · N', x + 12, y + 19, 12, HUES.cream, 'left', true);
  meterBar(ctx, x + 12, y + 29, w - 24, 9, glide.charge / FULL, HUES.gold, 'rgba(255,255,255,.1)');
}
