import { HUES } from '../config.js';
import { label, panel } from './draw-utils.js';

function padLayout(ui) {
  return {
    left: { x: 14, y: 590, w: 38, h: 38, action: 'left' },
    right: { x: 94, y: 590, w: 38, h: 38, action: 'right' },
    up: { x: 54, y: 548, w: 38, h: 38, action: 'up' },
    down: { x: 54, y: 632, w: 38, h: 38, action: 'down' },
    veil: { x: 142, y: 548, w: 68, h: 38, action: 'veil' },
    burst: { x: 216, y: 548, w: 68, h: 38, action: 'burst' },
    glide: { x: 290, y: 548, w: 68, h: 38, action: 'glide' },
    lure: { x: 142, y: 590, w: 68, h: 38, action: 'lure' },
    frenzy: { x: 216, y: 590, w: 68, h: 38, action: 'frenzy' },
    soar: { x: 290, y: 590, w: 68, h: 38, action: 'soar' },
    cackle: { x: 142, y: 632, w: 68, h: 38, action: 'cackle' },
    fan: { x: 216, y: 632, w: 68, h: 38, action: 'fan' },
    pause: { x: ui.w - 52, y: 18, w: 34, h: 34, action: 'pause' }
  };
}

const GLYPHS = {
  left: '◀', right: '▶', up: '▲', down: '▼',
  veil: 'HIDE', burst: 'DASH', glide: 'GLIDE', lure: 'DECOY',
  frenzy: 'GOBBLE', soar: 'SOAR', cackle: 'CACKLE', fan: 'FAN', pause: 'Ⅱ'
};

export function touchAt(x, y, ui) {
  if (ui.w >= 600) return null;
  const pads = padLayout(ui);
  for (const key of Object.keys(pads)) {
    const box = pads[key];
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return box.action;
  }
  return null;
}

export function drawTouch(ctx, ui, run, controls) {
  if (ui.w >= 600 || run.screen !== 'play') return;
  const pads = padLayout(ui);
  const glide = run.glide || { charge: 0, active: 0 };
  const fan = run.fan || { charge: 0, active: 0 };
  const available = {
    veil: run.bird.veilCooldown <= 0 && run.soar.active <= 0,
    burst: run.bird.burstCooldown <= 0,
    lure: run.power.lureCooldown <= 0,
    frenzy: run.frenzy.charge >= 100,
    soar: run.soar.charge >= 100,
    cackle: run.cackle.charge >= 100,
    glide: glide.charge >= 100 || glide.active > 0,
    fan: fan.charge >= 100 || fan.active > 0
  };
  for (const key of Object.keys(pads)) {
    const box = pads[key];
    const lit = controls.isDown(box.action)
      || (box.action === 'glide' && glide.active > 0)
      || (box.action === 'fan' && fan.active > 0);
    const dim = available[box.action] === false;
    panel(
      ctx, box.x, box.y, box.w, box.h,
      lit ? 'rgba(246,189,85,0.5)' : dim ? 'rgba(24,14,21,0.42)' : 'rgba(24,14,21,0.76)',
      lit ? HUES.goldLight : 'rgba(255,243,214,0.32)',
      10
    );
    const glyph = GLYPHS[key];
    label(ctx, glyph, box.x + box.w / 2, box.y + box.h / 2 + 1, glyph.length > 5 ? 9 : 12, dim ? HUES.creamDim : HUES.cream, 'center', true);
  }
}
