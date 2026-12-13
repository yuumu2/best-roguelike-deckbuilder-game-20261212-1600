export const DARK = '#281f24', PAPER = '#f1e6cf', LIGHT = '#fff3d7', MUTED = '#65544d';
export const DISPLAY = 'Georgia, serif', MONO = '"Courier New", monospace';

export function print(ctx, x, y, text, size = 15, color = DARK, options = {}) {
  ctx.fillStyle = color;
  ctx.font = (options.weight || 'bold') + ' ' + size + 'px ' + (options.face || MONO);
  ctx.textAlign = options.align || 'left';
  ctx.fillText(text, x, y);
}
export function line(ctx, x, y, x2, y2, color = DARK, weight = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
export function box(ctx, x, y, w, h, fill, border = DARK) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  }
}
export function raisedBox(ctx, x, y, w, h, fill, border = DARK) {
  ctx.save();
  ctx.shadowColor = '#281f2440';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;
  box(ctx, x, y, w, h, fill, null);
  ctx.restore();
  box(ctx, x, y, w, h, null, border);
}
export function button(ui, x, y, w, h, label, action, disabled = false) {
  const over = !disabled && ui.mouse.x >= x && ui.mouse.x < x + w && ui.mouse.y >= y && ui.mouse.y < y + h;
  box(ui.ctx, x, y, w, h, disabled ? '#cabbab' : over ? '#9b3150' : DARK);
  print(ui.ctx, x + w / 2, y + h / 2 + 5, label, 14, LIGHT, { align: 'center' });
  if (!disabled) hit(ui, x, y, w, h, action);
}
export function hit(ui, x, y, w, h, action) {
  ui.hits.push({ x, y, w, h, action });
}
export function wrap(ctx, x, y, text, width, size = 16, color = DARK) {
  let row = '';
  for (const word of text.split(' ')) {
    ctx.font = 'bold ' + size + 'px ' + MONO;
    if (row && ctx.measureText(row + ' ' + word).width > width) {
      print(ctx, x, y, row, size, color);
      y += size + 5;
      row = '';
    }
    row += (row ? ' ' : '') + word;
  }
  if (row) print(ctx, x, y, row, size, color);
}
let stock;
export function paper(ctx) {
  if (!stock) {
    stock = document.createElement('canvas');
    stock.width = 1280;
    stock.height = 720;
    const ink = stock.getContext('2d');
    const gradient = ink.createLinearGradient(0, 0, 1280, 720);
    gradient.addColorStop(0, '#faf0db');
    gradient.addColorStop(.55, PAPER);
    gradient.addColorStop(1, '#e5d3b4');
    box(ink, 0, 0, 1280, 720, gradient, null);
    let seed = 27;
    for (let i = 0; i < 45000; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      ink.fillStyle = i % 2 ? '#633f2215' : '#ffffff55';
      ink.fillRect(seed % 1280, (seed >>> 12) % 720, i % 7 ? 1 : 3, 1);
    }
    box(ink, 17, 15, 1246, 690, null, '#776052');
    box(ink, 22, 20, 1236, 680, null, '#ab9176');
  }
  ctx.drawImage(stock, 0, 0);
}
export function rosette(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.ellipse(radius * .28, 0, radius * .72, radius * .25, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
