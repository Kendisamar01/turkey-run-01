import { TUNING, stageAt } from './config.js';
import { randomBetween, randomChoice } from './random.js';

export function createHazards() {
  return { items: [], spawnClock: 1.1, knifeClock: 8, ovenClock: 5 };
}

export function resetHazards(hazards) {
  hazards.items.length = 0;
  hazards.spawnClock = 1.1;
  hazards.knifeClock = 8;
  hazards.ovenClock = 5;
}

export function createItem(type, x, y, extra) {
  const base = {
    type, x, y, vx: 0, rotation: 0, spin: 0,
    age: 0, phase: 0, width: 60, height: 60,
    near: false, spent: false, hit: false
  };
  if (type === 'knife') Object.assign(base, { vx: 175, spin: 7.2, width: 76, height: 36 });
  if (type === 'oven') Object.assign(base, { width: 138, height: 116 });
  if (type === 'pie') Object.assign(base, { vx: 105, spin: 8, width: 72, height: 30 });
  if (type === 'rake') Object.assign(base, { vx: 75, width: 100, height: 54 });
  if (type === 'cover') Object.assign(base, { width: 118, height: 96 });
  if (type === 'corn') Object.assign(base, { width: 50, height: 34 });
  base.phase = (x % 97) / 97 * Math.PI * 2;
  return Object.assign(base, extra || {});
}

function spawnRandomItem(hazards, world) {
  const stage = stageAt(world.distance);
  const roll = world.random();
  const y = randomChoice(world.random, [320, 405, 490, 572]);
  let item;
  if (stage.id === 'farmyard') {
    if (roll < 0.3) item = createItem('cover', 1330, 572);
    else if (roll < 0.64) item = createItem('corn', 1330, y);
    else item = createItem('rake', 1330, 580);
  } else if (stage.id === 'barnyard') {
    if (roll < 0.2) item = createItem('cover', 1330, 572);
    else if (roll < 0.42) item = createItem('corn', 1330, y);
    else if (roll < 0.74) item = createItem('knife', 1330, y);
    else item = createItem('pie', 1330, 578);
  } else {
    if (roll < 0.14) item = createItem('cover', 1330, 575);
    else if (roll < 0.34) item = createItem('corn', 1330, y);
    else if (roll < 0.72) item = createItem('knife', 1330, y);
    else if (roll < 0.92) item = createItem('oven', 1340, randomChoice(world.random, [420, 505, 586]));
    else item = createItem('pie', 1330, 578);
  }
  hazards.items.push(item);
  if (item.type === 'knife') return { knife: true };
  if (item.type === 'oven') return { oven: true };
  return {};
}

function overlapsCircle(item, turkey, radius) {
  return Math.hypot(item.x - turkey.x, item.y - turkey.y) < radius + 24;
}

function overlapsBox(item, turkey, padding) {
  return Math.abs(item.x - turkey.x) < item.width / 2 + padding && Math.abs(item.y - turkey.y) < item.height / 2 + padding;
}

function collides(item, turkey) {
  if (item.type === 'knife') return overlapsCircle(item, turkey, 34);
  if (item.type === 'oven') return overlapsBox(item, turkey, 24);
  if (item.type === 'pie') return overlapsBox(item, turkey, 20);
  if (item.type === 'rake') return overlapsBox(item, turkey, 18);
  return false;
}

export function updateHazards(hazards, world, turkey, dt) {
  const events = {};
  hazards.spawnClock -= dt;
  hazards.knifeClock -= dt;
  hazards.ovenClock -= dt;

  if (!world.staged && hazards.spawnClock <= 0 && hazards.items.length < 15 && world.distance < TUNING.finishDistance - 24) {
    const sound = spawnRandomItem(hazards, world);
    if (sound.knife) events.knifePass = true;
    if (sound.oven) events.ovenPass = true;
    const stage = stageAt(world.distance);
    const low = stage.id === 'farmyard' ? 1.45 : stage.id === 'barnyard' ? 1.05 : 0.82;
    const high = low + 0.65;
    hazards.spawnClock = randomBetween(world.random, low, high);
  }

  if (world.stageIndex === 2 && !world.staged && hazards.ovenClock <= 0 && hazards.items.length < 15) {
    hazards.items.push(createItem('oven', 1360, randomChoice(world.random, [420, 505, 586])));
    hazards.ovenClock = randomBetween(world.random, 4.8, 7.2);
    events.ovenPass = true;
  }

  for (let index = hazards.items.length - 1; index >= 0; index -= 1) {
    const item = hazards.items[index];
    item.age += dt;
    item.x -= (world.scroll + item.vx) * dt;
    item.rotation += item.spin * dt;
    if (item.x < -190) {
      hazards.items.splice(index, 1);
      continue;
    }

    if (item.type === 'corn' && !item.spent && Math.hypot(item.x - turkey.x, item.y - turkey.y) < 58) {
      item.spent = true;
      events.collect = true;
    }

    const dangerous = item.type === 'knife' || item.type === 'oven' || item.type === 'pie' || item.type === 'rake';
    if (dangerous && !item.hit && !turkey.hidden && turkey.invulnerable <= 0 && collides(item, turkey)) {
      item.hit = true;
      events.hit = true;
    }

    if (!item.near && item.x < turkey.x - 74 && Math.abs(item.y - turkey.y) < 95 && dangerous && !item.hit) {
      item.near = true;
      events.near = true;
    }
  }
  return events;
}
