import { TUNING, stageAt } from './config.js';
import { randomBetween, randomChoice } from './random.js';
import { emit, emitGold, emitShield } from './particles.js';

const SHAPES = Object.freeze({
  knife: { vx: 175, spin: 7.2, width: 76, height: 36 },
  oven: { vx: 0, spin: 0, width: 138, height: 116 },
  pie: { vx: 105, spin: 8, width: 72, height: 30 },
  rake: { vx: 75, spin: 0, width: 100, height: 54 },
  cover: { vx: 0, spin: 0, width: 118, height: 96 },
  corn: { vx: 0, spin: 0, width: 50, height: 34 },
  goldencorn: { vx: 0, spin: 0, width: 56, height: 62 },
  shield: { vx: 0, spin: 0, width: 60, height: 62 },
  pan: { vx: TUNING.panSpeed, spin: 3.4, width: 96, height: 58 },
  steam: { vx: 0, spin: 0, width: 66, height: TUNING.steamHeight },
  roller: { vx: TUNING.rollerSpeed, spin: 9, width: 110, height: 46 }
});

export function createHazards() {
  return {
    items: [],
    spawnClock: 1.8,
    waveClock: 8,
    ovenClock: 6,
    steamClock: 5.5,
    rollerClock: 7
  };
}

export function resetHazards(hazards) {
  hazards.items.length = 0;
  hazards.spawnClock = 1.8;
  hazards.waveClock = 8;
  hazards.ovenClock = 6;
  hazards.steamClock = 5.5;
  hazards.rollerClock = 7;
}

export function createItem(type, x, y, extra) {
  const shape = SHAPES[type] || SHAPES.corn;
  const item = {
    type, x, y,
    vx: shape.vx,
    spin: shape.spin,
    rotation: 0,
    age: 0,
    phase: ((x % 97) / 97) * Math.PI * 2,
    width: shape.width,
    height: shape.height,
    near: false,
    spent: false,
    hit: false,
    active: false
  };
  return Object.assign(item, extra || {});
}

function pickType(world, roll, stageId) {
  if (stageId === 'farmyard') {
    if (roll < 0.11) return 'goldencorn';
    if (roll < 0.22) return 'shield';
    if (roll < 0.40) return 'cover';
    if (roll < 0.73) return 'corn';
    return 'rake';
  }
  if (stageId === 'barnyard') {
    if (roll < 0.10) return 'goldencorn';
    if (roll < 0.21) return 'shield';
    if (roll < 0.35) return 'cover';
    if (roll < 0.58) return 'corn';
    if (roll < 0.81) return 'knife';
    if (roll < 0.94) return 'pan';
    return 'pie';
  }
  if (roll < 0.09) return 'goldencorn';
  if (roll < 0.20) return 'shield';
  if (roll < 0.31) return 'cover';
  if (roll < 0.54) return 'corn';
  if (roll < 0.74) return 'knife';
  if (roll < 0.90) return 'oven';
  return 'pan';
}

function dangerSound(type) {
  if (type === 'knife') return 'knife';
  if (type === 'pan') return 'pan';
  if (type === 'oven') return 'oven';
  if (type === 'roller') return 'roller';
  return '';
}

function spawnOne(hazards, world) {
  const stage = stageAt(world.distance);
  const type = pickType(world, world.random(), stage.id);
  const lane = randomChoice(world.random, [360, 440, 520, 600]);
  const y = type === 'oven' ? randomChoice(world.random, [500, 650])
    : type === 'cover' || type === 'rake' || type === 'pan' ? randomChoice(world.random, [500, 580, 650])
      : lane;
  const item = createItem(type, type === 'oven' ? 1344 : 1330, y);
  hazards.items.push(item);
  return dangerSound(type);
}

function spawnWave(hazards, world) {
  const stage = stageAt(world.distance);
  const firstLane = randomChoice(world.random, [370, 460, 560]);
  const secondLane = firstLane < 500 ? 620 : 370;
  if (stage.id === 'farmyard') {
    hazards.items.push(createItem('rake', 1360, 650), createItem('corn', 1330, firstLane));
  } else if (stage.id === 'barnyard') {
    hazards.items.push(createItem('knife', 1360, firstLane), createItem('pan', 1430, secondLane));
  } else {
    hazards.items.push(createItem('knife', 1360, firstLane), createItem('oven', 1440, secondLane));
  }
  return 'knife';
}

function overlaps(item, turkey, padding) {
  return Math.abs(item.x - turkey.x) < item.width / 2 + padding && Math.abs(item.y - turkey.y) < item.height / 2 + padding;
}

function collides(item, turkey) {
  if (item.type === 'knife') return Math.hypot(item.x - turkey.x, item.y - turkey.y) < 34;
  if (item.type === 'oven') return overlaps(item, turkey, 14);
  if (item.type === 'pie') return overlaps(item, turkey, 18);
  if (item.type === 'rake') return overlaps(item, turkey, 18);
  if (item.type === 'pan') return overlaps(item, turkey, 22);
  if (item.type === 'roller') return overlaps(item, turkey, 20);
  if (item.type === 'steam') {
    return Math.abs(item.x - turkey.x) < item.width / 2 + 18
      && turkey.y > item.y - item.height - 10
      && turkey.y < item.y + 12;
  }
  return false;
}

function isDangerous(item) {
  return item.type === 'knife' || item.type === 'oven' || item.type === 'pie'
    || item.type === 'rake' || item.type === 'pan' || item.type === 'roller'
    || (item.type === 'steam' && item.active);
}

function scheduleNext(hazards, world) {
  const stage = stageAt(world.distance);
  const base = stage.id === 'farmyard' ? 1.6 : stage.id === 'barnyard' ? 1.38 : 1.24;
  const low = Math.max(0.78, base - world.progress * 0.2);
  const high = Math.max(1.2, base + 0.5 - world.progress * 0.18);
  hazards.spawnClock = randomBetween(world.random, low, high);
}

export function updateHazards(hazards, world, turkey, dt) {
  const events = {};
  hazards.spawnClock -= dt;
  hazards.waveClock -= dt;
  hazards.ovenClock -= dt;
  hazards.steamClock -= dt;
  hazards.rollerClock -= dt;

  const room = hazards.items.length < 18;
  if (!world.staged && room && hazards.spawnClock <= 0 && world.distance < TUNING.finishDistance - 26) {
    const sound = spawnOne(hazards, world);
    if (sound) events[sound + 'Pass'] = true;
    scheduleNext(hazards, world);
  }

  if (!world.staged && room && hazards.waveClock <= 0 && world.distance > 250) {
    const sound = spawnWave(hazards, world);
    if (sound) events[sound + 'Pass'] = true;
    hazards.waveClock = randomBetween(world.random, 8.5, 11.5) - world.progress * 1.2;
  }

  if (world.stageIndex === 2 && !world.staged && room && hazards.ovenClock <= 0) {
    hazards.items.push(createItem('oven', 1360, randomChoice(world.random, [500, 650])));
    hazards.ovenClock = randomBetween(world.random, 6.2, 8.4);
    events.ovenPass = true;
  }

  if (world.stageIndex === 2 && !world.staged && room && world.distance > 640 && hazards.steamClock <= 0) {
    hazards.items.push(createItem('steam', 1360, 660));
    hazards.steamClock = randomBetween(world.random, 4.8, 7);
    events.steamAlert = true;
  }

  if (world.stageIndex === 2 && !world.staged && room && world.distance > 710 && hazards.rollerClock <= 0) {
    hazards.items.push(createItem('roller', 1360, 650));
    hazards.rollerClock = randomBetween(world.random, 6.8, 9.2);
    events.rollerPass = true;
  }

  for (let index = hazards.items.length - 1; index >= 0; index -= 1) {
    const item = hazards.items[index];
    item.age += dt;
    const rush = item.type === 'steam' || item.type === 'cover' ? 0 : world.progress * 36;
    item.x -= (world.scroll + item.vx + rush) * dt;
    item.rotation += item.spin * dt;

    if (item.type === 'steam') {
      const cycle = item.age % TUNING.steamCycle;
      item.active = cycle >= TUNING.steamWarn && cycle <= TUNING.steamWarn + TUNING.steamActive;
    }

    if (item.x < -190) {
      hazards.items.splice(index, 1);
      continue;
    }

    if (!item.spent && (item.type === 'corn' || item.type === 'goldencorn' || item.type === 'shield')
      && Math.hypot(item.x - turkey.x, item.y - turkey.y) < 62) {
      item.spent = true;
      if (item.type === 'goldencorn') {
        world.power.golden = TUNING.goldenDuration;
        emitGold(world.particles, world.random, item.x, item.y);
        events.golden = true;
      } else if (item.type === 'shield') {
        turkey.shield = 1;
        turkey.shieldFlash = TUNING.shieldGlow;
        emitShield(world.particles, world.random, item.x, item.y);
        events.shield = true;
      } else {
        emit(world.particles, world.random, {
          x: item.x, y: item.y, count: 9, speed: 105, life: 0.45, size: 4,
          colors: ['#fff2d4', '#f3bd57', '#ffd166'], kind: 'spark', gravity: -60
        });
        events.collect = true;
      }
    }

    const protectedBird = turkey.hidden || turkey.dodge > 0 || turkey.invulnerable > 0;
    if (!protectedBird && isDangerous(item) && !item.hit && collides(item, turkey)) {
      item.hit = true;
      if (turkey.shield > 0) events.shieldBreak = true;
      else events.hit = true;
    }

    if (!item.near && item.x < turkey.x - 76 && Math.abs(item.y - turkey.y) < 112
      && isDangerous(item) && !item.hit && !protectedBird && item.age < 4) {
      item.near = true;
      events.near = true;
    }
  }
  return events;
}
