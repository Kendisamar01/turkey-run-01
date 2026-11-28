import { clamp, SPECS } from './config.js';

export function makeFrenzy() {
  return { charge: 0, active: 0, uses: 0, ready: false, pulse: 0 };
}

export function feedFrenzy(meter, amount, sound) {
  const before = meter.charge;
  meter.charge = clamp(before + amount, 0, 100);
  if (meter.charge >= 100 && before < 100) {
    meter.ready = true;
    meter.pulse = 1;
    if (sound) sound.cue('meter');
  }
}

export function igniteFrenzy(meter, sound) {
  if (meter.charge < 100 || meter.active > 0) return false;
  meter.charge = 0;
  meter.ready = false;
  meter.active = SPECS.frenzyTime;
  meter.uses += 1;
  meter.pulse = 1;
  if (sound) sound.cue('frenzy');
  return true;
}

export function tickFrenzy(meter, dt) {
  if (meter.active > 0) meter.active = Math.max(0, meter.active - dt);
  meter.pulse = Math.max(0, meter.pulse - dt * 1.8);
}
