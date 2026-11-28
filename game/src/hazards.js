import { clamp, SPECS } from './config.js';

const FORMS = {
  knife: { speed: 178, spin: 7.3, w: 76, h: 36, threat: true, radius: 34 },
  pan: { speed: 214, spin: 3.4, w: 96, h: 58, threat: true, radius: 42 },
  roller: { speed: 264, spin: 9, w: 110, h: 46, threat: true, radius: 38 },
  pie: { speed: 108, spin: 8, w: 78, h: 42, threat: true, radius: 30 },
  rake: { speed: 76, spin: 0, w: 104, h: 54, threat: true, radius: 34 },
  oven: { speed: 0, spin: 0, w: 138, h: 116, threat: true, radius: 54, static: true },
  steam: { speed: 0, spin: 0, w: 66, h: 252, threat: true, radius: 0, static: true },
  cover: { speed: 0, spin: 0, w: 118, h: 96, threat: false, static: true },
  corn: { speed: 60, spin: 2.4, w: 40, h: 48, pickup: true },
  goldencorn: { speed: 58, spin: 3.1, w: 44, h: 52, pickup: true },
  shield: { speed: 54, spin: 1.8, w: 52, h: 54, pickup: true },
  flask: { speed: 66, spin: 2.6, w: 42, h: 56, pickup: true },
  pepper: { speed: 70, spin: 4.2, w: 40, h: 56, pickup: true }
};

const TABLES = {
  farmyard: { goldencorn: 10, shield: 12, cover: 16, corn: 38, rake: 24 },
  barn: { goldencorn: 10, shield: 12, cover: 14, corn: 24, rake: 16, knife: 14, pan: 10, pie: 6 },
  kitchen: { goldencorn: 10, shield: 12, cover: 10, corn: 22, knife: 20, pan: 16, pie: 10, oven: 10 }
};

const LANES = [360, 440, 520, 600];
const PICKUPS = new Set(['corn', 'goldencorn', 'shield', 'flask', 'pepper']);

function rollType(random, sceneId) {
  const table = TABLES[sceneId] || TABLES.farmyard;
  let total = 0;
  for (const key in table) total += table[key];
  let target = random.next() * total;
  for (const key in table) {
    target -= table[key];
    if (target <= 0) return key;
  }
  return 'corn';
}

export function makeProp(type, x, y, extra) {
  const form = FORMS[type] || FORMS.corn;
  const prop = {
    type, x, y,
    w: form.w, h: form.h,
    rot: 0, age: 0,
    cycle: Math.random() * 1.3,
    live: false, warning: false,
    spent: false, smashed: false, struck: false, near: false
  };
  return extra ? Object.assign(prop, extra) : prop;
}

export function makeProps() {
  return {
    items: [],
    spawn: 1.7,
    wave: 8.8,
    oven: 6.4,
    steam: 5.8,
    roller: 7.2,
    flask: 7.8,
    pepper: 10.5,
    lesson: false
  };
}

export function resetProps(props, random) {
  props.items.length = 0;
  props.spawn = 1.7;
  props.wave = random.between(8.6, 11.4);
  props.oven = random.between(SPECS.ovenLow, SPECS.ovenHigh);
  props.steam = random.between(SPECS.steamLow, SPECS.steamHigh);
  props.roller = random.between(SPECS.rollerLow, SPECS.rollerHigh);
  props.flask = random.between(SPECS.flaskLow, SPECS.flaskHigh);
  props.pepper = random.between(SPECS.pepperLow, SPECS.pepperHigh);
  props.lesson = false;
}

function addProp(props, random, type, y, offset) {
  if (props.items.length >= 22) return null;
  const prop = makeProp(
    type,
    1330 + random.between(0, 110) + (offset || 0),
    y === undefined ? random.pick(LANES) : y,
    { rot: random.between(-0.3, 0.3) }
  );
  props.items.push(prop);
  return prop;
}

function schedule(props, run, dt, events) {
  const random = run.random;
  const progress = run.progress;
  if (!props.lesson && run.distance > 26 && run.distance < 150) {
    props.lesson = true;
    addProp(props, random, 'corn', 520, 0);
  }

  const approach = run.distance > SPECS.kitchenWarn && run.distance < SCENE_START;
  const breathing = approach ? 1.22 : 1;
  props.spawn -= dt;
  if (props.spawn <= 0) {
    props.spawn = random.between(
      clamp(SPECS.spawnLow - progress * SPECS.spawnLowGain, 0.9, 1.6),
      clamp(SPECS.spawnHigh - progress * SPECS.spawnHighGain, 1.25, 2.18)
    ) * breathing;
    if (run.distance < SPECS.finish - 26) addProp(props, random, rollType(random, run.scene.id));
  }

  props.wave -= dt;
  if (props.wave <= 0 && run.distance > SPECS.waveFrom) {
    props.wave = (random.between(SPECS.waveLow, SPECS.waveHigh) - progress * 1.2) * breathing;
    const lane = random.pick(LANES);
    const first = addProp(props, random, run.sceneIndex === 0 ? 'rake' : 'knife', lane, 0);
    addProp(props, random, 'corn', lane === 600 ? 520 : lane + 80, first ? 94 : 0);
    events.push('wave');
  }

  props.oven -= dt;
  if (props.oven <= 0 && run.distance > SPECS.ovenFrom) {
    props.oven = random.between(SPECS.ovenLow, SPECS.ovenHigh);
    addProp(props, random, 'oven', random.pick([500, 650]));
  }

  props.steam -= dt;
  if (props.steam <= 0 && run.distance > SPECS.steamFrom) {
    props.steam = random.between(SPECS.steamLow, SPECS.steamHigh);
    addProp(props, random, 'steam', 660);
  }

  props.roller -= dt;
  if (props.roller <= 0 && run.distance > SPECS.rollerFrom) {
    props.roller = random.between(SPECS.rollerLow, SPECS.rollerHigh);
    addProp(props, random, 'roller', random.pick([520, 620]));
  }

  props.flask -= dt;
  if (props.flask <= 0 && run.distance > SPECS.flaskFrom) {
    props.flask = random.between(SPECS.flaskLow, SPECS.flaskHigh);
    addProp(props, random, 'flask', random.pick([420, 500, 580]));
  }

  props.pepper -= dt;
  if (props.pepper <= 0 && run.distance > SPECS.pepperFrom) {
    props.pepper = random.between(SPECS.pepperLow, SPECS.pepperHigh);
    addProp(props, random, 'pepper', random.pick([440, 540, 620]));
  }
}

const SCENE_START = 600;

export function moveProps(props, bird, run, dt, events) {
  schedule(props, run, dt, events);
  const fanActive = run.fan && run.fan.active > 0;
  const safe = bird.veiled || bird.dodge > 0 || bird.grace > 0
    || run.frenzy.active > 0 || run.soar.active > 0
    || run.rush.active > 0 || run.cackle.active > 0
    || run.soar.lift > 70 || fanActive;
  let smashWindow = run.rush.active > 0 ? SPECS.smashReach : 0;
  if (run.cackle.active > 0) smashWindow = Math.max(smashWindow, 1040);
  if (fanActive) smashWindow = Math.max(smashWindow, SPECS.fanReach);
  let smashBand = SPECS.smashBand + (run.cackle.active > 0 ? 90 : 0);
  if (fanActive) smashBand = Math.max(smashBand, SPECS.fanBand);

  for (let i = props.items.length - 1; i >= 0; i -= 1) {
    const item = props.items[i];
    const form = FORMS[item.type] || FORMS.corn;
    item.age += dt;
    if (!form.static) {
      const pace = run.drift + form.speed + (PICKUPS.has(item.type) || item.type === 'cover' ? 0 : run.progress * 32);
      item.x -= pace * dt;
    }
    item.rot += form.spin * dt;
    if (item.type === 'steam') {
      item.cycle += dt;
      const phase = item.cycle % 3;
      item.warning = phase > 0.55 && phase < 1.12;
      item.live = phase >= 1.12 && phase < 1.94;
    }
    if (item.x < -210) {
      props.items.splice(i, 1);
      continue;
    }
    if (item.spent) continue;

    if (form.pickup) {
      if (Math.abs(item.x - bird.x) < SPECS.pickupRadius && Math.abs(item.y - bird.groundY) < SPECS.pickupRadius) {
        item.spent = true;
        events.pickups.push({ type: item.type, item });
      }
      continue;
    }

    if (!form.threat) continue;
    const ahead = item.x - bird.x;
    if (smashWindow > 0 && ahead > -50 && ahead < smashWindow && Math.abs(item.y - bird.groundY) < smashBand) {
      item.smashed = true;
      item.spent = true;
      events.smashes.push({ type: item.type, item });
      continue;
    }

    let hits = false;
    if (item.type === 'steam') {
      hits = item.live && Math.abs(item.x - bird.x) < 40 && bird.groundY > item.y - 272 && bird.groundY < item.y + 18;
    } else if (item.type === 'oven') {
      hits = Math.abs(item.x - bird.x) < 66 && Math.abs(item.y - bird.groundY) < 70;
    } else {
      hits = Math.abs(item.x - bird.x) < form.radius + 22 && Math.abs(item.y - bird.groundY) < form.radius + 20;
    }
    if (hits) {
      item.struck = true;
      item.spent = true;
      if (!safe) events.hits.push({ type: item.type, item });
      continue;
    }

    if (!item.near && ahead < -58 && ahead > -140 && !safe && Math.abs(item.y - bird.groundY) < SPECS.nearRadius) {
      item.near = true;
      item.spent = true;
      events.near.push({ type: item.type, item });
    }
  }
}

export function propSnapshot(props) {
  return props.items.map((item) => ({
    type: item.type,
    x: Math.round(item.x),
    y: Math.round(item.y),
    active: item.type === 'steam' ? item.live : !item.spent,
    hit: item.struck,
    spent: item.spent,
    smashed: item.smashed
  }));
}
