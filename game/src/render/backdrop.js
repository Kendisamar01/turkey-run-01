import { VIEW, PALETTE, stageAt } from '../config.js';
import { pulse } from '../tween.js';
import { leaf, roundedRect } from './draw-utils.js';

function drawSun(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y, 12, x, y, 190);
  glow.addColorStop(0, 'rgba(255,218,139,0.85)');
  glow.addColorStop(0.42, 'rgba(243,189,87,0.28)');
  glow.addColorStop(1, 'rgba(243,189,87,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 200, y - 200, 400, 400);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y, 48, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#f7d7b3';
  ctx.beginPath();
  ctx.ellipse(x, y, 78 * scale, 22 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 36 * scale, y - 10 * scale, 38 * scale, 24 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 26 * scale, y - 14 * scale, 48 * scale, 28 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8f3c32';
  ctx.fillRect(-92, -112, 184, 112);
  ctx.beginPath();
  ctx.moveTo(-112, -112);
  ctx.lineTo(0, -190);
  ctx.lineTo(112, -112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f2a2a';
  ctx.fillRect(-30, -66, 60, 66);
  ctx.strokeStyle = '#f6dfb2';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-30, -66);
  ctx.lineTo(30, 0);
  ctx.moveTo(30, -66);
  ctx.lineTo(-30, 0);
  ctx.stroke();
  ctx.fillStyle = '#f3bd57';
  ctx.fillRect(-62, -96, 26, 26);
  ctx.restore();
}

function drawFence(ctx, scroll) {
  const spacing = 146;
  const offset = -((scroll * 0.85) % spacing);
  for (let x = offset - spacing; x < VIEW.width + spacing; x += spacing) {
    ctx.fillStyle = '#8d6746';
    ctx.fillRect(x, 424, 15, 122);
    ctx.beginPath();
    ctx.moveTo(x + 7, 420);
    ctx.lineTo(x + 19, 442);
    ctx.lineTo(x - 5, 442);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#a98052';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-160, 462);
  ctx.lineTo(VIEW.width + 160, 462);
  ctx.moveTo(-160, 505);
  ctx.lineTo(VIEW.width + 160, 505);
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
  for (let i = 0; i < 4; i += 1) {
    const y = -34 - i * 32;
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

function drawFallingLeaves(ctx, clock, count) {
  for (let i = 0; i < count; i += 1) {
    const x = ((i * 173 + Math.sin(clock * 0.7 + i) * 60 + clock * (16 + (i % 5) * 4)) % 1420 + 1420) % 1420 - 70;
    const y = ((i * 97 + clock * (22 + (i % 4) * 7)) % 780 + 780) % 780 - 30;
    const colors = ['#d9823f', '#b8482f', '#e9b34e', '#8f9c58'];
    leaf(ctx, x, y, 9 + (i % 4) * 2, clock * 1.4 + i, colors[i % colors.length]);
  }
}

function drawBarnyardBeams(ctx, clock) {
  ctx.fillStyle = 'rgba(55,31,40,0.36)';
  ctx.fillRect(0, 0, VIEW.width, 112);
  ctx.fillStyle = '#6b4634';
  for (let x = -60; x < VIEW.width + 60; x += 230) {
    ctx.fillRect(x, 0, 28, 128);
    ctx.beginPath();
    ctx.arc(x + 96, 96, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#403029';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 96, 0);
    ctx.lineTo(x + 96, 82);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x + 96, 112, 4, x + 96, 112, 96);
    glow.addColorStop(0, 'rgba(255,201,104,0.32)');
    glow.addColorStop(1, 'rgba(255,201,104,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, 20, 200, 210);
    ctx.fillStyle = '#e9b34e';
    ctx.beginPath();
    ctx.arc(x + 96, 102, 9 + Math.sin(clock * 4 + x) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4634';
  }
}

function drawFarmyard(ctx, world, clock) {
  const scroll = world.distance * 7;
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#51304a');
  sky.addColorStop(0.46, '#a95457');
  sky.addColorStop(0.78, '#e58a4d');
  sky.addColorStop(1, '#f3bd57');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  drawSun(ctx, 1020, 140);
  drawCloud(ctx, 200 - (scroll * 0.06) % 1600, 112, 1.1, 0.32);
  drawCloud(ctx, 930 - (scroll * 0.04) % 1600, 82, 0.8, 0.24);

  ctx.fillStyle = '#74465a';
  ctx.beginPath();
  ctx.moveTo(-40, 402);
  ctx.quadraticCurveTo(200, 286, 460, 398);
  ctx.quadraticCurveTo(730, 268, 1320, 394);
  ctx.lineTo(1320, 520);
  ctx.lineTo(-40, 520);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#596840';
  ctx.beginPath();
  ctx.moveTo(-40, 438);
  ctx.quadraticCurveTo(300, 354, 620, 436);
  ctx.quadraticCurveTo(900, 364, 1320, 432);
  ctx.lineTo(1320, 560);
  ctx.lineTo(-40, 560);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8c7a3f';
  ctx.fillRect(0, 470, VIEW.width, 154);
  ctx.strokeStyle = 'rgba(63,75,42,0.35)';
  ctx.lineWidth = 5;
  for (let y = 492; y < 624; y += 28) {
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.lineTo(VIEW.width + 40, y + 10);
    ctx.stroke();
  }

  const barnX = 1060 - ((scroll * 0.32) % 2100);
  if (barnX > -160 && barnX < VIEW.width + 160) drawBarn(ctx, barnX, 454, 0.72);
  drawFence(ctx, scroll);

  for (let x = -((scroll * 1.15) % 168) - 168; x < VIEW.width + 180; x += 168) {
    drawCornStalk(ctx, x, 690, 1.25);
  }

  ctx.fillStyle = '#4c332b';
  ctx.fillRect(0, 618, VIEW.width, 102);
  ctx.fillStyle = '#694534';
  ctx.fillRect(0, 618, VIEW.width, 12);
  for (let i = 0; i < 34; i += 1) {
    const x = ((i * 149 + scroll * 0.7) % 1400 + 1400) % 1400;
    ctx.fillStyle = i % 2 ? '#815b3c' : '#3f2b25';
    ctx.fillRect(x, 636 + (i % 5) * 13, 16, 5);
  }
  drawFallingLeaves(ctx, clock, 17);
}

function drawKitchenTiles(ctx, scroll) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#5c3340');
  wall.addColorStop(0.55, '#a9604b');
  wall.addColorStop(1, '#d18d57');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 540);

  ctx.strokeStyle = 'rgba(255,236,194,0.13)';
  ctx.lineWidth = 2;
  const tile = 72;
  const offset = -((scroll * 0.2) % tile);
  for (let y = 90; y < 525; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = offset; x < VIEW.width + tile; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 90);
    ctx.lineTo(x, 525);
    ctx.stroke();
  }
}

function drawKitchenWindow(ctx, x) {
  ctx.fillStyle = '#452739';
  roundedRect(ctx, x - 110, 130, 220, 180, 14);
  ctx.fill();
  const view = ctx.createLinearGradient(0, 140, 0, 300);
  view.addColorStop(0, '#6d3d5a');
  view.addColorStop(1, '#ef9a55');
  ctx.fillStyle = view;
  ctx.fillRect(x - 100, 140, 200, 160);
  ctx.fillStyle = '#f3bd57';
  ctx.beginPath();
  ctx.arc(x + 52, 194, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f6dfb2';
  ctx.lineWidth = 9;
  ctx.strokeRect(x - 100, 140, 200, 160);
  ctx.beginPath();
  ctx.moveTo(x, 140);
  ctx.lineTo(x, 300);
  ctx.moveTo(x - 100, 220);
  ctx.lineTo(x + 100, 220);
  ctx.stroke();
}

function drawShelf(ctx, x, y, width, clock) {
  ctx.fillStyle = '#6d4230';
  ctx.fillRect(x, y, width, 12);
  const colors = ['#d8a24a', '#8f9c58', '#b8482f', '#f6dfb2'];
  for (let i = 0; i < Math.floor(width / 44); i += 1) {
    const jarX = x + 14 + i * 44;
    ctx.fillStyle = colors[i % colors.length];
    roundedRect(ctx, jarX, y - 40, 26, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#6d4230';
    ctx.fillRect(jarX - 3, y - 45, 32, 7);
    ctx.globalAlpha = 0.35 + Math.sin(clock * 2 + i) * 0.08;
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
    ctx.lineTo(x, 92);
    ctx.stroke();
    ctx.save();
    ctx.translate(x, 118 + Math.sin(clock * 1.6 + x) * 2);
    ctx.fillStyle = '#b87342';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f432f';
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawKitchenFloor(ctx, scroll) {
  ctx.fillStyle = '#6b3b4c';
  ctx.fillRect(0, 520, VIEW.width, 200);
  const rowHeight = 30;
  for (let row = 0; row < 7; row += 1) {
    const y = 520 + row * rowHeight;
    const size = 46 + row * 13;
    const offset = -((scroll * (0.3 + row * 0.08)) % (size * 2));
    for (let col = -2; col < VIEW.width / size + 3; col += 1) {
      ctx.fillStyle = (col + row) % 2 === 0 ? 'rgba(246,223,178,0.20)' : 'rgba(43,26,32,0.20)';
      ctx.fillRect(offset + col * size * 2, y, size, rowHeight - 3);
    }
  }
  ctx.fillStyle = '#50303d';
  ctx.fillRect(0, 616, VIEW.width, 104);
}

function drawBackOven(ctx, clock) {
  ctx.fillStyle = '#3e2932';
  roundedRect(ctx, 1080, 268, 220, 300, 22);
  ctx.fill();
  ctx.fillStyle = '#63414a';
  roundedRect(ctx, 1096, 286, 188, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#f3bd57';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(1118 + i * 44, 310, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  const heat = ctx.createRadialGradient(1190, 475, 12, 1190, 475, 130);
  heat.addColorStop(0, 'rgba(255,180,82,0.85)');
  heat.addColorStop(0.6, 'rgba(231,92,45,0.4)');
  heat.addColorStop(1, 'rgba(231,92,45,0)');
  ctx.fillStyle = heat;
  ctx.fillRect(1060, 340, 260, 250);
  ctx.fillStyle = '#2b1a20';
  roundedRect(ctx, 1114, 362, 152, 176, 12);
  ctx.fill();
  ctx.strokeStyle = '#d18d57';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,121,0.6)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    const x = 1140 + i * 40 + Math.sin(clock * 3 + i) * 6;
    ctx.moveTo(x, 500);
    ctx.quadraticCurveTo(x + 14, 450, x - 8, 402);
    ctx.stroke();
  }
}

function drawKitchen(ctx, world, clock) {
  const scroll = world.distance * 7;
  drawKitchenTiles(ctx, scroll);
  drawKitchenWindow(ctx, 330 - ((scroll * 0.08) % 900));
  drawShelf(ctx, 60, 214, 310, clock);
  drawShelf(ctx, 760, 198, 300, clock);
  drawHangingPans(ctx, scroll, clock);
  drawBackOven(ctx, clock);
  drawKitchenFloor(ctx, scroll);
  drawFallingLeaves(ctx, clock, 7);
}

function drawHayStack(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b88642';
  roundedRect(ctx, -86, -70, 172, 92, 42);
  ctx.fill();
  ctx.strokeStyle = '#7d5a30';
  ctx.lineWidth = 4;
  for (let index = -2; index <= 2; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-76, index * 16);
    ctx.quadraticCurveTo(0, index * 16 - 12, 76, index * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8a24a';
  ctx.beginPath();
  ctx.ellipse(0, -62, 72, 20, 0, 0, Math.PI * 2);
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
  ctx.fillRect(0, 0, VIEW.width, 92);
  for (let x = -30; x < VIEW.width + 60; x += 180) {
    ctx.fillStyle = '#573a35';
    ctx.fillRect(x, 82, 34, 520);
    ctx.strokeStyle = '#2b1a20';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 17, 88);
    ctx.lineTo(x + 17, 602);
    ctx.stroke();
  }
  ctx.fillStyle = '#4b3032';
  ctx.fillRect(0, 600, VIEW.width, 120);

  const beamOffset = -((scroll * 0.16) % 260);
  for (let x = beamOffset - 260; x < VIEW.width + 260; x += 260) {
    ctx.fillStyle = '#2b1a20';
    ctx.fillRect(x, 92, 26, 514);
    ctx.beginPath();
    ctx.moveTo(x - 42, 92);
    ctx.lineTo(x + 68, 92);
    ctx.lineTo(x + 26, 158);
    ctx.lineTo(x - 14, 158);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createLinearGradient(x + 26, 130, x + 26, 590);
    glow.addColorStop(0, `rgba(255,208,118,${0.18 + pulse(clock + x, 3, 0.04)})`);
    glow.addColorStop(1, 'rgba(255,208,118,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(x + 6, 130);
    ctx.lineTo(x + 48, 130);
    ctx.lineTo(x + 190, 600);
    ctx.lineTo(x - 132, 600);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3bd57';
    ctx.beginPath();
    ctx.arc(x + 27, 124, 7 + Math.sin(clock * 3 + x) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const hayOffset = -((scroll * 0.55) % 520);
  for (let x = hayOffset - 520; x < VIEW.width + 260; x += 520) {
    drawHayStack(ctx, x + 120, 592, 1.15);
    drawHayStack(ctx, x + 450, 620, 0.82);
  }

  for (let index = 0; index < 24; index += 1) {
    const x = ((index * 167 + clock * 12) % 1380 + 1380) % 1380 - 50;
    const y = ((index * 91 + clock * (18 + (index % 4) * 5)) % 640 + 640) % 640 + 20;
    ctx.globalAlpha = 0.14 + (index % 3) * 0.06;
    ctx.fillStyle = '#fff2d4';
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + (index % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawFallingLeaves(ctx, clock, 11);
}

export function drawBackdrop(ctx, world, clock) {
  const stage = stageAt(world.distance);
  if (stage.id === 'kitchen') drawKitchen(ctx, world, clock);
  else if (stage.id === 'barnyard') drawBarnyard(ctx, world, clock);
  else drawFarmyard(ctx, world, clock);
}
