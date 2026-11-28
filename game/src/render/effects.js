import { HUES, SPECS, VIEW } from '../config.js';
import { easeOut, limit01 } from '../tween.js';
import { glowLabel, label, panel, roundRect } from './draw-utils.js';

export function drawSpeedLines(ctx, run, clock) {
  const rush = run.rush.active > 0;
  const soar = run.soar.active > 0;
  const cackle = run.cackle.active > 0;
  const fan = run.fan && run.fan.active > 0;
  const strength = (rush ? 0.42 : 0) + (soar ? 0.24 : 0) + (cackle ? 0.3 : 0)
    + (fan ? 0.36 : 0) + Math.max(0, run.speed - 14) * 0.04;
  if (strength <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i += 1) {
    const lane = (i * 73) % 620 + 90;
    const offset = ((clock * (620 + i * 21) + i * 133) % 700) - 350;
    const x = 1280 - offset;
    const y = lane + Math.sin(clock * 2 + i) * 12;
    const span = 44 + (i % 5) * 26;
    ctx.strokeStyle = fan && i % 2 === 0
      ? `rgba(232,155,98,${strength * 0.24})`
      : `rgba(255,243,214,${strength * (0.18 + (i % 3) * 0.06)})`;
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - span, y + span * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSpotlight(ctx, run) {
  const danger = Math.min(1, run.spotted);
  if (danger < 0.12) return;
  ctx.fillStyle = `rgba(20,10,18,${danger * 0.16})`;
  ctx.fillRect(-400, 0, 2200, VIEW.height);
  const gradient = ctx.createRadialGradient(run.bird.x, run.bird.y, 60, run.bird.x, run.bird.y, 380);
  gradient.addColorStop(0, 'rgba(255,224,170,0)');
  gradient.addColorStop(1, `rgba(20,10,18,${danger * 0.28})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(run.bird.x - 400, run.bird.y - 400, 800, 800);
}

export function drawWashes(ctx, run) {
  const washes = [];
  if (run.frenzy.active > 0) washes.push(['rgba(246,189,85,0.13)', run.frenzy.active / SPECS.frenzyTime]);
  if (run.soar.active > 0) washes.push(['rgba(239,143,158,0.12)', run.soar.active / SPECS.soarTime]);
  if (run.cackle.active > 0) washes.push(['rgba(255,224,154,0.16)', run.cackle.active / SPECS.cackleTime]);
  if (run.rush.active > 0) washes.push(['rgba(216,70,61,0.1)', run.rush.active / SPECS.rushTime]);
  if (run.fan && run.fan.active > 0) washes.push(['rgba(232,155,98,0.17)', run.fan.active / SPECS.fanTime]);
  if (run.power.golden > 0) washes.push(['rgba(246,189,85,0.05)', Math.min(1, run.power.golden / 7.2)]);
  if (!washes.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const [color, strength] of washes) {
    ctx.fillStyle = color;
    ctx.globalAlpha = Math.min(1, strength * 1.4);
    ctx.fillRect(-400, 0, 2200, VIEW.height);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawPopups(ctx, run) {
  for (const popup of run.popups) {
    const progress = 1 - popup.life / popup.span;
    const rise = easeOut(progress) * 52;
    const scale = 0.9 + (1 - progress) * 0.18;
    ctx.save();
    ctx.globalAlpha = Math.min(1, popup.life * 3);
    ctx.translate(popup.x, popup.y - rise);
    ctx.scale(scale, scale);
    glowLabel(ctx, popup.text, 0, 0, 23, popup.tint || HUES.goldLight, 'center', 12);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, run, ui) {
  const banner = run.banner;
  if (!banner || banner.left <= 0) return;
  const compact = Boolean(ui && ui.compact);
  const fade = Math.min(1, banner.left / 0.4, banner.age / 0.22);
  const slide = easeOut(Math.min(1, banner.age / 0.35));
  const width = compact ? ui.w - 28 : 560;
  const x = compact ? 14 : 640 - width / 2 + (1 - slide) * -40;
  const y = compact ? 228 : 224 + (1 - slide) * 8;
  const height = compact ? 60 : 76;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.shadowColor = banner.tint;
  ctx.shadowBlur = 24;
  panel(ctx, x, y, width, height, 'rgba(24,14,21,0.84)', banner.tint, 16);
  ctx.shadowBlur = 0;
  glowLabel(ctx, banner.title, compact ? ui.w / 2 : 640, y + (compact ? 20 : 25), compact ? 20 : 29, banner.tint, 'center', 14);
  label(ctx, banner.note, compact ? ui.w / 2 : 640, y + (compact ? 44 : 55), compact ? 11 : 16, HUES.creamDim, 'center');
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawFlashes(ctx, run) {
  if (run.flash > 0) {
    ctx.fillStyle = `rgba(255,243,214,${Math.min(0.4, run.flash * 0.45)})`;
    ctx.fillRect(-400, 0, 2200, VIEW.height);
  }
  if (run.hitFlash > 0) {
    ctx.fillStyle = `rgba(239,106,94,${Math.min(0.42, run.hitFlash * 0.6)})`;
    ctx.fillRect(-400, 0, 2200, VIEW.height);
  }
}

export function drawVignette(ctx) {
  const gradient = ctx.createRadialGradient(640, 400, 270, 640, 400, 820);
  gradient.addColorStop(0, 'rgba(20,12,18,0)');
  gradient.addColorStop(1, 'rgba(20,12,18,0.52)');
  ctx.fillStyle = gradient;
  ctx.fillRect(-400, 0, 2200, VIEW.height);
}

export function drawIntro(ctx, run) {
  if (run.intro <= 0 || run.screen !== 'play') return;
  const progress = limit01(run.intro / SPECS.intro);
  ctx.save();
  ctx.globalAlpha = Math.min(1, run.intro * 1.4);
  const scale = 1 + (1 - progress) * 0.12;
  ctx.translate(640, 360);
  ctx.scale(scale, scale);
  glowLabel(ctx, 'READY?', 0, -34, 62, HUES.goldLight, 'center', 22);
  label(ctx, 'Run toward freedom', 0, 26, 22, HUES.cream, 'center', true);
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawMuted(ctx, ui, on) {
  if (on || ui.w < 600) return;
  roundRect(ctx, ui.w - 152, 20, 132, 34, 10);
  ctx.fillStyle = 'rgba(24,14,21,0.72)';
  ctx.fill();
  label(ctx, 'SOUND OFF · M', ui.w - 86, 37, 13, HUES.creamDim, 'center', true);
}
