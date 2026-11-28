import { CANVAS, PALETTE } from './config.js';
import { paintBackdrop, paintTitleBackdrop } from './render/scenery.js';
import { paintActors, paintTitleBird } from './render/actors.js';
import { paintProps } from './render/props.js';
import { paintEnd, paintHud, paintPause, paintTitle } from './render/hud.js';

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const view = {
    cssW: CANVAS.w,
    cssH: CANVAS.h,
    dpr: 1,
    scale: 1,
    cameraX: 0,
    viewW: CANVAS.w,
    viewH: CANVAS.h,
    portrait: false,
    shakeX: 0,
    shakeY: 0,
    targets: [],
    pointer: { x: 0, y: 0, uiX: -1, uiY: -1, down: false, clicked: false },
    soundOn: true
  };

  function resize() {
    const cssW = Math.max(1, canvas.clientWidth || window.innerWidth);
    const cssH = Math.max(1, canvas.clientHeight || window.innerHeight);
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    view.cssW = cssW;
    view.cssH = cssH;
    view.dpr = dpr;
    view.portrait = cssW / cssH < 0.92;
    view.scale = view.portrait ? cssH / CANVAS.h : Math.min(cssW / CANVAS.w, cssH / CANVAS.h);
    view.viewW = cssW / view.scale;
    view.viewH = cssH / view.scale;
    view.cameraX = view.portrait
      ? 0
      : -(view.viewW - CANVAS.w) / 2;
    if (view.viewW < CANVAS.w) view.cameraX = 0;
  }

  function locate(event) {
    const bounds = canvas.getBoundingClientRect();
    const uiX = event.clientX - bounds.left;
    const uiY = event.clientY - bounds.top;
    return {
      x: uiX / view.scale + view.cameraX,
      y: uiY / view.scale,
      uiX,
      uiY
    };
  }

  function worldTransform() {
    const factor = view.dpr * view.scale;
    ctx.setTransform(factor, 0, 0, factor, (view.shakeX - view.cameraX) * factor, view.shakeY * factor);
  }

  function cssTransform() {
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  }

  function shake(run, clock) {
    const force = run.tremor || 0;
    view.shakeX = force > 0 ? Math.sin(clock * 61) * force * 8 : 0;
    view.shakeY = force > 0 ? Math.cos(clock * 47) * force * 5 : 0;
  }

  function paint(run, clock) {
    view.pointer = view.pointer || { x: 0, y: 0, uiX: -1, uiY: -1, down: false, clicked: false };
    view.targets = [];
    shake(run, clock);
    cssTransform();
    ctx.fillStyle = PALETTE.charcoal;
    ctx.fillRect(0, 0, view.cssW, view.cssH);
    worldTransform();
    if (run.mode === 'title') {
      paintTitleBackdrop(ctx, clock);
      ctx.save();
      ctx.translate(view.cameraX, 0);
      paintTitleBird(ctx, clock);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(view.cameraX, 0);
      paintBackdrop(ctx, run, clock);
      paintProps(ctx, run, clock);
      paintActors(ctx, run, clock);
      ctx.restore();
    }
    cssTransform();
    if (run.mode === 'title') paintTitle(ctx, run, view, clock);
    else if (run.mode === 'end') {
      paintHud(ctx, run, view, clock);
      paintEnd(ctx, run, view, clock);
    } else {
      paintHud(ctx, run, view, clock);
      if (run.mode === 'pause' || run.mode === 'paused') paintPause(ctx, run, view, clock);
    }
  }

  resize();
  return { view, resize, locate, paint };
}
