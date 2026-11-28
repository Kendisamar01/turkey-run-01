import { HUES, SPECS } from '../config.js';
import { label, pill, rounded, text } from './draw-utils.js';

const HINTS = Object.freeze([
  { key: 'move', title: 'MOVE', titleText: 'Arrows / WASD', note: 'Steer clear of the net' },
  { key: 'hide', title: 'HIDE', titleText: 'Space', note: 'Vanish. Cover lasts longer.' },
  { key: 'dash', title: 'DASH', titleText: 'Shift', note: 'Blast through the close call' },
  { key: 'decoy', title: 'DECOY', titleText: 'F', note: 'Send the farmer chasing a fake' },
  { key: 'frenzy', title: 'FRENZY', titleText: 'G', note: 'At full charge: triple points' },
  { key: 'soar', title: 'SOAR', titleText: 'X', note: 'At full charge: rise above danger' }
]);

function nextHint(run) {
  for (const hint of HINTS) {
    if (!run.tutorial.used[hint.key]) return hint;
  }
  return null;
}

export function drawCoach(ctx, run, ui, clock) {
  if (run.tutorial.gone || run.screen !== 'play' || run.intro > 0) return;
  const hint = nextHint(run);
  if (!hint) return;
  const fadeIn = Math.min(1, (run.elapsed - SPECS.introTime) * 1.6);
  const fadeOut = Math.min(1, (SPECS.coachTime - run.elapsed) * 1.4);
  const opacity = Math.max(0, Math.min(fadeIn, fadeOut));
  if (opacity <= 0) return;
  const compact = ui.w < 600;
  const w = compact ? ui.w - 24 : 350;
  const x = compact ? ui.x + 12 : ui.x + 18;
  const y = compact ? ui.y + ui.h - 272 : ui.y + 420;
  const tint = hint.key === 'soar' ? HUES.ciderLight : hint.key === 'frenzy' ? HUES.streak : HUES.gold;
  ctx.globalAlpha = opacity;
  rounded(ctx, x, y + 5, w, 84, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.44)';
  ctx.fill();
  rounded(ctx, x, y, w, 84, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.8)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = tint;
  ctx.stroke();
  pill(ctx, x + 14, y + 14, 106, 28, 'rgba(255, 243, 216, 0.1)', tint, 12);
  text(ctx, hint.title, x + 67, y + 28, 11, tint, 'center', 800);
  label(ctx, hint.titleText, x + 132, y + 29, 16, HUES.cream);
  text(ctx, hint.note, x + 16, y + 62, compact ? 11 : 13, HUES.paper, 'left', 600);
  label(ctx, `${Math.max(0, Math.ceil(SPECS.coachTime - run.elapsed))}`, x + w - 20, y + 18,
    12, Math.sin(clock * 5) > 0 ? tint : HUES.cream, 'center');
  ctx.globalAlpha = 1;
}
