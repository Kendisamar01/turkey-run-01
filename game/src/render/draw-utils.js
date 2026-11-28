export function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function pill(ctx, x, y, w, h, fill, border, radius) {
  rounded(ctx, x, y, w, h, radius === undefined ? h / 2 : radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = border;
    ctx.stroke();
  }
}

export function text(ctx, value, x, y, size, color, align, weight) {
  ctx.font = `${weight || 700} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y);
}

export function label(ctx, value, x, y, size, color, align, outline) {
  ctx.lineJoin = 'round';
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(4, size * 0.22);
  ctx.strokeStyle = outline || 'rgba(39, 24, 32, 0.76)';
  ctx.strokeText(String(value), x, y);
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y);
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation || 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function star(ctx, x, y, points, outer, inner, fill, rotation) {
  ctx.beginPath();
  for (let index = 0; index < points * 2; index += 1) {
    const radius = index % 2 ? inner : outer;
    const angle = (index / (points * 2)) * Math.PI * 2 + (rotation || 0);
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.7, size, 0);
  ctx.quadraticCurveTo(0, size * 0.7, -size, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function sparkle(ctx, x, y, size, color, clock) {
  const pulse = 0.7 + Math.sin(clock * 4 + x) * 0.3;
  star(ctx, x, y, 4, size * pulse, size * 0.22, color, clock * 0.4);
}

export function chevron(ctx, x, y, width, height, fill) {
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y + height);
  ctx.lineTo(x, y);
  ctx.lineTo(x + width / 2, y + height);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function meter(ctx, x, y, w, h, amount, back, fill, glow) {
  rounded(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const span = Math.max(0, Math.min(1, amount)) * w;
  if (span > 1) {
    rounded(ctx, x, y, span, h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (glow) {
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

export function button(ctx, rect, title, accent, hot, size) {
  rounded(ctx, rect.x, rect.y + 6, rect.w, rect.h, 22);
  ctx.fillStyle = 'rgba(39, 24, 32, 0.42)';
  ctx.fill();
  rounded(ctx, rect.x, rect.y, rect.w, rect.h, 22);
  ctx.fillStyle = hot ? accent : 'rgba(255, 243, 216, 0.96)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  ctx.stroke();
  label(ctx, title, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, size || 28,
    hot ? '#271820' : accent, 'center');
}

export function panel(ctx, x, y, w, h, fill, border) {
  rounded(ctx, x + 6, y + 8, w, h, 28);
  ctx.fillStyle = 'rgba(39, 24, 32, 0.24)';
  ctx.fill();
  rounded(ctx, x, y, w, h, 28);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = border;
    ctx.stroke();
  }
}
