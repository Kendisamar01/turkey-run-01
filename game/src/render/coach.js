import { TUNING } from '../config.js';
import { easeOutCubic, pulse } from '../tween.js';
import { keyCap, label, panel, roundedRect } from './draw-utils.js';

const lessons = [
  { key: 'move', cap: 'WASD', title: 'RUN', detail: 'Arrow keys, WASD, or drag the mouse' },
  { key: 'hide', cap: 'SPACE', title: 'HIDE', detail: 'Duck behind hay bales and counters' },
  { key: 'dash', cap: 'SHIFT', title: 'DASH', detail: 'Burst forward when the net is close' },
  { key: 'decoy', cap: 'F', title: 'DECOY', detail: 'Drop a fake bird; the farmer follows it' }
];

export function drawCoach(ctx, world, clock) {
  if (world.tutorial.dismissed || world.screen !== 'play') return;
  const lesson = lessons.find((item) => !world.tutorial.used[item.key]);
  if (!lesson) return;
  const entered = Math.min(1, world.elapsed / 0.4);
  const slide = (1 - easeOutCubic(entered)) * -40;
  const width = 580;
  const x = (1280 - width) / 2;
  const y = 202 + slide;
  ctx.save();
  ctx.globalAlpha = Math.min(1, entered) * (0.82 + pulse(clock, 3, 0.08) * 0.18);
  panel(ctx, x, y, width, 76, 'rgba(43,26,32,0.87)', '#f3bd57', 14);
  keyCap(ctx, x + 22, y + 20, lesson.cap.length > 3 ? 100 : 64, lesson.cap);
  label(ctx, lesson.title, x + 140, y + 25, 22, '#f3bd57', 900);
  label(ctx, lesson.detail, x + 140, y + 53, 16, '#fff2d4', 700);
  roundedRect(ctx, x + 18, y + 64, width - 36, 6, 3);
  ctx.fillStyle = 'rgba(255,242,212,0.18)';
  ctx.fill();
  roundedRect(ctx, x + 18, y + 64, (width - 36) * (0.25 + 0.75 * (world.elapsed / TUNING.tutorialTime)), 6, 3);
  ctx.fillStyle = '#e97835';
  ctx.fill();
  ctx.restore();
}
