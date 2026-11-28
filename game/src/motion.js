export function smooth(value) {
  const t = limit01(value);
  return t * t * (3 - 2 * t);
}

export function pop(value) {
  const t = limit01(value);
  return 1 - Math.pow(1 - t, 3);
}

export function overshoot(value) {
  const t = limit01(value);
  const c = 1.65;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

export function arc(age, length) {
  if (length <= 0 || age >= length) return 0;
  return Math.sin(Math.PI * age / length);
}

export function approach(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  return Math.max(target, value - step);
}

export function drift(first, second, portion) {
  return first + (second - first) * smooth(portion);
}

function limit01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}
