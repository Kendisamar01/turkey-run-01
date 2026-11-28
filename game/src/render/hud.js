import { HUES, SPECS } from '../config.js';
import { drawHarvestHud } from '../harvest-feast.js';
import { label, meterBar, panel, star } from './draw-utils.js';

const compactMeters = [
  ['GOBBLE · G', (run) => run.frenzy.charge, (run) => run.frenzy.active > 0, HUES.gold],
  ['SOAR · X', (run) => run.soar.charge, (run) => run.soar.active > 0, HUES.rose],
  ['CACKLE · V', (run) => run.cackle.charge, (run) => run.cackle.active > 0, HUES.cream],
  ['GLIDE · N', (run) => run.glide.charge, (run) => run.glide.active > 0, HUES.amber],
  ['FAN · K', (run) => run.fan.charge, (run) => run.fan.active > 0, '#e89b62'],
  ['BERRY · Z', (run) => run.volley.charge, (run) => run.volley.active > 0, HUES.berry],
  ['RALLY · U', (run) => run.rally.charge, (run) => run.rally.active > 0, HUES.rally]
];

function drawMeter(ctx, x, y, width, title, value, active, tint) {
  const ready = value >= 100 && !active;
  panel(ctx, x, y, width, 52, 'rgba(26,16,24,.78)', ready ? tint : 'rgba(255,255,255,.14)', 11);
  label(ctx, title, x + 10, y + 17, width < 120 ? 10 : 12, ready ? HUES.rallyLight : HUES.cream, 'left', ready);
  meterBar(ctx, x + 10, y + 29, width - 20, 10, value / 100, active ? HUES.goldLight : tint, 'rgba(255,255,255,.1)');
  if (active) star(ctx, x + width - 14, y + 17, 6, 5, HUES.goldLight, -Math.PI / 2);
}

function drawScore(ctx, run, x, y, width, height, compact) {
  panel(ctx, x, y, width, height, 'rgba(26,16,24,.8)', HUES.gold, 13);
  label(ctx, 'SCORE', x + 12, y + 17, 12, HUES.creamDim, 'left', true);
  label(ctx, Math.floor(run.score).toLocaleString('en-US'), x + 12, y + (compact ? 41 : 47),
    compact ? 22 : 30, HUES.goldLight, 'left', true);
  const lives = '●'.repeat(run.lives) + '○'.repeat(Math.max(0, 4 - run.lives));
  label(ctx, lives, x + width - 12, y + 17, 13, run.lives > 1 ? HUES.good : HUES.bad, 'right', true);
}

function drawRoute(ctx, run, x, y, width, height, compact) {
  panel(ctx, x, y, width, height, 'rgba(26,16,24,.78)', 'rgba(246,189,85,.34)', 13);
  if (compact) {
    label(ctx, `${Math.floor(run.distance)} M`, x + 10, y + 17, 13, HUES.cream, 'left', true);
    label(ctx, run.scene.name, x + width - 10, y + 17, 11, run.scene.accent, 'right', true);
    meterBar(ctx, x + 10, y + 38, width - 20, 10, run.progress, HUES.gold, 'rgba(255,255,255,.1)');
    return;
  }
  label(ctx, `DISTANCE ${Math.floor(run.distance)} M`, x + 14, y + 18, 13, HUES.creamDim, 'left', true);
  label(ctx, run.scene.name, x + width - 14, y + 18, 14, run.scene.accent, 'right', true);
  meterBar(ctx, x + 14, y + 38, width - 28, 13, run.progress, HUES.gold, 'rgba(255,255,255,.1)');
  label(ctx, `BEST ${Math.floor(run.best).toLocaleString('en-US')}`, x + 14, y + 60, 11, HUES.creamDim, 'left');
}

function drawStatus(ctx, run, x, y, compact) {
  const chips = [];
  if (run.streak.count >= 3) chips.push([`STREAK x${run.streak.mult.toFixed(1)}`, HUES.goldLight]);
  if (run.bird.guard > 0) chips.push(['SHIELD', HUES.shield]);
  if (run.power.golden > 0) chips.push(['GOLDEN 2x', HUES.gold]);
  if (run.bird.veiled) chips.push(['HIDDEN', HUES.moss]);
  if (run.feast.active > 0) chips.push(['FEAST 2.6x', HUES.pumpkin]);
  if (run.rally.active > 0) chips.push(['RALLY 2.8x', HUES.rallyLight]);
  let cursor = x;
  for (const [text, tint] of chips) {
    const width = compact ? Math.min(132, text.length * 7 + 16) : text.length * 8 + 18;
    panel(ctx, cursor, y, width, 24, 'rgba(26,16,24,.78)', tint, 8);
    label(ctx, text, cursor + width / 2, y + 12, compact ? 10 : 11, tint, 'center', true);
    cursor += width + 6;
  }
}

function drawDesktop(ctx, run) {
  drawScore(ctx, run, 28, 20, 366, 82, false);
  drawRoute(ctx, run, 410, 20, 574, 82, false);
  panel(ctx, 1000, 20, 252, 82, 'rgba(26,16,24,.78)', HUES.rose, 13);
  label(ctx, 'FARMER ALERT', 1014, 38, 12, HUES.creamDim, 'left', true);
  meterBar(ctx, 1014, 54, 224, 12, run.spotted, run.farmer.spotted ? HUES.bad : HUES.amber, 'rgba(255,255,255,.1)');
  label(ctx, run.farmer.spotted ? 'SPOTTED!' : run.bird.veiled ? 'HIDDEN' : 'WATCH OUT', 1014, 82, 12,
    run.farmer.spotted ? HUES.bad : run.bird.veiled ? HUES.moss : HUES.cream, 'left', true);

  const meters = [
    ['GOBBLE · G', run.frenzy.charge, run.frenzy.active > 0, HUES.gold],
    ['SOAR · X', run.soar.charge, run.soar.active > 0, HUES.rose],
    ['CACKLE · V', run.cackle.charge, run.cackle.active > 0, HUES.cream],
    ['GLIDE · N', run.glide.charge, run.glide.active > 0, HUES.amber],
    ['FAN · K', run.fan.charge, run.fan.active > 0, '#e89b62'],
    ['BERRY · Z', run.volley.charge, run.volley.active > 0, HUES.berry],
    ['FEAST · Y', run.feast.charge, run.feast.active > 0, HUES.pumpkin]
  ];
  meters.forEach(([title, value, active, tint], index) => {
    drawMeter(ctx, 28 + index * 140, 120, 130, title, value, active, tint);
  });

  panel(ctx, 1000, 120, 252, 52, 'rgba(26,16,24,.78)', run.rush.active > 0 ? HUES.pepper : 'rgba(255,255,255,.14)', 11);
  label(ctx, 'CHILI RUSH', 1014, 138, 12, HUES.cream, 'left', true);
  meterBar(ctx, 1014, 151, 224, 10, run.rush.active / SPECS.rushTime, HUES.pepper, 'rgba(255,255,255,.1)');
  drawStatus(ctx, run, 28, 186, false);
}

function drawCompact(ctx, run, ui) {
  const width = ui.w;
  drawScore(ctx, run, 14, 10, 150, 58, true);
  drawRoute(ctx, run, 172, 10, Math.max(140, width - 186), 58, true);
  panel(ctx, 14, 74, width - 28, 46, 'rgba(26,16,24,.78)', run.streak.count >= 3 ? HUES.gold : 'rgba(246,189,85,.28)', 11);
  label(ctx, `x${run.streak.mult.toFixed(1)} STREAK`, 26, 89, 12, HUES.goldLight, 'left', true);
  label(ctx, `${run.streak.count}/${SPECS.streakCap}`, width - 26, 89, 11, HUES.creamDim, 'right');
  meterBar(ctx, 26, 103, width - 52, 8, run.streak.left / SPECS.streakWindow, HUES.gold, 'rgba(255,255,255,.1)');

  const columnWidth = Math.max(96, (width - 40) / 3);
  compactMeters.forEach(([title, value, active, tint], index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    drawMeter(ctx, 14 + column * (columnWidth + 6), 128 + row * 46, columnWidth, title, value(run), active(run), tint);
  });
  const feastWidth = width - 28;
  drawHarvestHud(ctx, run.feast, 14, 270, feastWidth);
  panel(ctx, 14, 328, feastWidth, 18, 'rgba(26,16,24,.72)', null, 7);
  meterBar(ctx, 20, 333, feastWidth - 12, 8, run.rush.active / SPECS.rushTime, HUES.pepper, 'rgba(255,255,255,.1)');
  drawStatus(ctx, run, 14, 382, true);
}

export function drawHud(ctx, run, ui) {
  if (run.screen !== 'play' && run.screen !== 'paused') return;
  if (ui.compact) drawCompact(ctx, run, ui);
  else drawDesktop(ctx, run);
}
