export function limit01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function softOut(value) {
  const t = limit01(value);
  return 1 - Math.pow(1 - t, 3);
}

export function springOut(value) {
  const t = limit01(value);
  const overshoot = 2.4;
  return 1 + (overshoot + 1) * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

export function breathe(clock, rate, depth) {
  return 1 + Math.sin(clock * rate) * (depth || 0.08);
}

export function easeTo(current, target, rate, dt) {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function popAmount(elapsed, span) {
  return span > 0 ? springOut(limit01(elapsed / span)) : 0;
}
