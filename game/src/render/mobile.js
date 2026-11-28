import { HUES } from '../config.js';
import { label, panel } from './draw-utils.js';

function targets(ui) {
  const right = ui.w - 18;
  return {
    left: { x: 18, y: 590, w: 42, h: 42, action: 'left' },
    right: { x: 102, y: 590, w: 42, h: 42, action: 'right' },
    up: { x: 60, y: 548, w: 42, h: 42, action: 'up' },
    down: { x: 60, y: 632, w: 42, h: 42, action: 'down' },
    hide: { x: 152, y: 588, w: 84, h: 42, action: 'veil' },
    dash: { x: 246, y: 588, w: 84, h: 42, action: 'burst' },
    decoy: { x: 152, y: 638, w: 84, h: 42, action: 'lure' },
    frenzy: { x: 246, y: 638, w: 84, h: 42, action: 'frenzy' },
    soar: { x: 152, y: 688, w: 84, h: 42, action: 'soar' },
    cackle: { x: 246, y: 688, w: 84, h: 42, action: 'cackle' },
    pause: { x: right - 34, y: 18, w: 34, h: 34, action: 'pause' }
  };
}

export function touchAt(x, y, ui) {
  if (ui.w >= 600) return null;
  const list = targets(ui);
  for (const key in list) {
    const rect = list[key];
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return rect.action;
  }
  return null;
}

export function drawTouch(ctx, ui, run, controls) {
  if (ui.w >= 600 || run.screen !== 'play') return;
  const list = targets(ui);
  const ready = {
    veil: run.bird.veilCooldown <= 0 && run.soar.active <= 0,
    burst: run.bird.burstCooldown <= 0,
    lure: run.power.lureCooldown <= 0,
    frenzy: run.frenzy.charge >= 100,
    soar: run.soar.charge >= 100,
    cackle: run.cackle.charge >= 100
  };
  for (const key in list) {
    const rect = list[key];
    const active = controls.isDown(rect.action);
    const dim = ready[rect.action] === false;
    panel(
      ctx, rect.x, rect.y, rect.w, rect.h,
      active ? 'rgba(246,189,85,0.5)' : dim ? 'rgba(24,14,21,0.42)' : 'rgba(24,14,21,0.76)',
      active ? HUES.goldLight : 'rgba(255,243,214,0.32)',
      10
    );
    const names = { left: '◀', right: '▶', up: '▲', down: '▼', veil: 'HIDE', burst: 'DASH', lure: 'DECOY', frenzy: 'G!', soar: 'SOAR', cackle: 'CACKLE', pause: 'Ⅱ' };
    label(ctx, names[key], rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, key === 'cackle' ? 10 : key.length > 4 ? 11 : 15, dim ? HUES.creamDim : HUES.cream, 'center', true);
  }
}
