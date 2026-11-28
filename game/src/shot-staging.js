import { PALETTE, STAGES, TUNING, stageAt } from './config.js';
import { setBanner, resetWorld } from './world.js';
import { createItem } from './hazards.js';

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
  setFarmerScene(world.farmer, 168, 486, 'chase', 0);
  world.hazards.items.push(
    createItem('cover', 566, 572),
    createItem('corn', 742, 402),
    createItem('rake', 940, 580),
    createItem('corn', 1130, 488),
    createItem('cover', 1320, 572)
  );
  setBanner(world, 'SPOTTED!', 'The farmer is right behind you', PALETTE.alert, 99);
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
  setFarmerScene(world.farmer, 212, 470, 'chase', 0.5);
  world.hazards.items.push(
    createItem('cover', 592, 575),
    createItem('knife', 706, 322, { rotation: 1.1 }),
    createItem('oven', 826, 505),
    createItem('pie', 946, 578),
    createItem('knife', 1048, 398, { rotation: 0.2 }),
    createItem('corn', 1168, 488),
    createItem('oven', 1340, 586)
  );
  setBanner(world, 'SPOTTED!', 'Ovens ahead. Do not become dinner.', PALETTE.alert, 99);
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
}

export function stageShot(world) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed')) || 7;
  resetWorld(world, seed);
  world.best = 15740;
  world.staged = true;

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
