import { VIEW } from './config.js';
import { drawBackdrop } from './render/backdrop.js';
import { drawFarmer, drawTurkey } from './render/actors.js';
import { drawActiveProps, drawCoverProps } from './render/props.js';
import { drawHud } from './render/hud.js';
import { drawEndScreen, drawPauseScreen, drawTitleScreen } from './render/screens.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let ratio = 1;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    scale = Math.min(width / VIEW.width, height / VIEW.height);
    offsetX = (width - VIEW.width * scale) / 2;
    offsetY = (height - VIEW.height * scale) / 2;
  }

  function toLogical(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * ratio - offsetX;
    const y = (event.clientY - bounds.top) * ratio - offsetY;
    return { x: x / scale, y: y / scale };
  }

  function draw(world, clock, input, audioEnabled) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1a1017';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, ratio * offsetY);

    ctx.save();
    if (world.shake > 0) {
      ctx.translate(Math.sin(clock * 77) * world.shake * 7, Math.cos(clock * 91) * world.shake * 5);
    }
    drawBackdrop(ctx, world, clock);
    drawCoverProps(ctx, world.hazards.items, clock, world.stageIndex === 2);
    drawActiveProps(ctx, world.hazards.items, clock);
    drawFarmer(ctx, world.farmer, clock);
    drawTurkey(ctx, world.turkey, clock);
    ctx.restore();

    drawHud(ctx, world, clock, audioEnabled);
    if (world.screen === 'title') drawTitleScreen(ctx, world, input.pointer, clock);
    else if (world.screen === 'end') drawEndScreen(ctx, world, input.pointer, clock);
    else if (world.screen === 'paused') drawPauseScreen(ctx, input.pointer);
  }

  return { draw, toLogical, resize };
}
