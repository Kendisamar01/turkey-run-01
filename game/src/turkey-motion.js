import { SPECS, clamp } from './config.js';
import { easeTo } from './tween.js';
import { lightFrenzy } from './frenzy.js';
import { igniteSoar } from './soar.js';

export function makeBird() {
  return {
    x: 225, y: 560, groundY: 560, vx: 0, vy: 0,
    veiled: false, veilLeft: 0, veilCooldown: 0,
    burstLeft: 0, burstCooldown: 0, dodge: 0,
    grace: 0, guard: 0, guardFlash: 0,
    lean: 0, stride: 0, wing: 0
  };
}

export function resetBird(bird) {
  bird.x = 225;
  bird.y = 560;
  bird.groundY = 560;
  bird.vx = 0;
  bird.vy = 0;
  bird.veiled = false;
  bird.veilLeft = 0;
  bird.veilCooldown = 0;
  bird.burstLeft = 0;
  bird.burstCooldown = 0;
  bird.dodge = 0;
  bird.grace = 0;
  bird.guard = 0;
  bird.guardFlash = 0;
  bird.lean = 0;
  bird.stride = 0;
  bird.wing = 0;
}

export function besideCover(run, bird) {
  return run.props.items.some((item) => item.type === 'cover'
    && Math.abs(item.x - bird.x) < 112
    && Math.abs(item.y - bird.groundY) < 116);
}

function directionFrom(controls, bird, run) {
  let x = 0;
  let y = 0;
  if (controls.isDown('left')) x -= 1;
  if (controls.isDown('right')) x += 1;
  if (controls.isDown('up')) y -= 1;
  if (controls.isDown('down')) y += 1;
  if (x === 0 && y === 0 && controls.pointer.down) {
    const dx = controls.pointer.x - bird.x;
    const dy = controls.pointer.y - (bird.groundY - run.soar.lift);
    if (dx < -20) x = -1;
    if (dx > 20) x = 1;
    if (dy < -22) y = -1;
    if (dy > 22) y = 1;
  }
  return { x, y };
}

export function moveBird(bird, controls, run, dt) {
  const events = {};
  bird.grace = Math.max(0, bird.grace - dt);
  bird.veilCooldown = Math.max(0, bird.veilCooldown - dt);
  bird.burstCooldown = Math.max(0, bird.burstCooldown - dt);
  bird.burstLeft = Math.max(0, bird.burstLeft - dt);
  bird.guardFlash = Math.max(0, bird.guardFlash - dt);
  bird.dodge = Math.max(0, bird.dodge - dt);

  if (bird.veilLeft > 0) {
    bird.veilLeft -= dt;
    if (bird.veilLeft <= 0) {
      bird.veiled = false;
      bird.veilCooldown = SPECS.veilCooldown;
    }
  }

  if (controls.take('frenzy') && lightFrenzy(run.frenzy)) {
    run.tutorial.used.frenzy = true;
    events.frenzy = true;
  }

  if (controls.take('soar') && igniteSoar(run.soar)) {
    run.tutorial.used.soar = true;
    bird.veiled = false;
    bird.veilLeft = 0;
    events.soar = true;
  }

  if (controls.take('burst') && bird.burstCooldown <= 0 && !bird.veiled) {
    bird.burstLeft = SPECS.burstTime;
    bird.dodge = SPECS.burstTime + 0.12;
    bird.burstCooldown = SPECS.burstCooldown;
    run.tutorial.used.dash = true;
    events.burst = true;
  }

  if (controls.take('veil') && bird.veilCooldown <= 0 && !bird.veiled && run.soar.active <= 0) {
    bird.veiled = true;
    bird.veilLeft = SPECS.veilTime * (besideCover(run, bird) ? 1.55 : 1);
    run.tutorial.used.hide = true;
    events.veil = true;
  }

  if (controls.take('lure') && run.power.lureCooldown <= 0 && run.decoys.length < 2) {
    run.power.lureCooldown = SPECS.lureCooldown;
    run.decoys.push({
      x: Math.max(90, bird.x - 96),
      y: clamp(bird.groundY + (run.random() - 0.5) * 90, SPECS.topEdge, SPECS.bottomEdge),
      life: SPECS.lureLife,
      phase: run.random() * Math.PI * 2
    });
    run.tutorial.used.decoy = true;
    events.lure = true;
  }

  const direction = directionFrom(controls, bird, run);
  if (direction.x || direction.y) run.tutorial.used.move = true;

  const inAir = run.soar.active > 0 || run.soar.lift > 1;
  const slow = bird.veiled ? 0.3 : 1;
  const boosting = bird.burstLeft > 0 || inAir;
  const targetX = direction.x * SPECS.steerX * slow * (boosting ? 1.12 : 1)
    + (bird.burstLeft > 0 ? SPECS.burstPush : 0)
    + (inAir ? 96 : 0);
  const targetY = direction.y * SPECS.steerY * slow * (inAir ? 0.55 : 1);
  bird.vx = easeTo(bird.vx, targetX, boosting ? 24 : 14, dt);
  bird.vy = easeTo(bird.vy, targetY, inAir ? 8 : 13, dt);
  bird.x = clamp(bird.x + bird.vx * dt, SPECS.leftEdge, SPECS.rightEdge);
  bird.groundY = clamp(bird.groundY + bird.vy * dt, SPECS.topEdge, SPECS.bottomEdge);
  bird.y = bird.groundY - run.soar.lift;
  bird.lean = easeTo(bird.lean, clamp(bird.vx / 720, -0.6, 0.6), 9, dt);
  bird.wing += dt * (inAir ? 17 : Math.abs(bird.vx) + Math.abs(bird.vy) > 35 ? 8 : 2.6);
  bird.stride += dt * (Math.abs(bird.vx) + Math.abs(bird.vy) > 35 ? 12 : 3);
  return events;
}
