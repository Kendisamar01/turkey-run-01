import { HUES, SPECS } from '../config.js';
import { drawTurkey } from './actors.js';
import { circle, glowLabel, label, leaf, panel, star, strokeLine } from './draw-utils.js';

function titleActor(clock) {
  const hover = 412 + Math.sin(clock * 1.8) * 7;
  return {
    x: 640, y: hover, groundY: hover, vx: 30, vy: 0,
    veiled: false, veilLeft: 0, burstLeft: 0, dodge: 0, grace: 0,
    guard: 0, guardFlash: 0, lean: 0.08,
    wing: clock * 7, stride: clock * 3, bob: clock * 3.2
  };
}

function quietPowers() {
  return {
    power: { golden: 0 },
    frenzy: { active: 0 },
    soar: { active: 0, lift: 0 },
    rush: { active: 0 },
    cackle: { active: 0 },
    fan: { active: 0 }
  };
}

function box(ctx, x, y, w, h, fill) {
  const r = 7;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawTitle(ctx, run, clock, ui) {
  const narrow = ui.w < 600;
  const cx = ui.w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,18,0.68)';
  ctx.fillRect(0, 0, ui.w, 800);
  for (let i = 0; i < 18; i += 1) {
    const dx = ((i * 137 + clock * (22 + i * 2)) % (ui.w + 80)) - 40;
    const dy = 90 + ((i * 83) % 620) + Math.sin(clock + i) * 14;
    leaf(ctx, dx, dy, 7 + (i % 3) * 3, clock * 0.6 + i, i % 2 ? 'rgba(246,189,85,0.3)' : 'rgba(239,143,158,0.25)');
  }
  ctx.translate(cx - 640, narrow ? 60 : 0);
  ctx.scale(narrow ? 0.62 : 1, narrow ? 0.62 : 1);

  glowLabel(ctx, 'THE GREAT', 640, 138, 44, HUES.cream, 'center', 12);
  glowLabel(ctx, 'GOBBLE GETAWAY', 640, 210 + Math.sin(clock * 2.2) * 5, 82, HUES.goldLight, 'center', 28);
  label(ctx, 'One turkey. One farmer. Nine hundred metres to freedom.', 640, 274, 21, HUES.creamDim, 'center');
  drawTurkey(ctx, titleActor(clock), quietPowers(), clock);

  circle(ctx, 188, 362 + Math.sin(clock * 1.2) * 3, 34, '#8e6036', '#5b3c2a', 3);
  box(ctx, 164, 318, 48, 22, '#a87045');
  label(ctx, '!', 188, 330, 26, HUES.bad, 'center', true);
  star(ctx, 1052, 330, 12 + Math.sin(clock * 3) * 3, 5, 'rgba(246,189,85,0.75)');
  star(ctx, 1090, 390, 8, 5, 'rgba(255,224,154,0.5)');

  panel(ctx, 364, 500, 552, 116, 'rgba(24,14,21,0.78)', 'rgba(246,189,85,0.42)', 16);
  label(ctx, 'MOVE  Arrows / WASD', 392, 528, 17, HUES.cream, 'left', true);
  label(ctx, 'HIDE  Space', 392, 558, 17, HUES.cream, 'left', true);
  label(ctx, 'DASH  Shift', 680, 528, 17, HUES.cream, 'left', true);
  label(ctx, 'DECOY  F', 680, 558, 17, HUES.cream, 'left', true);
  label(ctx, 'FRENZY G   SOAR X   CACKLE V', 640, 590, 15, HUES.goldLight, 'center', true);
  label(ctx, 'GLIDE N   FEATHER FAN K   HUSK J', 640, 610, 15, HUES.goldLight, 'center', true);
  label(ctx, 'Chili peppers trigger Rush', 640, 628, 11, HUES.creamDim, 'center');

  const beat = 1 + Math.sin(clock * 4) * 0.04;
  ctx.save();
  ctx.translate(640, 668);
  ctx.scale(beat, beat);
  panel(ctx, -152, -30, 304, 60, 'rgba(246,189,85,0.94)', '#7a4d25', 16);
  label(ctx, 'PRESS ENTER / TAP TO RUN', 0, 0, 21, HUES.ink, 'center', true);
  ctx.restore();
  label(ctx, `BEST ${String(Math.round(run.best)).padStart(6, '0')}`, 640, 744, 16, HUES.creamDim, 'center', true);
  ctx.restore();
}

export function drawPause(ctx, run, clock, ui) {
  const narrow = ui.w < 600;
  const cx = ui.w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,18,0.7)';
  ctx.fillRect(0, 0, ui.w, 800);
  const width = narrow ? ui.w - 40 : 460;
  panel(ctx, cx - width / 2, 280, width, 236, 'rgba(30,18,26,0.94)', HUES.gold, 18);
  glowLabel(ctx, 'PAUSED', cx, 342, narrow ? 42 : 56, HUES.goldLight, 'center', 20);
  label(ctx, `SCORE ${Math.round(run.score)}`, cx, 410, narrow ? 15 : 19, HUES.cream, 'center', true);
  const beat = 1 + Math.sin(clock * 4) * 0.03;
  ctx.save();
  ctx.translate(cx, 478);
  ctx.scale(beat, beat);
  panel(ctx, -140, -25, 280, 50, 'rgba(246,189,85,0.9)', '#7a4d25', 12);
  label(ctx, 'P / ENTER  RESUME', 0, 0, narrow ? 12 : 16, HUES.ink, 'center', true);
  ctx.restore();
  label(ctx, 'R  restart   ·   M  sound', cx, 528, 14, HUES.creamDim, 'center');
  ctx.restore();
}

export function drawEnd(ctx, run, clock, ui) {
  const narrow = ui.w < 600;
  const cx = ui.w / 2;
  const escaped = run.result === 'escaped';
  const accent = escaped ? HUES.goldLight : HUES.bad;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,18,0.76)';
  ctx.fillRect(0, 0, ui.w, 800);
  const width = narrow ? ui.w - 28 : 620;
  const left = cx - width / 2;
  panel(ctx, left, 176, width, narrow ? 464 : 452, 'rgba(28,17,25,0.94)', accent, 20);
  glowLabel(ctx, escaped ? 'FREEDOM!' : 'CAUGHT!', cx, narrow ? 236 : 238, narrow ? 52 : 76, accent, 'center', 24);
  label(ctx, escaped ? 'You escaped the Thanksgiving table' : 'The farmer carried you to the kitchen', cx, narrow ? 282 : 294, narrow ? 13 : 18, HUES.creamDim, 'center');
  glowLabel(ctx, String(Math.round(run.score)).padStart(6, '0'), cx, narrow ? 346 : 368, narrow ? 42 : 60, HUES.goldLight, 'center', 18);
  label(ctx, `BEST ${Math.round(run.best)}`, cx, narrow ? 382 : 412, narrow ? 13 : 16, HUES.creamDim, 'center', true);

  const stats = [
    `${SPECS.finish} m  ·  ${run.corns} corn  ·  ${run.dodges} close calls`,
    `PEAK STREAK x${run.streak.peak}  ·  ${run.smashes} smashes`,
    `FRENZY ${run.frenzy.uses}  SOAR ${run.soar.uses}  CACKLE ${run.cackle.uses}`,
    `GLIDE ${run.glide ? run.glide.uses : 0}  FAN ${run.fan ? run.fan.uses : 0}  HUSK ${run.spin ? run.spin.uses : 0}`
  ];
  stats.forEach((line, index) => {
    label(ctx, line, cx, (narrow ? 418 : 462) + index * (narrow ? 25 : 28), narrow ? 11 : 14, HUES.cream, 'center', index === 3);
  });

  const beat = 1 + Math.sin(clock * 4) * 0.035;
  ctx.save();
  ctx.translate(cx, narrow ? 590 : 600);
  ctx.scale(beat, beat);
  panel(ctx, -148, -26, 296, 52, 'rgba(246,189,85,0.93)', '#7a4d25', 14);
  label(ctx, 'R / TAP  RUN AGAIN', 0, 0, narrow ? 14 : 18, HUES.ink, 'center', true);
  ctx.restore();
  strokeLine(ctx, left + 40, narrow ? 626 : 636, left + width - 40, narrow ? 626 : 636, 'rgba(246,189,85,0.35)', 2);
  ctx.restore();
}
