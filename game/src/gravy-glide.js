import { clamp } from './config.js';
import { commitRecord, setBanner } from './world.js';

const CHARGE_FULL = 100;
const RIDE_SECONDS = 4.7;
const IGNITE_LOCK = 0.32;
const TRAIL_SECONDS = 0.9;
const BROTH = '#f6bd55';
const CRANBERRY = '#ef8f9e';

export function createGravyGlide() {
  return {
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
  };
}

export function resetGravyGlide(glide, run) {
  glide.charge = 0;
  glide.active = 0;
  glide.lock = 0;
  glide.uses = 0;
  glide.combo = 0;
  glide.peak = 0;
  glide.spark = 0;
  glide.bonus = 0;
  glide.settled = false;
  glide.trail.length = 0;
  glide.seen.corn = run.corns;
  glide.seen.dodge = run.dodges;
  glide.seen.smash = run.smashes;
  glide.seen.streak = run.streak.count;
}

export function fillGravyGlide(glide) {
  glide.charge = CHARGE_FULL;
  glide.lock = 0;
}

function pour(glide, amount, sound) {
  const before = glide.charge;
  glide.charge = clamp(glide.charge + amount, 0, CHARGE_FULL);
  if (before < CHARGE_FULL && glide.charge >= CHARGE_FULL && sound) sound.cue('meter');
}

function launch(glide, run, sound) {
  glide.charge = 0;
  glide.active = RIDE_SECONDS;
  glide.lock = IGNITE_LOCK;
  glide.uses += 1;
  glide.combo = 0;
  glide.spark = 1;
  run.tutorial.used.gravy = true;
  run.particles.halo(run.bird.x, run.bird.y, BROTH, 42);
  run.particles.streakCloud(run.bird.x - 24, run.bird.y, 18);
  run.particles.ciderBubbles(run.bird.x, run.bird.y + 10, 16);
  run.shake = Math.max(run.shake, 0.72);
  run.flash = Math.max(run.flash, 0.22);
  setBanner(run, 'GRAVY GLIDE!', 'Skim the knives · harvest bonus points', BROTH, 2.1);
  if (sound) sound.cue('gravy');
}

export function advanceGravyGlide(run, glide, controls, dt, sound) {
  if (run.screen !== 'play') return;
  glide.lock = Math.max(0, glide.lock - dt);
  glide.spark = Math.max(0, glide.spark - dt * 1.9);
  if (controls.take('glide') && glide.charge >= CHARGE_FULL && glide.active <= 0 && glide.lock <= 0) {
    launch(glide, run, sound);
  }

  const seen = glide.seen;
  let earned = dt * 1.6;
  if (run.corns > seen.corn) {
    earned += (run.corns - seen.corn) * 14;
    seen.corn = run.corns;
  }
  if (run.dodges > seen.dodge) {
    earned += (run.dodges - seen.dodge) * 10;
    seen.dodge = run.dodges;
  }
  if (run.smashes > seen.smash) {
    earned += (run.smashes - seen.smash) * 13;
    seen.smash = run.smashes;
  }
  const streakGain = Math.max(0, run.streak.count - seen.streak);
  if (streakGain > 0) earned += streakGain * 1.8;
  seen.streak = run.streak.count;
  pour(glide, earned, sound);

  if (glide.active > 0) {
    const comboLift = 1 + Math.min(0.72, glide.combo * 0.055);
    run.score += Math.round(run.speed * dt * 25 * 1.85 * comboLift);
    run.bird.grace = Math.max(run.bird.grace, 0.34);
    run.farmer.confuse = Math.max(run.farmer.confuse, 0.55);
    run.spotted = Math.max(0, run.spotted - dt * 0.36);
    glide.trail.push({ x: run.bird.x - 18, y: run.bird.y + 8, age: 0, phase: run.clock + glide.uses });
    if (glide.trail.length > 30) glide.trail.shift();
    glide.active = Math.max(0, glide.active - dt);
    if (glide.active === 0) {
      setBanner(run, 'LANDED', `${glide.combo} harvest links`, BROTH, 1.35);
      if (sound) sound.cue('gravyEnd');
    }
  }

  for (const fleck of glide.trail) fleck.age += dt;
  while (glide.trail.length && glide.trail[0].age > TRAIL_SECONDS) glide.trail.shift();
}

export function countGravyCombo(glide, run) {
  if (glide.active <= 0) return;
  glide.combo += 1;
  glide.peak = Math.max(glide.peak, glide.combo);
  glide.spark = Math.max(glide.spark, 0.55);
}

export function settleGravyGlide(glide, run) {
  if (glide.settled || run.screen !== 'end') return;
  glide.settled = true;
  glide.bonus = glide.uses * 980 + glide.peak * 150;
  if (glide.bonus <= 0) return;
  run.score += glide.bonus;
  run.popups.push({
    text: `GRAVY BONUS +${glide.bonus}`,
    tint: BROTH,
    x: 640,
    y: 332,
    life: 1.5,
    span: 1.5
  });
  commitRecord(run);
}

export function stageGravyGlide(glide, run, shot) {
  resetGravyGlide(glide, run);
  if (!shot) return;
  if (shot === 'kitchen') {
    glide.charge = 38;
    glide.active = 2.4;
    glide.uses = 2;
    glide.combo = 5;
    glide.peak = 8;
    glide.spark = 0.6;
    for (let i = 0; i < 18; i += 1) {
      glide.trail.push({
        x: run.bird.x - i * 15,
        y: run.bird.y + Math.sin(i * 0.8) * 13,
        age: i * 0.045,
        phase: i * 0.7
      });
    }
  } else if (shot === 'farmyard' || shot === 'cover') {
    glide.charge = CHARGE_FULL;
    glide.uses = 1;
    glide.peak = 4;
    run.tutorial.used.gravy = true;
  } else if (shot === 'end' || shot === 'escaped' || shot === 'caught') {
    glide.uses = 2;
    glide.peak = 8;
    glide.bonus = 3160;
    glide.settled = true;
  } else if (shot === 'title') {
    glide.charge = CHARGE_FULL;
  }
}

export function gravySnapshot(glide) {
  return {
    charge: Math.floor(glide.charge),
    active: Number(glide.active.toFixed(2)),
    uses: glide.uses,
    combo: glide.combo,
    peak: glide.peak,
    bonus: glide.bonus,
    ready: glide.charge >= CHARGE_FULL && glide.active <= 0
  };
}

export function drawGravyWorld(ctx, run, glide, clock) {
  if (run.screen === 'title') return;
  const bird = run.bird;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const fleck of glide.trail) {
    const fade = Math.max(0, 1 - fleck.age / TRAIL_SECONDS);
    const wobble = Math.sin(clock * 7 + fleck.phase) * 5;
    ctx.beginPath();
    ctx.ellipse(fleck.x, fleck.y + wobble, 24 * fade + 5, 9 * fade + 3, -0.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(246,189,85,${0.16 * fade})`;
    ctx.fill();
  }
  ctx.restore();

  if (glide.active > 0) {
    const pulse = 1 + Math.sin(clock * 9) * 0.08;
    ctx.save();
    ctx.translate(bird.x, bird.y + 6);
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 19, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246,189,85,0.75)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 33, 13, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,224,154,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 5; i += 1) {
      const angle = clock * 3.6 + (i * Math.PI * 2) / 5;
      const px = bird.x + Math.cos(angle) * 48;
      const py = bird.y + 6 + Math.sin(angle) * 22;
      ctx.beginPath();
      ctx.arc(px, py, 4.5 + Math.sin(clock * 8 + i) * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? CRANBERRY : '#b8403f';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,154,0.7)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else if (glide.charge >= CHARGE_FULL && run.screen === 'play') {
    const ring = 34 + Math.sin(clock * 5) * 5;
    ctx.beginPath();
    ctx.ellipse(bird.x, bird.y + 8, ring, ring * 0.42, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246,189,85,0.5)';
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
