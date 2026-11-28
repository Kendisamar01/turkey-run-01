import { HUES, SPECS, clamp } from './config.js';
import { label, meterBar, panel } from './render/draw-utils.js';

const FULL = 100;
const SPIN = 2.9;
const COOLDOWN = 3.4;
const REACH = 244;
const PICKUPS = new Set(['corn', 'goldencorn', 'shield', 'flask', 'pepper']);

const blank = () => ({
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
});

export function createHuskSpin() {
  return blank();
}

export function resetHuskSpin(spin) {
  Object.assign(spin, blank());
}

export function fillHuskSpin(spin, amount = FULL) {
  spin.charge = clamp(spin.charge + amount, 0, FULL);
  spin.pulse = Math.max(spin.pulse, 0.7);
  spin.readyPing = 1;
}

export function queueHuskTap(spin) {
  spin.queued = true;
}

export function stageHuskSpin(spin, run) {
  if (run.screen === 'title') {
    Object.assign(spin, blank(), { charge: 74, whirl: 2.4 });
    return;
  }
  if (run.screen === 'end') {
    Object.assign(spin, blank(), {
      uses: run.result === 'caught' ? 2 : 3,
      chain: run.result === 'caught' ? 8 : 12,
      banked: run.result === 'caught' ? 3240 : 4860
    });
    return;
  }
  if (run.scene.id === 'kitchen') {
    Object.assign(spin, blank(), {
      charge: 38,
      active: 2.1,
      cooldown: 1.3,
      uses: 2,
      chain: 11,
      harvest: 4,
      smashed: 4,
      smashedRun: 3,
      banked: 6210,
      whirl: 1.4
    });
    return;
  }
  Object.assign(spin, blank(), { charge: FULL, harvest: 9, readyPing: 1 });
}

export function huskHitBox(ui) {
  return ui.w >= 600 ? null : { x: ui.w - 108, y: 742, w: 90, h: 42 };
}

function ignite(spin, run, sound) {
  if (spin.charge < FULL || spin.active > 0 || spin.cooldown > 0) return false;
  const gathered = Math.min(16, spin.harvest);
  const bonus = 2800 + gathered * 210 + Math.floor(run.distance * 0.45);
  spin.charge = 0;
  spin.active = SPIN;
  spin.cooldown = COOLDOWN;
  spin.uses += 1;
  spin.chain = 0;
  spin.smashedRun = 0;
  spin.harvest = 0;
  spin.pulse = 1;
  spin.readyPing = 0;
  spin.banked += bonus;
  run.score += bonus;
  run.popups.push({ text: `HUSK +${bonus}`, tint: HUES.goldLight, x: run.bird.x, y: run.bird.y - 52, life: 1.05, span: 1.05 });
  run.particles.burst(18, run.bird.x, run.bird.y, 'leaf', [HUES.goldLight, HUES.wheat]);
  run.particles.ring(run.bird.x, run.bird.y, HUES.goldLight, 16);
  run.shake = Math.max(run.shake, 1.05);
  run.flash = Math.max(run.flash, 0.3);
  run.farmer.stun = Math.max(run.farmer.stun, 0.5);
  run.spotted = Math.max(0, run.spotted - 0.35);
  run.tutorial.used.husk = true;
  run.banner = { title: 'HUSK WHIRL!', note: 'Pickups swept in · hazards spun away', tint: HUES.goldLight, left: 1.6, span: 1.6, age: 0 };
  sound?.cue('husk');
  return true;
}

function closeBonus(spin, run, sound) {
  const bonus = 760 + spin.chain * 165 + spin.smashedRun * 120;
  spin.banked += bonus;
  run.score += bonus;
  run.popups.push({ text: `CLEAN GETAWAY +${bonus}`, tint: HUES.cream, x: run.bird.x, y: run.bird.y - 70, life: 1, span: 1 });
  run.particles.ring(run.bird.x, run.bird.y, HUES.goldLight, 22);
  spin.chain = Math.min(16, spin.chain + 2);
  sound?.cue('huskEnd');
}

export function advanceHuskSpin(run, spin, controls, dt, sound) {
  if (run.screen !== 'play') return;
  spin.cooldown = Math.max(0, spin.cooldown - dt);
  spin.pulse = Math.max(0, spin.pulse - dt * 1.6);
  spin.readyPing = Math.max(0, spin.readyPing - dt * 1.4);
  spin.hint = Math.max(0, spin.hint - dt);
  spin.whirl += dt * (spin.active > 0 ? 9 : 1.4);

  const cornCount = Math.max(0, run.corns - spin.last.corn);
  const dodgeCount = Math.max(0, run.dodges - spin.last.dodges);
  const smashCount = Math.max(0, run.smashes - spin.last.smashes);
  spin.last.corn = run.corns;
  spin.last.dodges = run.dodges;
  spin.last.smashes = run.smashes;
  const gain = cornCount * 13 + dodgeCount * 11 + smashCount * 14;
  if (gain > 0 && spin.active <= 0) {
    const before = spin.charge;
    spin.charge = clamp(spin.charge + gain, 0, FULL);
    spin.harvest = Math.min(18, spin.harvest + cornCount + dodgeCount);
    if (before < FULL && spin.charge >= FULL) {
      spin.readyPing = 1;
      spin.hint = 1.4;
      sound?.cue('meter');
    }
  }

  const tapped = controls.take('husk') || spin.queued;
  spin.queued = false;
  if (tapped) ignite(spin, run, sound);

  if (spin.active <= 0) {
    spin.wasReady = spin.charge >= FULL;
    return;
  }

  const wasActive = spin.active;
  spin.active = Math.max(0, spin.active - dt);
  run.score += Math.round((1020 + spin.chain * 95) * dt);
  run.bird.grace = Math.max(run.bird.grace, 0.18);
  run.farmer.stun = Math.max(run.farmer.stun, 0.24);
  run.farmer.confused = Math.max(run.farmer.confused, 0.2);
  run.spotted = Math.max(0, run.spotted - dt * 1.2);

  for (const prop of run.props) {
    const ahead = prop.x - run.bird.x;
    const gap = Math.abs(prop.y - run.bird.y);
    if (PICKUPS.has(prop.kind) && !prop.smashed && ahead > -30 && ahead < 280 && gap < 200) {
      prop.x -= 170 * dt;
    } else if (!PICKUPS.has(prop.kind) && prop.kind !== 'hay' && prop.kind !== 'barrel' && !prop.smashed &&
      ahead > -40 && ahead < REACH && gap < 190) {
      prop.smashed = true;
      prop.flash = 1;
      run.smashes += 1;
      spin.smashed += 1;
      spin.smashedRun += 1;
      spin.chain = Math.min(16, spin.chain + 1);
      run.score += 190;
      run.popups.push({ text: 'SPIN +190', tint: HUES.goldLight, x: prop.x, y: prop.y - 20, life: 0.7, span: 0.7 });
      run.particles.burst(8, prop.x, prop.y, 'spark', [HUES.goldLight, HUES.wheat]);
      sound?.cue('smash');
    }
  }

  if (wasActive > 0 && spin.active <= 0) closeBonus(spin, run, sound);
  spin.wasReady = false;
}

export function drawHuskWorld(ctx, run, spin, clock) {
  if (spin.active <= 0 && spin.charge < FULL && spin.readyPing <= 0) return;
  const alive = spin.active > 0;
  ctx.save();
  ctx.translate(run.bird.x, run.bird.y);
  ctx.globalCompositeOperation = 'screen';
  const rings = alive ? 4 : 1;
  for (let index = 0; index < rings; index += 1) {
    const radius = alive ? 46 + index * 18 + Math.sin(clock * 9 + index) * 5 : 62 + Math.sin(clock * 4) * 3;
    ctx.save();
    ctx.rotate(spin.whirl + index * 1.4);
    ctx.strokeStyle = alive ? HUES.goldLight : HUES.gold;
    ctx.globalAlpha = alive ? 0.34 - index * 0.045 : 0.28 * spin.readyPing;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * 0.56, 0, 0.2 + index * 0.4, 2.5 + index * 0.4);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawHuskHud(ctx, run, spin, clock, ui) {
  if (run.screen === 'title') {
    const pulse = 0.82 + Math.sin(clock * 3.4) * 0.12;
    ctx.save();
    ctx.globalAlpha = pulse;
    panel(ctx, 448, 746, 384, 36, 'rgba(255,224,154,.12)', HUES.gold, 18);
    label(ctx, 'NEW · HARVEST FEAST · Y', 640, 764, 15, HUES.goldLight, 'center', true);
    ctx.restore();
    return;
  }
  if (run.screen !== 'play' && run.screen !== 'paused') return;
  if (ui.w >= 600) {
    panel(ctx, 28, 724, 320, 56, 'rgba(26,16,24,.78)', spin.charge >= FULL ? HUES.gold : 'rgba(255,224,154,.24)', 12);
    label(ctx, 'HUSK SPIN · T', 42, 742, 13, spin.charge >= FULL ? HUES.goldLight : HUES.creamDim, 'left', true);
    meterBar(ctx, 42, 753, 292, 12, spin.charge / FULL, HUES.goldLight, 'rgba(255,255,255,.1)');
    return;
  }
  const zone = huskHitBox(ui);
  if (!zone) return;
  const ready = spin.charge >= FULL && spin.cooldown <= 0;
  panel(ctx, zone.x, zone.y, zone.w, zone.h, ready ? 'rgba(255,196,80,.9)' : 'rgba(26,16,24,.82)',
    ready ? HUES.goldLight : 'rgba(255,224,154,.4)', 12);
  label(ctx, ready ? 'HUSK!' : 'T · HUSK', zone.x + zone.w / 2, zone.y + 27, 12, ready ? HUES.ink : HUES.creamDim, 'center', true);
}

export function huskSnapshot(spin, run) {
  return {
    charge: Math.floor(spin.charge),
    active: Number(spin.active.toFixed(2)),
    cooldown: Number(spin.cooldown.toFixed(2)),
    uses: spin.uses,
    chain: spin.chain,
    harvest: spin.harvest,
    banked: spin.banked,
    smashed: spin.smashed,
    ready: spin.charge >= FULL && spin.cooldown <= 0,
    queued: spin.queued,
    hint: Number(spin.hint.toFixed(2))
  };
}
