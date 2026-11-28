import { HUES } from '../config.js';
import { label, pill, rounded, text } from './draw-utils.js';

export function touchTargets(ui) {
  const bottom = ui.y + ui.h;
  const left = ui.x;
  return [
    { action: 'left', x: left + 12, y: bottom - 178, w: 56, h: 56, title: '◀' },
    { action: 'right', x: left + 78, y: bottom - 178, w: 56, h: 56, title: '▶' },
    { action: 'up', x: left + 45, y: bottom - 238, w: 56, h: 52, title: '▲' },
    { action: 'down', x: left + 45, y: bottom - 118, w: 56, h: 52, title: '▼' },
    { action: 'veil', x: left + ui.w - 184, y: bottom - 184, w: 80, h: 58, title: 'HIDE' },
    { action: 'burst', x: left + ui.w - 92, y: bottom - 184, w: 80, h: 58, title: 'DASH' },
    { action: 'lure', x: left + ui.w - 184, y: bottom - 116, w: 80, h: 58, title: 'DECOY' },
    { action: 'frenzy', x: left + ui.w - 92, y: bottom - 116, w: 80, h: 58, title: 'G!' },
    { action: 'pause', x: left + ui.w - 54, y: ui.y + 204, w: 42, h: 32, title: 'II' }
  ];
}

export function touchActionAt(pointer, ui) {
  for (const target of touchTargets(ui)) {
    if (pointer.x >= target.x && pointer.x <= target.x + target.w
      && pointer.y >= target.y && pointer.y <= target.y + target.h) {
      return target.action;
    }
  }
  return null;
}

function disabled(run, action) {
  if (action === 'veil') return run.bird.veiled || run.bird.veilCooldown > 0;
  if (action === 'burst') return run.bird.burstCooldown > 0;
  if (action === 'lure') return run.power.lureCooldown > 0 || run.decoys.length >= 2;
  if (action === 'frenzy') return run.frenzy.charge < 100 && run.frenzy.active <= 0;
  return false;
}

export function drawTouchControls(ctx, run, ui) {
  if (ui.w >= 600) return;
  if (run.screen !== 'play' && run.screen !== 'paused') return;
  for (const target of touchTargets(ui)) {
    const off = disabled(run, target.action);
    const hot = target.action === 'frenzy' && !off;
    rounded(ctx, target.x, target.y + 4, target.w, target.h, 18);
    ctx.fillStyle = 'rgba(43, 26, 32, 0.45)';
    ctx.fill();
    rounded(ctx, target.x, target.y, target.w, target.h, 18);
    ctx.fillStyle = off ? 'rgba(86, 70, 70, 0.58)' : hot ? HUES.streak : 'rgba(255, 242, 212, 0.88)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = hot ? HUES.flame : off ? 'rgba(255, 242, 212, 0.28)' : HUES.pumpkin;
    ctx.stroke();
    label(ctx, target.title, target.x + target.w / 2, target.y + target.h / 2 + 1,
      target.title.length > 2 ? 12 : 18, off ? 'rgba(255, 242, 212, 0.42)' : HUES.ink, 'center');
  }
}
