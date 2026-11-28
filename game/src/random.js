export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function random() {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomBetween(random, low, high) {
  return low + (high - low) * random();
}

export function randomChoice(random, choices) {
  return choices[Math.floor(random() * choices.length) % choices.length];
}

export function randomSign(random) {
  return random() < 0.5 ? -1 : 1;
}
