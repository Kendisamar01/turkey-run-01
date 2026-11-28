export function limit01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function easeOut(value) {
  const t = limit01(value);
  return 1 - Math.pow(1 - t, 3);
}

export function easeBack(value) {
  const t = limit01(value);
  const c = 1.7;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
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
