import { HUES, VIEW } from './config.js';
import { drawBackdrop } from './render/backdrop.js';
import { drawBird, drawDecoys, drawFarmer } from './render/actors.js';
import { drawProps } from './render/props.js';
import { drawSparks } from './render/particles.js';
import { drawIntro, drawScreenEffects, drawWorldEffects } from './render/effects.js';
import { drawCoach } from './render/coach.js';
import { drawHud } from './render/hud.js';
import { drawTouchControls, touchActionAt } from './render/mobile.js';
import { drawEnd, drawPause, drawTitle } from './render/screens.js';

export function createView(surface) {
  const ctx = surface.getContext('2d', { alpha: false });
  let layout = { scale: 1, offsetX: 0, offsetY: 0, left: 0, top: 0, width: VIEW.width, height: VIEW.height };
  let ui = { x: 0, y: 0, w: VIEW.width, h: VIEW.height };
  let cssWidth = VIEW.width;
  let cssHeight = VIEW.height;

  function resize() {
    const box = surface.getBoundingClientRect();
    cssWidth = Math.max(1, box.width || VIEW.width);
    cssHeight = Math.max(1, box.height || VIEW.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(cssWidth * dpr);
    const height = Math.round(cssHeight * dpr);
    if (surface.width !== width || surface.height !== height) {
      surface.width = width;
      surface.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ratio = cssWidth / cssHeight;
    if (ratio >= 1.15) {
      const scale = Math.min(cssWidth / VIEW.width, cssHeight / VIEW.height);
      layout = {
        scale,
        offsetX: (cssWidth - VIEW.width * scale) / 2,
        offsetY: (cssHeight - VIEW.height * scale) / 2,
        left: 0, top: 0, width: VIEW.width, height: VIEW.height
      };
      ui = { x: 0, y: 0, w: VIEW.width, h: VIEW.height };
    } else {
      const scale = cssHeight / VIEW.height;
      const visibleWidth = cssWidth / scale;
      layout = {
        scale, offsetX: 0, offsetY: 0,
        left: 0, top: 0, width: visibleWidth, height: VIEW.height
      };
      ui = { x: 8, y: 8, w: visibleWidth - 16, h: VIEW.height - 16 };
    }
  }

  function focus(run) {
    if (layout.width >= VIEW.width) {
      layout.left = 0;
      return;
    }
    const wanted = run.bird.x + 86;
    const minimum = layout.width / 2 + 12;
    const maximum = VIEW.width - layout.width / 2 - 12;
    layout.left = Math.max(minimum, Math.min(maximum, wanted - layout.width / 2));
    ui.x = layout.left + 8;
  }

  function toScene(event) {
    const box = surface.getBoundingClientRect();
    const px = (event.clientX - box.left) * (cssWidth / Math.max(1, box.width));
    const py = (event.clientY - box.top) * (cssHeight / Math.max(1, box.height));
    return {
      x: layout.left + (px - layout.offsetX) / layout.scale,
      y: layout.top + (py - layout.offsetY) / layout.scale
    };
  }

  function draw(run, clock, pointer, soundOn) {
    resize();
    focus(run);
    const scale = layout.scale;
    const shakeX = run.shake > 0 ? (Math.sin(clock * 71) + Math.sin(clock * 43)) * run.shake * 5 : 0;
    const shakeY = run.shake > 0 ? (Math.cos(clock * 61) + Math.sin(clock * 37)) * run.shake * 4 : 0;

    ctx.fillStyle = HUES.ink;
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    ctx.save();
    ctx.translate(layout.offsetX + shakeX * scale, layout.offsetY + shakeY * scale);
    ctx.scale(scale, scale);
    ctx.translate(-layout.left, -layout.top);
    drawBackdrop(ctx, run, clock);
    drawProps(ctx, run, clock);
    drawDecoys(ctx, run, clock);
    drawFarmer(ctx, run, clock);
    drawBird(ctx, run, clock);
    drawSparks(ctx, run.sparks);
    drawWorldEffects(ctx, run, clock);
    ctx.restore();

    ctx.save();
    ctx.translate(layout.offsetX, layout.offsetY);
    ctx.scale(scale, scale);
    ctx.translate(-layout.left, -layout.top);
    drawScreenEffects(ctx, run, clock, ui);
    drawHud(ctx, run, ui);
    drawCoach(ctx, run, ui, clock);
    drawTouchControls(ctx, run, ui);
    drawIntro(ctx, run, ui, clock);
    if (run.screen === 'title') drawTitle(ctx, run, clock, ui);
    if (run.screen === 'paused') drawPause(ctx, run, clock, ui);
    if (run.screen === 'end') drawEnd(ctx, run, ui);
    if (soundOn === false && ui.w >= 600) {
      ctx.globalAlpha = 0.62;
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = HUES.cream;
      ctx.fillText('SOUND OFF · M', ui.x + ui.w - 20, ui.y + ui.h - 18);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  return {
    draw,
    toScene,
    touchActionAt(pointer) {
      return touchActionAt(pointer, ui);
    },
    get ui() { return ui; }
  };
}
