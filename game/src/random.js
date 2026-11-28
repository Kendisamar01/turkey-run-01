export function makeDice(seed) {
  let state = (Number(seed) || 13) >>> 0;
  if (!state) state = 0x6d2b79f5;

  function roll() {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }

  return {
    roll,
    span(low, high) {
      return low + (high - low) * roll();
    },
    whole(low, high) {
      return Math.floor(low + (high - low + 1) * roll());
    },
    odds(chance) {
      return roll() < chance;
    },
    choose(items) {
      return items[Math.floor(roll() * items.length) % items.length];
    }
  };
}
