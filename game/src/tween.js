export function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

export function easeOutCubic(value) {
  const t = clamp01(value);
  const inverse = 1 - t;
  return 1 - inverse * inverse * inverse;
}

export function easeOutBack(value) {
  const t = clamp01(value);
  const overshoot = 2.1;
  return 1 + (overshoot + 1) * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

export function easeInOutSine(value) {
  return -(Math.cos(Math.PI * clamp01(value)) - 1) / 2;
}

export function pulse(clock, speed, amount) {
  return 1 + Math.sin(clock * speed) * (amount || 0.08);
}

export function approach(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function popProgress(timer, duration) {
  if (duration <= 0) return 0;
  return easeOutBack(clamp01(1 - timer / duration));
}
