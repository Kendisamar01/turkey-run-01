export function drift(current, target, grip, delta) {
  const factor = 1 / (1 + grip * delta);
  return current * factor + target * (1 - factor);
}

export function hop(share) {
  return Math.sin(Math.PI * Math.max(0, Math.min(1, share)));
}

export function wobble(time, cycles, amount) {
  return Math.cos(time * cycles) * amount;
}

export function squashFor(speed, burst) {
  const stretch = Math.min(0.09, Math.abs(speed) / 5200);
  return 1 + stretch + burst * 0.14;
}
