import { HUES, SCENES, SPECS } from '../config.js';
import { label, meter, pill, rounded, star, text } from './draw-utils.js';

function feathers(ctx, x, y, count) {
  for (let index = 0; index < SPECS.feathers; index += 1) {
    ctx.globalAlpha = index < count ? 1 : 0.24;
    ctx.save();
    ctx.translate(x + index * 24, y);
    ctx.rotate(-0.4);
    ellipseShape(ctx, 0, 0, 8, 15, HUES.cream);
    ctx.strokeStyle = HUES.pumpkin;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function ellipseShape(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function compact(ctx, run, ui) {
  const x = ui.x + 12;
  const y = ui.y + 10;
  rounded(ctx, x, y, ui.w - 24, 92, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.68)';
  ctx.fill();
  label(ctx, String(Math.floor(run.score)).padStart(5, '0'), x + 14, y + 25, 25, HUES.cream);
  text(ctx, `BEST ${Math.floor(Math.max(run.best, run.score))}`, x + 14, y + 52, 11, HUES.gold, 'left', 700);
  text(ctx, `${Math.floor(run.distance)}/900 m`, x + ui.w - 36, y + 25, 12, HUES.cream, 'right', 700);
  feathers(ctx, x + ui.w - 110, y + 54, run.lives);
  meter(ctx, x + 14, y + 76, ui.w - 52, 9, run.progress, 'rgba(255, 242, 212, 0.18)', HUES.gold, HUES.flame);

  const frenzyY = ui.y + 108;
  rounded(ctx, x, frenzyY, ui.w - 24, 42, 14);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.68)';
  ctx.fill();
  const active = run.frenzy.active > 0;
  const ready = run.frenzy.ready || active;
  label(ctx, active ? `FRENZY ${run.frenzy.active.toFixed(1)}s` : ready ? 'FRENZY READY · G' : 'GOBBLE FRENZY',
    x + 12, frenzyY + 14, 12, active || ready ? HUES.streak : HUES.cream);
  meter(ctx, x + 12, frenzyY + 28, ui.w - 48, 8,
    active ? run.frenzy.active / SPECS.frenzyTime : run.frenzy.charge / SPECS.frenzyCost,
    'rgba(255, 242, 212, 0.18)', HUES.streak, HUES.flame);

  const streakY = ui.y + 158;
  if (run.streak.count > 0) {
    rounded(ctx, x, streakY, ui.w - 24, 42, 14);
    ctx.fillStyle = 'rgba(43, 26, 32, 0.62)';
    ctx.fill();
    label(ctx, `STREAK ×${run.streak.count}`, x + 12, streakY + 14, 12, HUES.streak);
    meter(ctx, x + 12, streakY + 28, ui.w - 48, 8,
      run.streak.left / SPECS.streakWindow, 'rgba(255, 242, 212, 0.18)', HUES.streak, HUES.flame);
    text(ctx, `${run.streak.mult.toFixed(2)}×`, x + ui.w - 34, streakY + 16, 14, HUES.cream, 'right', 800);
  }
}

function wide(ctx, run, ui) {
  rounded(ctx, ui.x + 18, ui.y + 14, 304, 96, 22);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.7)';
  ctx.fill();
  label(ctx, String(Math.floor(run.score)).padStart(6, '0'), ui.x + 38, ui.y + 44, 34, HUES.cream);
  text(ctx, `BEST ${Math.floor(Math.max(run.best, run.score))}`, ui.x + 40, ui.y + 78, 15, HUES.gold, 'left', 700);

  rounded(ctx, ui.x + ui.w - 322, ui.y + 14, 304, 96, 22);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.7)';
  ctx.fill();
  text(ctx, `${Math.floor(run.distance)} / ${SPECS.goal} m`, ui.x + ui.w - 302, ui.y + 42, 18, HUES.cream, 'left', 800);
  meter(ctx, ui.x + ui.w - 302, ui.y + 66, 264, 12, run.progress,
    'rgba(255, 242, 212, 0.16)', HUES.gold, HUES.flame);
  text(ctx, run.scene.name, ui.x + ui.w - 38, ui.y + 90, 13, run.scene.tint, 'right', 800);

  rounded(ctx, ui.x + 18, ui.y + 122, 236, 52, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.66)';
  ctx.fill();
  feathers(ctx, ui.x + 36, ui.y + 148, run.lives);
  text(ctx, 'FEATHERS', ui.x + 132, ui.y + 148, 12, HUES.cream, 'left', 700);

  const fx = ui.x + 18;
  const fy = ui.y + 188;
  rounded(ctx, fx, fy, 320, 64, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.7)';
  ctx.fill();
  const active = run.frenzy.active > 0;
  const ready = run.frenzy.ready || active;
  label(ctx, active ? `GOBBLE FRENZY ${run.frenzy.active.toFixed(1)}s` : ready ? 'FRENZY READY · G' : 'GOBBLE FRENZY',
    fx + 16, fy + 21, 14, active || ready ? HUES.streak : HUES.cream);
  meter(ctx, fx + 16, fy + 39, 288, 12,
    active ? run.frenzy.active / SPECS.frenzyTime : run.frenzy.charge / SPECS.frenzyCost,
    'rgba(255, 242, 212, 0.16)', HUES.streak, HUES.flame);

  const sx = ui.x + ui.w / 2 - 170;
  const sy = ui.y + 14;
  rounded(ctx, sx, sy, 340, 62, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.7)';
  ctx.fill();
  label(ctx, `STREAK ×${run.streak.count}`, sx + 16, sy + 21, 14, HUES.streak);
  text(ctx, `${run.streak.mult.toFixed(2)}× SCORE`, sx + 324, sy + 21, 13, HUES.cream, 'right', 800);
  meter(ctx, sx + 16, sy + 40, 308, 10,
    run.streak.left / SPECS.streakWindow, 'rgba(255, 242, 212, 0.16)', HUES.streak, HUES.flame);

  const chips = [];
  if (run.power.golden > 0) chips.push({ title: `GOLD ${run.power.golden.toFixed(1)}s`, color: HUES.gold });
  if (run.bird.guard > 0) chips.push({ title: 'SHIELD', color: HUES.mint });
  if (run.bird.veiled) chips.push({ title: 'HIDDEN', color: HUES.sage });
  if (run.power.lureCooldown > 0) chips.push({ title: `DECOY ${run.power.lureCooldown.toFixed(1)}s`, color: HUES.cream });
  chips.forEach((chip, index) => {
    pill(ctx, ui.x + 18 + (index % 3) * 154, ui.y + 264 + Math.floor(index / 3) * 34,
      146, 26, 'rgba(43, 26, 32, 0.64)', chip.color, 12);
    text(ctx, chip.title, ui.x + 91 + (index % 3) * 154, ui.y + 277 + Math.floor(index / 3) * 34,
      11, chip.color, 'center', 800);
  });
}

export function drawHud(ctx, run, ui) {
  if (run.screen === 'title') return;
  if (ui.w < 600) compact(ctx, run, ui);
  else wide(ctx, run, ui);

  if (run.screen === 'end') {
    rounded(ctx, ui.x + 12, ui.y + ui.h / 2 - 72, ui.w - 24, 144, 26);
    ctx.fillStyle = 'rgba(43, 26, 32, 0.82)';
    ctx.fill();
    label(ctx, run.result === 'escaped' ? 'YOU ESCAPED!' : 'TURKEY ROASTED',
      ui.x + ui.w / 2, ui.y + ui.h / 2 - 28, ui.w < 600 ? 24 : 42,
      run.result === 'escaped' ? HUES.gold : HUES.danger, 'center');
    text(ctx, `SCORE ${Math.floor(run.score)} · BEST ${Math.floor(Math.max(run.best, run.score))}`,
      ui.x + ui.w / 2, ui.y + ui.h / 2 + 24, ui.w < 600 ? 13 : 19, HUES.cream, 'center', 800);
  }
}
