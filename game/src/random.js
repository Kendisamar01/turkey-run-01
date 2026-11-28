export function makeDice(seed) {
  let state = (Number(seed) || 1) >>> 0;
  const unit = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  return {
    unit,
    between(low, high) {
      return low + unit() * (high - low);
    },
    integer(high) {
      return Math.floor(unit() * high);
    },
    choice(list) {
      return list[Math.floor(unit() * list.length)];
    },
    chance(odds) {
      return unit() < odds;
    },
    angle() {
      return unit() * Math.PI * 2;
    }
  };
}
