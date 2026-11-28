import { SPECS, HUES } from './config.js';
import { easeOut, easeTo } from './tween.js';

export function makeSoar() {
  return { charge: 0, active: 0, uses: 0, ready: false, lift: 0, grace: 0, pulse: 0 };
}

export function feedSoar(meter, amount, sound) {
  if (amount <= 0 || meter.active > 0) return;
  const before = meter.charge;
  meter.charge = Math.min(100, meter.charge + amount);
  if (before < 100 && meter.charge >= 100) {
    meter.ready = true;
    meter.pulse = 1;
    sound?.cue('meter');
  }
}

export function igniteSoar(meter, sound) {
  if (meter.charge < 100 || meter.active > 0) return false;
  meter.charge = 0;
  meter.ready = false;
  meter.active = SPECS.soarTime;
  meter.grace = 0.6;
  meter.uses += 1;
  meter.pulse = 1;
  sound?.cue('soar');
  return true;
}

export function tickSoar(meter, dt) {
  meter.active = Math.max(0, meter.active - dt);
  meter.grace = Math.max(0, meter.grace - dt);
  meter.pulse = Math.max(0, meter.pulse - dt * 1.6);
  const risen = SPECS.soarTime - meter.active;
  const target = 162 * Math.min(easeOut(risen / 0.62), easeOut(meter.active / 0.7));
  meter.lift = easeTo(meter.lift, target, meter.active > 0 ? 8 : 10, dt);
  if (meter.lift < 0.4) meter.lift = 0;
}

export function drawSoarWorld(ctx, run) {
  if (run.soar.lift <= 1) return;
  const x = run.bird.x - run.worldX;
  const y = run.bird.y;
  ctx.save();
  ctx.globalAlpha = Math.min(0.5, run.soar.lift / 300);
  ctx.strokeStyle = HUES.cream;
  ctx.lineWidth = 3;
  for (let index = 0; index < 5; index += 1) {
    const spread = (index - 2) * 16;
    ctx.beginPath();
    ctx.moveTo(x + spread, y + 30);
    ctx.quadraticCurveTo(x + spread * 1.5, y + 80, x + spread * 0.5, y + 130 + run.soar.lift * 0.3);
    ctx.stroke();
  }
  ctx.restore();
}
