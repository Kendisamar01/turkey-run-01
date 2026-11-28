import { TUNING } from './config.js';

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
    stride: 0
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
}

export function isBesideCover(world, turkey) {
  return world.hazards.items.some((item) => {
    return item.type === 'cover' && Math.abs(item.x - turkey.x) < 100 && Math.abs(item.y - turkey.y) < 105;
  });
}

export function updateTurkey(turkey, input, world, dt) {
  const events = {};
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.hideCooldown = Math.max(0, turkey.hideCooldown - dt);
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
  turkey.dashTimer = Math.max(0, turkey.dashTimer - dt);
  turkey.shieldFlash = Math.max(0, turkey.shieldFlash - dt);

  if (turkey.hideTimer > 0) {
    turkey.hideTimer -= dt;
    if (turkey.hideTimer <= 0) {
      turkey.hidden = false;
      turkey.hideCooldown = TUNING.hideCooldown;
    }
  }

  if (input.consume('dash') && turkey.dashCooldown <= 0 && !turkey.hidden) {
    turkey.dashTimer = TUNING.dashDuration;
    turkey.dashCooldown = TUNING.dashCooldown;
    world.tutorial.used.dash = true;
    events.dash = true;
  }

  if (input.consume('hide') && turkey.hideCooldown <= 0 && !turkey.hidden) {
    turkey.hidden = true;
    turkey.hideTimer = isBesideCover(world, turkey) ? TUNING.hideDuration * 1.4 : TUNING.hideDuration;
    world.tutorial.used.hide = true;
    events.hide = true;
  }

  if (input.consume('decoy') && world.power.decoyCooldown <= 0 && world.decoys.length < 2) {
    world.power.decoyCooldown = TUNING.decoyCooldown;
    world.decoys.push({
      x: turkey.x - 64,
      y: turkey.y,
      life: TUNING.decoyLife,
      phase: world.random() * Math.PI * 2
    });
    world.tutorial.used.decoy = true;
    events.decoy = true;
  }

  let directionX = 0;
  let directionY = 0;
  if (input.isHeld('left')) directionX -= 1;
  if (input.isHeld('right')) directionX += 1;
  if (input.isHeld('up')) directionY -= 1;
  if (input.isHeld('down')) directionY += 1;

  if (directionX === 0 && directionY === 0 && input.pointer.down) {
    if (input.pointer.x < turkey.x - 18) directionX = -1;
    else if (input.pointer.x > turkey.x + 18) directionX = 1;
    if (input.pointer.y < turkey.y - 18) directionY = -1;
    else if (input.pointer.y > turkey.y + 18) directionY = 1;
  }

  if (directionX !== 0 || directionY !== 0) world.tutorial.used.move = true;

  const slow = turkey.hidden ? 0.32 : 1;
  const boost = turkey.dashTimer > 0 ? 1.75 : 1;
  turkey.vx = directionX * TUNING.moveX * slow * boost + (turkey.dashTimer > 0 ? TUNING.dashBoost : 0);
  turkey.vy = directionY * TUNING.moveY * slow * boost;
  turkey.x = Math.max(TUNING.minX, Math.min(TUNING.maxX, turkey.x + turkey.vx * dt));
  turkey.y = Math.max(TUNING.minY, Math.min(TUNING.maxY, turkey.y + turkey.vy * dt));
  turkey.tilt += (turkey.vx / 620 - turkey.tilt) * Math.min(1, dt * 9);
  turkey.stride += dt * (Math.abs(turkey.vx) + Math.abs(turkey.vy) > 30 ? 12 : 3);
  return events;
}
