import { HUES, clamp } from './config.js';
import { label, leaf, meterBar, panel } from './render/draw-utils.js';

const MAX_CHARGE = 100;
const SPIN_SECONDS = 2.9;
const COOLDOWN_SECONDS = 3.4;
const SMASH_REACH = 244;
const PICKUPS = new Set(['corn', 'goldencorn', 'shield', 'flask', 'pepper']);

export function createHuskSpin() {
  const spin = {
    charge: 0,
    active: 0,
    cooldown: 0,
    uses: 0,
    chain: 0,
    harvest: 0,
    banked: 0,
    smashed: 0,
    smashedRun: 0,
    pulse: 0,
    readyPing: 0,
    hint: 0,
    whirl: 0,
    queued: false,
    wasReady: false,
    last: { corn: 0, dodges: 0, smashes: 0 }
  };
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyT' || event.code === 'KeyJ') {
      event.preventDefault();
      spin.queued = true;
    }
  });
  return spin;
}

export function resetHuskSpin(spin, run) {
  spin.charge = 0;
  spin.active = 0;
  spin.cooldown = 0;
  spin.uses = 0;
  spin.chain = 0;
  spin.harvest = 0;
  spin.banked = 0;
  spin.smashed = 0;
  spin.smashedRun = 0;
  spin.pulse = 0;
  spin.readyPing = 0;
  spin.hint = 0;
  spin.whirl = 0;
  spin.queued = false;
  spin.wasReady = false;
  spin.last.corn = run.corns;
  spin.last.dodges = run.dodges;
  spin.last.smashes = run.smashes;
}

export function fillHuskSpin(spin, amount) {
  spin.charge = clamp(spin.charge + (amount === undefined ? MAX_CHARGE : amount), 0, MAX_CHARGE);
  spin.pulse = Math.max(spin.pulse, 0.7);
  spin.readyPing = 1;
}

export function queueHuskTap(spin) {
  spin.queued = true;
}

export function stageHuskSpin(spin, run) {
  spin.last.corn = run.corns;
  spin.last.dodges = run.dodges;
  spin.last.smashes = run.smashes;
  spin.whirl = 2.4;
  spin.pulse = 1;
  if (run.screen === 'title') {
    spin.charge = 74;
  } else if (run.screen === 'end') {
    spin.uses = 3;
    spin.chain = 12;
    spin.banked = 4860;
  } else if (run.scene.id === 'kitchen') {
    spin.charge = 38;
    spin.active = 2.1;
    spin.cooldown = 1.3;
    spin.uses = 2;
    spin.chain = 11;
    spin.harvest = 4;
    spin.smashed = 4;
    spin.smashedRun = 3;
    spin.banked = 6210;
  } else {
    spin.charge = MAX_CHARGE;
    spin.harvest = 9;
    spin.uses = 1;
    spin.chain = 7;
  }
}

export function huskHitBox(ui) {
  if (ui.w >= 600) return null;
  return { x: ui.w - 108, y: 742, w: 90, h: 42 };
}

function addCharge(spin, amount, sound) {
  if (spin.active > 0 || amount <= 0) return;
  const before = spin.charge;
  spin.charge = clamp(spin.charge + amount, 0, MAX_CHARGE);
  spin.pulse = Math.max(spin.pulse, 0.4);
  if (before < MAX_CHARGE && spin.charge >= MAX_CHARGE) {
    spin.readyPing = 1;
    if (sound) sound.cue('huskEnd');
  }
}

function observeHarvest(run, spin, sound) {
  const corn = Math.max(0, run.corns - spin.last.corn);
  const dodges = Math.max(0, run.dodges - spin.last.dodges);
  const smashes = Math.max(0, run.smashes - spin.last.smashes);
  if (corn > 0 || dodges > 0 || smashes > 0) {
    addCharge(spin, corn * 13 + dodges * 11 + smashes * 14, sound);
    spin.harvest = Math.min(18, spin.harvest + corn + dodges + smashes);
  }
  spin.last.corn = run.corns;
  spin.last.dodges = run.dodges;
  spin.last.smashes = run.smashes;
}

function activateSpin(run, spin, sound) {
  const gathered = Math.min(16, spin.harvest);
  spin.chain = gathered;
  spin.active = SPIN_SECONDS;
  spin.cooldown = COOLDOWN_SECONDS;
  spin.charge = 0;
  spin.uses += 1;
  spin.harvest = 0;
  spin.smashedRun = 0;
  spin.pulse = 1;
  spin.readyPing = 0;
  spin.wasReady = false;
  const bonus = 2800 + gathered * 210 + Math.floor(run.distance * 0.45);
  run.score += bonus;
  spin.banked += bonus;
  run.popups.push({
    text: `HUSK +${bonus}`,
    tint: HUES.goldLight,
    x: run.bird.x,
    y: run.bird.y - 64,
    life: 1.1,
    span: 1.1
  });
  run.particles.cackleBurst(run.bird.x, run.bird.y, 18);
  run.particles.grainBurst(run.bird.x, run.bird.y, 14);
  run.shake = Math.max(run.shake, 1.05);
  run.flash = Math.max(run.flash, 0.3);
  run.farmer.stun = Math.max(run.farmer.stun, 0.5);
  run.spotted = Math.max(0, run.spotted - 0.35);
  if (sound) sound.cue('husk');
}

function closeSpin(run, spin, sound) {
  const bonus = 760 + spin.chain * 165 + spin.smashedRun * 120;
  run.score += bonus;
  spin.banked += bonus;
  run.popups.push({
    text: `CLEAN GETAWAY +${bonus}`,
    tint: HUES.cream,
    x: run.bird.x,
    y: run.bird.y - 88,
    life: 1.05,
    span: 1.05
  });
  run.particles.grainBurst(run.bird.x, run.bird.y, 18);
  run.particles.halo(run.bird.x, run.bird.y, HUES.goldLight, 76);
  spin.chain = Math.min(16, spin.chain + 2);
  if (sound) sound.cue('huskEnd');
}

function sweepHazards(run, spin, sound) {
  let smashedNow = 0;
  for (const item of run.props.items) {
    if (item.spent || item.smashed || PICKUPS.has(item.type) || item.type === 'cover') continue;
    const ahead = item.x - run.bird.x;
    if (ahead < -40 || ahead > SMASH_REACH) continue;
    if (Math.abs(item.y - run.bird.groundY) > 190) continue;
    item.spent = true;
    item.smashed = true;
    run.smashes += 1;
    spin.smashed += 1;
    spin.smashedRun += 1;
    spin.chain = Math.min(18, spin.chain + 1);
    run.score += 190;
    run.particles.smashBurst(item.x, item.y, 10);
    smashedNow += 1;
  }
  if (smashedNow > 0) {
    run.shake = Math.max(run.shake, 0.72);
    run.freeze = Math.max(run.freeze, 0.025);
    if (sound) sound.cue('smash');
  }
}

function magnetPickups(run, dt) {
  for (const item of run.props.items) {
    if (!PICKUPS.has(item.type) || item.spent) continue;
    const ahead = item.x - run.bird.x;
    if (ahead < -30 || ahead > 280) continue;
    if (Math.abs(item.y - run.bird.groundY) > 200) continue;
    item.x -= 170 * dt;
    item.y += (run.bird.groundY - item.y) * clamp(dt * 2.6, 0, 1);
  }
}

export function advanceHuskSpin(run, spin, controls, dt, sound) {
  if (run.screen !== 'play') return;
  spin.whirl += dt * (spin.active > 0 ? 11 : 1.2);
  spin.pulse = Math.max(0, spin.pulse - dt * 1.6);
  spin.readyPing = Math.max(0, spin.readyPing - dt * 1.3);
  spin.hint = Math.max(0, spin.hint - dt);
  spin.cooldown = Math.max(0, spin.cooldown - dt);
  observeHarvest(run, spin, sound);

  if (run.distance < 170) {
    run.pressure = Math.min(run.pressure, 0.32 + run.distance / 270);
  }

  const ready = spin.charge >= MAX_CHARGE && spin.cooldown <= 0 && spin.active <= 0;
  if (ready && !spin.wasReady) {
    spin.readyPing = 1;
    spin.wasReady = true;
  } else if (!ready) {
    spin.wasReady = false;
  }

  const tapped = spin.queued || (controls && controls.take && controls.take('husk'));
  spin.queued = false;
  if (tapped && spin.active <= 0) {
    if (ready) activateSpin(run, spin, sound);
    else if (spin.hint <= 0) {
      spin.hint = 0.9;
      run.popups.push({
        text: 'FILL THE HUSK METER',
        tint: HUES.creamDim,
        x: run.bird.x,
        y: run.bird.y - 60,
        life: 0.8,
        span: 0.8
      });
    }
  }

  if (spin.active > 0) {
    spin.active = Math.max(0, spin.active - dt);
    run.score += Math.round((1020 + spin.chain * 95) * dt);
    run.farmer.stun = Math.max(run.farmer.stun, 0.16);
    run.farmer.confuse = Math.max(run.farmer.confuse, 0.07);
    run.bird.grace = Math.max(run.bird.grace, 0.18);
    run.spotted = Math.max(0, run.spotted - 1.2 * dt);
    sweepHazards(run, spin, sound);
    magnetPickups(run, dt);
    if (spin.active <= 0) closeSpin(run, spin, sound);
  }
}

export function drawHuskWorld(ctx, run, spin, clock) {
  if (spin.active <= 0 && spin.pulse <= 0) return;
  const strength = spin.active > 0 ? Math.min(1, 0.45 + spin.active / SPIN_SECONDS) : spin.pulse;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.translate(run.bird.x, run.bird.y);
  for (let ring = 0; ring < 4; ring += 1) {
    ctx.save();
    ctx.rotate(spin.whirl * (1 + ring * 0.16) + ring * 1.4);
    ctx.beginPath();
    ctx.arc(0, 0, 56 + ring * 21, ring * 0.7, ring * 0.7 + 1.5);
    ctx.strokeStyle = `rgba(255,224,154,${strength * (0.36 - ring * 0.05)})`;
    ctx.lineWidth = 8 - ring;
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 10; i += 1) {
    const angle = spin.whirl * 0.7 + i * 0.63;
    const radius = 62 + (i % 3) * 26 + Math.sin(clock * 4 + i) * 8;
    leaf(ctx, Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62, 8 + (i % 3) * 3,
      angle + spin.whirl * 0.4, `rgba(246,189,85,${strength * 0.72})`);
  }
  ctx.restore();
}

export function drawHuskHud(ctx, run, spin, clock, ui) {
  const compact = ui.w < 600;
  if (run.screen === 'title') {
    const center = ui.w / 2;
    const y = 778;
    const beat = 1 + Math.sin(clock * 4) * 0.025;
    ctx.save();
    ctx.translate(center, y);
    ctx.scale(beat, beat);
    panel(ctx, -118, -17, 236, 34, 'rgba(24,14,21,0.82)', HUES.gold, 10);
    label(ctx, 'NEW · HUSK SPIN · T', 0, 0, compact ? 11 : 14, HUES.goldLight, 'center', true);
    ctx.restore();
    return;
  }
  if (run.screen !== 'play' && run.screen !== 'paused') return;

  const meter = compact
    ? { x: 14, y: 742, w: ui.w - 132, h: 42 }
    : { x: 28, y: 724, w: 320, h: 56 };
  const active = spin.active > 0;
  const ready = spin.charge >= MAX_CHARGE && spin.cooldown <= 0;
  const tint = active ? HUES.rose : ready ? HUES.goldLight : HUES.gold;
  const glow = ready ? 0.72 + Math.sin(clock * 7) * 0.28 : 1;
  ctx.save();
  ctx.globalAlpha = glow;
  panel(ctx, meter.x, meter.y, meter.w, meter.h, 'rgba(24,14,21,0.86)', tint, 12);
  label(ctx, active ? `HUSK SPIN ${spin.active.toFixed(1)}s` : ready ? 'HUSK SPIN READY · T' : 'HUSK SPIN · T',
    meter.x + 12, meter.y + (compact ? 14 : 19), compact ? 11 : 14, tint, 'left', true);
  meterBar(ctx, meter.x + 12, meter.y + (compact ? 25 : 35), meter.w - 24, compact ? 9 : 12,
    active ? spin.active / SPIN_SECONDS : spin.charge / MAX_CHARGE, tint, 'rgba(255,243,214,0.12)');
  if (!compact) {
    label(ctx, active ? 'SMASH THROUGH' : `BANKED ${spin.banked}`, meter.x + meter.w - 12,
      meter.y + 19, 12, HUES.creamDim, 'right', true);
  }
  ctx.restore();

  if (compact) {
    const box = huskHitBox(ui);
    const lit = ready || active;
    panel(ctx, box.x, box.y, box.w, box.h,
      active ? 'rgba(239,143,158,0.72)' : lit ? 'rgba(246,189,85,0.78)' : 'rgba(24,14,21,0.6)',
      lit ? HUES.goldLight : 'rgba(255,243,214,0.28)', 10);
    label(ctx, active ? 'SPIN!' : 'HUSK', box.x + box.w / 2, box.y + box.h / 2 + 1, 13,
      lit ? HUES.ink : HUES.creamDim, 'center', true);
  } else if (run.elapsed < 11 && run.screen === 'play' && !run.staged) {
    const fade = Math.min(1, (11 - run.elapsed) / 2);
    ctx.save();
    ctx.globalAlpha = fade;
    label(ctx, 'T  ·  fill the husk meter, then spin through knives and ovens',
      640, 768, 16, HUES.cream, 'center', true);
    ctx.restore();
  }
}

export function huskSnapshot(spin, run) {
  return {
    charge: Math.floor(spin.charge),
    active: Number(spin.active.toFixed(2)),
    cooldown: Number(spin.cooldown.toFixed(2)),
    uses: spin.uses,
    chain: spin.chain,
    smashed: spin.smashed,
    banked: spin.banked,
    ready: spin.charge >= MAX_CHARGE && spin.cooldown <= 0 && spin.active <= 0,
    harvest: spin.harvest,
    elapsed: Math.round(run ? run.elapsed : 0)
  };
}
