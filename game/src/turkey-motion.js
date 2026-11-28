'use strict';

import { HUES, SPECS, clamp } from './config.js';
import { easeTo } from './tween.js';

function newBird() {
  return {
    x: 225,
    y: 560,
    groundY: 560,
    vx: 0,
    vy: 0,
    veiled: false,
    veilLeft: 0,
    veil: 0,
    veilCooldown: 0,
    burst: 0,
    burstCooldown: 0,
    dodge: 0,
    grace: 0,
    guard: 0,
    guardFlash: 0,
    lean: 0,
    tilt: 0,
    squash: 1,
    wing: 0,
    stride: 0,
    bob: 0,
    toasted: 0,
    scold: 0
  };
}

export function makeBird() {
  return newBird();
}

export function resetBird(bird) {
  Object.assign(bird, newBird());
}

export function nearCover(bird, props) {
  for (const prop of props) {
    if (prop.kind !== 'hay' && prop.kind !== 'barrel') continue;
    if (prop.smashed || prop.used) continue;
    if (Math.abs(prop.x - bird.x) < 112 && Math.abs(prop.y - bird.groundY) < 118) return prop;
  }
  return null;
}

function hint(run, title, note, tint, span) {
  run.banner = { title, note, tint, left: span, span, age: 0 };
}

function firstLesson(run, key, title, note, tint) {
  if (run.tutorial.used[key]) return false;
  run.tutorial.used[key] = true;
  hint(run, title, note, tint, 1.8);
  run.tutorial.time = 1.4;
  return true;
}

function enteringCover(bird, controls, run, dt, sound) {
  bird.veilLeft = Math.max(0, bird.veilLeft - dt);
  bird.veilCooldown = Math.max(0, bird.veilCooldown - dt);
  bird.veil = bird.veilLeft;

  const cover = nearCover(bird, run.props);
  run.nearCover = Boolean(cover);
  const veilPressed = controls.isDown('veil') || controls.take('veil');

  if (veilPressed && !bird.veiled && bird.veilCooldown <= 0 && bird.burst <= 0) {
    if (cover) {
      bird.veiled = true;
      bird.veilLeft = SPECS.veilTime;
      bird.veilCooldown = SPECS.veilCooldown;
      run.tutorial.used.hide = true;
      run.particles.burst(14, bird.x, bird.y, 'leaf', [HUES.wheat, HUES.goldLight, HUES.moss]);
      run.particles.ring(bird.x, bird.y, HUES.shield, 12);
      run.shake = Math.max(run.shake, 0.22);
      hint(run, 'TUCKED IN', 'Stay by cover for sneak points', HUES.shield, 1.5);
      sound?.cue('hide');
    } else {
      bird.scold = 0.7;
      bird.veilCooldown = 0.45;
      hint(run, 'NEED COVER', 'Hide beside hay or a barrel', HUES.bad, 1.1);
      sound?.cue('corner');
    }
  }

  if (bird.veiled && (!cover || bird.veilLeft <= 0)) {
    bird.veiled = false;
    bird.veilLeft = 0;
  }

  if (!run.tutorial.used.hide && run.intro <= 0 && run.nearCover) {
    firstLesson(run, 'hide', 'HIDE IN THE HAY', 'Press SPACE beside a bale', HUES.shield);
  }
  bird.veil = bird.veilLeft;
}

function launchingDash(bird, controls, run, dt, sound) {
  bird.burst = Math.max(0, bird.burst - dt);
  bird.burstCooldown = Math.max(0, bird.burstCooldown - dt);
  bird.dodge = Math.max(0, bird.dodge - dt);
  bird.grace = Math.max(0, bird.grace - dt);
  bird.guard = Math.max(0, bird.guard - dt);
  bird.guardFlash = Math.max(0, bird.guardFlash - dt);
  bird.toasted = Math.max(0, bird.toasted - dt);
  bird.scold = Math.max(0, bird.scold - dt);

  const dashPressed = controls.isDown('burst') || controls.take('burst');
  if (dashPressed && bird.burstCooldown <= 0) {
    bird.veiled = false;
    bird.veilLeft = 0;
    bird.burst = SPECS.burstTime;
    bird.dodge = SPECS.dodgeTime;
    bird.burstCooldown = SPECS.burstCooldown;
    bird.grace = Math.max(bird.grace, SPECS.burstTime);
    bird.squash = 0.82;
    run.tutorial.used.dash = true;
    run.particles.burst(18, bird.x, bird.y, 'spark', [HUES.goldLight, HUES.cream, HUES.gold]);
    run.particles.ring(bird.x, bird.y, HUES.goldLight, 14);
    run.shake = Math.max(run.shake, 0.34);
    sound?.cue('burst');
  }
}

export function moveBird(bird, controls, run, dt, sound) {
  enteringCover(bird, controls, run, dt, sound);
  launchingDash(bird, controls, run, dt, sound);

  const horizontal = (controls.isDown('right') ? 1 : 0) - (controls.isDown('left') ? 1 : 0);
  const vertical = (controls.isDown('down') ? 1 : 0) - (controls.isDown('up') ? 1 : 0);
  if ((horizontal || vertical) && !run.tutorial.used.move) {
    run.tutorial.used.move = true;
    run.tutorial.time = 1.4;
  }

  const slow = bird.veiled ? 0.3 : 1;
  const airborne = run.soar.lift > 30;
  const push = bird.burst > 0 ? 370 : 0;
  const rush = run.rush.active > 0 ? 470 : 0;
  const cackle = run.cackle.active > 0 ? 130 : 0;
  const targetX = horizontal * SPECS.birdSpeedX * slow + push + rush + cackle;
  const targetY = vertical * SPECS.birdSpeedY * slow * (airborne ? 0.55 : 1);

  bird.vx = easeTo(bird.vx, targetX, horizontal || push || rush || cackle ? 24 : 15, dt);
  bird.vy = easeTo(bird.vy, targetY, vertical ? 14 : 10, dt);
  bird.x = clamp(bird.x + bird.vx * dt, SPECS.birdXMin, SPECS.birdXMax);
  bird.groundY = clamp(bird.groundY + bird.vy * dt, SPECS.birdYMin, SPECS.birdYMax);
  bird.y = bird.groundY - run.soar.lift;

  bird.lean = easeTo(bird.lean, clamp(bird.vx / 900, -0.62, 0.62), 9, dt);
  bird.tilt = easeTo(bird.tilt, clamp(bird.vy / 700, -0.4, 0.4), 8, dt);
  const wantedSquash = bird.burst > 0 ? 1.12 : bird.veiled ? 0.9 : 1;
  bird.squash = easeTo(bird.squash, wantedSquash + Math.sin(bird.wing * 2) * 0.02, 10, dt);
  bird.wing += dt * (6 + Math.abs(bird.vx) / 130 + (run.soar.active > 0 ? 8 : 0));
  bird.stride += dt * (4 + Math.abs(bird.vy) / 110 + run.speed * 0.18);
  bird.bob += dt * (3.2 + run.speed * 0.24);

  if (bird.burst > 0 && Math.random() < dt * 34) {
    run.particles.trail(bird.x - 14, bird.y + 12, 'dash');
  }
}
