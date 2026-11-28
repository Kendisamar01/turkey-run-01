import { SPECS, HUES } from './config.js';
import { breathe } from './tween.js';

export function makeCackle() {
  return { charge: 0, active: 0, uses: 0, ready: false, pulse: 0 };
}

export function feedCackle(meter, amount, sound) {
  if (amount <= 0 || meter.active > 0) return;
  const before = meter.charge;
  meter.charge = Math.min(100, meter.charge + amount);
  if (before < 100 && meter.charge >= 100) {
    meter.ready = true;
    meter.pulse = 1;
    sound?.cue('meter');
  }
}

export function igniteCackle(meter, sound) {
  if (meter.charge < 100 || meter.active > 0) return false;
  meter.charge = 0;
  meter.ready = false;
  meter.active = SPECS.cackleTime;
  meter.uses += 1;
  meter.pulse = 1;
  sound?.cue('cackle');
  return true;
}

export function tickCackle(meter, dt) {
  meter.active = Math.max(0, meter.active - dt);
  meter.pulse = Math.max(0, meter.pulse - dt * 1.7);
}

export function drawCackleWorld(ctx, run) {
  if (run.cackle.active <= 0) return;
  const x = run.bird.x - run.worldX;
  const y = run.bird.y - 72;
  ctx.save();
  ctx.globalAlpha = Math.min(0.9, run.cackle.active);
  ctx.strokeStyle = HUES.cream;
  ctx.lineWidth = 4;
  for (let index = 0; index < 3; index += 1) {
    const arc = breathe(run.clock * 12, 1, 0.2) * (26 + index * 15);
    ctx.beginPath();
    ctx.arc(x + index * 22, y, arc, -2.5, -0.6);
    ctx.stroke();
  }
  ctx.restore();
}
