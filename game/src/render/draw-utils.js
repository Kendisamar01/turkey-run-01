export function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function panel(ctx, x, y, width, height, fill, stroke, radius) {
  roundedRect(ctx, x, y, width, height, radius === undefined ? 14 : radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function label(ctx, value, x, y, size, color, weight, align, family) {
  ctx.font = `${weight || 700} ${size}px ${family || 'Trebuchet MS, Verdana, sans-serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.62, size, 0);
  ctx.quadraticCurveTo(0, size * 0.62, -size, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 26, 32, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();
  ctx.restore();
}

export function featherIcon(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.45);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.38, size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43, 26, 32, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.9);
  ctx.lineTo(0, size * 0.95);
  ctx.stroke();
  ctx.restore();
}

export function shieldIcon(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.9, -size * 0.7, size * 0.9, 0);
  ctx.quadraticCurveTo(size * 0.7, size * 0.72, 0, size);
  ctx.quadraticCurveTo(-size * 0.7, size * 0.72, -size * 0.9, 0);
  ctx.quadraticCurveTo(-size * 0.9, -size * 0.7, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function keyCap(ctx, x, y, width, text) {
  panel(ctx, x, y, width, 32, 'rgba(255, 242, 212, 0.95)', '#6b3b4c', 7);
  label(ctx, text, x + width / 2, y + 16, 15, '#41243a', 800, 'center');
}

export function hitButton(rect, pointer) {
  return pointer.x >= rect.x && pointer.x <= rect.x + rect.w && pointer.y >= rect.y && pointer.y <= rect.y + rect.h;
}
