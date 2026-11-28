import { blend, clamp } from './config.js';

export function approach(current, target, sharpness, delta) {
  return blend(current, target, 1 - Math.exp(-sharpness * delta));
}

export function cubicOut(share) {
  const t = 1 - clamp(share, 0, 1);
  return 1 - t * t * t;
}

export function cubicIn(share) {
  const t = clamp(share, 0, 1);
  return t * t * t;
}

export function popOut(share) {
  const t = clamp(share, 0, 1);
  const overshoot = 1.7;
  const shifted = t - 1;
  return 1 + (overshoot + 1) * shifted * shifted * shifted + overshoot * shifted * shifted;
}

export function sway(time, tempo, size) {
  return Math.sin(time * tempo) * size;
}

export function loopPulse(time, tempo) {
  return 0.5 + 0.5 * Math.sin(time * tempo);
}
