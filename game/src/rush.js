import { SPECS } from './config.js';

export function makeRush() {
  return { active: 0, uses: 0, flash: 0, grace: 0 };
}

export function igniteRush(meter, sound) {
  if (meter.active > 0) return false;
  meter.active = SPECS.rushTime;
  meter.uses += 1;
  meter.flash = 1;
  meter.grace = 0.6;
  if (sound) sound.cue('pepper');
  return true;
}

export function tickRush(meter, dt) {
  if (meter.active > 0) meter.active = Math.max(0, meter.active - dt);
  meter.flash = Math.max(0, meter.flash - dt * 2.2);
  meter.grace = Math.max(0, meter.grace - dt);
}
