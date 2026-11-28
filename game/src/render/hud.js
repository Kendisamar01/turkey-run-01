import { PALETTE, STAGES, TUNING } from '../config.js';
import { easeOutBack, pulse } from '../tween.js';
import { featherIcon, label, panel, roundedRect } from './draw-utils.js';
import { drawCoach } from './coach.js';

function drawScorePanel(ctx, world) {
  panel(ctx, 24, 18, 232, 78, 'rgba(43,26,32,0.85)', PALETTE.gold, 14);
  label(ctx, 'SCORE', 42, 39, 14, PALETTE.gold, 800);
  const pop = 1 + world.scorePop * 0.14;
  ctx.save();
  ctx.translate(42, 70);
  ctx.scale(pop, pop);
  label(ctx, String(Math.floor(world.score)).padStart(5, '0'), 0, 0, 32, PALETTE.cream, 900);
  ctx.restore();
  if (world.power.golden > 0) {
    const width = 232 * Math.min(1, world.power.golden / TUNING.goldenDuration);
    panel(ctx, 24, 102, 232, 26, 'rgba(243,189,87,0.92)', PALETTE.cream, 8);
    label(ctx, 'GOLDEN 2x', 140, 115, 15, PALETTE.ink, 900, 'center');
    ctx.fillStyle = 'rgba(43,26,32,0.75)';
    ctx.fillRect(26, 124, 228 * (1 - width / 232), 2);
  }
}

function drawProgressPanel(ctx, world) {
  panel(ctx, 270, 18, 650, 78, 'rgba(43,26,32,0.85)', PALETTE.gold, 14);
  label(ctx, world.stage.name, 290, 39, 16, PALETTE.gold, 900);
  label(ctx, `${Math.floor(world.distance)} / ${TUNING.finishDistance} m`, 900, 39, 16, PALETTE.cream, 800, 'right');
  roundedRect(ctx, 290, 59, 610, 20, 10);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  const fill = ctx.createLinearGradient(290, 0, 900, 0);
  fill.addColorStop(0, '#8f9c58');
  fill.addColorStop(0.55, '#e97835');
  fill.addColorStop(1, '#f3bd57');
  roundedRect(ctx, 292, 61, Math.max(6, 606 * world.progress), 16, 8);
  ctx.fillStyle = fill;
  ctx.fill();
  STAGES.forEach((stage, index) => {
    const x = 292 + 606 * (stage.from / TUNING.finishDistance);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(x - 1, 56, 3, 26);
    if (index < 3) label(ctx, ['BARN', 'OVEN', 'DOOR'][index], x + 6, 87, 10, PALETTE.cream, 700);
  });
  const markerX = 292 + 606 * world.progress;
  ctx.fillStyle = '#fff2d4';
  ctx.beginPath();
  ctx.arc(markerX, 69, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cf4b2f';
  ctx.beginPath();
  ctx.arc(markerX + 2, 69, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawStatusPanel(ctx, world, clock, audioEnabled) {
  panel(ctx, 934, 18, 322, 78, 'rgba(43,26,32,0.85)', PALETTE.gold, 14);
  label(ctx, 'FEATHERS', 952, 38, 13, PALETTE.gold, 800);
  for (let i = 0; i < TUNING.lives; i += 1) {
    featherIcon(ctx, 964 + i * 26, 65, 13, i < world.lives ? PALETTE.cream : 'rgba(255,242,212,0.18)');
  }
  label(ctx, 'SPOTTED', 1052, 38, 13, world.spotted > 0.4 ? PALETTE.alert : PALETTE.gold, 800);
  roundedRect(ctx, 1052, 58, 158, 15, 7);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, 1054, 60, Math.max(3, 154 * world.spotted), 11, 5);
  ctx.fillStyle = world.spotted > 0.6 ? PALETTE.alert : PALETTE.gold;
  ctx.fill();
  label(ctx, audioEnabled ? 'M' : 'X', 1235, 65, 18, audioEnabled ? PALETTE.sage : PALETTE.alert, 900, 'center');
}

function drawMeter(ctx, x, y, progress, color) {
  roundedRect(ctx, x, y, 126, 10, 5);
  ctx.fillStyle = '#2b1a20';
  ctx.fill();
  roundedRect(ctx, x + 2, y + 2, Math.max(3, 122 * Math.max(0, Math.min(1, progress))), 6, 3);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawAbilityPanel(ctx, world) {
  panel(ctx, 24, 636, 526, 62, 'rgba(43,26,32,0.86)', 'rgba(243,189,87,0.6)', 12);
  label(ctx, 'SPACE', 42, 656, 14, PALETTE.gold, 900);
  label(ctx, world.turkey.hidden ? 'HIDDEN' : 'HIDE', 112, 656, 15, PALETTE.cream, 800);
  drawMeter(ctx, 42, 674, 1 - world.turkey.hideCooldown / TUNING.hideCooldown, PALETTE.sage);
  label(ctx, 'SHIFT', 196, 656, 14, PALETTE.gold, 900);
  label(ctx, 'DASH', 266, 656, 15, PALETTE.cream, 800);
  drawMeter(ctx, 196, 674, 1 - world.turkey.dashCooldown / TUNING.dashCooldown, PALETTE.pumpkin);
  label(ctx, 'F', 350, 656, 14, PALETTE.gold, 900);
  label(ctx, world.decoys.length ? 'DECOY OUT' : 'DECOY', 393, 656, 15, PALETTE.cream, 800);
  drawMeter(ctx, 350, 674, 1 - world.power.decoyCooldown / TUNING.decoyCooldown, PALETTE.steel);
}

function drawControlHint(ctx) {
  panel(ctx, 948, 640, 308, 56, 'rgba(43,26,32,0.72)', 'rgba(243,189,87,0.4)', 12);
  label(ctx, 'ARROWS / WASD  ·  DRAG TO STEER', 1094, 657, 12, PALETTE.cream, 700, 'center');
  label(ctx, 'P PAUSE  ·  M SOUND  ·  SPACE HIDE', 1094, 678, 12, PALETTE.gold, 700, 'center');
}

function drawBanner(ctx, world, clock) {
  if (world.banner.timer <= 0) return;
  const fade = Math.min(1, world.banner.timer / 0.3);
  const enter = easeOutBack(1 - world.banner.timer / Math.min(0.35, world.banner.duration));
  const width = 520;
  const x = (1280 - width) / 2;
  const y = 122 + Math.sin(clock * 6) * 2;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(640, y + 37);
  ctx.scale(0.8 + enter * 0.2, 0.8 + enter * 0.2);
  ctx.translate(-640, -(y + 37));
  panel(ctx, x, y, width, 74, 'rgba(43,26,32,0.9)', world.banner.color, 12);
  label(ctx, world.banner.text, 640, y + 27, 31, world.banner.color, 900, 'center', 'Georgia, serif');
  if (world.banner.sub) label(ctx, world.banner.sub, 640, y + 55, 14, PALETTE.cream, 700, 'center');
  ctx.restore();
}

function drawWarnings(ctx, world, clock) {
  if (world.farmerBeat > 0) {
    const beat = Math.sin((1 - world.farmerBeat / 0.72) * Math.PI);
    ctx.save();
    ctx.globalAlpha = Math.max(0, beat) * 0.3;
    const pulseGlow = ctx.createRadialGradient(640, 360, 240, 640, 360, 760);
    pulseGlow.addColorStop(0, 'rgba(255,93,83,0)');
    pulseGlow.addColorStop(1, 'rgba(255,93,83,1)');
    ctx.fillStyle = pulseGlow;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }
  if (world.spotted > 0.25) {
    ctx.save();
    ctx.globalAlpha = world.spotted * (0.3 + pulse(clock, 7, 0.05));
    const glow = ctx.createRadialGradient(640, 360, 220, 640, 360, 780);
    glow.addColorStop(0, 'rgba(255,93,83,0)');
    glow.addColorStop(1, 'rgba(255,93,83,1)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  }
  if (world.farmer.x < 90 && world.farmer.state === 'chase') {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = PALETTE.alert;
    ctx.beginPath();
    ctx.moveTo(22, 344);
    ctx.lineTo(58, 320);
    ctx.lineTo(58, 368);
    ctx.closePath();
    ctx.fill();
    label(ctx, 'FARMER', 68, 344, 15, PALETTE.alert, 900);
    ctx.restore();
  }
  if (world.turkey.hidden) {
    panel(ctx, world.turkey.x - 38, world.turkey.y - 108, 76, 26, 'rgba(125,147,101,0.9)', PALETTE.cream, 8);
    label(ctx, 'HIDDEN', world.turkey.x, world.turkey.y - 95, 12, PALETTE.cream, 900, 'center');
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,93,83,${world.flash * 0.3})`;
    ctx.fillRect(0, 0, 1280, 720);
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
