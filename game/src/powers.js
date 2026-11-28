import { limit } from './config.js';

export const POWERS = Object.freeze({
  frenzy: { label: 'GOBBLE FRENZY', key: 'G', short: 'GOBBLE', time: 5.0, wait: 0.8, boost: 3.0, gain: { corn: 6, near: 7, smash: 10, sneak: 4 } },
  soar: { label: 'CIDER SOAR', key: 'X', short: 'CIDER', time: 3.9, wait: 1.2, boost: 1.3, gain: { corn: 5, near: 4, smash: 6, sneak: 3 } },
  cackle: { label: 'CACKLE BLAST', key: 'V', short: 'CACKLE', time: 3.1, wait: 1.4, boost: 2.4, gain: { corn: 6, near: 8, smash: 9, sneak: 5 } },
  spin: { label: 'HUSK SPIN', key: 'T', short: 'HUSK', time: 3.4, wait: 1.8, boost: 1.5, gain: { corn: 6, near: 7, smash: 11, sneak: 4 } },
  glide: { label: 'GRAVY GLIDE', key: 'N', short: 'GRAVY', time: 4.2, wait: 1.6, boost: 1.4, gain: { corn: 5, near: 6, smash: 8, sneak: 4 } },
  fan: { label: 'FEATHER FAN', key: 'K', short: 'FAN', time: 3.4, wait: 4.4, boost: 2.2, gain: { corn: 7, near: 8, smash: 10, sneak: 5 } },
  volley: { label: 'CRANBERRY VOLLEY', key: 'Z', short: 'BERRY', time: 3.8, wait: 4.1, boost: 1.6, gain: { corn: 8, near: 8, smash: 12, sneak: 4 } },
  feast: { label: 'HARVEST FEAST', key: 'Y', short: 'FEAST', time: 4.2, wait: 3.6, boost: 2.6, gain: { corn: 9, near: 8, smash: 11, sneak: 6 } },
  rally: { label: 'GOBBLE RALLY', key: 'U', short: 'RALLY', time: 5.4, wait: 5.8, boost: 2.8, gain: { corn: 7, near: 9, smash: 12, sneak: 6 } },
  gust: { label: 'AUTUMN GUST', key: 'B', short: 'GUST', time: 3.2, wait: 5.3, boost: 1.7, gain: { corn: 9, near: 10, smash: 13, sneak: 7 } },
  halo: { label: 'MOLASSES TIME', key: 'H', short: 'SLOW', time: 6.4, wait: 3.8, boost: 3.4, gain: { corn: 8, near: 12, smash: 11, sneak: 8 } }
});

export const POWER_NAMES = Object.keys(POWERS);

function emptyMeter(name) {
  const spec = POWERS[name];
  return {
    name,
    charge: 0,
    active: 0,
    span: spec.time,
    wait: 0,
    uses: 0,
    ready: false,
    spark: 0,
    items: 0
  };
}

export function makePowers() {
  const set = {};
  for (const name of POWER_NAMES) set[name] = emptyMeter(name);
  return set;
}

export function resetPowers(set) {
  for (const name of POWER_NAMES) Object.assign(set[name], emptyMeter(name));
}

export function fillPower(set, name) {
  if (!set[name]) return;
  set[name].charge = 100;
  set[name].ready = true;
}

export function stagePower(set, name, active, uses, charge) {
  if (!set[name]) return;
  const slot = set[name];
  slot.active = active;
  slot.span = POWERS[name].time;
  slot.uses = uses;
  slot.charge = charge === undefined ? 100 : charge;
  slot.ready = true;
  slot.wait = 0;
  slot.spark = 0.6;
}

export function isRunning(set, name) {
  return Boolean(set[name] && set[name].active > 0);
}

export function boostFrom(set) {
  let total = 1;
  for (const name of POWER_NAMES) if (set[name].active > 0) total *= POWERS[name].boost;
  return total;
}

export function ignitePower(set, name, sound) {
  const slot = set[name];
  if (!slot || slot.active > 0 || slot.charge < 100 || slot.wait > 0) return false;
  slot.charge = 0;
  slot.ready = false;
  slot.active = POWERS[name].time;
  slot.span = POWERS[name].time;
  slot.wait = POWERS[name].wait;
  slot.uses += 1;
  slot.spark = 1;
  slot.items = 0;
  if (sound) sound.cue(name === 'gust' ? 'gust' : name === 'halo' ? 'halo' : name);
  return true;
}

export function feedPowers(set, event, amount) {
  for (const name of POWER_NAMES) {
    const slot = set[name];
    const gain = (POWERS[name].gain[event] || 0) * (amount || 1);
    if (gain > 0) slot.charge = limit(slot.charge + gain, 0, 100);
    slot.ready = slot.charge >= 100 && slot.wait <= 0 && slot.active <= 0;
  }
}

export function advancePowers(set, delta) {
  for (const name of POWER_NAMES) {
    const slot = set[name];
    slot.wait = Math.max(0, slot.wait - delta);
    slot.active = Math.max(0, slot.active - delta);
    slot.spark = Math.max(0, slot.spark - delta * 1.8);
    slot.ready = slot.charge >= 100 && slot.wait <= 0 && slot.active <= 0;
  }
}

export function reportPowers(set) {
  const report = {};
  for (const name of POWER_NAMES) {
    const slot = set[name];
    const left = slot.active / POWERS[name].time;
    report[name] = {
      charge: Math.floor(slot.charge),
      active: Number(slot.active.toFixed(2)),
      uses: slot.uses,
      ready: slot.ready,
      cooldown: Number(slot.wait.toFixed(2)),
      progress: Number((1 - left).toFixed(3)),
      combo: slot.items,
      label: POWERS[name].label
    };
    if (name === 'soar') report[name].lift = Math.round(Math.sin(Math.PI * left) * 104);
  }
  return report;
}
