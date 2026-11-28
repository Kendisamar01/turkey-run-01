import { HUES, SPECS } from '../config.js';
import { ellipse, label, meter, pill, rounded, text } from './draw-utils.js';

function feathers(ctx, x, y, count) {
  for (let index = 0; index < SPECS.feathers; index += 1) {
    ctx.globalAlpha = index < count ? 1 : 0.22;
    ctx.save();
    ctx.translate(x + index * 24, y);
    ctx.rotate(-0.38);
    ellipse(ctx, 0, 0, 8, 15, HUES.cream);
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

function energyCard(ctx, x, y, w, title, detail, amount, active, color, compact) {
  rounded(ctx, x, y + 4, w, compact ? 42 : 64, compact ? 14 : 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.36)';
  ctx.fill();
  rounded(ctx, x, y, w, compact ? 42 : 64, compact ? 14 : 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.74)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = active ? color : 'rgba(255, 243, 216, 0.14)';
  ctx.stroke();
  label(ctx, title, x + 12, y + (compact ? 13 : 20), compact ? 12 : 14, active ? color : HUES.cream);
  if (!compact) text(ctx, detail, x + w - 16, y + 20, 11, HUES.paper, 'right', 700);
  meter(ctx, x + 12, y + (compact ? 27 : 40), w - 24, compact ? 8 : 11, amount,
    'rgba(255, 242, 212, 0.16)', color, HUES.flour);
}

function compactHud(ctx, run, ui) {
  const x = ui.x + 12;
  const y = ui.y + 10;
  const w = ui.w - 24;
  rounded(ctx, x, y + 5, w, 92, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.38)';
  ctx.fill();
  rounded(ctx, x, y, w, 92, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.76)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(245, 194, 92, 0.44)';
  ctx.stroke();
  label(ctx, String(Math.floor(run.score)).padStart(5, '0'), x + 14, y + 24, 25, HUES.cream);
  text(ctx, `BEST ${Math.floor(Math.max(run.best, run.score))}`, x + 14, y + 51, 11, HUES.gold, 'left', 700);
  text(ctx, `${Math.floor(run.distance)}/${SPECS.goal} m`, x + w - 14, y + 24, 12, HUES.cream, 'right', 800);
  feathers(ctx, x + w - 110, y + 55, run.lives);
  meter(ctx, x + 14, y + 78, w - 28, 8, run.progress,
    'rgba(255, 242, 212, 0.16)', HUES.gold, HUES.flame);

  const frenzyActive = run.frenzy.active > 0;
  energyCard(ctx, x, y + 108, w,
    frenzyActive ? `FRENZY ${run.frenzy.active.toFixed(1)}s`
      : run.frenzy.ready ? 'FRENZY READY · G' : 'GOBBLE FRENZY',
    '', frenzyActive ? run.frenzy.active / SPECS.frenzyTime : run.frenzy.charge / SPECS.frenzyCost,
    frenzyActive || run.frenzy.ready, HUES.streak, true);

  const soarActive = run.soar.active > 0;
  energyCard(ctx, x, y + 156, w,
    soarActive ? `SOARING ${run.soar.active.toFixed(1)}s`
      : run.soar.ready ? 'SOAR READY · X' : 'CIDER SOAR',
    '', soarActive ? run.soar.active / SPECS.soarTime : run.soar.charge / SPECS.soarCost,
    soarActive || run.soar.ready, HUES.ciderLight, true);

  if (run.streak.count > 0) {
    rounded(ctx, x, y + 204, w, 42, 14);
    ctx.fillStyle = 'rgba(43, 26, 32, 0.7)';
    ctx.fill();
    label(ctx, `STREAK ×${run.streak.count}`, x + 12, y + 218, 12, HUES.streak);
    text(ctx, `${run.streak.mult.toFixed(2)}× SCORE`, x + w - 12, y + 218, 12, HUES.cream, 'right', 800);
    meter(ctx, x + 12, y + 232, w - 24, 8, run.streak.left / SPECS.streakWindow,
      'rgba(255, 242, 212, 0.16)', HUES.streak, HUES.flame);
  }
}

function wideHud(ctx, run, ui) {
  rounded(ctx, ui.x + 18, ui.y + 14, 304, 96, 22);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(245, 194, 92, 0.4)';
  ctx.stroke();
  label(ctx, String(Math.floor(run.score)).padStart(6, '0'), ui.x + 38, ui.y + 44, 34, HUES.cream);
  text(ctx, `BEST ${Math.floor(Math.max(run.best, run.score))}`, ui.x + 40, ui.y + 78, 15, HUES.gold, 'left', 700);

  rounded(ctx, ui.x + ui.w - 322, ui.y + 14, 304, 96, 22);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.72)';
  ctx.fill();
  ctx.stroke();
  text(ctx, `${Math.floor(run.distance)} / ${SPECS.goal} m`, ui.x + ui.w - 302, ui.y + 42, 18, HUES.cream, 'left', 800);
  meter(ctx, ui.x + ui.w - 302, ui.y + 66, 264, 12, run.progress,
    'rgba(255, 242, 212, 0.16)', HUES.gold, HUES.flame);
  text(ctx, run.scene.name, ui.x + ui.w - 38, ui.y + 90, 13, run.scene.tint, 'right', 800);

  rounded(ctx, ui.x + ui.w / 2 - 170, ui.y + 14, 340, 62, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.72)';
  ctx.fill();
  ctx.stroke();
  label(ctx, `STREAK ×${run.streak.count}`, ui.x + ui.w / 2 - 154, ui.y + 35, 14, HUES.streak);
  text(ctx, `${run.streak.mult.toFixed(2)}× SCORE`, ui.x + ui.w / 2 + 154, ui.y + 35, 13, HUES.cream, 'right', 800);
  meter(ctx, ui.x + ui.w / 2 - 154, ui.y + 54, 308, 10, run.streak.left / SPECS.streakWindow,
    'rgba(255, 242, 212, 0.16)', HUES.streak, HUES.flame);

  rounded(ctx, ui.x + 18, ui.y + 122, 236, 52, 18);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.68)';
  ctx.fill();
  ctx.stroke();
  feathers(ctx, ui.x + 36, ui.y + 148, run.lives);
  text(ctx, 'FEATHERS', ui.x + 132, ui.y + 148, 12, HUES.cream, 'left', 700);

  const frenzyActive = run.frenzy.active > 0;
  energyCard(ctx, ui.x + 18, ui.y + 188, 320,
    frenzyActive ? `GOBBLE FRENZY ${run.frenzy.active.toFixed(1)}s`
      : run.frenzy.ready ? 'FRENZY READY · G' : 'GOBBLE FRENZY',
    frenzyActive ? 'TRIPLE POINTS' : 'CORN BUILDS CHARGE',
    frenzyActive ? run.frenzy.active / SPECS.frenzyTime : run.frenzy.charge / SPECS.frenzyCost,
    frenzyActive || run.frenzy.ready, HUES.streak, false);

  const soarActive = run.soar.active > 0;
  energyCard(ctx, ui.x + 18, ui.y + 258, 320,
    soarActive ? `CIDER SOAR ${run.soar.active.toFixed(1)}s`
      : run.soar.ready ? 'SOAR READY · X' : 'CIDER SOAR',
    soarActive ? 'ABOVE THE CHAOS' : 'FLASKS + STREAK BUILD CHARGE',
    soarActive ? run.soar.active / SPECS.soarTime : run.soar.charge / SPECS.soarCost,
    soarActive || run.soar.ready, HUES.ciderLight, false);

  const chips = [];
  if (run.power.golden > 0) chips.push({ title: `GOLD ${run.power.golden.toFixed(1)}s`, color: HUES.gold });
  if (run.bird.guard > 0) chips.push({ title: 'SHIELD', color: HUES.mint });
  if (run.bird.veiled) chips.push({ title: 'HIDDEN', color: HUES.sage });
  if (run.soar.lift > 20) chips.push({ title: 'AIRBORNE', color: HUES.ciderLight });
  if (run.power.lureCooldown > 0) chips.push({ title: `DECOY ${run.power.lureCooldown.toFixed(1)}s`, color: HUES.cream });
  chips.slice(0, 6).forEach((chip, index) => {
    const px = ui.x + 18 + (index % 3) * 108;
    const py = ui.y + 328 + Math.floor(index / 3) * 32;
    pill(ctx, px, py, 102, 24, 'rgba(43, 26, 32, 0.66)', chip.color, 12);
    text(ctx, chip.title, px + 51, py + 12, 10, chip.color, 'center', 800);
  });
}

export function drawHud(ctx, run, ui) {
  if (run.screen === 'title' || run.screen === 'end') return;
  if (ui.w < 600) compactHud(ctx, run, ui);
  else wideHud(ctx, run, ui);
}
