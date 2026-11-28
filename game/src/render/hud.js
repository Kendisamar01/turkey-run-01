import { HUES, SPECS } from '../config.js';
import { featherShape, label, meterBar, panel, roundRect, star } from './draw-utils.js';

function scorePanel(ctx, run, x, y, w, h, compact) {
  panel(ctx, x, y, w, h, 'rgba(24,14,21,0.82)', 'rgba(255,243,214,0.22)', 12);
  label(ctx, 'SCORE', x + 14, y + (compact ? 16 : 20), compact ? 10 : 12, HUES.creamDim, 'left', true);
  label(ctx, String(Math.round(run.score)).padStart(6, '0'), x + 14, y + (compact ? 38 : 52), compact ? 26 : 34, HUES.goldLight, 'left', true);
  if (!compact) label(ctx, `BEST ${String(Math.round(run.best)).padStart(6, '0')}`, x + 15, y + 78, 13, HUES.creamDim, 'left');
}

function progressPanel(ctx, run, x, y, w, h, compact) {
  panel(ctx, x, y, w, h, 'rgba(24,14,21,0.82)', 'rgba(255,243,214,0.22)', 12);
  label(ctx, run.scene.name, x + 14, y + (compact ? 16 : 22), compact ? 11 : 14, run.scene.accent, 'left', true);
  label(ctx, `${Math.floor(run.distance)} / ${SPECS.finish} m`, x + w - 14, y + (compact ? 16 : 22), compact ? 11 : 13, HUES.creamDim, 'right');
  meterBar(ctx, x + 14, y + (compact ? 30 : 46), w - 28, compact ? 10 : 14, run.progress, HUES.gold, 'rgba(255,243,214,0.12)');
  if (!compact) label(ctx, run.scene.note, x + 14, y + 78, 12, HUES.creamDim, 'left');
}

function livesPanel(ctx, run, x, y, w, h, compact) {
  panel(ctx, x, y, w, h, 'rgba(24,14,21,0.82)', 'rgba(255,243,214,0.22)', 12);
  label(ctx, compact ? 'LIVES' : 'FEATHERS', x + 12, y + (compact ? 15 : 20), compact ? 10 : 12, HUES.creamDim, 'left', true);
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.translate(x + 26 + i * (compact ? 20 : 28), y + (compact ? 35 : 50));
    ctx.rotate(-0.2 + i * 0.12);
    featherShape(ctx, compact ? 10 : 14, i < run.lives ? HUES.featherLight : 'rgba(255,243,214,0.16)', i < run.lives ? '#6e3227' : null);
    ctx.restore();
  }
  if (!compact) {
    label(ctx, `STREAK ${run.streak.count}`, x + w - 14, y + 30, 13, HUES.creamDim, 'right', true);
    label(ctx, `${run.streak.mult.toFixed(1)}x`, x + w - 14, y + 62, 28, HUES.goldLight, 'right', true);
  } else {
    label(ctx, `${run.streak.mult.toFixed(1)}x`, x + w - 12, y + 35, 18, HUES.goldLight, 'right', true);
  }
}

function meterCard(ctx, x, y, w, h, title, value, active, color, compact) {
  panel(ctx, x, y, w, h, 'rgba(24,14,21,0.78)', active > 0 ? color : 'rgba(255,243,214,0.18)', 10);
  label(ctx, title, x + 12, y + (compact ? 13 : 18), compact ? 10 : 12, active > 0 ? color : HUES.creamDim, 'left', true);
  meterBar(ctx, x + 12, y + (compact ? 25 : 36), w - 24, compact ? 8 : 12, value, color, 'rgba(255,243,214,0.1)');
  if (active > 0) {
    label(ctx, `${active.toFixed(1)}s`, x + w - 12, y + (compact ? 13 : 18), compact ? 10 : 12, HUES.cream, 'right', true);
  }
}

export function drawHud(ctx, run, ui) {
  const compact = ui.w < 600;
  if (compact) {
    scorePanel(ctx, run, 14, 14, 154, 60, true);
    progressPanel(ctx, run, 178, 14, ui.w - 192, 60, true);
    livesPanel(ctx, run, 14, 82, 154, 50, true);
    meterCard(ctx, 178, 82, (ui.w - 192) / 3 - 4, 44, 'G', run.frenzy.charge / 100, run.frenzy.active, HUES.gold, true);
    meterCard(ctx, 178 + (ui.w - 192) / 3, 82, (ui.w - 192) / 3 - 4, 44, 'X', run.soar.charge / 100, run.soar.active, HUES.rose, true);
    meterCard(ctx, 178 + 2 * (ui.w - 192) / 3, 82, (ui.w - 192) / 3 - 4, 44, 'V', run.cackle.charge / 100, run.cackle.active, HUES.goldLight, true);
    if (run.rush.active > 0) meterBar(ctx, 14, 140, ui.w - 28, 6, run.rush.active / SPECS.rushTime, HUES.pepper, 'rgba(255,243,214,0.1)');
  } else {
    scorePanel(ctx, run, 28, 24, 260, 96, false);
    progressPanel(ctx, run, 308, 24, 420, 96, false);
    livesPanel(ctx, run, 982, 24, 270, 96, false);
    meterCard(ctx, 28, 132, 210, 70, 'GOBBLE FRENZY · G', run.frenzy.charge / 100, run.frenzy.active, HUES.gold, false);
    meterCard(ctx, 250, 132, 210, 70, 'CIDER SOAR · X', run.soar.charge / 100, run.soar.active, HUES.rose, false);
    meterCard(ctx, 472, 132, 210, 70, 'CACKLE BLAST · V', run.cackle.charge / 100, run.cackle.active, HUES.goldLight, false);
    if (run.rush.active > 0) meterCard(ctx, 694, 132, 190, 70, 'CHILI RUSH', run.rush.active / SPECS.rushTime, run.rush.active, HUES.pepper, false);
    const chips = [];
    if (run.bird.guard > 0) chips.push(['SHIELD', HUES.shield]);
    if (run.power.golden > 0) chips.push([`GOLDEN ${run.power.golden.toFixed(1)}`, HUES.gold]);
    if (run.decoys.length > 0) chips.push([`DECOY x${run.decoys.length}`, HUES.featherLight]);
    if (run.streak.note) chips.push([run.streak.note, HUES.cream]);
    let chipX = 982;
    for (const [text, color] of chips.slice(0, 4)) {
      const width = Math.min(250, text.length * 9 + 24);
      roundRect(ctx, chipX, 132, width, 30, 8);
      ctx.fillStyle = 'rgba(24,14,21,0.78)';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
      label(ctx, text, chipX + width / 2, 147, 12, color, 'center', true);
      chipX += width + 8;
      if (chipX > 1180) break;
    }
  }
}
