import { PALETTE, STAGES, TUNING, stageAt } from './config.js';
import { setBanner, resetWorld } from './world.js';
import { createItem } from './hazards.js';
import { emit, emitGold } from './particles.js';

function preparePlay(world, distance) {
  world.distance = distance;
  world.progress = Math.min(1, distance / TUNING.finishDistance);
  world.speed = TUNING.baseSpeed + world.progress * TUNING.speedGain;
  world.scroll = TUNING.scrollBase + world.progress * TUNING.scrollGain;
  world.stage = stageAt(distance);
  world.stageIndex = STAGES.indexOf(world.stage);
  world.screen = 'play';
}

function setFarmerScene(farmer, x, y, state, lunge) {
  farmer.x = x;
  farmer.y = y;
  farmer.state = state;
  farmer.sight = 0.95;
  farmer.alert = 0.8;
  farmer.lunge = lunge || 0;
  farmer.netSwipe = lunge ? 0.5 : 0;
  farmer.memory = TUNING.farmerMemory;
  farmer.stride = 4;
}

function stageFarmyard(world) {
  preparePlay(world, 178);
  world.score = 3140;
  world.spotted = 0.72;
  world.turkey.x = 410;
  world.turkey.y = 468;
  world.turkey.stride = 7;
  world.turkey.tilt = 0.22;
  world.power.golden = 4.8;
  world.scorePop = 0.7;
  setFarmerScene(world.farmer, 168, 486, 'chase', 0);
  world.decoys.push({ x: 540, y: 468, life: 2.1, phase: 1.2 });
  world.hazards.items.push(
    createItem('cover', 566, 572),
    createItem('corn', 742, 402),
    createItem('goldencorn', 838, 418),
    createItem('rake', 940, 580),
    createItem('corn', 1130, 488),
    createItem('cover', 1320, 572)
  );
  emitGold(world.particles, world.random, 838, 418);
  emit(world.particles, world.random, {
    x: 410, y: 500, count: 10, speed: 120, life: 0.7, size: 7,
    colors: ['#fff2d4', '#d8a24a', '#7d9365'], kind: 'dust', gravity: -40
  });
  setBanner(world, 'SPOTTED!', 'Drop a decoy and keep running', PALETTE.alert, 99);
}

function stageKitchen(world) {
  preparePlay(world, 752);
  world.score = 12680;
  world.corns = 9;
  world.nearMisses = 4;
  world.spotted = 1;
  world.turkey.x = 430;
  world.turkey.y = 498;
  world.turkey.stride = 9;
  world.turkey.tilt = 0.32;
  world.turkey.dashTimer = 0.2;
  world.power.golden = 3.4;
  world.power.decoyCooldown = 2.4;
  setFarmerScene(world.farmer, 212, 470, 'chase', 0.5);
  world.hazards.items.push(
    createItem('cover', 592, 575),
    createItem('knife', 706, 322, { rotation: 1.1 }),
    createItem('oven', 826, 505),
    createItem('pan', 902, 452, { rotation: -0.24 }),
    createItem('steam', 1010, 600, { active: true, age: 1.04, phase: 0.4 }),
    createItem('pie', 1090, 578),
    createItem('knife', 1180, 398, { rotation: 0.2 }),
    createItem('goldencorn', 1256, 470),
    createItem('oven', 1360, 586)
  );
  emit(world.particles, world.random, {
    x: 1010, y: 420, count: 22, speed: 90, life: 1.1, size: 12,
    colors: ['#d9ece8', '#fff2d4', '#c7d3d3'], kind: 'dust', gravity: -70
  });
  emit(world.particles, world.random, {
    x: 430, y: 548, count: 8, speed: 160, life: 0.4, size: 5,
    colors: ['#fff2d4', '#f3bd57'], kind: 'streak', angle: Math.PI, spread: 0.7
  });
  setBanner(world, 'SPOTTED!', 'Steam erupts. Knives fly. Do not become dinner.', PALETTE.alert, 99);
}

function stageBarnyard(world) {
  preparePlay(world, 448);
  world.score = 7480;
  world.corns = 5;
  world.nearMisses = 2;
  world.spotted = 0.48;
  world.turkey.x = 420;
  world.turkey.y = 512;
  world.turkey.stride = 8;
  world.turkey.tilt = 0.18;
  world.power.decoyCooldown = 2.8;
  setFarmerScene(world.farmer, 196, 498, 'search', 0);
  world.decoys.push({ x: 348, y: 512, life: 1.8, phase: 2.1 });
  world.hazards.items.push(
    createItem('cover', 580, 572),
    createItem('pan', 742, 430, { rotation: -0.2 }),
    createItem('corn', 884, 402),
    createItem('knife', 1012, 520, { rotation: 0.9 }),
    createItem('goldencorn', 1160, 468),
    createItem('cover', 1320, 572)
  );
  emit(world.particles, world.random, {
    x: 420, y: 548, count: 12, speed: 120, life: 0.8, size: 8,
    colors: ['#f3bd57', '#d8a24a', '#fff2d4'], kind: 'dust', gravity: -60
  });
  setBanner(world, 'BARNYARD', 'Pans fly low · hide in the straw', PALETTE.gold, 99);
}

function stageEnding(world, outcome) {
  preparePlay(world, TUNING.finishDistance);
  world.score = outcome === 'escaped' ? 15740 : 9130;
  world.corns = outcome === 'escaped' ? 12 : 6;
  world.nearMisses = outcome === 'escaped' ? 7 : 2;
  world.lives = outcome === 'escaped' ? 2 : 0;
  world.elapsed = outcome === 'escaped' ? 68 : 52;
  world.best = 15740;
  world.outcome = outcome;
  world.screen = 'end';
  world.spotted = 0;
  world.banner.timer = 0;
  world.hazards.items.length = 0;
  if (outcome === 'escaped') {
    emitGold(world.particles, world.random, 640, 260);
    emit(world.particles, world.random, {
      x: 640, y: 300, count: 30, speed: 280, life: 1.4, size: 8,
      colors: ['#f3bd57', '#e97835', '#7d9365', '#fff2d4'], kind: 'dust', gravity: 120
    });
  }
}

export function stageShot(world) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed')) || 7;
  resetWorld(world, seed);
  world.best = 15740;
  world.staged = true;
  world.tutorial.dismissed = true;

  if (shot === 'title') {
    world.screen = 'title';
    world.distance = 0;
  } else if (shot === 'farmyard' || shot === 'cover') {
    stageFarmyard(world);
  } else if (shot === 'kitchen') {
    stageKitchen(world);
  } else if (shot === 'barnyard') {
    stageBarnyard(world);
  } else if (shot === 'end') {
    stageEnding(world, 'escaped');
  } else if (shot === 'caught') {
    stageEnding(world, 'caught');
  } else {
    world.staged = false;
    return false;
  }
  return true;
}
