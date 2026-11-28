export function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function roll() {
    state = (state + 0x9e3779b9) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 16), 0x21f0aaad);
    mixed = Math.imul(mixed ^ (mixed >>> 15), 0x735a2d97);
    return ((mixed ^ (mixed >>> 15)) >>> 0) / 4294967296;
  };
}

export function between(random, low, high) {
  return low + (high - low) * random();
}

export function fromList(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}
