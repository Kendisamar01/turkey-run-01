import { SPECS, clamp } from './config.js';

export function makeFarmer() {
  return {
    x: SPECS.farmerStart, y: 545, state: 'patrol',
    recall: 0, lastX: 0, lastY: 545,
    alert: 0, lunge: 0, lungeWait: 6, cornerWait: 0,
    lured: false, stride: 0, sight: 0, net: 0,
    stun: 0, phase: 0, sawLure: false
  };
}

export function resetFarmer(farmer) {
  farmer.x = SPECS.farmerStart;
  farmer.y = 545;
  farmer.state = 'patrol';
  farmer.recall = 0;
  farmer.lastX = 0;
  farmer.lastY = 545;
  farmer.alert = 0;
  farmer.lunge = 0;
  farmer.lungeWait = 6;
  farmer.cornerWait = 0;
  farmer.lured = false;
  farmer.stride = 0;
  farmer.sight = 0;
  farmer.net = 0;
  farmer.stun = 0;
  farmer.phase = 0;
  farmer.sawLure = false;
}

function nearestLure(run, farmer) {
  let winner = null;
  let closest = Infinity;
  for (const decoy of run.decoys) {
    if (decoy.life <= 0) continue;
    const gap = Math.abs(decoy.x - farmer.x) + Math.abs(decoy.y - farmer.y) * 0.25;
    if (gap < closest && Math.abs(decoy.x - farmer.x) < SPECS.lureReach) {
      winner = decoy;
      closest = gap;
    }
  }
  return winner;
}

export function chaseBird(farmer, bird, run, dt) {
  const events = {};
  farmer.alert = Math.max(0, farmer.alert - dt);
  farmer.lunge = Math.max(0, farmer.lunge - dt);
  farmer.net = Math.max(0, farmer.net - dt);
  farmer.lungeWait = Math.max(0, farmer.lungeWait - dt);
  farmer.cornerWait = Math.max(0, farmer.cornerWait - dt);
  farmer.stun = Math.max(0, farmer.stun - dt);
  farmer.phase += dt;

  const laneY = bird.groundY === undefined ? bird.y : bird.groundY;
  const gapX = bird.x - farmer.x;
  const gapY = laneY - farmer.y;
  const gap = Math.hypot(gapX, gapY);
  const eyesight = SPECS.farmerEyes - (bird.dodge > 0 ? 220 : 0);
  const sees = !bird.veiled && gapX > -80 && gapX < eyesight && Math.abs(gapY) < 255;
  const lure = nearestLure(run, farmer);
  const followsLure = Boolean(lure) && (!sees || Math.abs(lure.x - farmer.x) < gap * 0.8);

  farmer.lured = Boolean(followsLure);
  if (followsLure && !farmer.sawLure) {
    farmer.sawLure = true;
    events.lureSeen = true;
  }
  if (!followsLure) farmer.sawLure = false;

  if (farmer.stun > 0) {
    farmer.state = 'stunned';
    farmer.sight = Math.max(0, farmer.sight - dt * 2.2);
    farmer.x = clamp(farmer.x - 120 * dt, SPECS.farmerLeft, SPECS.farmerRight);
    run.spotted = Math.max(0, run.spotted - dt * 1.3);
    return events;
  }

  if (followsLure) {
    farmer.state = 'search';
    farmer.recall = Math.max(farmer.recall, 1.8);
    farmer.lastX = lure.x;
    farmer.lastY = lure.y;
    farmer.sight = Math.min(1, farmer.sight + dt * 1.4);
  } else if (sees) {
    if (farmer.state !== 'chase') events.spot = true;
    farmer.state = 'chase';
    farmer.recall = SPECS.farmerRecall;
    farmer.lastX = bird.x;
    farmer.lastY = laneY;
    farmer.alert = 1;
    farmer.sight = Math.min(1, farmer.sight + dt * 2.6);
  } else if (farmer.recall > 0) {
    farmer.state = 'search';
    farmer.recall -= dt;
    farmer.sight = Math.max(0, farmer.sight - dt * 1.7);
  } else {
    farmer.state = 'patrol';
    farmer.sight = Math.max(0, farmer.sight - dt * 2.1);
  }

  if (farmer.state === 'chase' && farmer.lungeWait <= 0 && gapX < 320 && gapX > -40 && run.soar.active <= 0) {
    farmer.lunge = 0.85;
    farmer.lungeWait = 10;
    farmer.net = 0.6;
    events.corner = true;
  } else if (farmer.state === 'chase' && gap < 190 && farmer.cornerWait <= 0) {
    farmer.cornerWait = 3.8;
    events.corner = true;
  }

  if (gap < SPECS.pulseRange && !bird.veiled) events.heartbeat = true;

  let targetX = -140 + Math.sin(farmer.phase * 0.8) * 90;
  let targetY = 548 + Math.sin(farmer.phase * 1.3) * 28;
  let pace = SPECS.farmerWalk;

  if (farmer.state === 'chase') {
    const standoff = farmer.lunge > 0 ? 18 : 74;
    targetX = bird.x - standoff;
    targetY = laneY + (farmer.lunge > 0 ? 0 : 14);
    pace = farmer.lunge > 0 ? SPECS.farmerLunge : SPECS.farmerRun + run.progress * 38;
    if (run.pressure > 0) pace += 18;
    if (run.soar.active > 0) pace += 26;
  } else if (farmer.state === 'search') {
    targetX = followsLure ? lure.x - 26 : farmer.lastX - 110;
    targetY = followsLure ? lure.y : farmer.lastY + 10;
    pace = followsLure ? SPECS.farmerRun * 0.8 : SPECS.farmerSeek;
  }

  const stride = pace * dt;
  const stepX = clamp(targetX - farmer.x, -stride, stride);
  const vertical = stride * 0.72;
  const stepY = clamp(targetY - farmer.y, -vertical, vertical);
  farmer.x = clamp(farmer.x + stepX, SPECS.farmerLeft, SPECS.farmerRight);
  farmer.y = clamp(farmer.y + stepY, 350, 630);
  farmer.stride += Math.abs(stepX) * 0.045;
  run.spotted = sees
    ? Math.min(1, run.spotted + dt * 1.8)
    : Math.max(0, run.spotted - dt * 0.9);

  const safe = bird.veiled || bird.dodge > 0 || bird.grace > 0
    || run.frenzy.active > 0 || run.soar.active > 0 || run.soar.lift > 70;
  if (gap < SPECS.farmerGrab && !safe) {
    if (bird.guard > 0) {
      events.guardBreak = true;
      farmer.x -= 92;
      farmer.stun = 0.9;
    } else {
      events.caught = true;
    }
  }
  return events;
}
