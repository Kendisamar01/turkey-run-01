import { HUES, VIEW } from '../config.js';
import { label, meter, pill, rounded, text } from './draw-utils.js';

function speedLines(ctx, run, clock) {
  if (run.bird.burstLeft <= 0 && run.frenzy.active <= 0 && run.streak.count < 7) return;
  const strong = run.frenzy.active > 0 ? 1 : run.bird.burstLeft > 0 ? 0.85 : 0.36;
  ctx.globalAlpha = strong * 0.5;
  ctx.strokeStyle = run.frenzy.active > 0 ? HUES.streak : HUES.cream;
  ctx.lineWidth = 3;
  for (let index = 0; index < 14; index += 1) {
    const y = 275 + ((index * 71 + clock * 780) % 460);
    const x = ((index * 193 + clock * 900) % 1380) - 80;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 60 - strong * 90, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function spotlight(ctx, run) {
  if (run.spotted <= 0.05) return;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const shade = ctx.createRadialGradient(run.bird.x, run.bird.y - 20, 90, run.bird.x, run.bird.y - 20, 520);
  shade.addColorStop(0, 'rgba(255, 255, 255, 1)');
  shade.addColorStop(1, `rgba(120, 55, 64, ${0.35 + run.spotted * 0.55})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();
}

function popups(ctx, run) {
  for (const popup of run.popups) {
    const fade = Math.min(1, popup.left / 0.3);
    ctx.globalAlpha = fade;
    label(ctx, popup.text, popup.x, popup.y, popup.size, popup.tint, 'center');
    ctx.globalAlpha = 1;
  }
}

function banner(ctx, run, ui) {
  if (run.banner.left <= 0 || !run.banner.title) return;
  const width = Math.min(ui.w - 28, 520);
  const x = ui.x + (ui.w - width) / 2;
  const y = ui.y + 104;
  const fade = Math.min(1, run.banner.left / 0.4);
  ctx.globalAlpha = fade;
  rounded(ctx, x, y, width, run.banner.note ? 72 : 48, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.78)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = run.banner.tint;
  ctx.stroke();
  label(ctx, run.banner.title, x + width / 2, y + (run.banner.note ? 25 : 24), 25, run.banner.tint, 'center');
  if (run.banner.note) {
    text(ctx, run.banner.note, x + width / 2, y + 53, 14, HUES.cream, 'center', 600);
  }
  ctx.globalAlpha = 1;
}

function frenzyWash(ctx, run, ui) {
  if (run.frenzy.active <= 0) return;
  ctx.globalAlpha = 0.16 + Math.sin(run.elapsed * 13) * 0.05;
  ctx.fillStyle = HUES.streak;
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
  ctx.globalAlpha = 1;
}

export function drawWorldEffects(ctx, run, clock) {
  speedLines(ctx, run, clock);
  spotlight(ctx, run);
  popups(ctx, run);
}

export function drawScreenEffects(ctx, run, clock, ui) {
  frenzyWash(ctx, run, ui);
  banner(ctx, run, ui);
  if (run.flash > 0) {
    ctx.globalAlpha = Math.min(0.6, run.flash * 0.6);
    ctx.fillStyle = run.result === 'caught' ? HUES.danger : HUES.cream;
    ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.globalAlpha = 0.22;
  const vignette = ctx.createRadialGradient(
    ui.x + ui.w / 2, ui.y + ui.h / 2, Math.min(ui.w, ui.h) * 0.25,
    ui.x + ui.w / 2, ui.y + ui.h / 2, Math.max(ui.w, ui.h) * 0.72
  );
  vignette.addColorStop(0, 'rgba(43, 26, 32, 0)');
  vignette.addColorStop(1, 'rgba(43, 26, 32, 0.9)');
  ctx.fillStyle = vignette;
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
  ctx.restore();
}
