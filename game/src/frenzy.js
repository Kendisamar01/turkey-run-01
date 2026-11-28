import { SPECS, HUES } from './config.js';
import { pingPong } from './tween.js';

export function makeFrenzy() {
  return { charge: 0, active: 0, uses: 0, ready: false, pulse: 0, cusp: 0 };
}

export function feedFrenzy(meter, amount, sound) {
  if (amount <= 0 || meter.active > 0) return;
  const before = meter.charge;
  meter.charge = Math.min(100, meter.charge + amount);
  meter.cusp = Math.max(meter.cusp, pingPong(before * 0.04, 6));
  if (before < 100 && meter.charge >= 100) {
    meter.ready = true;
    meter.pulse = 1;
    sound?.cue('meter');
  }
}

export function igniteFrenzy(meter, sound) {
  if (meter.charge < 100 || meter.active > 0) return false;
  meter.charge = 0;
  meter.ready = false;
  meter.active = SPECS.frenzyTime;
  meter.uses += 1;
  meter.pulse = 1;
  sound?.cue('frenzy');
  return true;
}

export function tickFrenzy(meter, dt) {
  meter.active = Math.max(0, meter.active - dt);
  meter.pulse = Math.max(0, meter.pulse - dt * 1.8);
  meter.cusp *= Math.pow(0.9, dt * 60);
}

export function drawFrenzyWorld(ctx, run) {
  if (run.frenzy.active <= 0) return;
  const alpha = Math.min(1, run.frenzy.active) * 0.42;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = HUES.goldLight;
  ctx.lineWidth = 5;
  for (let index = 0; index < 3; index += 1) {
    const radius = 52 + index * 22 + Math.sin(run.clock * 9 + index) * 6;
    ctx.beginPath();
    ctx.arc(run.bird.x - run.worldX, run.bird.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
