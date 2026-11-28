import { VIEW, stageAt } from '../config.js';
import { pulse } from '../tween.js';
import { leaf, roundedRect } from './draw-utils.js';

function drawSun(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y, 12, x, y, 210);
  glow.addColorStop(0, 'rgba(255, 223, 151, 0.90)');
  glow.addColorStop(0.42, 'rgba(243, 189, 87, 0.30)');
  glow.addColorStop(1, 'rgba(243, 189, 87, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 220, y - 220, 440, 440);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y, 52, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#f7d7b3';
  ctx.beginPath();
  ctx.ellipse(x, y, 82 * scale, 22 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * scale, y - 10 * scale, 40 * scale, 25 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 28 * scale, y - 16 * scale, 50 * scale, 29 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8f3c32';
  ctx.fillRect(-96, -120, 192, 120);
  ctx.beginPath();
  ctx.moveTo(-116, -120);
  ctx.lineTo(0, -202);
  ctx.lineTo(116, -120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f2a2a';
  ctx.fillRect(-32, -70, 64, 70);
  ctx.strokeStyle = '#f6dfb2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-32, -70);
  ctx.lineTo(32, 0);
  ctx.moveTo(32, -70);
  ctx.lineTo(-32, 0);
  ctx.stroke();
  ctx.fillStyle = '#f3bd57';
  ctx.fillRect(-66, -102, 28, 28);
  ctx.restore();
}

function drawFence(ctx, scroll) {
  const spacing = 150;
  const offset = -((scroll * 0.85) % spacing);
  for (let x = offset - spacing; x < VIEW.width + spacing; x += spacing) {
    ctx.fillStyle = '#8d6746';
    ctx.fillRect(x, 500, 15, 122);
    ctx.beginPath();
    ctx.moveTo(x + 7, 496);
    ctx.lineTo(x + 19, 518);
    ctx.lineTo(x - 5, 518);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#a98052';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-160, 538);
  ctx.lineTo(VIEW.width + 160, 538);
  ctx.moveTo(-160, 582);
  ctx.lineTo(VIEW.width + 160, 582);
  ctx.stroke();
}

function drawCornStalk(ctx, x, baseY, scale) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#556f43';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -70, 4, -154);
  ctx.stroke();
  ctx.fillStyle = '#718b4b';
  for (let index = 0; index < 4; index += 1) {
    const y = -34 - index * 32;
    ctx.beginPath();
    ctx.ellipse(-23, y, 31, 8, -0.55, 0, Math.PI * 2);
    ctx.ellipse(23, y - 16, 29, 8, 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e6b04f';
  ctx.beginPath();
  ctx.ellipse(6, -72, 11, 27, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeaves(ctx, clock, count, speed) {
  const colors = ['#d9823f', '#b8482f', '#e9b34e', '#8f9c58'];
  for (let index = 0; index < count; index += 1) {
    const x = ((index * 173 + Math.sin(clock * 0.7 + index) * 60 + clock * speed) % 1420 + 1420) % 1420 - 70;
    const y = ((index * 97 + clock * (22 + (index % 4) * 7)) % 880 + 880) % 880 - 30;
    leaf(ctx, x, y, 9 + (index % 4) * 2, clock * 1.4 + index, colors[index % colors.length]);
  }
}

function drawFarmyard(ctx, world, clock) {
  const scroll = world.distance * 7;
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#51304a');
  sky.addColorStop(0.46, '#a95457');
  sky.addColorStop(0.78, '#e58a4d');
  sky.addColorStop(1, '#f3bd57');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  drawSun(ctx, 1020, 175);
  drawCloud(ctx, 220 - (scroll * 0.06) % 1600, 126, 1.1, 0.32);
  drawCloud(ctx, 950 - (scroll * 0.04) % 1600, 96, 0.8, 0.24);

  ctx.fillStyle = '#74465a';
  ctx.beginPath();
  ctx.moveTo(-40, 442);
  ctx.quadraticCurveTo(200, 326, 460, 438);
  ctx.quadraticCurveTo(730, 308, 1320, 434);
  ctx.lineTo(1320, 560);
  ctx.lineTo(-40, 560);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#596840';
  ctx.beginPath();
  ctx.moveTo(-40, 478);
  ctx.quadraticCurveTo(300, 394, 620, 476);
  ctx.quadraticCurveTo(900, 404, 1320, 472);
  ctx.lineTo(1320, 610);
  ctx.lineTo(-40, 610);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8c7a3f';
  ctx.fillRect(0, 510, VIEW.width, 160);
  ctx.strokeStyle = 'rgba(63, 75, 42, 0.35)';
  ctx.lineWidth = 5;
  for (let y = 532; y < 670; y += 28) {
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.lineTo(VIEW.width + 40, y + 10);
    ctx.stroke();
  }

  const barnX = 1070 - ((scroll * 0.32) % 2100);
  if (barnX > -170 && barnX < VIEW.width + 170) drawBarn(ctx, barnX, 500, 0.72);
  drawFence(ctx, scroll);

  for (let x = -((scroll * 1.15) % 168) - 168; x < VIEW.width + 180; x += 168) {
    drawCornStalk(ctx, x, 790, 1.3);
  }

  ctx.fillStyle = '#4c332b';
  ctx.fillRect(0, 690, VIEW.width, 110);
  ctx.fillStyle = '#694534';
  ctx.fillRect(0, 690, VIEW.width, 12);
  for (let index = 0; index < 34; index += 1) {
    const x = ((index * 149 + scroll * 0.7) % 1400 + 1400) % 1400;
    ctx.fillStyle = index % 2 ? '#815b3c' : '#3f2b25';
    ctx.fillRect(x, 708 + (index % 5) * 13, 16, 5);
  }
  drawLeaves(ctx, clock, 17, 16);
}

function drawHayStack(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b88642';
  roundedRect(ctx, -90, -76, 180, 96, 44);
  ctx.fill();
  ctx.strokeStyle = '#7d5a30';
  ctx.lineWidth = 4;
  for (let index = -2; index <= 2; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-80, index * 16);
    ctx.quadraticCurveTo(0, index * 16 - 12, 80, index * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8a24a';
  ctx.beginPath();
  ctx.ellipse(0, -66, 75, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarnyard(ctx, world, clock) {
  const scroll = world.distance * 7;
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  wall.addColorStop(0, '#3a2431');
  wall.addColorStop(0.48, '#6f433c');
  wall.addColorStop(1, '#a26743');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.fillStyle = '#3c2930';
  ctx.fillRect(0, 0, VIEW.width, 112);
  for (let x = -30; x < VIEW.width + 60; x += 180) {
    ctx.fillStyle = '#573a35';
    ctx.fillRect(x, 92, 34, 590);
    ctx.strokeStyle = '#2b1a20';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 17, 98);
    ctx.lineTo(x + 17, 682);
    ctx.stroke();
  }
  ctx.fillStyle = '#4b3032';
  ctx.fillRect(0, 680, VIEW.width, 120);

  const beamOffset = -((scroll * 0.16) % 260);
  for (let x = beamOffset - 260; x < VIEW.width + 260; x += 260) {
    ctx.fillStyle = '#2b1a20';
    ctx.fillRect(x, 112, 26, 566);
    ctx.beginPath();
    ctx.moveTo(x - 42, 112);
    ctx.lineTo(x + 68, 112);
    ctx.lineTo(x + 26, 178);
    ctx.lineTo(x - 14, 178);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createLinearGradient(x + 26, 150, x + 26, 680);
    glow.addColorStop(0, `rgba(255, 208, 118, ${0.18 + pulse(clock + x, 3, 0.04)})`);
    glow.addColorStop(1, 'rgba(255, 208, 118, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(x + 6, 150);
    ctx.lineTo(x + 48, 150);
    ctx.lineTo(x + 190, 680);
    ctx.lineTo(x - 132, 680);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3bd57';
    ctx.beginPath();
    ctx.arc(x + 27, 154, 7 + Math.sin(clock * 3 + x) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const hayOffset = -((scroll * 0.55) % 520);
  for (let x = hayOffset - 520; x < VIEW.width + 260; x += 520) {
    drawHayStack(ctx, x + 120, 672, 1.15);
    drawHayStack(ctx, x + 450, 700, 0.82);
  }

  for (let index = 0; index < 24; index += 1) {
    const x = ((index * 167 + clock * 12) % 1380 + 1380) % 1380 - 50;
    const y = ((index * 91 + clock * (18 + (index % 4) * 5)) % 720 + 720) % 720 + 20;
    ctx.globalAlpha = 0.14 + (index % 3) * 0.06;
    ctx.fillStyle = '#fff2d4';
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + (index % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawLeaves(ctx, clock, 11, 12);
}

function drawKitchenTiles(ctx, scroll) {
  const wall = ctx.createLinearGradient(0, 0, 0, 580);
  wall.addColorStop(0, '#5c3340');
  wall.addColorStop(0.55, '#a9604b');
  wall.addColorStop(1, '#d18d57');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 580);

  ctx.strokeStyle = 'rgba(255, 236, 194, 0.13)';
  ctx.lineWidth = 2;
  const tile = 72;
  const offset = -((scroll * 0.2) % tile);
  for (let y = 96; y < 570; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = offset; x < VIEW.width + tile; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(x, 570);
    ctx.stroke();
  }
}

function drawKitchenWindow(ctx, x) {
  ctx.fillStyle = '#452739';
  roundedRect(ctx, x - 110, 140, 220, 190, 14);
  ctx.fill();
  const view = ctx.createLinearGradient(0, 150, 0, 320);
  view.addColorStop(0, '#6d3d5a');
  view.addColorStop(1, '#ef9a55');
  ctx.fillStyle = view;
  ctx.fillRect(x - 100, 150, 200, 170);
  ctx.fillStyle = '#f3bd57';
  ctx.beginPath();
  ctx.arc(x + 52, 204, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f6dfb2';
  ctx.lineWidth = 9;
  ctx.strokeRect(x - 100, 150, 200, 170);
  ctx.beginPath();
  ctx.moveTo(x, 150);
  ctx.lineTo(x, 320);
  ctx.moveTo(x - 100, 235);
  ctx.lineTo(x + 100, 235);
  ctx.stroke();
}

function drawShelf(ctx, x, y, width, clock) {
  ctx.fillStyle = '#6d4230';
  ctx.fillRect(x, y, width, 12);
  const colors = ['#d8a24a', '#8f9c58', '#b8482f', '#f6dfb2'];
  for (let index = 0; index < Math.floor(width / 44); index += 1) {
    const jarX = x + 14 + index * 44;
    ctx.fillStyle = colors[index % colors.length];
    roundedRect(ctx, jarX, y - 40, 26, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#6d4230';
    ctx.fillRect(jarX - 3, y - 45, 32, 7);
    ctx.globalAlpha = 0.35 + Math.sin(clock * 2 + index) * 0.08;
    ctx.fillStyle = '#fff2d4';
    ctx.fillRect(jarX + 5, y - 31, 5, 22);
    ctx.globalAlpha = 1;
  }
}

function drawHangingPans(ctx, scroll, clock) {
  const offset = -((scroll * 0.28) % 260);
  for (let x = offset - 260; x < VIEW.width + 260; x += 260) {
    if (x < 40 || x > VIEW.width - 40) continue;
    ctx.strokeStyle = '#3c2930';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 102);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, 130 + Math.sin(clock * 1.6 + x) * 2);
    ctx.fillStyle = '#b87342';
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f432f';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawKitchenFloor(ctx, scroll) {
  ctx.fillStyle = '#6b3b4c';
  ctx.fillRect(0, 560, VIEW.width, 240);
  const rowHeight = 32;
  for (let row = 0; row < 8; row += 1) {
    const y = 560 + row * rowHeight;
    const size = 48 + row * 13;
    const offset = -((scroll * (0.3 + row * 0.08)) % (size * 2));
    for (let col = -2; col < VIEW.width / size + 3; col += 1) {
      ctx.fillStyle = (col + row) % 2 === 0 ? 'rgba(246, 223, 178, 0.20)' : 'rgba(43, 26, 32, 0.20)';
      ctx.fillRect(offset + col * size * 2, y, size, rowHeight - 3);
    }
  }
  ctx.fillStyle = '#50303d';
  ctx.fillRect(0, 690, VIEW.width, 110);
}

function drawBackOven(ctx, clock) {
  ctx.fillStyle = '#3e2932';
  roundedRect(ctx, 1080, 300, 220, 310, 22);
  ctx.fill();
  ctx.fillStyle = '#63414a';
  roundedRect(ctx, 1096, 318, 188, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#f3bd57';
  for (let index = 0; index < 4; index += 1) {
    ctx.beginPath();
    ctx.arc(1118 + index * 44, 342, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  const heat = ctx.createRadialGradient(1190, 500, 12, 1190, 500, 130);
  heat.addColorStop(0, 'rgba(255, 180, 82, 0.85)');
  heat.addColorStop(0.6, 'rgba(231, 92, 45, 0.4)');
  heat.addColorStop(1, 'rgba(231, 92, 45, 0)');
  ctx.fillStyle = heat;
  ctx.fillRect(1060, 380, 260, 240);
  ctx.fillStyle = '#2b1a20';
  roundedRect(ctx, 1114, 394, 152, 176, 12);
  ctx.fill();
  ctx.strokeStyle = '#d18d57';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 205, 121, 0.6)';
  ctx.lineWidth = 4;
  for (let index = 0; index < 3; index += 1) {
    const x = 1140 + index * 40 + Math.sin(clock * 3 + index) * 6;
    ctx.beginPath();
    ctx.moveTo(x, 534);
    ctx.quadraticCurveTo(x + 14, 484, x - 8, 436);
    ctx.stroke();
  }
}

function drawKitchen(ctx, world, clock) {
  const scroll = world.distance * 7;
  drawKitchenTiles(ctx, scroll);
  drawKitchenWindow(ctx, 330 - ((scroll * 0.08) % 900));
  drawShelf(ctx, 60, 238, 310, clock);
  drawShelf(ctx, 760, 222, 300, clock);
  drawHangingPans(ctx, scroll, clock);
  drawBackOven(ctx, clock);
  drawKitchenFloor(ctx, scroll);
  drawLeaves(ctx, clock, 7, 10);
}

export function drawBackdrop(ctx, world, clock) {
  const stage = stageAt(world.distance);
  if (stage.id === 'kitchen') drawKitchen(ctx, world, clock);
  else if (stage.id === 'barnyard') drawBarnyard(ctx, world, clock);
  else drawFarmyard(ctx, world, clock);
}
