import { SPECS } from './config.js';

export function makeSoar() {
  return { charge: 0, active: 0, uses: 0, ready: false, lift: 0, grace: 0, sparkle: 0 };
}

export function resetSoar(state) {
  state.charge = 0;
  state.active = 0;
  state.uses = 0;
  state.ready = false;
  state.lift = 0;
  state.grace = 0;
  state.sparkle = 0;
}

export function feedSoar(state, amount) {
  if (state.active > 0) return false;
  state.charge = Math.min(SPECS.soarCost, state.charge + amount);
  const freshlyReady = state.charge >= SPECS.soarCost && !state.ready;
  state.ready = state.charge >= SPECS.soarCost;
  return freshlyReady;
}

export function igniteSoar(state) {
  if (state.active > 0 || state.charge < SPECS.soarCost) return false;
  state.charge = 0;
  state.ready = false;
  state.active = SPECS.soarTime;
  state.uses += 1;
  state.grace = 0.45;
  state.sparkle = 1;
  return true;
}

export function tickSoar(state, dt) {
  if (state.active > 0) state.active = Math.max(0, state.active - dt);
  state.grace = Math.max(0, state.grace - dt);
  state.sparkle = Math.max(0, state.sparkle - dt * 1.7);
  const rising = state.active > SPECS.soarTime - 0.55;
  const falling = state.active > 0 && state.active < 0.6;
  const wanted = state.active > 0 ? SPECS.soarLift : 0;
  const pace = rising ? 4.8 : falling ? 2.6 : 9;
  state.lift += (wanted - state.lift) * (1 - Math.exp(-pace * dt));
  if (state.active <= 0 && state.lift < 1) state.lift = 0;
}
