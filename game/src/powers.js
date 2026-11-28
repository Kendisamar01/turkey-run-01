import { clamp } from './config.js';

export const POWERS = Object.freeze({
  frenzy: { label: 'GOBBLE FRENZY', badge: 'FRENZY', key: 'G', duration: 5, wait: 0.8, gain: 3.0, harvest: { pick: 6, near: 7, smash: 10, sneak: 4 } },
  soar: { label: 'CIDER SOAR', badge: 'CIDER', key: 'X', duration: 3.9, wait: 1.2, gain: 1.3, harvest: { pick: 5, near: 4, smash: 6, sneak: 3 } },
  cackle: { label: 'CACKLE BLAST', badge: 'CACKLE', key: 'V', duration: 3.1, wait: 1.4, gain: 2.4, harvest: { pick: 6, near: 8, smash: 9, sneak: 5 } },
  spin: { label: 'HUSK SPIN', badge: 'HUSK', key: 'T', duration: 3.4, wait: 1.8, gain: 1.5, harvest: { pick: 6, near: 7, smash: 11, sneak: 4 } },
  glide: { label: 'GRAVY GLIDE', badge: 'GRAVY', key: 'N', duration: 4.2, wait: 1.6, gain: 1.4, harvest: { pick: 5, near: 6, smash: 8, sneak: 4 } },
  fan: { label: 'FEATHER FAN', badge: 'FAN', key: 'K', duration: 3.4, wait: 4.4, gain: 2.2, harvest: { pick: 7, near: 8, smash: 10, sneak: 5 } },
  volley: { label: 'CRANBERRY VOLLEY', badge: 'BERRY', key: 'Z', duration: 3.8, wait: 4.1, gain: 1.6, harvest: { pick: 8, near: 8, smash: 12, sneak: 4 } },
  feast: { label: 'HARVEST FEAST', badge: 'FEAST', key: 'Y', duration: 4.2, wait: 3.6, gain: 2.6, harvest: { pick: 9, near: 8, smash: 11, sneak: 6 } },
  rally: { label: 'GOBBLE RALLY', badge: 'RALLY', key: 'U', duration: 5.4, wait: 5.8, gain: 2.8, harvest: { pick: 7, near: 9, smash: 12, sneak: 6 } },
  gust: { label: 'AUTUMN GUST', badge: 'GUST', key: 'B', duration: 3.2, wait: 5.3, gain: 1.7, harvest: { pick: 9, near: 10, smash: 13, sneak: 7 } },
  halo: { label: 'MOLASSES TIME', badge: 'SLOW', key: 'H', duration: 6.4, wait: 3.8, gain: 3.4, harvest: { pick: 8, near: 12, smash: 11, sneak: 8 } }
});

export const POWER_NAMES = Object.keys(POWERS);

function emptyMeter(name) {
  return {
    name,
    charge: 0,
    active: 0,
    span: POWERS[name].duration,
    wait: 0,
    uses: 0,
    ready: false,
    flash: 0,
    combo: 0
  };
}

export function makeMeters() {
  const meters = {};
  for (const name of POWER_NAMES) meters[name] = emptyMeter(name);
  return meters;
}

export function resetMeters(meters) {
  for (const name of POWER_NAMES) Object.assign(meters[name], emptyMeter(name));
}

export function fillMeter(meters, name) {
  const meter = meters[name];
  if (!meter) return;
  meter.charge = 100;
  meter.ready = meter.active <= 0 && meter.wait <= 0;
}

export function stageMeter(meters, name, active, uses) {
  const meter = meters[name];
  if (!meter) return;
  meter.active = active;
  meter.span = POWERS[name].duration;
  meter.uses = uses;
  meter.charge = 100;
  meter.wait = 0;
  meter.flash = 0.7;
  meter.ready = false;
}

export function running(meters, name) {
  return Boolean(meters[name] && meters[name].active > 0);
}

export function boostFrom(meters) {
  let total = 1;
  for (const name of POWER_NAMES) {
    if (meters[name].active > 0) total *= POWERS[name].gain;
  }
  return total;
}

export function ignite(meters, name, sound) {
  const meter = meters[name];
  if (!meter || meter.active > 0 || meter.wait > 0 || meter.charge < 100) return false;
  meter.charge = 0;
  meter.wait = POWERS[name].wait;
  meter.active = POWERS[name].duration;
  meter.span = POWERS[name].duration;
  meter.uses += 1;
  meter.flash = 1;
  meter.combo = 0;
  meter.ready = false;
  if (sound) sound.cue(name === 'gust' ? 'gust' : name === 'halo' ? 'halo' : name);
  return true;
}

export function feedMeters(meters, event, amount) {
  const amountSafe = Number.isFinite(amount) ? amount : 1;
  for (const name of POWER_NAMES) {
    const meter = meters[name];
    const yieldValue = (POWERS[name].harvest[event] || 0) * amountSafe;
    if (yieldValue > 0) meter.charge = clamp(meter.charge + yieldValue, 0, 100);
    meter.ready = meter.charge >= 100 && meter.active <= 0 && meter.wait <= 0;
  }
}

export function tickMeters(meters, delta) {
  for (const name of POWER_NAMES) {
    const meter = meters[name];
    meter.active = Math.max(0, meter.active - delta);
    meter.wait = Math.max(0, meter.wait - delta);
    meter.flash = Math.max(0, meter.flash - delta * 2);
    meter.ready = meter.charge >= 100 && meter.active <= 0 && meter.wait <= 0;
  }
}

export function describeMeters(meters) {
  const report = {};
  for (const name of POWER_NAMES) {
    const meter = meters[name];
    const spec = POWERS[name];
    const remaining = meter.active / spec.duration;
    report[name] = {
      charge: Math.floor(meter.charge),
      active: Number(meter.active.toFixed(2)),
      uses: meter.uses,
      ready: meter.ready,
      cooldown: Number(meter.wait.toFixed(2)),
      progress: Number((1 - remaining).toFixed(3)),
      combo: meter.combo,
      label: spec.label
    };
    if (name === 'soar') report[name].lift = Math.round(Math.sin(Math.PI * remaining) * 104);
  }
  return report;
}
