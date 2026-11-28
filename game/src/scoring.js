import { INK, TUNE, chainMultiplier, clamp } from './config.js';
import { boostFrom } from './powers.js';

export function freshChain() {
  return { count: 0, peak: 0, left: 0, mult: 1, pulse: 0, note: '' };
}

export function freshCascade() {
  return { spark: 0, active: 0, uses: 0, bursts: 0, flash: 0 };
}

export function buildChain(state, amount, note) {
  const chain = state.chain;
  chain.count = Math.min(TUNE.chainCap, chain.count + amount);
  chain.peak = Math.max(chain.peak, chain.count);
  chain.left = TUNE.chainTime;
  chain.mult = chainMultiplier(chain.count);
  chain.pulse = 1;
  if (note) chain.note = note;

  const cascade = state.cascade;
  if (cascade.active > 0) return false;
  cascade.spark = Math.min(TUNE.cascadeNeed, cascade.spark + amount + 1);
  if (cascade.spark < TUNE.cascadeNeed) return false;
  cascade.spark = 0;
  cascade.active = TUNE.cascadeTime;
  cascade.uses += 1;
  cascade.bursts += 1;
  cascade.flash = 1;
  return true;
}

export function shatterChain(state) {
  const chain = state.chain;
  chain.count = 0;
  chain.left = 0;
  chain.mult = 1;
  chain.pulse = 0;
  chain.note = '';
  state.cascade.spark = Math.max(0, state.cascade.spark - 3);
}

export function scoringFactor(state, meters) {
  let factor = state.chain.mult * boostFrom(meters);
  if (state.golden > 0) factor *= 2;
  if (state.chili.active > 0) factor *= 1.8;
  if (state.cascade.active > 0) factor *= TUNE.cascadeBoost;
  return factor;
}

export function award(state, base, label, tint, x, y, meters) {
  const gained = base * scoringFactor(state, meters);
  state.score += gained;
  state.scorePulse = 1;
  if (label) {
    state.pops.push({ text: `${label}${Math.round(gained)}`, tint: tint || INK.parchment, x, y, life: 1, span: 1 });
    if (state.pops.length > 32) state.pops.splice(0, state.pops.length - 32);
  }
  return gained;
}

export function tickScoring(state, delta) {
  const chain = state.chain;
  chain.pulse = Math.max(0, chain.pulse - delta * 1.8);
  if (chain.left > 0) {
    chain.left = Math.max(0, chain.left - delta);
    if (chain.left === 0) shatterChain(state);
  }
  const cascade = state.cascade;
  cascade.active = Math.max(0, cascade.active - delta);
  cascade.flash = Math.max(0, cascade.flash - delta * 1.6);
  state.scorePulse = Math.max(0, state.scorePulse - delta * 2.5);
  for (let i = state.pops.length - 1; i >= 0; i -= 1) {
    state.pops[i].life -= delta;
    if (state.pops[i].life <= 0) state.pops.splice(i, 1);
  }
}

export function cascadeShare(state) {
  if (state.cascade.active > 0) return clamp(state.cascade.active / TUNE.cascadeTime, 0, 1);
  return clamp(state.cascade.spark / TUNE.cascadeNeed, 0, 1);
}
