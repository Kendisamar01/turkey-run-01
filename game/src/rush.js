import { SPECS, HUES } from './config.js';

export function makeRush() {
  return { active: 0, uses: 0, flash: 0, grace: 0 };
}

export function igniteRush(meter, sound) {
  if (meter.active > 0) return false;
  meter.active = SPECS.rushTime;
  meter.flash = 1;
  meter.grace = 0.6;
  meter.uses += 1;
  sound?.cue('pepper');
  return true;
}

export function tickRush(meter, dt) {
  meter.active = Math.max(0, meter.active - dt);
  meter.flash = Math.max(0, meter.flash - dt * 2.2);
  meter.grace = Math.max(0, meter.grace - dt);
}

export function drawRushWorld(ctx, run) {
  if (run.rush.active <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.45, run.rush.active * 0.2);
  ctx.fillStyle = HUES.pepper;
  ctx.beginPath();
  ctx.ellipse(run.bird.x - run.worldX, run.bird.y + 20, 88, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
