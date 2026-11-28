import { CANVAS, PALETTE } from '../config.js';
import { aura, box, leaflet, shape, type } from './draw.js';

function washSky(ctx, act, clock) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS.h);
  sky.addColorStop(0, act.top);
  sky.addColorStop(0.62, act.bottom);
  sky.addColorStop(1, '#2a1820');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  const sunX = 1000 - (clock * 5) % 44;
  aura(ctx, sunX, 146, 196, act.id === 'kitchen' ? PALETTE.ember : PALETTE.honeyPale, 0.22);
  ctx.fillStyle = act.id === 'kitchen' ? '#ffd29a' : '#ffe8bd';
  ctx.beginPath();
  ctx.arc(sunX, 146, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,212,0.1)';
  for (let i = 0; i < 6; i += 1) {
    const x = ((i * 251 + clock * 21) % 1520) - 110;
    ctx.beginPath();
    ctx.ellipse(x, 84 + (i % 3) * 62, 96, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHills(ctx, act, clock) {
  const slide = (clock * (act.id === 'kitchen' ? 6 : 11)) % 250;
  ctx.fillStyle = act.id === 'kitchen' ? '#5c3237' : '#6d3d43';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  for (let x = -250; x <= CANVAS.w + 250; x += 14) {
    ctx.lineTo(x, 418 + Math.sin((x + slide) * 0.006) * 44 + Math.sin((x + slide) * 0.013) * 17);
  }
  ctx.lineTo(CANVAS.w, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#503034';
  ctx.beginPath();
  ctx.moveTo(0, 526);
  for (let x = -260; x <= CANVAS.w + 260; x += 16) {
    ctx.lineTo(x, 498 + Math.sin((x + slide * 1.7) * 0.009) * 29);
  }
  ctx.lineTo(CANVAS.w, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
}

function paintOrchard(ctx, run, clock) {
  const slide = (run.distance * 0.36) % 320;
  for (let i = -1; i < 6; i += 1) {
    const x = i * 288 - slide;
    const trunk = 152 + (i % 3) * 28;
    ctx.fillStyle = '#4d2e26';
    ctx.fillRect(x + 56, 352 - trunk, 16, trunk + 150);
    ctx.fillStyle = i % 2 ? '#935137' : '#a95f3a';
    for (let cluster = 0; cluster < 5; cluster += 1) {
      ctx.beginPath();
      ctx.arc(x + 22 + cluster * 23, 332 - trunk + Math.sin(cluster * 1.7 + i) * 22, 45 + (cluster % 2) * 13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.gourd;
    ctx.beginPath();
    ctx.ellipse(x + 120, 646, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,226,182,0.17)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const x = i * 182 - (run.distance * 0.5) % 182;
    ctx.beginPath();
    ctx.moveTo(x, 600);
    ctx.lineTo(x, 690);
    ctx.moveTo(x, 630);
    ctx.lineTo(x + 160, 630);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 153 + clock * 14) % 1420) - 60;
    const y = 180 + (i * 67) % 360 + Math.sin(clock * 1.6 + i) * 11;
    leaflet(ctx, x, y, 8 + (i % 3) * 3, i % 2 ? PALETTE.foliage : PALETTE.honey, clock * 0.7 + i);
  }
}

function paintBarn(ctx, run, clock) {
  const slide = (run.distance * 0.62) % 264;
  ctx.fillStyle = '#45272d';
  ctx.fillRect(0, 192, CANVAS.w, 398);
  ctx.fillStyle = 'rgba(255,210,150,0.08)';
  for (let i = -1; i < 10; i += 1) ctx.fillRect(i * 160 - slide, 210, 8, 370);
  shape(ctx, [[0, 196], [640, 90], [1280, 196], [1280, 228], [640, 122], [0, 228]], '#302029');
  ctx.strokeStyle = 'rgba(247,193,93,0.2)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i += 1) {
    const x = i * 212 - slide * 0.4;
    ctx.beginPath();
    ctx.moveTo(x, 214);
    ctx.lineTo(x + 92, 312);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i += 1) {
    const x = 120 + i * 215 - (slide * 0.5) % 215;
    const bob = Math.sin(clock * 2 + i) * 4;
    aura(ctx, x, 318 + bob, 72, PALETTE.honey, 0.3);
    box(ctx, x - 14, 300 + bob, 28, 38, 7, PALETTE.honey, PALETTE.honeyPale, 2);
    ctx.fillStyle = 'rgba(255,246,214,0.9)';
    ctx.fillRect(x - 4, 306 + bob, 8, 24);
  }
  for (let i = 0; i < 5; i += 1) {
    const x = 90 + i * 292 - slide * 0.8;
    box(ctx, x, 596, 132, 66, 12, '#92653b', '#ca9154', 2);
    ctx.strokeStyle = 'rgba(255,228,162,0.3)';
    ctx.lineWidth = 2;
    for (let stripe = 0; stripe < 5; stripe += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 12, 608 + stripe * 12);
      ctx.lineTo(x + 120, 608 + stripe * 12);
      ctx.stroke();
    }
  }
}

function paintKitchen(ctx, run, clock) {
  const slide = (run.distance * 0.45) % 224;
  ctx.fillStyle = '#4d2a33';
  ctx.fillRect(0, 182, CANVAS.w, 418);
  ctx.strokeStyle = 'rgba(255,226,192,0.1)';
  ctx.lineWidth = 2;
  for (let i = -1; i < 14; i += 1) {
    const x = i * 120 - slide;
    ctx.beginPath();
    ctx.moveTo(x, 190);
    ctx.lineTo(x - 40, 590);
    ctx.stroke();
  }
  for (let y = 252; y < 590; y += 84) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS.w, y);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i += 1) {
    const x = i * 372 - slide * 0.7;
    box(ctx, x + 20, 240, 260, 250, 26, '#352129', '#92605a', 5);
    box(ctx, x + 44, 270, 212, 188, 18, '#26171e', '#c07d56', 3);
    aura(ctx, x + 150, 366, 120, PALETTE.ember, 0.32 + Math.sin(clock * 4 + i) * 0.06);
    ctx.strokeStyle = '#825348';
    ctx.lineWidth = 7;
    for (let bar = 0; bar < 3; bar += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 62, 310 + bar * 48);
      ctx.lineTo(x + 238, 310 + bar * 48);
      ctx.stroke();
    }
    box(ctx, x + 34, 466, 232, 16, 8, '#ad795e');
  }
  ctx.strokeStyle = '#acb9bb';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    const x = 96 + i * 220 - slide * 0.3;
    ctx.beginPath();
    ctx.moveTo(x, 190);
    ctx.lineTo(x, 250 + (i % 3) * 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, 264 + (i % 3) * 16, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i += 1) {
    const x = ((i * 139 + clock * 9) % 1400) - 60;
    const y = 520 - ((clock * 22 + i * 50) % 220);
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = PALETTE.vapour;
    ctx.beginPath();
    ctx.arc(x, y, 22 + (i % 4) * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintBunting(ctx, clock) {
  ctx.strokeStyle = 'rgba(255,234,192,0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.quadraticCurveTo(640, 162, 1280, 92);
  ctx.stroke();
  const flags = [PALETTE.honey, PALETTE.maple, PALETTE.parchment, PALETTE.foliage, PALETTE.berry, PALETTE.olive];
  for (let i = 0; i < 17; i += 1) {
    const portion = i / 16;
    const x = portion * CANVAS.w;
    const y = 92 + Math.sin(Math.PI * portion) * 57 + Math.sin(clock * 2 + i * 0.5) * 3;
    shape(ctx, [[x - 16, y], [x + 16, y], [x, y + 34]], flags[i % flags.length]);
  }
}

function paintFloor(ctx, run, clock) {
  const soil = ctx.createLinearGradient(0, 558, 0, CANVAS.h);
  soil.addColorStop(0, run.act.soil);
  soil.addColorStop(1, '#2b1a1a');
  ctx.fillStyle = soil;
  ctx.fillRect(0, 558, CANVAS.w, CANVAS.h - 558);
  ctx.strokeStyle = 'rgba(255,221,168,0.11)';
  ctx.lineWidth = 2;
  const slide = (run.distance * 0.85) % 180;
  for (let i = -2; i < 12; i += 1) {
    const x = i * 180 - slide;
    ctx.beginPath();
    ctx.moveTo(x + 140, 558);
    ctx.lineTo(x, CANVAS.h);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i += 1) {
    const y = 590 + i * 52 + Math.sin(i) * 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS.w, y);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 97 - run.distance * 1.5) % 1400 + 1400) % 1400 - 60;
    const y = 600 + ((i * 53) % 180);
    leaflet(ctx, x, y, 5 + (i % 3) * 2, i % 2 ? PALETTE.foliageDark : PALETTE.straw, clock + i * 1.7);
  }
}

export function paintBackdrop(ctx, run, clock) {
  washSky(ctx, run.act, clock);
  paintHills(ctx, run.act, clock);
  if (run.act.id === 'orchard') paintOrchard(ctx, run, clock);
  else if (run.act.id === 'barn') paintBarn(ctx, run, clock);
  else paintKitchen(ctx, run, clock);
  paintBunting(ctx, clock);
  paintFloor(ctx, run, clock);
  if (run.act.id !== 'kitchen') type(ctx, 'FARM TO FREEDOM', 28, 148, 15, 'rgba(255,236,202,0.18)', 'left', 700);
  if (run.act.id === 'kitchen') aura(ctx, 1130, 640, 150, PALETTE.ember, 0.06 + Math.sin(clock * 5) * 0.02);
}

export function paintTitleBackdrop(ctx, clock) {
  const act = { id: 'orchard', top: '#59334d', bottom: '#c66e44', soil: '#704b34' };
  washSky(ctx, act, clock);
  paintHills(ctx, act, clock);
  paintOrchard(ctx, { distance: clock * 7 }, clock);
  paintBunting(ctx, clock);
  paintFloor(ctx, { distance: clock * 12, act }, clock);
  aura(ctx, 640, 420, 470, PALETTE.honey, 0.15);
  for (let i = 0; i < 18; i += 1) {
    const x = ((i * 83 + clock * 24) % 1400) - 60;
    const y = 140 + ((i * 71 + clock * 11) % 520);
    leaflet(ctx, x, y, 7 + (i % 4) * 2, i % 3 === 0 ? PALETTE.honey : PALETTE.foliage, clock * 0.8 + i);
  }
}
