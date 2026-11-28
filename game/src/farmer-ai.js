import { clamp, SPECS } from './config.js';
import { easeTo } from './tween.js';

export function makeFarmer() {
  return {
    x: -275, y: 545,
    state: 'patrol',
    recallX: 0, recallY: 545, recall: 0,
    lastX: 0, lastY: 545,
    alert: 0, lunge: 0, lungeWait: 6, cornerWait: 0, heartbeat: 0,
    lure: null, stun: 0, confuse: 0,
    stride: 0, sight: 0, net: 0, phase: 0, sawLure: 0
  };
}

export function resetFarmer(farmer) {
  farmer.x = -275;
  farmer.y = 545;
  farmer.state = 'patrol';
  farmer.recallX = 0;
  farmer.recallY = 545;
  farmer.recall = 0;
  farmer.lastX = 0;
  farmer.lastY = 545;
  farmer.alert = 0;
  farmer.lunge = 0;
  farmer.lungeWait = 6;
  farmer.cornerWait = 0;
  farmer.heartbeat = 0;
  farmer.lure = null;
  farmer.stun = 0;
  farmer.confuse = 0;
  farmer.stride = 0;
  farmer.sight = 0;
  farmer.net = 0;
  farmer.phase = 0;
  farmer.sawLure = 0;
}

function nearestLure(bird, decoys) {
  let best = null;
  let bestCost = Infinity;
  for (const decoy of decoys) {
    if (decoy.life <= 0) continue;
    const cost = Math.abs(decoy.x - farmerX(bird)) + Math.abs(decoy.y - bird.groundY) * 0.25;
    if (cost < bestCost && Math.abs(decoy.x - bird.x) < 640) {
      best = decoy;
      bestCost = cost;
    }
  }
  return best;
}

function farmerX(bird) {
  return Math.max(-275, bird.x - 360);
}

export function moveFarmer(farmer, bird, run, dt, events) {
  farmer.lungeWait = Math.max(0, farmer.lungeWait - dt);
  farmer.cornerWait = Math.max(0, farmer.cornerWait - dt);
  farmer.heartbeat = Math.max(0, farmer.heartbeat - dt);
  farmer.lunge = Math.max(0, farmer.lunge - dt);
  farmer.stun = Math.max(0, farmer.stun - dt);
  farmer.confuse = Math.max(0, farmer.confuse - dt);
  farmer.sawLure = Math.max(0, farmer.sawLure - dt);
  farmer.phase += dt;

  const gapX = bird.x - farmer.x;
  const gapY = bird.groundY - farmer.y;
  const blinded = run.cackle.active > 0 || farmer.confuse > 0;
  const sight = blinded ? 0 : SPECS.sight - (bird.dodge > 0 ? SPECS.sightDodge : 0);
  const canSee = !bird.veiled && gapX > -90 && gapX < sight && Math.abs(gapY) < 260;
  const lure = nearestLure(bird, run.decoys);

  if (farmer.stun > 0 || farmer.confuse > 0) {
    farmer.state = farmer.confuse > 0 ? 'confused' : 'stunned';
    farmer.alert = Math.max(0, farmer.alert - dt * 1.4);
  } else if (lure) {
    farmer.state = 'search';
    farmer.lure = lure;
    farmer.recallX = lure.x;
    farmer.recallY = lure.y;
    farmer.recall = 2.6;
    if (farmer.sawLure <= 0) {
      farmer.sawLure = 1.2;
      events.push('lureSpotted');
    }
  } else if (canSee) {
    farmer.state = 'chase';
    farmer.lure = null;
    farmer.alert = Math.min(1, farmer.alert + dt * 1.5);
    farmer.lastX = bird.x;
    farmer.lastY = bird.groundY;
    farmer.recall = 2.7;
    if (farmer.lungeWait <= 0 && gapX < 330 && gapX > -40 && run.soar.active <= 0) {
      farmer.lunge = 0.82;
      farmer.lungeWait = SPECS.farmerLungeWait;
      events.push('lunge');
    }
    if (gapX < 198 && farmer.cornerWait <= 0) {
      farmer.cornerWait = 5;
      events.push('corner');
    }
  } else if (farmer.recall > 0) {
    farmer.state = 'search';
    farmer.recall = Math.max(0, farmer.recall - dt);
  } else {
    farmer.state = 'patrol';
    farmer.alert = Math.max(0, farmer.alert - dt * 0.8);
  }

  let targetX;
  let targetY;
  let pace;
  if (farmer.state === 'chase') {
    targetX = bird.x - (farmer.lunge > 0 ? 16 : 72);
    targetY = bird.groundY - 8;
    pace = farmer.lunge > 0 ? SPECS.farmerLunge : SPECS.farmerChase + run.pressure * SPECS.farmerPressure + (run.rush.active > 0 ? 20 : 0);
  } else if (farmer.state === 'search') {
    targetX = farmer.recallX;
    targetY = farmer.recallY;
    pace = 156;
  } else if (farmer.state === 'stunned' || farmer.state === 'confused') {
    targetX = farmer.x - 140;
    targetY = 545 + Math.sin(farmer.phase * 1.1) * 22;
    pace = 125;
  } else {
    targetX = -140 + Math.sin(farmer.phase * 0.8) * 92;
    targetY = 548 + Math.sin(farmer.phase * 1.3) * 26;
    pace = SPECS.farmerWalk;
  }

  const stepX = clamp(targetX - farmer.x, -pace * dt, pace * dt);
  const stepY = clamp(targetY - farmer.y, -pace * dt * 0.55, pace * dt * 0.55);
  farmer.x = clamp(farmer.x + stepX, -300, 510);
  farmer.y = clamp(farmer.y + stepY, 350, 650);
  farmer.stride += dt * (4 + Math.abs(stepX) * 0.05);
  farmer.sight = easeTo(farmer.sight, canSee ? 1 : 0, 7, dt);
  farmer.net = easeTo(farmer.net, farmer.lunge > 0 ? 1 : 0, 10, dt);

  const near = bird.x - farmer.x;
  const safe = bird.veiled || bird.dodge > 0 || bird.grace > 0 || run.frenzy.active > 0 || run.soar.active > 0 || run.rush.active > 0 || run.cackle.active > 0 || run.soar.lift > 70;
  if (near < SPECS.farmerGrab && near > -70 && Math.abs(bird.groundY - farmer.y) < 72 && !safe) {
    events.push('caught');
  }
  if (near < 280 && near > 0 && !bird.veiled && farmer.heartbeat <= 0 && farmer.state === 'chase') {
    farmer.heartbeat = 1.4;
    events.push('heartbeat');
  }
}
