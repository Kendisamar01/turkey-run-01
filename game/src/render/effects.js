import { HUES, SPECS, VIEW } from '../config.js';
import { label, panel, roundRect, strokeLine } from './draw-utils.js';

export function drawSpeedLines(ctx, run, clock) {
  const intensity = Math.max(0, (run.speed - SPECS.startSpeed) / (SPECS.maxSpeed - SPECS.startSpeed));
  if (intensity <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = 0.06 + intensity * 0.18;
  ctx.strokeStyle = HUES.cream;
  ctx.lineWidth = 2;
  const count = 6 + Math.floor(intensity * 10);
  for (let index = 0; index < count; index += 1) {
    const y = 150 + ((index * 91 + clock * run.speed * 3) % 560);
    const length = 40 + (index % 4) * 28;
    strokeLine(ctx, VIEW.width - length, y, VIEW.width, y - 8, HUES.cream, 2);
  }
  ctx.restore();
}

export function drawSpotlight(ctx, run) {
  const alert = Math.max(run.spotted, run.farmer.spotted ? 1 : 0);
  if (alert <= 0.08) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.55, alert * 0.42);
  const gradient = ctx.createRadialGradient(run.bird.x, run.bird.y, 30, run.bird.x, run.bird.y, 240);
  gradient.addColorStop(0, 'rgba(246,189,85,0)');
  gradient.addColorStop(1, 'rgba(246,189,85,.5)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();
}

export function drawWashes(ctx, run) {
  const effects = run.effects || {};
  if (effects.ring > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.65, effects.ring * 0.5);
    ctx.strokeStyle = effects.ringColor || HUES.cream;
    ctx.lineWidth = 4 + effects.ring * 4;
    ctx.beginPath();
    ctx.arc(run.bird.x, run.bird.y, 60 + (1 - effects.ring) * 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (effects.burst > 0) {
    ctx.save();
    ctx.globalAlpha = effects.burst * 0.2;
    ctx.fillStyle = HUES.goldLight;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
}

export function drawPopups(ctx, run) {
  for (const popup of run.popups) {
    const age = 1 - popup.life / popup.span;
    ctx.save();
    ctx.globalAlpha = Math.min(1, popup.life * 2.2);
    label(ctx, popup.text, popup.x, popup.y - age * 26, 19 + (1 - age) * 3, popup.tint, 'center', true);
    ctx.restore();
  }
}

export function drawBanner(ctx, run, ui) {
  const banner = run.banner;
  if (!banner || run.screen !== 'play') return;
  const width = ui.compact ? ui.w - 40 : 520;
  const x = ui.compact ? 20 : (VIEW.width - width) / 2;
  const y = ui.compact ? 292 : 108;
  const alpha = Math.min(1, banner.age * 6, banner.left * 2.2);
  ctx.save();
  ctx.globalAlpha = alpha;
  panel(ctx, x, y, width, 70, 'rgba(26,16,24,.82)', banner.tint, 16);
  label(ctx, banner.title, x + width / 2, y + 25, 27, banner.tint, 'center', true);
  label(ctx, banner.note, x + width / 2, y + 51, 14, HUES.cream, 'center');
  ctx.restore();
}

export function drawFlashes(ctx, run) {
  if (run.flash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.48, run.flash * 0.5);
    ctx.fillStyle = HUES.cream;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
  if (run.hitFlash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.45, run.hitFlash * 0.6);
    ctx.fillStyle = HUES.pepper;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
}

export function drawVignette(ctx) {
  const gradient = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 260, VIEW.width / 2, VIEW.height / 2, 760);
  gradient.addColorStop(0, 'rgba(18,13,20,0)');
  gradient.addColorStop(1, 'rgba(18,13,20,.52)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function drawIntro(ctx, run) {
  if (run.intro <= 0 || run.staged) return;
  const alpha = Math.min(1, run.intro * 2.4);
  ctx.save();
  ctx.globalAlpha = alpha;
  const scale = 1 + (1 - Math.min(1, run.intro / 0.4)) * 0.2;
  ctx.translate(VIEW.width / 2, 330);
  ctx.scale(scale, scale);
  label(ctx, 'GO!', 0, 0, 92, HUES.goldLight, 'center', true);
  ctx.restore();
}

export function drawMuted(ctx, ui, on) {
  if (on) return;
  const x = ui.compact ? ui.w - 38 : VIEW.width - 44;
  panel(ctx, x - 20, 18, 40, 32, 'rgba(26,16,24,.8)', 'rgba(255,255,255,.18)', 10);
  label(ctx, 'M', x, 34, 16, HUES.creamDim, 'center', true);
  strokeLine(ctx, x - 12, 44, x + 12, 18, HUES.bad, 2);
}
