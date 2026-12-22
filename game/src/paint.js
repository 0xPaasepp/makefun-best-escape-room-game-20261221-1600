// paint.js — small canvas helpers every other module draws with:
// rounded shapes, vertical gradients, soft shadows and labelled text.

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, style) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = style;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, style, width = 2) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

export function rgrad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

export function ellipse(ctx, x, y, rx, ry, style) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = style;
  ctx.fill();
}

export function circle(ctx, x, y, r, style) {
  ellipse(ctx, x, y, r, r, style);
}

export function line(ctx, x0, y0, x1, y1, style, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function poly(ctx, points, style) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = style;
  ctx.fill();
}

export function text(ctx, str, x, y, size, style, align = 'left', weight = 600, font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = style;
  ctx.fillText(str, x, y);
}

export function shadowText(ctx, str, x, y, size, style, align = 'left', weight = 700) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.75)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  text(ctx, str, x, y, size, style, align, weight);
  ctx.restore();
}

export function glow(ctx, x, y, r, colour) {
  ellipse(ctx, x, y, r, r, rgrad(ctx, x, y, 0, r, [[0, colour], [1, 'rgba(0,0,0,0)']]));
}

export function woodPanel(ctx, x, y, w, h, base, dark, light) {
  fillRR(ctx, x, y, w, h, 6, vgrad(ctx, y, y + h, [[0, light], [0.5, base], [1, dark]]));
  ctx.save();
  rr(ctx, x, y, w, h, 6);
  ctx.clip();
  ctx.globalAlpha = 0.16;
  for (let i = 0; i < 7; i++) {
    const gy = y + (h / 7) * i + ((i * 37) % 11);
    line(ctx, x + 4, gy, x + w - 4, gy + ((i * 13) % 7) - 3, dark, 2);
  }
  ctx.restore();
  strokeRR(ctx, x, y, w, h, 6, 'rgba(0,0,0,.45)', 2);
}

export function brassPlate(ctx, x, y, w, h, label) {
  fillRR(ctx, x, y, w, h, 5, vgrad(ctx, y, y + h, [[0, '#e8c877'], [0.5, '#b98f3e'], [1, '#8a6524']]));
  strokeRR(ctx, x, y, w, h, 5, 'rgba(60,40,8,.8)', 2);
  if (label) text(ctx, label, x + w / 2, y + h / 2 + 1, Math.min(15, h * 0.52), '#3d2a08', 'center', 700);
}
