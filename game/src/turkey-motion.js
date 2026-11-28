import { clamp, SPECS } from './config.js';
import { easeTo } from './tween.js';

export function makeBird() {
  return {
    x: 225, y: 560, groundY: 560,
    vx: 0, vy: 0,
    veiled: false, veilLeft: 0, veilCooldown: 0,
    burstLeft: 0, burstCooldown: 0,
    dodge: 0, grace: 0, guard: 0, guardFlash: 0,
    lean: 0, wing: 0, stride: 0, bob: 0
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
  bird.wing = 0;
  bird.stride = 0;
  bird.bob = 0;
}

export function nearCover(bird, props) {
  for (const item of props.items) {
    if (item.type !== 'cover') continue;
    if (Math.abs(item.x - bird.x) < 112 && Math.abs(item.y - bird.groundY) < 118) return true;
  }
  return false;
}

export function moveBird(bird, controls, run, dt) {
  bird.veilLeft = Math.max(0, bird.veilLeft - dt);
  bird.veilCooldown = Math.max(0, bird.veilCooldown - dt);
  bird.burstLeft = Math.max(0, bird.burstLeft - dt);
  bird.burstCooldown = Math.max(0, bird.burstCooldown - dt);
  bird.dodge = Math.max(0, bird.dodge - dt);
  bird.grace = Math.max(0, bird.grace - dt);
  bird.guardFlash = Math.max(0, bird.guardFlash - dt);
  bird.veiled = bird.veilLeft > 0;

  const horizontal = (controls.isDown('right') ? 1 : 0) - (controls.isDown('left') ? 1 : 0);
  const vertical = (controls.isDown('down') ? 1 : 0) - (controls.isDown('up') ? 1 : 0);
  const slow = bird.veiled ? 0.3 : 1;
  const air = run.soar.lift > 30;
  const push = bird.burstLeft > 0 ? 370 : 0;
  const rush = run.rush.active > 0 ? 470 : 0;
  const cackle = run.cackle.active > 0 ? 130 : 0;
  const targetX = horizontal * SPECS.birdSpeedX * slow + push + rush + cackle;
  const targetY = vertical * SPECS.birdSpeedY * slow * (air ? 0.55 : 1);

  bird.vx = easeTo(bird.vx, targetX, horizontal || push || rush || cackle ? 24 : 15, dt);
  bird.vy = easeTo(bird.vy, targetY, vertical ? 14 : 10, dt);
  bird.x = clamp(bird.x + bird.vx * dt, SPECS.birdXMin, SPECS.birdXMax);
  bird.groundY = clamp(bird.groundY + bird.vy * dt, SPECS.birdYMin, SPECS.birdYMax);
  bird.y = bird.groundY - run.soar.lift;
  bird.lean = easeTo(bird.lean, clamp(bird.vx / 900, -0.62, 0.62), 9, dt);
  bird.wing += dt * (6 + Math.abs(bird.vx) / 130 + (run.soar.active > 0 ? 8 : 0));
  bird.stride += dt * (4 + Math.abs(bird.vy) / 110 + run.speed * 0.18);
  bird.bob += dt * (3.2 + run.speed * 0.24);
}
