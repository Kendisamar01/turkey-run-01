import { HUES } from '../config.js';
import { label, panel, star } from './draw-utils.js';

const STEPS = [
  ['move', 'Arrows / WASD to run'],
  ['hide', 'Hold Space near hay to hide'],
  ['feast', 'Press Y for Harvest Feast'],
  ['volley', 'Press Z to fire berries'],
  ['fan', 'Press K for Feather Fan'],
  ['dash', 'Shift dashes past danger'],
  ['sneak', 'Hidden near cover earns points'],
  ['decoy', 'F drops a decoy'],
  ['frenzy', 'G triples your points'],
  ['cackle', 'V turns hazards to points']
];

export function drawCoach(ctx, run, ui) {
  if (run.staged || run.screen !== 'play') return;
  const used = run.tutorial.used || {};
  const pending = STEPS.filter(([key]) => !used[key]);
  const focus = used.decoy && used.volley && used.feast ? pending.slice(0, 3) : pending.slice(0, 4);
  if (!focus.length) return;

  const compact = ui.compact;
  const width = compact ? Math.min(330, ui.w - 32) : 342;
  const height = 36 + focus.length * 24;
  const x = compact ? 16 : 28;
  const y = compact ? 316 : 554;
  const alpha = run.tutorial.time > 0 ? 1 : 0.72;
  ctx.save();
  ctx.globalAlpha = alpha;
  panel(ctx, x, y, width, height, 'rgba(26,16,24,.76)', 'rgba(246,189,85,.34)', 14);
  label(ctx, 'FIRST FLOCK TIPS', x + 14, y + 18, 13, HUES.goldLight, 'left', true);
  focus.forEach(([key, text], index) => {
    const done = used[key];
    const rowY = y + 42 + index * 24;
    star(ctx, x + 20, rowY, 7, 5, done ? HUES.good : HUES.gold, -Math.PI / 2);
    label(ctx, text, x + 36, rowY, compact ? 12 : 13, done ? HUES.good : HUES.cream, 'left', done);
  });
  ctx.restore();
}
