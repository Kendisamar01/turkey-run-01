import { INK, STAGE, clamp } from './config.js';
import { paintBackdrop, paintTitleBackdrop } from './render/scenery.js';
import { paintActors, paintTitleBird } from './render/actors.js';
import { paintProps } from './render/props.js';
import { paintEnd, paintHud, paintPause, paintTitle } from './render/hud.js';

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const view = {
    cssW: STAGE.width,
    cssH: STAGE.height,
    dpr: 1,
    scale: 1,
    cameraX: 0,
    viewW: STAGE.width,
    viewH: STAGE.height,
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
    view.scale = view.portrait ? cssH / STAGE.height : Math.min(cssW / STAGE.width, cssH / STAGE.height);
    view.viewW = cssW / view.scale;
    view.viewH = cssH / view.scale;
    const limit = Math.max(0, STAGE.width - view.viewW);
    view.cameraX = clamp(view.cameraX, 0, limit);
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

  function follow(run) {
    const limit = Math.max(0, STAGE.width - view.viewW);
    const focus = run.mode === 'title' ? STAGE.width / 2 : (run.bird ? run.bird.x : STAGE.width / 2);
    const wanted = view.portrait || view.viewW < STAGE.width
      ? clamp(focus - view.viewW * 0.44, 0, limit)
      : 0;
    view.cameraX += (wanted - view.cameraX) * 0.22;
    if (run.shake > 0) {
      view.shakeX = Math.sin(run.clock * 61) * run.shake * 7;
      view.shakeY = Math.cos(run.clock * 47) * run.shake * 4;
    } else {
      view.shakeX = 0;
      view.shakeY = 0;
    }
  }

  function paint(run, clock) {
    view.targets = [];
    follow(run);
    cssTransform();
    ctx.fillStyle = INK.night;
    ctx.fillRect(0, 0, view.cssW, view.cssH);
    worldTransform();
    if (run.mode === 'title') {
      paintTitleBackdrop(ctx, clock);
      paintTitleBird(ctx, clock);
    } else {
      paintBackdrop(ctx, run, clock);
      paintProps(ctx, run, clock);
      paintActors(ctx, run, clock);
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
