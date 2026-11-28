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
    lungeCooldown: 6,
    cornerCooldown: 0,
    lured: false,
    stride: 0,
    sight: 0,
    netSwipe: 0,
    stun: 0,
    patrolPhase: 0,
    sawDecoy: false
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
  farmer.lungeCooldown = 6;
  farmer.cornerCooldown = 0;
  farmer.lured = false;
  farmer.stride = 0;
  farmer.sight = 0;
  farmer.netSwipe = 0;
  farmer.stun = 0;
  farmer.patrolPhase = 0;
  farmer.sawDecoy = false;
}

function nearestDecoy(world, farmer) {
  let best = null;
  let bestGap = Infinity;
  for (const decoy of world.decoys) {
    if (decoy.life <= 0) continue;
    const gap = Math.abs(decoy.x - farmer.x) + Math.abs(decoy.y - farmer.y) * 0.25;
    if (gap < bestGap && Math.abs(decoy.x - farmer.x) < TUNING.decoyLureRange) {
      best = decoy;
      bestGap = gap;
    }
  }
  return best;
}

export function updateFarmer(farmer, turkey, world, dt) {
  const events = {};
  farmer.alert = Math.max(0, farmer.alert - dt);
  farmer.lunge = Math.max(0, farmer.lunge - dt);
  farmer.netSwipe = Math.max(0, farmer.netSwipe - dt);
  farmer.lungeCooldown = Math.max(0, farmer.lungeCooldown - dt);
  farmer.cornerCooldown = Math.max(0, farmer.cornerCooldown - dt);
  farmer.stun = Math.max(0, farmer.stun - dt);
  farmer.patrolPhase += dt;

  const gapX = turkey.x - farmer.x;
  const gapY = turkey.y - farmer.y;
  const gap = Math.hypot(gapX, gapY);
  const sightRange = TUNING.farmerSight - (turkey.dodge > 0 ? 220 : 0);
  const sees = !turkey.hidden && gapX > -80 && gapX < sightRange && Math.abs(gapY) < 255;
  const decoy = nearestDecoy(world, farmer);
  const followsDecoy = Boolean(decoy) && (!sees || Math.abs(decoy.x - farmer.x) < gap * 0.8);

  farmer.lured = Boolean(followsDecoy);
  if (followsDecoy && !farmer.sawDecoy) {
    farmer.sawDecoy = true;
    events.decoySeen = true;
  }
  if (!followsDecoy) farmer.sawDecoy = false;

  if (farmer.stun > 0) {
    farmer.state = 'search';
    farmer.sight = Math.max(0, farmer.sight - dt * 2.2);
    farmer.x = Math.max(TUNING.farmerMinX, farmer.x - 120 * dt);
    world.spotted = Math.max(0, world.spotted - dt * 1.3);
    return events;
  }

  if (followsDecoy) {
    farmer.state = 'search';
    farmer.memory = Math.max(farmer.memory, 1.8);
    farmer.lastX = decoy.x;
    farmer.lastY = decoy.y;
    farmer.sight = Math.min(1, farmer.sight + dt * 1.4);
  } else if (sees) {
    if (farmer.state !== 'chase') events.spot = true;
    farmer.state = 'chase';
    farmer.memory = TUNING.farmerMemory;
    farmer.lastX = turkey.x;
    farmer.lastY = turkey.y;
    farmer.alert = 1;
    farmer.sight = Math.min(1, farmer.sight + dt * 2.6);
  } else if (farmer.memory > 0) {
    farmer.state = 'search';
    farmer.memory -= dt;
    farmer.sight = Math.max(0, farmer.sight - dt * 1.7);
  } else {
    farmer.state = 'patrol';
    farmer.sight = Math.max(0, farmer.sight - dt * 2.1);
  }

  if (farmer.state === 'chase' && farmer.lungeCooldown <= 0 && gapX < 320 && gapX > -40) {
    farmer.lunge = 0.85;
    farmer.lungeCooldown = 10;
    farmer.netSwipe = 0.6;
    events.corner = true;
  } else if (farmer.state === 'chase' && gap < 190 && farmer.cornerCooldown <= 0) {
    farmer.cornerCooldown = 3.8;
    events.corner = true;
  }

  if (gap < TUNING.heartbeatRange && !turkey.hidden) events.heartbeat = true;

  let targetX = -140 + Math.sin(farmer.patrolPhase * 0.8) * 90;
  let targetY = 548 + Math.sin(farmer.patrolPhase * 1.3) * 28;
  let speed = TUNING.farmerWalk;

  if (farmer.state === 'chase') {
    const standoff = farmer.lunge > 0 ? 18 : 74;
    targetX = turkey.x - standoff;
    targetY = turkey.y + (farmer.lunge > 0 ? 0 : 14);
    speed = farmer.lunge > 0 ? TUNING.farmerLunge : TUNING.farmerChase + world.progress * 42;
    if (world.farmerPressure > 0) speed += 18;
  } else if (farmer.state === 'search') {
    targetX = followsDecoy ? decoy.x - 26 : farmer.lastX - 110;
    targetY = followsDecoy ? decoy.y : farmer.lastY + 10;
    speed = followsDecoy ? TUNING.farmerChase * 0.8 : TUNING.farmerSearch;
  }

  const maxStep = speed * dt;
  const stepX = Math.max(-maxStep, Math.min(maxStep, targetX - farmer.x));
  const stepYLimit = maxStep * 0.72;
  const stepY = Math.max(-stepYLimit, Math.min(stepYLimit, targetY - farmer.y));
  farmer.x = Math.max(TUNING.farmerMinX, Math.min(TUNING.farmerMaxX, farmer.x + stepX));
  farmer.y = Math.max(350, Math.min(630, farmer.y + stepY));
  farmer.stride += Math.abs(stepX) * 0.045;
  world.spotted = sees
    ? Math.min(1, world.spotted + dt * 1.8)
    : Math.max(0, world.spotted - dt * 0.9);

  if (gap < TUNING.farmerCatch && !turkey.hidden && turkey.dodge <= 0 && turkey.invulnerable <= 0) {
    if (turkey.shield > 0) {
      events.shieldBreak = true;
      farmer.x -= 92;
      farmer.stun = 0.9;
    } else {
      events.caught = true;
    }
  }
  return events;
}
