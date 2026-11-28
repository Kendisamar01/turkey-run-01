import { ACTS, INK, STAGE } from '../config.js';
import { bloom, dot, leaf, oval, plate, polyline, polygon } from './draw.js';

const TITLE_ACT = ACTS[0];

function sky(ctx, act, clock) {
  const wash = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  wash.addColorStop(0, act.upper);
  wash.addColorStop(0.58, act.lower);
  wash.addColorStop(1, INK.cocoa);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const sunX = 1000 - (clock * 5) % 46;
  bloom(ctx, sunX, 142, 210, act.id === 'kitchen' ? INK.flame : INK.butter, 0.23);
  dot(ctx, sunX, 142, 44, act.id === 'kitchen' ? INK.gourdLight : INK.parchment);
  ctx.globalAlpha = 0.1;
  for (let index = 0; index < 6; index += 1) {
    const x = ((index * 251 + clock * 21) % 1480) - 110;
    oval(ctx, x, 84 + (index % 3) * 62, 98, 17, INK.parchment);
  }
  ctx.globalAlpha = 1;
}

function hills(ctx, act, clock) {
  const slide = (clock * (act.id === 'kitchen' ? 5 : 10)) % 260;
  ctx.fillStyle = act.id === 'kitchen' ? '#653038' : '#763c47';
  ctx.beginPath();
  ctx.moveTo(0, 484);
  for (let x = -260; x <= STAGE.width + 260; x += 16) {
    ctx.lineTo(x, 418 + Math.sin((x + slide) * 0.006) * 42 + Math.sin((x + slide) * 0.013) * 15);
  }
  ctx.lineTo(STAGE.width, STAGE.height);
  ctx.lineTo(0, STAGE.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = act.earth;
  ctx.beginPath();
  ctx.moveTo(0, 530);
  for (let x = -260; x <= STAGE.width + 260; x += 18) {
    ctx.lineTo(x, 500 + Math.sin((x + slide * 1.7) * 0.009) * 27);
  }
  ctx.lineTo(STAGE.width, STAGE.height);
  ctx.lineTo(0, STAGE.height);
  ctx.closePath();
  ctx.fill();
}

function orchard(ctx, run, clock) {
  const slide = (run.distance * 0.36) % 320;
  for (let index = -1; index < 6; index += 1) {
    const x = index * 288 - slide;
    const height = 152 + (index % 3) * 28;
    ctx.fillStyle = '#4d2e26';
    ctx.fillRect(x + 56, 352 - height, 17, height + 150);
    ctx.fillStyle = index % 2 ? '#934b37' : '#a75c39';
    for (let cluster = 0; cluster < 5; cluster += 1) {
      dot(ctx, x + 22 + cluster * 23, 332 - height + Math.sin(cluster * 1.7 + index) * 22, 44 + (cluster % 2) * 12, ctx.fillStyle);
    }
    oval(ctx, x + 120, 646, 22, 16, INK.gourd);
  }
  ctx.strokeStyle = 'rgba(255,226,182,0.16)';
  ctx.lineWidth = 5;
  for (let index = 0; index < 8; index += 1) {
    const x = index * 182 - (run.distance * 0.5) % 182;
    polyline(ctx, [[x, 600], [x, 690]], 'rgba(255,226,182,0.16)', 5);
    polyline(ctx, [[x, 630], [x + 160, 630]], 'rgba(255,226,182,0.16)', 5);
  }
  for (let index = 0; index < 9; index += 1) {
    const x = ((index * 153 + clock * 14) % 1420) - 60;
    const y = 180 + (index * 67) % 360 + Math.sin(clock * 1.6 + index) * 11;
    leaf(ctx, x, y, 8 + (index % 3) * 3, index % 2 ? INK.leaf : INK.butter, clock * 0.7 + index);
  }
}

function barn(ctx, run, clock) {
  const slide = (run.distance * 0.62) % 264;
  ctx.fillStyle = '#45272d';
  ctx.fillRect(0, 192, STAGE.width, 398);
  ctx.fillStyle = 'rgba(255,210,150,0.08)';
  for (let index = -1; index < 10; index += 1) ctx.fillRect(index * 160 - slide, 210, 8, 370);
  polygon(ctx, [[0, 196], [640, 90], [1280, 196], [1280, 228], [640, 122], [0, 228]], '#302029');
  for (let index = 0; index < 7; index += 1) {
    const x = index * 212 - slide * 0.4;
    polyline(ctx, [[x, 214], [x + 92, 312]], 'rgba(247,193,93,0.2)', 6);
  }
  for (let index = 0; index < 6; index += 1) {
    const x = 120 + index * 215 - (slide * 0.5) % 215;
    const bob = Math.sin(clock * 2 + index) * 4;
    bloom(ctx, x, 318 + bob, 70, INK.butter, 0.27);
    plate(ctx, x - 14, 300 + bob, 28, 38, 7, INK.gold, INK.parchment, 2);
    ctx.fillStyle = INK.parchment;
    ctx.fillRect(x - 4, 306 + bob, 8, 24);
  }
  for (let index = 0; index < 5; index += 1) {
    const x = 90 + index * 292 - slide * 0.8;
    plate(ctx, x, 596, 132, 66, 12, '#92653b', INK.gold, 2);
    for (let stripe = 0; stripe < 5; stripe += 1) {
      polyline(ctx, [[x + 12, 608 + stripe * 12], [x + 120, 608 + stripe * 12]], 'rgba(255,228,162,0.3)', 2);
    }
  }
}

function kitchen(ctx, run, clock) {
  const slide = (run.distance * 0.45) % 224;
  ctx.fillStyle = '#4d2a33';
  ctx.fillRect(0, 182, STAGE.width, 418);
  for (let index = -1; index < 14; index += 1) {
    const x = index * 120 - slide;
    polyline(ctx, [[x, 190], [x - 40, 590]], 'rgba(255,226,192,0.1)', 2);
  }
  for (let y = 252; y < 590; y += 84) polyline(ctx, [[0, y], [STAGE.width, y]], 'rgba(255,226,192,0.1)', 2);
  for (let index = 0; index < 4; index += 1) {
    const x = index * 372 - slide * 0.7;
    plate(ctx, x + 20, 240, 260, 250, 26, '#352129', '#92605a', 5);
    plate(ctx, x + 44, 270, 212, 188, 18, '#26171e', '#c07d56', 3);
    bloom(ctx, x + 150, 366, 120, INK.flame, 0.3 + Math.sin(clock * 4 + index) * 0.06);
    for (let bar = 0; bar < 3; bar += 1) {
      polyline(ctx, [[x + 62, 310 + bar * 48], [x + 238, 310 + bar * 48]], '#825348', 7);
    }
    plate(ctx, x + 34, 466, 232, 16, 8, '#ad795e');
  }
  for (let index = 0; index < 6; index += 1) {
    const x = 96 + index * 220 - slide * 0.3;
    const end = 250 + (index % 3) * 16;
    polyline(ctx, [[x, 190], [x, end]], INK.steelDark, 5);
    ctx.strokeStyle = INK.steel;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, end + 14, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.13;
  for (let index = 0; index < 10; index += 1) {
    const x = ((index * 139 + clock * 9) % 1400) - 60;
    const y = 520 - ((clock * 22 + index * 50) % 220);
    dot(ctx, x, y, 22 + (index % 4) * 7, INK.steam);
  }
  ctx.globalAlpha = 1;
}

function bunting(ctx, clock) {
  ctx.strokeStyle = 'rgba(255,234,192,0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.quadraticCurveTo(640, 162, STAGE.width, 92);
  ctx.stroke();
  const flags = [INK.butter, INK.rust, INK.parchment, INK.moss, INK.berry, INK.leaf];
  for (let index = 0; index < 17; index += 1) {
    const share = index / 16;
    const x = share * STAGE.width;
    const y = 92 + Math.sin(Math.PI * share) * 57 + Math.sin(clock * 2 + index * 0.5) * 3;
    polygon(ctx, [[x - 16, y], [x + 16, y], [x, y + 34]], flags[index % flags.length]);
  }
}

function floor(ctx, run, clock) {
  const wash = ctx.createLinearGradient(0, 558, 0, STAGE.height);
  wash.addColorStop(0, run.act.earth);
  wash.addColorStop(1, INK.night);
  ctx.fillStyle = wash;
  ctx.fillRect(0, 558, STAGE.width, STAGE.height - 558);
  for (let index = -2; index < 12; index += 1) {
    const x = index * 180 - (run.distance * 0.85) % 180;
    polyline(ctx, [[x + 140, 558], [x, STAGE.height]], 'rgba(255,221,168,0.11)', 2);
  }
  for (let index = 0; index < 5; index += 1) {
    const y = 590 + index * 52 + Math.sin(index) * 8;
    polyline(ctx, [[0, y], [STAGE.width, y]], 'rgba(255,221,168,0.11)', 2);
  }
  for (let index = 0; index < 14; index += 1) {
    const x = ((index * 97 - run.distance * 1.5) % 1400 + 1400) % 1400 - 60;
    const y = 600 + ((index * 53) % 180);
    leaf(ctx, x, y, 5 + (index % 3) * 2, index % 2 ? INK.leafDark : INK.wheat, clock + index * 1.7);
  }
}

export function paintBackdrop(ctx, run, clock) {
  sky(ctx, run.act, clock);
  hills(ctx, run.act, clock);
  if (run.act.id === 'orchard') orchard(ctx, run, clock);
  else if (run.act.id === 'barn') barn(ctx, run, clock);
  else kitchen(ctx, run, clock);
  bunting(ctx, clock);
  floor(ctx, run, clock);
  if (run.act.id === 'kitchen') bloom(ctx, 1130, 640, 150, INK.flame, 0.07 + Math.sin(clock * 5) * 0.02);
}

export function paintTitleBackdrop(ctx, clock) {
  sky(ctx, TITLE_ACT, clock);
  hills(ctx, TITLE_ACT, clock);
  orchard(ctx, { distance: clock * 7 }, clock);
  bunting(ctx, clock);
  floor(ctx, { distance: clock * 12, act: TITLE_ACT }, clock);
  bloom(ctx, 640, 420, 470, INK.butter, 0.15);
  for (let index = 0; index < 18; index += 1) {
    const x = ((index * 83 + clock * 24) % 1400) - 60;
    const y = 140 + ((index * 71 + clock * 11) % 520);
    leaf(ctx, x, y, 7 + (index % 4) * 2, index % 3 === 0 ? INK.butter : INK.leaf, clock * 0.8 + index);
  }
}
