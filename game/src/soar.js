import { clamp, SPECS } from './config.js';
import { easeOut, easeTo } from './tween.js';

export function makeSoar() {
  return { charge: 0, active: 0, uses: 0, ready: false, lift: 0, grace: 0, pulse: 0 };
}

export function feedSoar(meter, amount, sound) {
  const before = meter.charge;
  meter.charge = clamp(before + amount, 0, 100);
  if (meter.charge >= 100 && before < 100) {
    meter.ready = true;
    meter.pulse = 1;
    if (sound) sound.cue('meter');
  }
}

export function igniteSoar(meter, sound) {
  if (meter.charge < 100 || meter.active > 0) return false;
  meter.charge = 0;
  meter.ready = false;
  meter.active = SPECS.soarTime;
  meter.uses += 1;
  meter.grace = 0.6;
  meter.pulse = 1;
  if (sound) sound.cue('soar');
  return true;
}

export function tickSoar(meter, dt) {
  if (meter.active > 0) meter.active = Math.max(0, meter.active - dt);
  meter.grace = Math.max(0, meter.grace - dt);
  meter.pulse = Math.max(0, meter.pulse - dt * 1.8);
  let target = 0;
  if (meter.active > 0) {
    const into = SPECS.soarTime - meter.active;
    const rise = easeOut(Math.min(1, into / 0.62));
    const fall = easeOut(Math.min(1, meter.active / 0.7));
    target = 162 * Math.min(rise, fall);
  }
  meter.lift = easeTo(meter.lift, target, meter.active > 0 ? 8 : 10, dt);
}
