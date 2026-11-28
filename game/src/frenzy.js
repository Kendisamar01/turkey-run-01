import { SPECS } from './config.js';

export function makeFrenzy() {
  return { charge: 0, active: 0, uses: 0, ready: false, flicker: 0 };
}

export function resetFrenzy(state) {
  state.charge = 0;
  state.active = 0;
  state.uses = 0;
  state.ready = false;
  state.flicker = 0;
}

export function feedFrenzy(state, amount) {
  if (state.active > 0) return false;
  state.charge = Math.min(SPECS.frenzyCost, state.charge + amount);
  const freshlyReady = state.charge >= SPECS.frenzyCost && !state.ready;
  state.ready = state.charge >= SPECS.frenzyCost;
  return freshlyReady;
}

export function lightFrenzy(state) {
  if (state.active > 0 || state.charge < SPECS.frenzyCost) return false;
  state.charge = 0;
  state.ready = false;
  state.active = SPECS.frenzyTime;
  state.uses += 1;
  state.flicker = 1;
  return true;
}

export function tickFrenzy(state, dt) {
  if (state.active > 0) state.active = Math.max(0, state.active - dt);
  state.flicker = Math.max(0, state.flicker - dt * 1.6);
}
