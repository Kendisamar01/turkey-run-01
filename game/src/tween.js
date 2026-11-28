export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export function easeOut(value) {
  const t = clamp01(value);
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

export function easeInOut(value) {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeBack(value) {
  const t = clamp01(value);
  const overshoot = 1.7;
  return 1 + (overshoot + 1) * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

export function breathe(clock, speed, spread) {
  return 1 + Math.sin(clock * speed) * spread;
}

export function easeTo(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function pingPong(clock, speed) {
  return (Math.sin(clock * speed) + 1) * 0.5;
}
