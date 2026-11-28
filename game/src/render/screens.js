import { HUES } from '../config.js';
import { circle, ellipse, featherShape, glowLabel, label, panel, star, strokeLine } from './draw-utils.js';

function hero(ctx, clock) {
  const hover = Math.sin(clock * 2.1) * 7;
  ctx.save();
  ctx.translate(640, 392 + hover);
  for (let index = 0; index < 7; index += 1) {
    ctx.save();
    ctx.translate(-34, 4);
    ctx.rotate(-1.4 + index * 0.44 + Math.sin(clock * 4 + index) * 0.05);
    featherShape(ctx, 34 + (index % 2) * 8, index % 2 ? HUES.feather : HUES.featherLight, 'rgba(90,52,45,.3)');
    ctx.restore();
  }
  ellipse(ctx, 0, 4, 44, 37, '#8f5b46', '#5b382f', 3);
  ellipse(ctx, -4, -4, 36, 28, '#b87a50');
  ellipse(ctx, 28, -34, 18, 20, '#c98c5a', '#7d4d3a', 2);
  circle(ctx, 35, -39, 3.2, HUES.ink);
  ctx.fillStyle = HUES.gold;
  ctx.beginPath();
  ctx.moveTo(43, -34);
  ctx.lineTo(60, -30);
  ctx.lineTo(43, -26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = HUES.berry;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(32, -50);
  ctx.quadraticCurveTo(43, -58, 38, -68);
  ctx.stroke();
  ctx.save();
  ctx.rotate(Math.sin(clock * 7) * 0.3);
  ellipse(ctx, -2, 0, 24, 14, '#d29a67', '#7d4d3a', 2, -0.2);
  ctx.restore();
  ctx.restore();
}

function quietPowers(run) {
  run.frenzy.active = 0;
  run.soar.active = 0;
  run.soar.lift = 0;
  run.rush.active = 0;
  run.cackle.active = 0;
  run.glide.active = 0;
  run.glide.trail.length = 0;
  run.fan.active = 0;
  run.fan.wings.length = 0;
  run.spin.active = 0;
  run.volley.active = 0;
  run.volley.pods.length = 0;
  run.feast.active = 0;
  run.feast.kernels.length = 0;
}

export function drawTitle(ctx, run, clock, ui) {
  quietPowers(run);
  ctx.save();
  ctx.fillStyle = 'rgba(18,11,18,.66)';
  ctx.fillRect(0, 0, ui.w, ui.h);
  const cx = ui.w / 2;
  const compact = ui.w < 600;
  if (compact) {
    ctx.translate(cx - 640, 54);
    ctx.scale(0.62, 0.62);
  }
  glowLabel(ctx, 'THE GREAT', 640, 158, 42, HUES.goldLight, 'center', 20);
  glowLabel(ctx, 'GOBBLE GETAWAY', 640, 218, 62, HUES.cream, 'center', 26);
  label(ctx, 'One turkey. One farmer. Nine hundred metres to freedom.', 640, 268, 17, HUES.creamDim, 'center');
  hero(ctx, clock);
  panel(ctx, 438, 506, 404, 112, 'rgba(25,15,23,.72)', 'rgba(255,224,154,.3)', 16);
  label(ctx, 'MOVE Arrows / WASD     HIDE Space', 640, 527, 14, HUES.creamDim, 'center', true);
  label(ctx, 'DASH Shift   DECOY F   GOBBLE G   SOAR X', 640, 553, 14, HUES.creamDim, 'center', true);
  label(ctx, 'CACKLE V   GLIDE N   FAN K   BERRY Z', 640, 578, 13, HUES.goldLight, 'center', true);
  label(ctx, 'NEW! HARVEST FEAST · Y · auto-gather + 2.6x', 640, 600, 13, HUES.pumpkinLight, 'center', true);
  const pulse = 1 + Math.sin(clock * 3.6) * 0.035;
  ctx.save();
  ctx.translate(640, 668);
  ctx.scale(pulse, pulse);
  panel(ctx, -152, -30, 304, 60, 'rgba(246,189,85,.22)', HUES.goldLight, 30);
  label(ctx, 'PRESS ENTER OR TAP TO RUN', 0, 0, 18, HUES.cream, 'center', true);
  ctx.restore();
  label(ctx, `BEST  ${Math.floor(run.best)}`, 640, 738, 16, HUES.gold, 'center', true);
  ctx.restore();
}

export function drawPause(ctx, run, clock, ui) {
  const cx = ui.w / 2;
  const compact = ui.w < 600;
  const width = compact ? Math.min(320, ui.w - 28) : 420;
  const height = compact ? 220 : 236;
  ctx.save();
  ctx.fillStyle = 'rgba(18,11,18,.58)';
  ctx.fillRect(0, 0, ui.w, ui.h);
  panel(ctx, cx - width / 2, 280, width, height, 'rgba(25,15,23,.92)', HUES.gold, 20);
  glowLabel(ctx, 'PAUSED', cx, 338, compact ? 34 : 42, HUES.goldLight, 'center', 16);
  label(ctx, 'P or Esc to resume', cx, 392, compact ? 14 : 17, HUES.cream, 'center', true);
  label(ctx, 'R to restart', cx, 426, compact ? 13 : 15, HUES.creamDim, 'center');
  label(ctx, `Score ${Math.floor(run.score)} · ${Math.floor(run.distance)} m`, cx, 464, compact ? 12 : 14, HUES.gold, 'center', true);
  ctx.restore();
}

export function drawEnd(ctx, run, clock, ui) {
  const cx = ui.w / 2;
  const compact = ui.w < 600;
  const width = compact ? Math.min(354, ui.w - 22) : 620;
  const height = compact ? 468 : 490;
  ctx.save();
  ctx.fillStyle = 'rgba(18,11,18,.74)';
  ctx.fillRect(0, 0, ui.w, ui.h);
  if (compact) {
    ctx.translate(cx - 640, 150);
    ctx.scale(0.58, 0.58);
  }
  panel(ctx, 640 - width / 2, 166, width, height, 'rgba(25,15,23,.93)', run.result === 'escaped' ? HUES.goldLight : HUES.bad, 24);
  const won = run.result === 'escaped';
  glowLabel(ctx, won ? 'FREEDOM!' : 'CAUGHT!', 640, 222, won ? 58 : 52, won ? HUES.goldLight : HUES.bad, 'center', 24);
  label(ctx, won ? 'You escaped the Thanksgiving table' : 'The farmer closed the gap', 640, 268, 16, HUES.creamDim, 'center');
  glowLabel(ctx, String(Math.floor(run.score)), 640, 334, 48, HUES.cream, 'center', 16);
  label(ctx, 'FINAL SCORE', 640, 372, 12, HUES.creamDim, 'center', true);
  const rows = [
    ['DISTANCE', `${Math.floor(run.distance)} m`],
    ['FEATHERS LEFT', String(run.lives)],
    ['PEAK STREAK', `x${run.streak.peak}`],
    ['HIDDEN SCORE', String(run.sneaks * 340)],
    ['SMASHES', String(run.smashes)],
    ['BERRY BONUS', String(run.volley.bonus)],
    ['FEAST BONUS', String(run.feast.bonus)]
  ];
  rows.forEach(([name, value], index) => {
    const y = 408 + index * 30;
    label(ctx, name, 448, y, 13, HUES.creamDim, 'left', true);
    label(ctx, value, 832, y, 14, HUES.goldLight, 'right', true);
    strokeLine(ctx, 448, y + 13, 832, y + 13, 'rgba(255,243,214,.08)', 1);
  });
  const pulse = 1 + Math.sin(clock * 3.4) * 0.03;
  ctx.save();
  ctx.translate(640, 636);
  ctx.scale(pulse, pulse);
  panel(ctx, -136, -25, 272, 50, 'rgba(246,189,85,.2)', HUES.goldLight, 25);
  label(ctx, 'TAP OR PRESS R TO RUN AGAIN', 0, 0, 14, HUES.cream, 'center', true);
  ctx.restore();
  star(ctx, 448, 180, 12, 5, HUES.gold, clock);
  star(ctx, 832, 180, 12, 5, HUES.gold, -clock);
  ctx.restore();
}
