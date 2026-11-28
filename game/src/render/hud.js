import { PALETTE, STAGES, TUNING, VIEW } from '../config.js';
import { easeOutBack, pulse } from '../tween.js';
import { featherIcon, label, panel, roundedRect, shieldIcon } from './draw-utils.js';
import { drawCoach } from './coach.js';

function drawScorePanel(ctx, world) {
  panel(ctx, 24, 18, 232, 78, 'rgba(43, 26, 32, 0.86)', PALETTE.gold, 14);
  label(ctx, 'SCORE', 42, 39, 14, PALETTE.gold, 800);
  const pop = 1 + world.scorePop * 0.14;
  ctx.save();
  ctx.translate(42, 70);
  ctx.scale(pop, pop);
  label(ctx, String(Math.floor(world.score)).padStart(5, '0'), 0, 0, 32, PALETTE.cream, 900);
  ctx.restore();
  if (world.power.golden > 0) {
    const ratio = Math.min(1, world.power.golden / TUNING.goldenDuration);
    panel(ctx, 24, 102, 232, 26, 'rgba(243, 189, 87, 0.92)', PALETTE.cream, 8);
    label(ctx, 'GOLDEN 2x', 140, 115, 15, PALETTE.ink, 900, 'center');
    ctx.fillStyle = 'rgba(43, 26, 32, 0.75)';
    ctx.fillRect(26, 124, 228 * (1 - ratio), 2);
  }
}

function drawProgressPanel(ctx, world) {
  panel(ctx, 270, 18, 650, 78, 'rgba(43, 26, 32, 0.86)', PALETTE.gold, 14);
  label(ctx, world.stage.name, 290, 39, 16, PALETTE.gold, 900);
  label(ctx, `${Math.floor(world.distance)} / ${TUNING.finishDistance} m`, 900, 39, 16, PALETTE.cream, 800, 'right');
  roundedRect(ctx, 290, 58, 610, 20, 10);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  const fill = ctx.createLinearGradient(290, 0, 900, 0);
  fill.addColorStop(0, '#8f9c58');
  fill.addColorStop(0.55, '#e97835');
  fill.addColorStop(1, '#f3bd57');
  roundedRect(ctx, 292, 60, Math.max(6, 606 * world.progress), 16, 8);
  ctx.fillStyle = fill;
  ctx.fill();
  STAGES.forEach((stage, index) => {
    const x = 292 + 606 * (stage.from / TUNING.finishDistance);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(x - 1, 56, 3, 26);
    if (index < 3) label(ctx, ['BARN', 'OVEN', 'DOOR'][index], x + 6, 88, 10, PALETTE.cream, 700);
  });
  const markerX = 292 + 606 * world.progress;
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(markerX, 68, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.arc(markerX + 2, 68, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawStatusPanel(ctx, world, clock, audioEnabled) {
  panel(ctx, 934, 18, 322, 78, 'rgba(43, 26, 32, 0.86)', PALETTE.gold, 14);
  label(ctx, 'FEATHERS', 952, 38, 13, PALETTE.gold, 800);
  for (let index = 0; index < TUNING.lives; index += 1) {
    featherIcon(ctx, 962 + index * 24, 65, 13, index < world.lives ? PALETTE.cream : 'rgba(255, 242, 212, 0.18)');
  }
  label(ctx, 'SPOTTED', 1048, 38, 13, world.spotted > 0.4 ? PALETTE.alert : PALETTE.gold, 800);
  roundedRect(ctx, 1048, 58, 136, 15, 7);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, 1050, 60, Math.max(3, 132 * world.spotted), 11, 5);
  ctx.fillStyle = world.spotted > 0.6 ? PALETTE.alert : PALETTE.gold;
  ctx.fill();
  shieldIcon(ctx, 1212, 64, 14, world.turkey.shield ? PALETTE.gold : 'rgba(255, 242, 212, 0.2)');
  label(ctx, audioEnabled ? 'M' : 'X', 1236, 64, 18, audioEnabled ? PALETTE.sage : PALETTE.alert, 900, 'center');
  if (world.turkey.shieldFlash > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.turkey.shieldFlash) * 0.8;
    label(ctx, 'BLOCK!', 1148, 86, 13, PALETTE.gold, 900, 'center');
    ctx.restore();
  }
}

function drawMeter(ctx, x, y, progress, color) {
  const value = Math.max(0, Math.min(1, progress));
  roundedRect(ctx, x, y, 112, 10, 5);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, x + 2, y + 2, Math.max(3, 108 * value), 6, 3);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawAbilityPanel(ctx, world) {
  panel(ctx, 24, 704, 620, 66, 'rgba(43, 26, 32, 0.88)', 'rgba(243, 189, 87, 0.6)', 12);
  label(ctx, 'SPACE', 42, 725, 13, PALETTE.gold, 900);
  label(ctx, world.turkey.hidden ? 'HIDDEN' : 'HIDE', 108, 725, 14, PALETTE.cream, 800);
  drawMeter(ctx, 42, 746, 1 - world.turkey.hideCooldown / TUNING.hideCooldown, PALETTE.sage);
  label(ctx, 'SHIFT', 178, 725, 13, PALETTE.gold, 900);
  label(ctx, 'DASH', 244, 725, 14, PALETTE.cream, 800);
  drawMeter(ctx, 178, 746, 1 - world.turkey.dashCooldown / TUNING.dashCooldown, PALETTE.pumpkin);
  label(ctx, 'F / E', 314, 725, 13, PALETTE.gold, 900);
  label(ctx, world.decoys.length ? 'DECOY OUT' : 'DECOY', 382, 725, 14, PALETTE.cream, 800);
  drawMeter(ctx, 314, 746, 1 - world.power.decoyCooldown / TUNING.decoyCooldown, PALETTE.steel);
  shieldIcon(ctx, 486, 730, 13, world.turkey.shield ? PALETTE.gold : 'rgba(255, 242, 212, 0.25)');
  label(ctx, world.turkey.shield ? 'SHIELD READY' : 'FIND A SHIELD', 510, 730, 14, world.turkey.shield ? PALETTE.gold : PALETTE.cream, 800);
}

function drawControlHint(ctx) {
  panel(ctx, 948, 704, 308, 66, 'rgba(43, 26, 32, 0.74)', 'rgba(243, 189, 87, 0.4)', 12);
  label(ctx, 'ARROWS / WASD  ·  DRAG TO STEER', 1102, 725, 12, PALETTE.cream, 700, 'center');
  label(ctx, 'P PAUSE  ·  M SOUND  ·  R RESTART', 1102, 749, 12, PALETTE.gold, 700, 'center');
}

function drawBanner(ctx, world, clock) {
  if (world.banner.timer <= 0) return;
  const fade = Math.min(1, world.banner.timer / 0.3);
  const enter = easeOutBack(1 - world.banner.timer / Math.min(0.35, world.banner.duration));
  const width = 560;
  const x = (VIEW.width - width) / 2;
  const y = 126 + Math.sin(clock * 6) * 2;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(VIEW.width / 2, y + 38);
  ctx.scale(0.8 + enter * 0.2, 0.8 + enter * 0.2);
  ctx.translate(-VIEW.width / 2, -(y + 38));
  panel(ctx, x, y, width, 76, 'rgba(43, 26, 32, 0.9)', world.banner.color, 12);
  label(ctx, world.banner.text, VIEW.width / 2, y + 28, 31, world.banner.color, 900, 'center', 'Georgia, serif');
  if (world.banner.sub) label(ctx, world.banner.sub, VIEW.width / 2, y + 57, 14, PALETTE.cream, 700, 'center');
  ctx.restore();
}

function drawWarnings(ctx, world, clock) {
  if (world.farmerBeat > 0) {
    const beat = Math.sin((1 - world.farmerBeat / 0.72) * Math.PI);
    ctx.save();
    ctx.globalAlpha = Math.max(0, beat) * 0.3;
    const pulseGlow = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 240, VIEW.width / 2, VIEW.height / 2, 800);
    pulseGlow.addColorStop(0, 'rgba(255, 93, 83, 0)');
    pulseGlow.addColorStop(1, 'rgba(255, 93, 83, 1)');
    ctx.fillStyle = pulseGlow;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
  if (world.spotted > 0.25) {
    ctx.save();
    ctx.globalAlpha = world.spotted * (0.28 + pulse(clock, 7, 0.05));
    const glow = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 220, VIEW.width / 2, VIEW.height / 2, 780);
    glow.addColorStop(0, 'rgba(255, 93, 83, 0)');
    glow.addColorStop(1, 'rgba(255, 93, 83, 1)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
  if (world.farmer.x < 90 && world.farmer.state === 'chase') {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = PALETTE.alert;
    ctx.beginPath();
    ctx.moveTo(22, 384);
    ctx.lineTo(58, 360);
    ctx.lineTo(58, 408);
    ctx.closePath();
    ctx.fill();
    label(ctx, 'FARMER', 68, 384, 15, PALETTE.alert, 900);
    ctx.restore();
  }
  if (world.turkey.hidden) {
    panel(ctx, world.turkey.x - 38, world.turkey.y - 108, 76, 26, 'rgba(125, 147, 101, 0.9)', PALETTE.cream, 8);
    label(ctx, 'HIDDEN', world.turkey.x, world.turkey.y - 95, 12, PALETTE.cream, 900, 'center');
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 93, 83, ${world.flash * 0.3})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

export function drawHud(ctx, world, clock, audioEnabled) {
  if (world.screen === 'title') return;
  drawScorePanel(ctx, world);
  drawProgressPanel(ctx, world);
  drawStatusPanel(ctx, world, clock, audioEnabled);
  drawAbilityPanel(ctx, world);
  drawControlHint(ctx);
  drawWarnings(ctx, world, clock);
  drawBanner(ctx, world, clock);
  drawCoach(ctx, world, clock);
}
