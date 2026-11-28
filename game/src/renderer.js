import { TUNING, VIEW } from './config.js';
import { drawBackdrop } from './render/backdrop.js';
import { drawFarmer, drawTurkey } from './render/actors.js';
import { drawActiveProps, drawCoverProps, drawDecoys } from './render/props.js';
import { drawParticles } from './render/particles.js';
import { drawEffects } from './render/effects.js';
import { drawHud } from './render/hud.js';
import { drawEndScreen, drawPauseScreen, drawTitleScreen } from './render/screens.js';
import { drawCompactHud, drawMobileFrame, drawMobileOverlay, mobileButtons } from './render/mobile.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let ratio = 1;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let cameraX = 0;
  let portrait = false;
  let cssWidth = VIEW.width;
  let cssHeight = VIEW.height;

  function resize() {
    ratio = Math.min(2, window.devicePixelRatio || 1);
    cssWidth = Math.max(1, canvas.clientWidth);
    cssHeight = Math.max(1, canvas.clientHeight);
    const width = Math.max(1, Math.round(cssWidth * ratio));
    const height = Math.max(1, Math.round(cssHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    portrait = cssHeight > cssWidth * 1.18;
    if (portrait) {
      scale = cssWidth / TUNING.portraitWidth;
      offsetX = 0;
      offsetY = (cssHeight - VIEW.height * scale) / 2;
      cameraX = TUNING.minX - 16;
    } else {
      scale = Math.min(cssWidth / VIEW.width, cssHeight / VIEW.height);
      offsetX = (cssWidth - VIEW.width * scale) / 2;
      offsetY = (cssHeight - VIEW.height * scale) / 2;
      cameraX = 0;
    }
  }

  function toLogical(event) {
    const bounds = canvas.getBoundingClientRect();
    const xCss = event.clientX - bounds.left;
    const yCss = event.clientY - bounds.top;
    return {
      x: (xCss - offsetX) / scale + cameraX,
      y: (yCss - offsetY) / scale
    };
  }

  function mobileButtonAt(point) {
    if (!portrait) return null;
    const button = mobileButtons(cameraX).find((rect) => point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h);
    return button ? button.action : null;
  }

  function drawWorld(world, clock) {
    ctx.save();
    if (world.shake > 0) {
      ctx.translate(Math.sin(clock * 77) * world.shake * 7, Math.cos(clock * 91) * world.shake * 5);
    }
    drawBackdrop(ctx, world, clock);
    drawCoverProps(ctx, world.hazards.items, clock, world.stageIndex === 2);
    drawDecoys(ctx, world.decoys, clock);
    drawActiveProps(ctx, world.hazards.items, clock);
    drawFarmer(ctx, world.farmer, clock);
    drawTurkey(ctx, world.turkey, clock);
    drawParticles(ctx, world.particles);
    drawEffects(ctx, world, clock);
    ctx.restore();
  }

  function draw(world, clock, input, audioEnabled) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1a1017';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (portrait) {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawMobileFrame(ctx, cssWidth, cssHeight, world, clock);
    }

    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, ratio * offsetY);
    ctx.translate(-cameraX, 0);
    drawWorld(world, clock);

    if (portrait) {
      if (world.screen === 'play') drawCompactHud(ctx, world, cameraX, clock, audioEnabled);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (world.screen !== 'play') drawMobileOverlay(ctx, cssWidth, cssHeight, world, world.screen, clock);
    } else {
      drawHud(ctx, world, clock, audioEnabled);
      if (world.screen === 'title') drawTitleScreen(ctx, world, input.pointer, clock);
      else if (world.screen === 'end') drawEndScreen(ctx, world, input.pointer, clock);
      else if (world.screen === 'paused') drawPauseScreen(ctx, input.pointer, clock);
    }
  }

  return { draw, toLogical, mobileButtonAt, resize };
}
