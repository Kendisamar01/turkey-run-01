import { SPECS, clamp } from './config.js';
import { easeTo } from './tween.js';

export function makeFarmer() {
  return {
    x: 900,
    y: 512,
    vx: 0,
    vy: 0,
    lean: 0,
    state: 'patrol',
    spotted: false,
    pressure: 0,
    spotTimer: 0,
    stun: 0,
    confuse: 0,
    confused: 0,
    lunge: 0,
    lungeCooldown: 2.4,
    net: 0,
    rage: 0,
    cone: 0
  };
}

export function resetFarmer(farmer) {
  Object.assign(farmer, makeFarmer());
  return farmer;
}

function resolveTarget(farmer, run) {
  if (run.decoys.length) {
    let closest = null;
    let closestGap = Infinity;
    for (const decoy of run.decoys) {
      const gap = Math.abs(decoy.x - farmer.x);
      if (gap < closestGap && gap < Math.abs(run.bird.x - farmer.x) + 280) {
        closest = decoy;
        closestGap = gap;
      }
    }
    if (closest) return { x: closest.x, y: closest.y, decoy: closest };
  }
  if (farmer.confused > 0) {
    return { x: farmer.x + 260, y: farmer.y + Math.sin(run.clock * 5) * 90, decoy: null };
  }
  return { x: run.bird.x, y: run.bird.y, decoy: null };
}

export function moveFarmer(farmer, bird, run, dt, events, sound) {
  farmer.stun = Math.max(0, farmer.stun - dt);
  farmer.confused = Math.max(0, farmer.confused - dt);
  farmer.confuse = farmer.confused;
  farmer.lungeCooldown = Math.max(0, farmer.lungeCooldown - dt);
  farmer.lunge = Math.max(0, farmer.lunge - dt);
  farmer.cone += dt * (farmer.spotted ? 7.5 : 3.2);
  farmer.net = easeTo(farmer.net, farmer.spotted ? 1 : farmer.lunge > 0 ? 0.55 : 0, 8, dt);
  farmer.rage = Math.max(0, farmer.rage - dt);

  const coverFactor = bird.veiled ? 0.4 : 1;
  const glideFactor = run.glide.active > 0 ? 1.45 : 1;
  const feastFactor = run.feast.active > 0 ? 1.32 : 1;
  const sight = SPECS.sight * coverFactor * glideFactor * feastFactor * (farmer.rage > 0 ? 1.18 : 1);
  const dx = bird.x - farmer.x;
  const dy = bird.y - farmer.y;
  const visible = !bird.veiled && bird.dodge <= 0 && farmer.stun <= 0 &&
    dx < 0 && Math.abs(dx) < sight && Math.abs(dy) < 276;
  const pressureRate = 0.66 + Math.min(run.distance, 900) / 2100;
  farmer.pressure = clamp(
    farmer.pressure + (visible ? pressureRate : bird.veiled ? -0.62 : -0.32) * dt,
    0,
    1
  );
  if (visible && farmer.pressure >= 0.42 && !farmer.spotted) {
    farmer.spotted = true;
    farmer.spotTimer = 1.15;
    sound?.cue('spot');
  }
  if (!visible) {
    farmer.spotTimer = Math.max(0, farmer.spotTimer - dt);
    if (farmer.spotTimer <= 0) farmer.spotted = false;
  }

  const target = resolveTarget(farmer, run);
  if (target.decoy && Math.abs(target.x - farmer.x) < 38) {
    target.decoy.used = true;
    farmer.confused = Math.max(farmer.confused, 1.1);
    farmer.confuse = farmer.confused;
    farmer.spotted = false;
    events.push('lureSpotted');
    run.particles.wash(farmer.x, farmer.y - 40, '#ffe09a', 12);
  }

  if (farmer.stun > 0) {
    farmer.vx = easeTo(farmer.vx, 0, 7, dt);
    farmer.vy = easeTo(farmer.vy, 0, 7, dt);
    farmer.spotted = false;
    farmer.state = 'stunned';
  } else {
    const chasing = farmer.spotted || Boolean(target.decoy) || farmer.confused > 0;
    const speed = chasing ? SPECS.farmerChase + Math.min(SPECS.farmerPressure, run.distance * 0.05) : SPECS.farmerWalk;
    const gap = Math.hypot(target.x - farmer.x, target.y - farmer.y) || 1;
    const desiredX = chasing ? ((target.x - farmer.x) / gap) * speed : Math.cos(run.clock * 0.7) * 60;
    const desiredY = chasing ? ((target.y - farmer.y) / gap) * speed * 0.72 : Math.sin(run.clock * 0.8) * 90;
    farmer.vx = easeTo(farmer.vx, desiredX, 4.5, dt);
    farmer.vy = easeTo(farmer.vy, desiredY, 4.5, dt);

    if (farmer.spotted && farmer.lungeCooldown <= 0 && Math.abs(dx) < 170 && Math.abs(dy) < 150) {
      farmer.lunge = 0.46;
      farmer.lungeCooldown = 3.2;
      farmer.vx = SPECS.farmerLunge;
      events.push('lunge');
    }
    if (farmer.lunge > 0) farmer.vx = Math.max(farmer.vx, SPECS.farmerLunge * 0.72);
    farmer.state = farmer.confused > 0 ? 'confused' : farmer.spotted ? 'chase' : 'patrol';
  }

  farmer.x += farmer.vx * dt;
  farmer.y = clamp(farmer.y + farmer.vy * dt, 352, 652);
  farmer.x = Math.max(run.worldX - 470, Math.min(run.worldX + 700, farmer.x));
  farmer.lean = easeTo(farmer.lean, clamp(farmer.vx / 400, -0.7, 0.9), 8, dt);

  if (run.sceneIndex === 2 && run.distance > SPECS.kitchenWarn && farmer.rage <= 0) {
    farmer.rage = 1.2;
    events.push('heartbeat');
  }

  if (Math.abs(farmer.x - bird.x) < SPECS.farmerGrab && Math.abs(farmer.y - bird.y) < 72 &&
    farmer.lunge > 0 && !bird.veiled && bird.guard <= 0 && bird.grace <= 0) {
    events.push('caught');
  }
}
