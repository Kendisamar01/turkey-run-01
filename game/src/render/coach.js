import { HUES, SPECS } from '../config.js';
import { label, pill, rounded, text } from './draw-utils.js';

const HINTS = Object.freeze([
  { key: 'move', title: 'MOVE', titleText: 'Arrows / WASD', note: 'Steer clear of the net' },
  { key: 'hide', title: 'HIDE', titleText: 'Space', note: 'Vanish. Cover lasts longer.' },
  { key: 'dash', title: 'DASH', titleText: 'Shift', note: 'Blast through the close call' },
  { key: 'decoy', title: 'DECOY', titleText: 'F', note: 'Send the farmer chasing a fake' },
  { key: 'frenzy', title: 'FRENZY', titleText: 'G', note: 'At full charge: triple points' }
]);

function nextHint(run) {
  for (const hint of HINTS) {
    if (!run.tutorial.used[hint.key]) return hint;
  }
  return null;
}

export function drawCoach(ctx, run, ui, clock) {
  if (run.tutorial.gone || run.screen !== 'play') return;
  const hint = nextHint(run);
  if (!hint) return;
  const opacity = Math.min(1, (run.elapsed - 0.6) * 2) * Math.min(1, (SPECS.coachTime - run.elapsed) * 2);
  if (opacity <= 0) return;
  const compact = ui.w < 600;
  const w = compact ? ui.w - 24 : 340;
  const x = compact ? ui.x + 12 : ui.x + 18;
  const y = compact ? ui.y + ui.h - 272 : ui.y + 348;
  ctx.globalAlpha = Math.max(0, opacity);
  rounded(ctx, x, y + 4, w, 86, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.42)';
  ctx.fill();
  rounded(ctx, x, y, w, 86, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.77)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = HUES.gold;
  ctx.stroke();
  pill(ctx, x + 14, y + 14, 100, 28, 'rgba(243, 189, 87, 0.2)', HUES.gold, 12);
  text(ctx, hint.title, x + 64, y + 28, 12, HUES.gold, 'center', 800);
  label(ctx, hint.titleText, x + 128, y + 29, 17, HUES.cream);
  text(ctx, hint.note, x + 16, y + 62, compact ? 11 : 13, HUES.paper, 'left', 600);
  label(ctx, `${Math.max(0, Math.ceil(SPECS.coachTime - run.elapsed))}`, x + w - 22, y + 18,
    12, Math.sin(clock * 5) > 0 ? HUES.gold : HUES.cream, 'center');
  ctx.globalAlpha = 1;
}
