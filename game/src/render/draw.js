export function traceRound(ctx, x, y, width, height, radius) {
  const edge = Math.max(0, Math.min(radius, Math.abs(width) / 2, Math.abs(height) / 2));
  ctx.beginPath();
  ctx.moveTo(x + edge, y);
  ctx.lineTo(x + width - edge, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + edge);
  ctx.lineTo(x + width, y + height - edge);
  ctx.quadraticCurveTo(x + width, y + height, x + width - edge, y + height);
  ctx.lineTo(x + edge, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - edge);
  ctx.lineTo(x, y + edge);
  ctx.quadraticCurveTo(x, y, x + edge, y);
  ctx.closePath();
}

export function plate(ctx, x, y, width, height, radius, fill, outline, thickness) {
  traceRound(ctx, x, y, width, height, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = thickness || 2;
    ctx.stroke();
  }
}

export function polyline(ctx, points, color, width) {
  ctx.beginPath();
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    if (index === 0) ctx.moveTo(point[0], point[1]);
    else ctx.lineTo(point[0], point[1]);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width || 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function polygon(ctx, points, fill, outline, thickness) {
  ctx.beginPath();
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    if (index === 0) ctx.moveTo(point[0], point[1]);
    else ctx.lineTo(point[0], point[1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = thickness || 2;
    ctx.stroke();
  }
}

export function label(ctx, value, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = `${weight || 700} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
  ctx.restore();
}

export function bloom(ctx, x, y, radius, color, opacity) {
  const wash = ctx.createRadialGradient(x, y, 0, x, y, radius);
  wash.addColorStop(0, color);
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = opacity === undefined ? 0.4 : opacity;
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function star(ctx, x, y, radius, color, points) {
  const arms = points || 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let index = 0; index < arms * 2; index += 1) {
    const angle = Math.PI * index / arms;
    const reach = index % 2 === 0 ? radius : radius * 0.28;
    const px = Math.cos(angle) * reach;
    const py = Math.sin(angle) * reach;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(-size * 0.2, -size * 0.9, size, 0);
  ctx.quadraticCurveTo(-size * 0.2, size * 0.8, -size, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(62,30,22,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-size * 0.8, 0);
  ctx.lineTo(size * 0.8, 0);
  ctx.stroke();
  ctx.restore();
}

export function fillBar(ctx, x, y, width, height, share, fill, track) {
  const amount = Math.max(0, Math.min(1, share));
  plate(ctx, x, y, width, height, height / 2, track || 'rgba(21,12,18,0.72)', 'rgba(255,235,200,0.18)', 1);
  const span = Math.max(height, (width - 2) * amount);
  if (span > height) plate(ctx, x + 1, y + 1, span - 2, height - 2, (height - 2) / 2, fill, null, 0);
}

export function dot(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function oval(ctx, x, y, rx, ry, color, angle) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle || 0, 0, Math.PI * 2);
  ctx.fill();
}
