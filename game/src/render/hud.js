import { HUES, SPECS } from '../config.js';
import { featherShape, glowLabel, label, meterBar, panel, roundRect } from './draw-utils.js';

function frame(ctx, x, y, w, h, edge) {
  panel(ctx, x, y, w, h, 'rgba(24,14,21,0.84)', edge || 'rgba(255,243,214,0.2)', 12);
}

function scoreBoard(ctx, run, x, y, w, h, small) {
  frame(ctx, x, y, w, h);
  label(ctx, 'SCORE', x + 14, y + (small ? 15 : 20), small ? 10 : 12, HUES.creamDim, 'left', true);
  const punch = 1 + Math.min(0.12, run.scorePop * 0.12);
  ctx.save();
  ctx.translate(x + 14, y + (small ? 37 : 52));
  ctx.scale(punch, punch);
  glowLabel(ctx, String(Math.round(run.score)).padStart(6, '0'), 0, 0, small ? 23 : 34, run.scorePop > 0.2 ? HUES.goldLight : HUES.cream, 'left', 8);
  ctx.restore();
  if (!small) label(ctx, `BEST ${String(Math.round(run.best)).padStart(6, '0')}`, x + 15, y + 78, 13, HUES.creamDim, 'left');
}

function routeBoard(ctx, run, x, y, w, h, small) {
  frame(ctx, x, y, w, h, run.kitchenWarn ? 'rgba(240,161,90,0.5)' : undefined);
  label(ctx, run.scene.name, x + 12, y + (small ? 15 : 22), small ? 10 : 14, run.scene.accent, 'left', true);
  label(ctx, `${Math.floor(run.distance)} / ${SPECS.finish} m`, x + w - 12, y + (small ? 34 : 22), small ? 11 : 13, HUES.creamDim, 'right');
  meterBar(ctx, x + 12, y + (small ? 45 : 48), w - 24, small ? 8 : 14, run.progress, HUES.gold, 'rgba(255,243,214,0.12)');
  if (!small) label(ctx, run.scene.note, x + 14, y + 78, 12, HUES.creamDim, 'left');
}

function featherBoard(ctx, run, x, y, w, h, small) {
  frame(ctx, x, y, w, h);
  label(ctx, small ? 'LIVES' : 'FEATHERS', x + 12, y + (small ? 14 : 20), small ? 10 : 12, HUES.creamDim, 'left', true);
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.translate(x + 26 + i * (small ? 20 : 28), y + (small ? 36 : 52));
    ctx.rotate(-0.2 + i * 0.12);
    const intact = i < run.lives;
    featherShape(ctx, small ? 10 : 14, intact ? HUES.featherLight : 'rgba(255,243,214,0.16)', intact ? '#6e3227' : null);
    ctx.restore();
  }
  const pulse = 1 + run.streak.pulse * 0.14;
  ctx.save();
  ctx.translate(x + w - (small ? 12 : 14), y + (small ? 36 : 62));
  ctx.scale(pulse, pulse);
  label(ctx, `${run.streak.mult.toFixed(1)}x`, 0, 0, small ? 17 : 28, run.streak.pulse > 0.2 ? HUES.goldLight : HUES.cream, 'right', true);
  ctx.restore();
  if (!small) label(ctx, `STREAK ${run.streak.count}`, x + w - 14, y + 30, 13, HUES.creamDim, 'right', true);
}

function ability(ctx, title, key, charge, active, color, x, y, w, h, small) {
  const lit = active > 0;
  const hot = charge >= 1 && !lit;
  frame(ctx, x, y, w, h, lit || hot ? color : 'rgba(255,243,214,0.18)');
  const caption = small ? key : `${title} · ${key}`;
  label(ctx, caption, x + 10, y + (small ? 12 : 18), small ? 10 : 12, lit || hot ? color : HUES.creamDim, 'left', true);
  meterBar(ctx, x + 10, y + (small ? 24 : 36), w - 20, small ? 8 : 12, charge, color, 'rgba(255,243,214,0.1)');
  if (lit) label(ctx, `${active.toFixed(1)}s`, x + w - 10, y + (small ? 12 : 18), small ? 9 : 12, HUES.cream, 'right', true);
  else if (hot) label(ctx, 'READY', x + w - 10, y + (small ? 12 : 18), small ? 9 : 11, HUES.goldLight, 'right', true);
}

function statusChips(ctx, run, x, y) {
  const chips = [];
  if (run.bird.guard > 0) chips.push(['SHIELD', HUES.shield, 0]);
  if (run.power.golden > 0) chips.push([`GOLDEN ${run.power.golden.toFixed(1)}`, HUES.gold, 0]);
  if (run.decoys.length > 0) chips.push([`DECOY x${run.decoys.length}`, HUES.featherLight, 0]);
  if (run.streak.note) chips.push([run.streak.note, HUES.cream, 0]);
  if (run.fan && run.fan.active > 0) chips.push([`FAN x${run.fan.volley}`, '#e89b62', 0]);
  let cursor = x;
  for (const [text, tint] of chips.slice(0, 5)) {
    const width = Math.min(230, text.length * 9 + 24);
    roundRect(ctx, cursor, y, width, 30, 8);
    ctx.fillStyle = 'rgba(24,14,21,0.78)';
    ctx.fill();
    ctx.strokeStyle = tint;
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, text, cursor + width / 2, y + 15, 12, tint, 'center', true);
    cursor += width + 8;
    if (cursor > 1200) break;
  }
}

export function drawHud(ctx, run, ui) {
  const glide = run.glide || { charge: 0, active: 0 };
  const fan = run.fan || { charge: 0, active: 0, cooldown: 0 };
  if (ui.compact) {
    scoreBoard(ctx, run, 14, 10, 154, 58, true);
    routeBoard(ctx, run, 176, 10, ui.w - 190, 58, true);
    featherBoard(ctx, run, 14, 74, 154, 48, true);
    const shortWidth = (ui.w - 28 - 12) / 3;
    const longWidth = (ui.w - 28 - 6) / 2;
    ability(ctx, 'GOBBLE', 'G', run.frenzy.charge / 100, run.frenzy.active, HUES.gold, 14, 128, shortWidth, 40, true);
    ability(ctx, 'SOAR', 'X', run.soar.charge / 100, run.soar.active, HUES.rose, 20 + shortWidth, 128, shortWidth, 40, true);
    ability(ctx, 'CACKLE', 'V', run.cackle.charge / 100, run.cackle.active, HUES.goldLight, 26 + shortWidth * 2, 128, shortWidth, 40, true);
    ability(ctx, 'GLIDE', 'N', glide.charge / 100, glide.active, HUES.gold, 14, 174, longWidth, 40, true);
    ability(ctx, 'FAN', 'K', fan.charge / 100, fan.active, '#e89b62', 20 + longWidth, 174, longWidth, 40, true);
    if (run.rush.active > 0) meterBar(ctx, 14, 220, ui.w - 28, 6, run.rush.active / SPECS.rushTime, HUES.pepper, 'rgba(255,243,214,0.1)');
    return;
  }
  scoreBoard(ctx, run, 28, 24, 260, 96, false);
  routeBoard(ctx, run, 308, 24, 420, 96, false);
  featherBoard(ctx, run, 982, 24, 270, 96, false);
  ability(ctx, 'GOBBLE FRENZY', 'G', run.frenzy.charge / 100, run.frenzy.active, HUES.gold, 28, 132, 190, 70, false);
  ability(ctx, 'CIDER SOAR', 'X', run.soar.charge / 100, run.soar.active, HUES.rose, 230, 132, 190, 70, false);
  ability(ctx, 'CACKLE BLAST', 'V', run.cackle.charge / 100, run.cackle.active, HUES.goldLight, 432, 132, 190, 70, false);
  ability(ctx, 'GRAVY GLIDE', 'N', glide.charge / 100, glide.active, HUES.gold, 634, 132, 190, 70, false);
  ability(ctx, 'FEATHER FAN', 'K', fan.charge / 100, fan.active, '#e89b62', 836, 132, 190, 70, false);
  if (run.rush.active > 0) {
    frame(ctx, 1038, 132, 214, 70, HUES.pepper);
    label(ctx, 'CHILI RUSH', 1050, 150, 12, HUES.pepper, 'left', true);
    meterBar(ctx, 1050, 170, 190, 14, run.rush.active / SPECS.rushTime, HUES.pepper, 'rgba(255,243,214,0.1)');
  }
  statusChips(ctx, run, 28, 312);
}
