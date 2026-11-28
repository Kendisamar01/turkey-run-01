import { HUES } from '../config.js';
import { label, panel, roundRect } from './draw-utils.js';

const STEPS = [
  { key: 'MOVE', cue: 'Arrows / WASD', action: 'move' },
  { key: 'HIDE', cue: 'Space', action: 'hide' },
  { key: 'DASH', cue: 'Shift', action: 'dash' },
  { key: 'DECOY', cue: 'F', action: 'decoy' },
  { key: 'FAN', cue: 'K at full', action: 'fan' },
  { key: 'GLIDE', cue: 'N at full', action: 'glide' },
  { key: 'GOBBLE', cue: 'G at full', action: 'frenzy' },
  { key: 'SOAR', cue: 'X at full', action: 'soar' },
  { key: 'CACKLE', cue: 'V at full', action: 'cackle' },
  { key: 'RUSH', cue: 'Grab chili', action: 'rush' }
];

const COMPACT_STEPS = ['move', 'hide', 'dash', 'decoy', 'fan', 'glide', 'gobble'];

export function drawCoach(ctx, run, ui) {
  if (run.tutorial.gone || run.screen !== 'play') return;
  const compact = ui.w < 600;
  const width = compact ? 236 : 372;
  const x = compact ? 14 : 28;
  const y = compact ? 292 : 584;
  const height = compact ? 156 : 152;
  const visible = compact
    ? STEPS.filter((step) => COMPACT_STEPS.includes(step.action))
    : STEPS;
  ctx.save();
  ctx.globalAlpha = compact ? 0.88 : 0.92;
  panel(ctx, x, y, width, height, 'rgba(25,15,22,0.86)', 'rgba(246,189,85,0.5)', 14);
  label(ctx, compact ? 'FIRST RUN · TAP / PRESS' : 'FIRST RUN · LEARN THE ESCAPE', x + 16, y + 20, compact ? 12 : 14, HUES.goldLight, 'left', true);
  const columns = compact ? 1 : 2;
  const rows = Math.ceil(visible.length / columns);
  const stepHeight = compact ? 15 : 19;
  for (let i = 0; i < visible.length; i += 1) {
    const step = visible[i];
    const done = Boolean(run.tutorial.used[step.action]);
    const column = Math.floor(i / rows);
    const row = i % rows;
    const sx = x + 16 + column * (width / 2 - 6);
    const sy = y + 42 + row * stepHeight;
    roundRect(ctx, sx, sy - 8, compact ? 214 : 156, 16, 6);
    ctx.fillStyle = done ? 'rgba(147,194,107,0.16)' : 'rgba(255,243,214,0.06)';
    ctx.fill();
    label(ctx, done ? '✓' : '·', sx + 8, sy, compact ? 12 : 13, done ? HUES.good : HUES.creamDim, 'left', true);
    label(ctx, `${step.key}  ${step.cue}`, sx + 24, sy, compact ? 11 : 13, done ? HUES.creamDim : HUES.cream, 'left', done);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
