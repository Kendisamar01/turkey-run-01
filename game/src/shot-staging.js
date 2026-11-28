import { PALETTE, STAGES, TUNING, chainMultiplier, stageAt } from './config.js';
import { resetWorld, setBanner } from './world.js';
import { createItem } from './hazards.js';
import { emit, emitChain, emitGold, emitShield } from './particles.js';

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

function setChain(world, count, label) {
  world.chain.count = count;
  world.chain.peak = Math.max(world.chain.peak, count);
  world.chain.timer = TUNING.chainWindow * 0.78;
  world.chain.multiplier = chainMultiplier(count);
  world.chain.pulse = 0.8;
  world.chain.label = label;
}

function stageFarmyard(world) {
  preparePlay(world, 178);
  world.score = 3140;
  world.corns = 4;
  world.spotted = 0.72;
  world.turkey.x = 410;
  world.turkey.y = 560;
  world.turkey.stride = 7;
  world.turkey.tilt = 0.2;
  world.turkey.shield = 0;
  world.power.golden = 4.8;
  world.scorePop = 0.7;
  setChain(world, 5, 'CORN STREAK');
  setFarmerScene(world.farmer, 168, 552, 'chase', 0);
  world.decoys.push({ x: 540, y: 560, life: 2.1, phase: 1.2 });
  world.hazards.items.push(
    createItem('cover', 566, 650),
    createItem('corn', 742, 450),
    createItem('goldencorn', 838, 470),
    createItem('rake', 940, 650),
    createItem('shield', 1060, 520),
    createItem('corn', 1160, 550),
    createItem('cover', 1320, 650)
  );
  emitGold(world.particles, world.random, 838, 470);
  emitChain(world.particles, world.random, 386, 514, 5);
  emit(world.particles, world.random, {
    x: 410, y: 596, count: 10, speed: 120, life: 0.7, size: 7,
    colors: ['#fff2d4', '#d8a24a', '#7d9365'], kind: 'dust', gravity: -40
  });
  setBanner(world, 'SPOTTED!', 'Drop a decoy and keep the streak alive', PALETTE.alert, 99);
}

function stageKitchen(world) {
  preparePlay(world, 752);
  world.score = 12680;
  world.corns = 9;
  world.nearMisses = 4;
  world.spotted = 1;
  world.turkey.x = 430;
  world.turkey.y = 590;
  world.turkey.stride = 9;
  world.turkey.tilt = 0.3;
  world.turkey.dashTimer = 0.2;
  world.turkey.dodge = 0.3;
  world.turkey.shield = 1;
  world.turkey.shieldFlash = 0.5;
  world.power.golden = 3.4;
  world.power.decoyCooldown = 2.4;
  setChain(world, 9, 'CLOSE CALL');
  setFarmerScene(world.farmer, 212, 548, 'chase', 0.5);
  world.hazards.items.push(
    createItem('cover', 592, 650),
    createItem('knife', 706, 390, { rotation: 1.1 }),
    createItem('oven', 826, 590),
    createItem('pan', 902, 500, { rotation: -0.24 }),
    createItem('steam', 1010, 660, { active: true, age: 1.04, phase: 0.4 }),
    createItem('pie', 1090, 650),
    createItem('roller', 1180, 650, { rotation: 0.2 }),
    createItem('knife', 1230, 470, { rotation: 0.2 }),
    createItem('shield', 1280, 540),
    createItem('oven', 1360, 650)
  );
  emit(world.particles, world.random, {
    x: 1010, y: 480, count: 22, speed: 90, life: 1.1, size: 12,
    colors: ['#d9ece8', '#fff2d4', '#c7d3d3'], kind: 'dust', gravity: -70
  });
  emit(world.particles, world.random, {
    x: 430, y: 630, count: 8, speed: 160, life: 0.4, size: 5,
    colors: ['#fff2d4', '#f3bd57'], kind: 'streak', angle: Math.PI, spread: 0.7
  });
  emitShield(world.particles, world.random, 430, 570);
  emitChain(world.particles, world.random, 406, 544, 9);
  setBanner(world, 'SPOTTED!', 'Steam erupts. Knives fly. Do not become dinner.', PALETTE.alert, 99);
}

function stageEnding(world, outcome) {
  preparePlay(world, TUNING.finishDistance);
  world.score = outcome === 'escaped' ? 15740 : 9130;
  world.corns = outcome === 'escaped' ? 12 : 6;
  world.nearMisses = outcome === 'escaped' ? 7 : 2;
  world.lives = outcome === 'escaped' ? 2 : 0;
  world.elapsed = outcome === 'escaped' ? 68 : 52;
  world.best = 15740;
  setChain(world, outcome === 'escaped' ? 11 : 4, outcome === 'escaped' ? 'FREEDOM' : 'STREAK LOST');
  world.outcome = outcome;
  world.screen = 'end';
  world.spotted = 0;
  world.banner.timer = 0;
  world.hazards.items.length = 0;
  if (outcome === 'escaped') {
    emitGold(world.particles, world.random, 640, 300);
    emit(world.particles, world.random, {
      x: 640, y: 340, count: 30, speed: 280, life: 1.4, size: 8,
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
