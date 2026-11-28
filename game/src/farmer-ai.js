import { TUNING } from './config.js';

export function createFarmer() {
  return {
    x: TUNING.farmerStartX,
    y: 545,
    state: 'patrol',
    memory: 0,
    lastX: 0,
    lastY: 545,
    alert: 0,
    lunge: 0,
    lungeCooldown: 7,
    cornerCooldown: 0,
    lured: false,
    stride: 0,
    sight: 0,
    netSwipe: 0,
    stun: 0
  };
}

export function resetFarmer(farmer) {
  farmer.x = TUNING.farmerStartX;
  farmer.y = 545;
  farmer.state = 'patrol';
  farmer.memory = 0;
  farmer.lastX = 0;
  farmer.lastY = 545;
  farmer.alert = 0;
  farmer.lunge = 0;
  farmer.lungeCooldown = 7;
  farmer.cornerCooldown = 0;
  farmer.lured = false;
  farmer.stride = 0;
  farmer.sight = 0;
  farmer.netSwipe = 0;
  farmer.stun = 0;
}

export function updateFarmer(farmer, turkey, world, dt) {
  const events = {};
  const differenceX = turkey.x - farmer.x;
  const differenceY = turkey.y - farmer.y;
  const distance = Math.hypot(differenceX, differenceY);
  const seesTurkey = !turkey.hidden && differenceX > -60 && differenceX < TUNING.farmerSight && Math.abs(differenceY) < 270;
  const decoy = world.decoys.find((item) => item.life > 0 && Math.abs(item.x - farmer.x) < TUNING.decoyLureRange && Math.abs(item.y - farmer.y) < 270);
  const followsDecoy = Boolean(decoy) && (!seesTurkey || Math.abs(decoy.x - farmer.x) < distance * 0.7);

  farmer.alert = Math.max(0, farmer.alert - dt);
  farmer.lunge = Math.max(0, farmer.lunge - dt);
  farmer.netSwipe = Math.max(0, farmer.netSwipe - dt);
  farmer.lungeCooldown = Math.max(0, farmer.lungeCooldown - dt);
  farmer.cornerCooldown = Math.max(0, farmer.cornerCooldown - dt);
  farmer.stun = Math.max(0, farmer.stun - dt);

  if (farmer.stun > 0) {
    farmer.state = 'search';
    farmer.sight = Math.max(0, farmer.sight - dt * 2);
    const retreat = Math.max(-220 * dt, Math.min(0, -60 * dt));
    farmer.x = Math.max(TUNING.farmerMinX, farmer.x + retreat);
    world.spotted = Math.max(0, world.spotted - dt * 1.2);
    return events;
  }

  if (followsDecoy) {
    if (!farmer.lured) events.decoySeen = true;
    farmer.lured = true;
    farmer.state = 'search';
    farmer.memory = Math.max(farmer.memory, 1.4);
    farmer.lastX = decoy.x;
    farmer.lastY = decoy.y;
    farmer.sight = Math.min(1, farmer.sight + dt * 1.2);
  } else {
    farmer.lured = false;
  }

  if (seesTurkey && !followsDecoy) {
    if (farmer.state !== 'chase') events.spot = true;
    farmer.state = 'chase';
    farmer.memory = TUNING.farmerMemory;
    farmer.lastX = turkey.x;
    farmer.lastY = turkey.y;
    farmer.alert = 0.9;
    farmer.sight = Math.min(1, farmer.sight + dt * 2.4);
  } else if (!followsDecoy && farmer.memory > 0) {
    farmer.state = 'search';
    farmer.memory -= dt;
    farmer.sight = Math.max(0, farmer.sight - dt * 1.6);
  } else if (!followsDecoy) {
    farmer.state = 'patrol';
    farmer.sight = Math.max(0, farmer.sight - dt * 2);
  }

  if (world.stageIndex === 2 && farmer.state === 'chase' && farmer.lungeCooldown <= 0 && differenceX < 330) {
    farmer.lunge = 0.9;
    farmer.lungeCooldown = 10.5;
    farmer.netSwipe = 0.6;
    events.corner = true;
  } else if (farmer.state === 'chase' && distance < 190 && farmer.cornerCooldown <= 0) {
    farmer.cornerCooldown = 3.6;
    events.corner = true;
  }

  if (distance < TUNING.heartbeatRange && !turkey.hidden) events.heartbeat = true;

  let speed = TUNING.farmerWalk;
  let targetX = -120;
  let targetY = 550;
  if (farmer.state === 'chase') {
    const gap = world.farmerPressure > 0 ? 18 : farmer.lunge > 0 ? 20 : 78;
    targetX = turkey.x - gap;
    targetY = turkey.y + (farmer.lunge > 0 ? 0 : 12);
    speed = farmer.lunge > 0 ? TUNING.farmerLunge : TUNING.farmerChase + world.progress * 55;
  } else if (farmer.state === 'search') {
    targetX = followsDecoy ? decoy.x - 24 : farmer.lastX - 105;
    targetY = followsDecoy ? decoy.y : farmer.lastY + 8;
    speed = followsDecoy ? TUNING.farmerChase * 0.78 : TUNING.farmerSearch;
  }

  const stepX = Math.max(-speed * dt, Math.min(speed * dt, targetX - farmer.x));
  const stepY = Math.max(-speed * 0.72 * dt, Math.min(speed * 0.72 * dt, targetY - farmer.y));
  farmer.x = Math.max(TUNING.farmerMinX, Math.min(TUNING.farmerMaxX, farmer.x + stepX));
  farmer.y = Math.max(350, Math.min(630, farmer.y + stepY));
  farmer.stride += Math.abs(stepX) * 0.045;

  world.spotted = seesTurkey ? Math.min(1, world.spotted + dt * 1.7) : Math.max(0, world.spotted - dt * 0.85);

  if (distance < TUNING.farmerCatch && !turkey.hidden && turkey.invulnerable <= 0) {
    if (turkey.shield > 0) {
      events.shieldBreak = true;
      farmer.x -= 85;
      farmer.stun = 0.9;
    } else {
      events.caught = true;
    }
  }
  return events;
}
