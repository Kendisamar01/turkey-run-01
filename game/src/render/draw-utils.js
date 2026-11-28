import { HUES } from '../config.js';

export function font(size, bold) {
  return `${bold ? '700 ' : ''}${size}px "Trebuchet MS", Verdana, sans-serif`;
}

export function roundRect(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke, radius) {
  roundRect(ctx, x, y, w, h, radius || 12);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function label(ctx, value, x, y, size, color, align, bold) {
  ctx.font = font(size, bold);
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || HUES.cream;
  ctx.fillText(value, x, y);
}

export function glowLabel(ctx, value, x, y, size, color, align, blur) {
  ctx.save();
  ctx.shadowColor = color || HUES.gold;
  ctx.shadowBlur = blur || 16;
  label(ctx, value, x, y, size, color || HUES.cream, align, true);
  ctx.restore();
}

export function circle(ctx, x, y, radius, fill, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width || 2;
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill, stroke, width) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width || 2;
    ctx.stroke();
  }
}

export function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width || 2;
  ctx.stroke();
}

export function star(ctx, x, y, radius, points, fill, rotation) {
  ctx.beginPath();
  const count = points || 5;
  for (let i = 0; i < count * 2; i += 1) {
    const angle = (i * Math.PI) / count + (rotation || 0) - Math.PI / 2;
    const distance = i % 2 === 0 ? radius : radius * 0.46;
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function leaf(ctx, x, y, size, rotation, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.64, size, 0);
  ctx.quadraticCurveTo(0, size * 0.64, -size, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

export function meterBar(ctx, x, y, w, h, value, fill, track) {
  panel(ctx, x, y, w, h, track || 'rgba(20,13,20,0.62)', 'rgba(255,243,214,0.24)', h / 2);
  const span = Math.max(0, Math.min(1, value)) * (w - 6);
  if (span > 2) {
    roundRect(ctx, x + 3, y + 3, span, h - 6, (h - 6) / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function featherShape(ctx, size, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.72, -size * 0.32, 0, size);
  ctx.quadraticCurveTo(-size * 0.72, -size * 0.32, 0, -size);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
