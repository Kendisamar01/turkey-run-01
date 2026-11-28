import { SPECS, sceneAt } from './config.js';
import { between, fromList } from './random.js';
import { guardBurst, grainBurst, steamCloud } from './particles.js';

const FORMS = Object.freeze({
  knife: { speed: 175, spin: 7.2, width: 76, height: 36 },
  oven: { speed: 0, spin: 0, width: 138, height: 116 },
  pie: { speed: 105, spin: 8, width: 72, height: 30 },
  rake: { speed: 75, spin: 0, width: 100, height: 54 },
  cover: { speed: 0, spin: 0, width: 118, height: 96 },
  corn: { speed: 0, spin: 0, width: 50, height: 34 },
  goldencorn: { speed: 0, spin: 0, width: 56, height: 62 },
  shield: { speed: 0, spin: 0, width: 60, height: 62 },
  pan: { speed: SPECS.panSpeed, spin: 3.4, width: 96, height: 58 },
  steam: { speed: 0, spin: 0, width: 66, height: SPECS.steamReach },
  roller: { speed: SPECS.rollerSpeed, spin: 9, width: 110, height: 46 }
});

export function makeProps() {
  return { items: [], spawn: 1.8, wave: 8, oven: 6, steam: 5.5, roller: 7 };
}

export function resetProps(props) {
  props.items.length = 0;
  props.spawn = 1.8;
  props.wave = 8;
  props.oven = 6;
  props.steam = 5.5;
  props.roller = 7;
}

function spawnItem(type, x, y, extra) {
  const form = FORMS[type] || FORMS.corn;
  const item = {
    type, x, y,
    speed: form.speed, spin: form.spin, rotation: 0, age: 0,
    phase: ((x % 97) / 97) * Math.PI * 2,
    width: form.width, height: form.height,
    warned: false, spent: false, struck: false, live: false
  };
  return Object.assign(item, extra || {});
}

function rollType(random, sceneId) {
  const roll = random();
  if (sceneId === 'farmyard') {
    if (roll < 0.11) return 'goldencorn';
    if (roll < 0.23) return 'shield';
    if (roll < 0.42) return 'cover';
    if (roll < 0.75) return 'corn';
    return 'rake';
  }
  if (sceneId === 'barnyard') {
    if (roll < 0.10) return 'goldencorn';
    if (roll < 0.22) return 'shield';
    if (roll < 0.36) return 'cover';
    if (roll < 0.59) return 'corn';
    if (roll < 0.82) return 'knife';
    if (roll < 0.95) return 'pan';
    return 'pie';
  }
  if (roll < 0.09) return 'goldencorn';
  if (roll < 0.21) return 'shield';
  if (roll < 0.32) return 'cover';
  if (roll < 0.55) return 'corn';
  if (roll < 0.75) return 'knife';
  if (roll < 0.91) return 'oven';
  return 'pan';
}

function spawnSound(type) {
  if (type === 'knife' || type === 'pan' || type === 'oven' || type === 'roller') return type + 'Pass';
  return '';
}

function launchOne(props, run) {
  const scene = sceneAt(run.distance);
  const type = rollType(run.random, scene.id);
  const lane = fromList(run.random, [360, 440, 520, 600]);
  const y = type === 'oven' ? fromList(run.random, [500, 650])
    : type === 'cover' || type === 'rake' || type === 'pan' ? fromList(run.random, [500, 580, 650])
      : lane;
  props.items.push(spawnItem(type, type === 'oven' ? 1344 : 1330, y));
  return spawnSound(type);
}

function launchPair(props, run) {
  const scene = sceneAt(run.distance);
  const first = fromList(run.random, [370, 460, 560]);
  const second = first < 500 ? 620 : 370;
  if (scene.id === 'farmyard') {
    props.items.push(spawnItem('rake', 1360, 650), spawnItem('corn', 1330, first));
  } else if (scene.id === 'barnyard') {
    props.items.push(spawnItem('knife', 1360, first), spawnItem('pan', 1430, second));
  } else {
    props.items.push(spawnItem('knife', 1360, first), spawnItem('oven', 1440, second));
  }
  return 'knifePass';
}

function schedulesNext(props, run) {
  const scene = sceneAt(run.distance);
  const base = scene.id === 'farmyard' ? 1.6 : scene.id === 'barnyard' ? 1.38 : 1.24;
  const low = Math.max(0.78, base - run.progress * 0.2);
  const high = Math.max(1.2, base + 0.5 - run.progress * 0.18);
  props.spawn = between(run.random, low, high);
}

function overlap(item, bird, pad) {
  return Math.abs(item.x - bird.x) < item.width / 2 + pad
    && Math.abs(item.y - bird.y) < item.height / 2 + pad;
}

function collides(item, bird) {
  if (item.type === 'knife') return Math.hypot(item.x - bird.x, item.y - bird.y) < 34;
  if (item.type === 'oven') return overlap(item, bird, 14);
  if (item.type === 'pie' || item.type === 'rake') return overlap(item, bird, 18);
  if (item.type === 'pan') return overlap(item, bird, 22);
  if (item.type === 'roller') return overlap(item, bird, 20);
  if (item.type === 'steam') {
    return Math.abs(item.x - bird.x) < item.width / 2 + 18
      && bird.y > item.y - item.height - 10
      && bird.y < item.y + 12;
  }
  return false;
}

function isThreat(item) {
  return item.type === 'knife' || item.type === 'oven' || item.type === 'pie'
    || item.type === 'rake' || item.type === 'pan' || item.type === 'roller'
    || (item.type === 'steam' && item.live);
}

export function moveProps(props, run, bird, dt) {
  const events = {};
  props.spawn -= dt;
  props.wave -= dt;
  props.oven -= dt;
  props.steam -= dt;
  props.roller -= dt;

  const room = props.items.length < 18;
  if (!run.staged && room && props.spawn <= 0 && run.distance < SPECS.goal - 26) {
    const cue = launchOne(props, run);
    if (cue) events[cue] = true;
    schedulesNext(props, run);
  }

  if (!run.staged && room && props.wave <= 0 && run.distance > 250) {
    const cue = launchPair(props, run);
    events[cue] = true;
    props.wave = between(run.random, 8.5, 11.5) - run.progress * 1.2;
  }

  if (run.stageIndex === 2 && !run.staged && room && props.oven <= 0) {
    props.items.push(spawnItem('oven', 1360, fromList(run.random, [500, 650])));
    props.oven = between(run.random, 6.2, 8.4);
    events.ovenPass = true;
  }

  if (run.stageIndex === 2 && !run.staged && room && run.distance > 640 && props.steam <= 0) {
    props.items.push(spawnItem('steam', 1360, 660));
    props.steam = between(run.random, 4.8, 7);
    events.steamAlert = true;
  }

  if (run.stageIndex === 2 && !run.staged && room && run.distance > 710 && props.roller <= 0) {
    props.items.push(spawnItem('roller', 1360, 650));
    props.roller = between(run.random, 6.8, 9.2);
    events.rollerPass = true;
  }

  for (let index = props.items.length - 1; index >= 0; index -= 1) {
    const item = props.items[index];
    item.age += dt;
    const rush = item.type === 'steam' || item.type === 'cover' ? 0 : run.progress * 36;
    item.x -= (run.drift + item.speed + rush) * dt;
    item.rotation += item.spin * dt;

    if (item.type === 'steam') {
      const cycle = item.age % SPECS.steamCycle;
      item.live = cycle >= SPECS.steamWarn && cycle <= SPECS.steamWarn + SPECS.steamBlast;
    }

    if (item.x < -190) {
      props.items.splice(index, 1);
      continue;
    }

    if (!item.spent && (item.type === 'corn' || item.type === 'goldencorn' || item.type === 'shield')
      && Math.hypot(item.x - bird.x, item.y - bird.y) < 62) {
      item.spent = true;
      if (item.type === 'goldencorn') {
        run.power.golden = SPECS.goldTime;
        grainBurst(run.sparks, run.random, item.x, item.y);
        events.golden = true;
      } else if (item.type === 'shield') {
        bird.guard = 1;
        bird.guardFlash = SPECS.goldTime * 0.17;
        guardBurst(run.sparks, run.random, item.x, item.y);
        events.guard = true;
      } else {
        events.collect = true;
      }
    }

    const safe = bird.veiled || bird.dodge > 0 || bird.grace > 0 || run.frenzy.active > 0;
    if (!safe && isThreat(item) && !item.struck && collides(item, bird)) {
      item.struck = true;
      if (bird.guard > 0) events.guardBreak = true;
      else events.hit = true;
    }

    if (!item.warned && item.x < bird.x - 76 && Math.abs(item.y - bird.y) < 112
      && isThreat(item) && !item.struck && !safe && item.age < 4) {
      item.warned = true;
      events.near = true;
    }
  }

  if (events.steamAlert && run.streakClock <= 0) {
    run.streakClock = 0.2;
    steamCloud(run.sparks, run.random, 1340, 630);
  }

  if (events.ovenPass && run.passClock <= 0) {
    run.passClock = 0.25;
  }

  return events;
}
