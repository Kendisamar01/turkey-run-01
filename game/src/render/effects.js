import { HUES, SPECS, VIEW } from '../config.js';
import { label, rounded, text } from './draw-utils.js';

function speedLines(ctx, run, clock) {
  if (run.bird.burstLeft <= 0 && run.frenzy.active <= 0 && run.soar.active <= 0 && run.streak.count < 7) return;
  const strong = run.frenzy.active > 0 ? 1 : run.soar.active > 0 ? 0.78 : run.bird.burstLeft > 0 ? 0.85 : 0.36;
  const tint = run.frenzy.active > 0 ? HUES.streak
    : run.soar.active > 0 ? HUES.ciderLight : HUES.cream;
  ctx.globalAlpha = strong * 0.48;
  ctx.strokeStyle = tint;
  ctx.lineWidth = 3;
  for (let index = 0; index < 16; index += 1) {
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
  shade.addColorStop(1, `rgba(120, 55, 64, ${0.3 + run.spotted * 0.55})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();
}

function popups(ctx, run) {
  for (const popup of run.popups) {
    const fade = Math.min(1, popup.left / 0.3);
    const size = (popup.size || 19) * (1 + run.scorePop * 0.09);
    ctx.globalAlpha = fade;
    label(ctx, popup.text, popup.x, popup.y, size, popup.tint, 'center');
    ctx.globalAlpha = 1;
  }
}

function banner(ctx, run, ui) {
  if (run.banner.left <= 0 || !run.banner.title || run.intro > 0) return;
  const width = Math.min(ui.w - 28, 540);
  const x = ui.x + (ui.w - width) / 2;
  const y = ui.w < 600 ? ui.y + 252 : ui.y + 104;
  const fade = Math.min(1, run.banner.left / 0.4, run.banner.age / 0.16);
  ctx.globalAlpha = fade;
  rounded(ctx, x, y + 5, width, run.banner.note ? 72 : 48, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.44)';
  ctx.fill();
  rounded(ctx, x, y, width, run.banner.note ? 72 : 48, 20);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.8)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = run.banner.tint;
  ctx.stroke();
  label(ctx, run.banner.title, x + width / 2, y + (run.banner.note ? 25 : 24),
    ui.w < 600 ? 20 : 25, run.banner.tint, 'center');
  if (run.banner.note) {
    text(ctx, run.banner.note, x + width / 2, y + 53, ui.w < 600 ? 11 : 14, HUES.cream, 'center', 600);
  }
  ctx.globalAlpha = 1;
}

function frenzyWash(ctx, run, ui) {
  if (run.frenzy.active <= 0) return;
  ctx.globalAlpha = 0.15 + Math.sin(run.elapsed * 13) * 0.05;
  ctx.fillStyle = HUES.streak;
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
  ctx.globalAlpha = 1;
}

function soarWash(ctx, run) {
  if (run.soar.active <= 0 && run.soar.lift < 12) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const glow = ctx.createRadialGradient(run.bird.x, run.bird.y, 20, run.bird.x, run.bird.y, 280);
  glow.addColorStop(0, 'rgba(240, 168, 208, 0.24)');
  glow.addColorStop(1, 'rgba(240, 168, 208, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(run.bird.x - 290, run.bird.y - 290, 580, 580);
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = HUES.ciderLight;
  ctx.lineWidth = 4;
  for (let index = 0; index < 3; index += 1) {
    const radius = 56 + index * 42 + Math.sin(run.elapsed * 4 + index) * 8;
    ctx.beginPath();
    ctx.arc(run.bird.x, run.bird.y + 20, radius, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWorldEffects(ctx, run, clock) {
  speedLines(ctx, run, clock);
  spotlight(ctx, run);
  soarWash(ctx, run);
  popups(ctx, run);
}

export function drawScreenEffects(ctx, run, clock, ui) {
  frenzyWash(ctx, run, ui);
  banner(ctx, run, ui);
  if (run.flash > 0) {
    ctx.globalAlpha = Math.min(0.58, run.flash * 0.6);
    ctx.fillStyle = run.result === 'caught' ? HUES.danger : HUES.cream;
    ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.globalAlpha = 0.22;
  const vignette = ctx.createRadialGradient(
    ui.x + ui.w / 2, ui.y + ui.h / 2, Math.min(ui.w, ui.h) * 0.26,
    ui.x + ui.w / 2, ui.y + ui.h / 2, Math.max(ui.w, ui.h) * 0.74
  );
  vignette.addColorStop(0, 'rgba(43, 26, 32, 0)');
  vignette.addColorStop(1, 'rgba(43, 26, 32, 0.9)');
  ctx.fillStyle = vignette;
  ctx.fillRect(ui.x, ui.y, ui.w, ui.h);
  ctx.restore();
}

export function drawIntro(ctx, run, ui, clock) {
  if (run.screen !== 'play' || run.intro <= 0) return;
  const fadeIn = Math.min(1, (SPECS.introTime - run.intro) * 3);
  const fadeOut = Math.min(1, run.intro / 0.5);
  const w = Math.min(ui.w - 32, 560);
  const h = ui.w < 600 ? 128 : 142;
  const x = ui.x + (ui.w - w) / 2;
  const y = ui.y + (ui.h - h) / 2 - 26;
  ctx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut));
  rounded(ctx, x, y + 6, w, h, 26);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.42)';
  ctx.fill();
  rounded(ctx, x, y, w, h, 26);
  ctx.fillStyle = 'rgba(43, 26, 32, 0.85)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = HUES.gold;
  ctx.stroke();
  label(ctx, 'GET READY!', ui.x + ui.w / 2, y + 40, ui.w < 600 ? 30 : 40, HUES.gold, 'center');
  text(ctx, ui.w < 600 ? 'MOVE · HIDE · DASH · DECOY' : 'MOVE · HIDE · DASH · DECOY · FRENZY · SOAR',
    ui.x + ui.w / 2, y + 78, ui.w < 600 ? 12 : 15, HUES.cream, 'center', 800);
  text(ctx, 'Corn fills frenzy · Cider flasks fill soar',
    ui.x + ui.w / 2, y + 104, ui.w < 600 ? 10 : 13, HUES.paper, 'center', 700);
  label(ctx, `${Math.max(1, Math.ceil(run.intro))}`, x + w - 30, y + 30, 18,
    Math.sin(clock * 8) > 0 ? HUES.ciderLight : HUES.cream, 'center');
  ctx.globalAlpha = 1;
}
