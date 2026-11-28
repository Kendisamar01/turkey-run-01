import { TUNING } from './config.js';
import { approach } from './tween.js';

export function createTurkey() {
  return {
    x: 225,
    y: 560,
    vx: 0,
    vy: 0,
    hidden: false,
    hideTimer: 0,
    hideCooldown: 0,
    dashTimer: 0,
    dashCooldown: 0,
    invulnerable: 0,
    shield: 0,
    shieldFlash: 0,
    tilt: 0,
    stride: 0,
    dodge: 0
  };
}

export function resetTurkey(turkey) {
  turkey.x = 225;
  turkey.y = 560;
  turkey.vx = 0;
  turkey.vy = 0;
  turkey.hidden = false;
  turkey.hideTimer = 0;
  turkey.hideCooldown = 0;
  turkey.dashTimer = 0;
  turkey.dashCooldown = 0;
  turkey.invulnerable = 0;
  turkey.shield = 0;
  turkey.shieldFlash = 0;
  turkey.tilt = 0;
  turkey.stride = 0;
  turkey.dodge = 0;
}

export function isBesideCover(world, turkey) {
  return world.hazards.items.some((item) => {
    if (item.type !== 'cover') return false;
    return Math.abs(item.x - turkey.x) < 108 && Math.abs(item.y - turkey.y) < 112;
  });
}

function readDirection(input, turkey) {
  let x = 0;
  let y = 0;
  if (input.isHeld('left')) x -= 1;
  if (input.isHeld('right')) x += 1;
  if (input.isHeld('up')) y -= 1;
  if (input.isHeld('down')) y += 1;
  if (x === 0 && y === 0 && input.pointer.down) {
    const dx = input.pointer.x - turkey.x;
    const dy = input.pointer.y - turkey.y;
    if (dx < -20) x = -1;
    else if (dx > 20) x = 1;
    if (dy < -22) y = -1;
    else if (dy > 22) y = 1;
  }
  return { x, y };
}

export function updateTurkey(turkey, input, world, dt) {
  const events = {};
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.hideCooldown = Math.max(0, turkey.hideCooldown - dt);
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
  turkey.dashTimer = Math.max(0, turkey.dashTimer - dt);
  turkey.shieldFlash = Math.max(0, turkey.shieldFlash - dt);
  turkey.dodge = Math.max(0, turkey.dodge - dt);

  if (turkey.hideTimer > 0) {
    turkey.hideTimer -= dt;
    if (turkey.hideTimer <= 0) {
      turkey.hidden = false;
      turkey.hideCooldown = TUNING.hideCooldown;
    }
  }

  if (input.consume('dash') && turkey.dashCooldown <= 0 && !turkey.hidden) {
    turkey.dashTimer = TUNING.dashDuration;
    turkey.dodge = TUNING.dashDuration + 0.1;
    turkey.dashCooldown = TUNING.dashCooldown;
    world.tutorial.used.dash = true;
    events.dash = true;
  }

  if (input.consume('hide') && turkey.hideCooldown <= 0 && !turkey.hidden) {
    turkey.hidden = true;
    const shelter = isBesideCover(world, turkey);
    turkey.hideTimer = TUNING.hideDuration * (shelter ? 1.55 : 1);
    world.tutorial.used.hide = true;
    events.hide = true;
  }

  if (input.consume('decoy') && world.power.decoyCooldown <= 0 && world.decoys.length < 2) {
    world.power.decoyCooldown = TUNING.decoyCooldown;
    world.decoys.push({
      x: Math.max(90, turkey.x - 92),
      y: Math.max(TUNING.minY, Math.min(TUNING.maxY, turkey.y + (world.random() - 0.5) * 90)),
      life: TUNING.decoyLife,
      phase: world.random() * Math.PI * 2
    });
    world.tutorial.used.decoy = true;
    events.decoy = true;
  }

  const direction = readDirection(input, turkey);
  if (direction.x !== 0 || direction.y !== 0) world.tutorial.used.move = true;

  const slow = turkey.hidden ? 0.3 : 1;
  const dash = turkey.dashTimer > 0;
  const targetVx = direction.x * TUNING.moveX * slow * (dash ? 1.12 : 1) + (dash ? TUNING.dashBoost : 0);
  const targetVy = direction.y * TUNING.moveY * slow;
  turkey.vx = approach(turkey.vx, targetVx, dash ? 24 : 14, dt);
  turkey.vy = approach(turkey.vy, targetVy, 13, dt);
  turkey.x = Math.max(TUNING.minX, Math.min(TUNING.maxX, turkey.x + turkey.vx * dt));
  turkey.y = Math.max(TUNING.minY, Math.min(TUNING.maxY, turkey.y + turkey.vy * dt));
  turkey.tilt = approach(turkey.tilt, Math.max(-0.6, Math.min(0.6, turkey.vx / 720)), 9, dt);
  turkey.stride += dt * (Math.abs(turkey.vx) + Math.abs(turkey.vy) > 35 ? 12 : 3);
  return events;
}
