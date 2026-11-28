import { TUNING, stageAt } from './config.js';
import { randomBetween, randomChoice } from './random.js';
import { emit, emitGold, emitShield } from './particles.js';

const ITEM_SHAPES = Object.freeze({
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
    spawnClock: 1.0,
    ovenClock: 5.2,
    steamClock: 5.5,
    rollerClock: 6.5
  };
}

export function resetHazards(hazards) {
  hazards.items.length = 0;
  hazards.spawnClock = 1.0;
  hazards.ovenClock = 5.2;
  hazards.steamClock = 5.5;
  hazards.rollerClock = 6.5;
}

export function createItem(type, x, y, extra) {
  const shape = ITEM_SHAPES[type] || ITEM_SHAPES.corn;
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

function spawnRandomItem(hazards, world) {
  const stage = stageAt(world.distance);
  const roll = world.random();
  const laneY = randomChoice(world.random, [360, 440, 520, 600]);
  let item = null;
  let sound = '';

  if (stage.id === 'farmyard') {
    if (roll < 0.10) item = createItem('goldencorn', 1330, laneY);
    else if (roll < 0.22) item = createItem('shield', 1330, laneY);
    else if (roll < 0.44) item = createItem('cover', 1330, 650);
    else if (roll < 0.72) item = createItem('corn', 1330, laneY);
    else item = createItem('rake', 1330, 650);
  } else if (stage.id === 'barnyard') {
    if (roll < 0.09) item = createItem('goldencorn', 1330, laneY);
    else if (roll < 0.19) item = createItem('shield', 1330, laneY);
    else if (roll < 0.34) item = createItem('cover', 1330, 650);
    else if (roll < 0.52) item = createItem('corn', 1330, laneY);
    else if (roll < 0.78) item = createItem('knife', 1330, laneY);
    else if (roll < 0.93) item = createItem('pan', 1330, randomChoice(world.random, [420, 510, 600]));
    else item = createItem('pie', 1330, 650);
    sound = item.type === 'knife' ? 'knife' : item.type === 'pan' ? 'pan' : '';
  } else {
    if (roll < 0.08) item = createItem('goldencorn', 1330, laneY);
    else if (roll < 0.17) item = createItem('shield', 1330, laneY);
    else if (roll < 0.30) item = createItem('cover', 1330, 650);
    else if (roll < 0.43) item = createItem('corn', 1330, laneY);
    else if (roll < 0.66) item = createItem('knife', 1330, laneY);
    else if (roll < 0.82) item = createItem('oven', 1340, randomChoice(world.random, [500, 590, 650]));
    else if (roll < 0.93) item = createItem('pan', 1330, randomChoice(world.random, [420, 510, 600]));
    else item = createItem('pie', 1330, 650);
    sound = item.type === 'knife' ? 'knife' : item.type === 'oven' ? 'oven' : item.type === 'pan' ? 'pan' : '';
  }

  hazards.items.push(item);
  const base = stage.id === 'farmyard' ? 1.4 : stage.id === 'barnyard' ? 1.1 : 0.88;
  hazards.spawnClock = randomBetween(world.random, Math.max(0.5, base - world.progress * 0.30), Math.max(0.9, base + 0.55 - world.progress * 0.25));
  return sound;
}

function overlapsBox(item, turkey, padding) {
  return Math.abs(item.x - turkey.x) < item.width / 2 + padding && Math.abs(item.y - turkey.y) < item.height / 2 + padding;
}

function collides(item, turkey) {
  if (item.type === 'knife') return Math.hypot(item.x - turkey.x, item.y - turkey.y) < 34;
  if (item.type === 'oven') return overlapsBox(item, turkey, 24);
  if (item.type === 'pie') return overlapsBox(item, turkey, 20);
  if (item.type === 'rake') return overlapsBox(item, turkey, 18);
  if (item.type === 'pan') return overlapsBox(item, turkey, 28);
  if (item.type === 'roller') return overlapsBox(item, turkey, 22);
  if (item.type === 'steam') {
    const top = item.y - item.height;
    return Math.abs(item.x - turkey.x) < item.width / 2 + 20 && turkey.y > top - 10 && turkey.y < item.y + 12;
  }
  return false;
}

function isDangerous(item) {
  return item.type === 'knife' || item.type === 'oven' || item.type === 'pie' || item.type === 'rake' || item.type === 'pan' || item.type === 'roller' || (item.type === 'steam' && item.active);
}

export function updateHazards(hazards, world, turkey, dt) {
  const events = {};
  hazards.spawnClock -= dt;
  hazards.ovenClock -= dt;
  hazards.steamClock -= dt;
  hazards.rollerClock -= dt;

  if (!world.staged && hazards.spawnClock <= 0 && hazards.items.length < 16 && world.distance < TUNING.finishDistance - 24) {
    const sound = spawnRandomItem(hazards, world);
    if (sound) events[sound + 'Pass'] = true;
  }

  if (world.stageIndex === 2 && !world.staged && hazards.ovenClock <= 0 && hazards.items.length < 16) {
    hazards.items.push(createItem('oven', 1360, randomChoice(world.random, [500, 590, 650])));
    hazards.ovenClock = randomBetween(world.random, 4.8, 7.2);
    events.ovenPass = true;
  }

  if (world.stageIndex === 2 && world.distance > 640 && !world.staged && hazards.steamClock <= 0 && hazards.items.length < 16) {
    hazards.items.push(createItem('steam', 1360, 660));
    hazards.steamClock = randomBetween(world.random, 3.8, 5.8);
    events.steamAlert = true;
  }

  if (world.stageIndex === 2 && world.distance > 710 && !world.staged && hazards.rollerClock <= 0 && hazards.items.length < 16) {
    hazards.items.push(createItem('roller', 1360, 650));
    hazards.rollerClock = randomBetween(world.random, 5.5, 8.0);
    events.rollerPass = true;
  }

  for (let index = hazards.items.length - 1; index >= 0; index -= 1) {
    const item = hazards.items[index];
    item.age += dt;
    const rush = item.type === 'steam' || item.type === 'cover' ? 0 : world.progress * 55;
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

    if (!item.spent && (item.type === 'corn' || item.type === 'goldencorn' || item.type === 'shield') && Math.hypot(item.x - turkey.x, item.y - turkey.y) < 60) {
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
          x: item.x, y: item.y, count: 8, speed: 95, life: 0.45, size: 4,
          colors: ['#fff2d4', '#f3bd57'], kind: 'spark', gravity: -60
        });
        events.collect = true;
      }
    }

    if (isDangerous(item) && !item.hit && !turkey.hidden && turkey.invulnerable <= 0 && collides(item, turkey)) {
      item.hit = true;
      if (turkey.shield > 0) events.shieldBreak = true;
      else events.hit = true;
    }

    if (!item.near && item.x < turkey.x - 74 && Math.abs(item.y - turkey.y) < 110 && isDangerous(item) && !item.hit) {
      item.near = true;
      events.near = true;
    }
  }
  return events;
}
