import { clamp, VIEW } from './config.js';
import { drawBackdrop } from './render/backdrop.js';
import { drawProps } from './render/props.js';
import { drawDecoys, drawFarmer, drawTurkey } from './render/actors.js';
import { drawParticles } from './render/particles.js';
import {
  drawBanner, drawFlashes, drawIntro, drawMuted, drawPopups,
  drawSpeedLines, drawSpotlight, drawVignette, drawWashes
} from './render/effects.js';
import { drawHud } from './render/hud.js';
import { drawCoach } from './render/coach.js';
import { drawTouch } from './render/mobile.js';
import { drawEnd, drawPause, drawTitle } from './render/screens.js';

export function createView(surface) {
  const ctx = surface.getContext('2d', { alpha: false });
  let dpr = 1;
  let focusX = 0;
  const ui = {
    w: VIEW.width,
    h: VIEW.height,
    compact: false,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    cssW: VIEW.width,
    cssH: VIEW.height
  };

  function resize() {
    const cssW = Math.max(1, window.innerWidth);
    const cssH = Math.max(1, window.innerHeight);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const pixelW = Math.round(cssW * dpr);
    const pixelH = Math.round(cssH * dpr);
    if (surface.width !== pixelW || surface.height !== pixelH) {
      surface.width = pixelW;
      surface.height = pixelH;
    }
    ui.cssW = cssW;
    ui.cssH = cssH;
    if (cssW / cssH >= 1.15) {
      ui.scale = Math.min(cssW / VIEW.width, cssH / VIEW.height);
      ui.w = VIEW.width;
      ui.h = VIEW.height;
      ui.compact = false;
      ui.offsetX = (cssW - VIEW.width * ui.scale) / 2;
      ui.offsetY = (cssH - VIEW.height * ui.scale) / 2;
    } else {
      ui.scale = cssH / VIEW.height;
      ui.w = cssW / ui.scale;
      ui.h = VIEW.height;
      ui.compact = true;
      ui.offsetX = 0;
      ui.offsetY = 0;
    }
  }

  function toScene(event) {
    const bounds = surface.getBoundingClientRect();
    const cssX = (event.clientX - bounds.left) * (ui.cssW / bounds.width);
    const cssY = (event.clientY - bounds.top) * (ui.cssH / bounds.height);
    const uiX = (cssX - ui.offsetX) / ui.scale;
    const uiY = (cssY - ui.offsetY) / ui.scale;
    return { x: uiX + focusX, y: uiY, uiX, uiY };
  }

  function drawWorld(run, clock) {
    drawBackdrop(ctx, run, clock);
    drawProps(ctx, run, clock);
    drawDecoys(ctx, run, clock);
    drawFarmer(ctx, run.farmer, run, clock);
    if (run.screen !== 'title') drawTurkey(ctx, run.bird, run, clock);
    drawParticles(ctx, run.particles);
    drawSpeedLines(ctx, run, clock);
    drawSpotlight(ctx, run);
    drawWashes(ctx, run);
    drawPopups(ctx, run);
    drawFlashes(ctx, run);
    drawVignette(ctx);
  }

  function drawUi(run, controls, clock, sound) {
    if (run.screen === 'title') {
      drawTitle(ctx, run, clock, ui);
      return;
    }
    drawHud(ctx, run, ui);
    if (run.screen === 'play') {
      drawCoach(ctx, run, ui);
      drawIntro(ctx, run);
      drawBanner(ctx, run, ui);
      drawTouch(ctx, ui, run, controls);
    }
    if (run.screen === 'paused') drawPause(ctx, run, clock, ui);
    if (run.screen === 'end') drawEnd(ctx, run, clock, ui);
    drawMuted(ctx, ui, sound.isOn());
  }

  function draw(run, controls, clock, sound) {
    resize();
    focusX = ui.compact ? clamp(run.bird.x + 70 - ui.w / 2, 0, VIEW.width - ui.w) : 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#1b1018';
    ctx.fillRect(0, 0, ui.cssW, ui.cssH);
    ctx.imageSmoothingEnabled = true;

    const shake = run.shake;
    const shakeX = shake > 0 ? (Math.sin(clock * 71) + Math.sin(clock * 43)) * shake * 4 : 0;
    const shakeY = shake > 0 ? (Math.cos(clock * 59) + Math.sin(clock * 37)) * shake * 3 : 0;

    ctx.save();
    ctx.translate(ui.offsetX + shakeX, ui.offsetY + shakeY);
    ctx.scale(ui.scale, ui.scale);
    ctx.translate(-focusX, 0);
    drawWorld(run, clock);
    ctx.restore();

    ctx.save();
    ctx.translate(ui.offsetX, ui.offsetY);
    ctx.scale(ui.scale, ui.scale);
    drawUi(run, controls, clock, sound);
    ctx.restore();
  }

  return { draw, toScene, ui };
}
