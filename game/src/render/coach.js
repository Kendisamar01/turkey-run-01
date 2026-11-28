import { TUNING } from '../config.js';
import { easeOutCubic, pulse } from '../tween.js';
import { keyCap, label, panel, roundedRect } from './draw-utils.js';

const lessons = Object.freeze([
  Object.freeze({ key: 'move', cap: 'WASD', title: 'RUN', detail: 'Arrow keys, WASD, or drag the mouse' }),
  Object.freeze({ key: 'hide', cap: 'SPACE', title: 'HIDE', detail: 'Duck beside hay bales and counters' }),
  Object.freeze({ key: 'dash', cap: 'SHIFT', title: 'DASH', detail: 'Burst forward when the net is close' }),
  Object.freeze({ key: 'decoy', cap: 'F / E', title: 'DECOY', detail: 'Drop a fake bird; the farmer follows it' }),
  Object.freeze({ key: 'shield', cap: 'GRAB', title: 'PUMPKIN SHIELD', detail: 'One pickup absorbs one nasty hit' }),
  Object.freeze({ key: 'chain', cap: 'STREAK', title: 'FEAST STREAK', detail: 'Chain corn and close calls for bonus points' })
]);

function isDone(lesson, world) {
  if (lesson.key === 'chain') return world.chain.count >= 3;
  if (lesson.key === 'shield') return world.turkey.shield > 0 || Boolean(world.tutorial.used.shield);
  return Boolean(world.tutorial.used[lesson.key]);
}

export function drawCoach(ctx, world, clock) {
  if (world.tutorial.dismissed || world.screen !== 'play') return;
  const lesson = lessons.find((item) => !isDone(item, world));
  if (!lesson) return;
  const entered = Math.min(1, world.elapsed / 0.4);
  const slide = (1 - easeOutCubic(entered)) * -40;
  const width = 608;
  const x = (1280 - width) / 2;
  const y = 214 + slide;
  ctx.save();
  ctx.globalAlpha = Math.min(1, entered) * (0.82 + pulse(clock, 3, 0.08) * 0.18);
  panel(ctx, x, y, width, 78, 'rgba(43, 26, 32, 0.89)', '#f3bd57', 14);
  keyCap(ctx, x + 22, y + 21, lesson.cap.length > 3 ? 112 : 68, lesson.cap);
  label(ctx, lesson.title, x + 150, y + 26, 21, '#f3bd57', 900);
  label(ctx, lesson.detail, x + 150, y + 54, 15, '#fff2d4', 700);
  roundedRect(ctx, x + 18, y + 66, width - 36, 6, 3);
  ctx.fillStyle = 'rgba(255, 242, 212, 0.18)';
  ctx.fill();
  roundedRect(ctx, x + 18, y + 66, (width - 36) * (0.25 + 0.75 * Math.min(1, world.elapsed / TUNING.tutorialTime)), 6, 3);
  ctx.fillStyle = '#e97835';
  ctx.fill();
  ctx.restore();
}
