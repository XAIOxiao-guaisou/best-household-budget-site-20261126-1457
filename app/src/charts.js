// Canvas charts, drawn by hand from the household's figures: a donut of spending
// by category and a six-month bar chart. No library, no network — just canvas.

import { money0, monthShort, plain } from './format.js';

function setupCanvas(canvas, cssW, cssH) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return ctx;
}

/** Donut of spending by category. `items` are { name, cents, color }, biggest first. */
export function drawDonut(canvas, items) {
  const total = items.reduce((s, i) => s + i.cents, 0);
  const w = 240;
  const h = 240;
  const ctx = setupCanvas(canvas, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = 96;
  const inner = 62;
  if (total <= 0) {
    ctx.fillStyle = '#e8dcc8';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  let a = -Math.PI / 2;
  for (const item of items) {
    const sweep = (item.cents / total) * Math.PI * 2;
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath();
    ctx.fill();
    a += sweep;
  }
  // Inner hole, then the total in the middle.
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = '700 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(money0(total), cx, cy - 10);
  ctx.fillStyle = '#7a6f63';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 16);
}

/** Six months of spending and income as grouped bars: a wide bar for what went
 *  out, a thin rust bar beside it for what came in. */
export function drawMonthBars(canvas, series) {
  const w = 560;
  const h = 200;
  const ctx = setupCanvas(canvas, w, h);
  const padL = 8;
  const padR = 8;
  const padT = 26;
  const padB = 26;
  const max = Math.max(...series.map((s) => Math.max(s.spent, s.income)), 1);
  const bw = (w - padL - padR) / series.length;
  const spentW = 34;
  const incomeW = 13;
  const gap = 5;
  const groupW = spentW + gap + incomeW;
  series.forEach((s, i) => {
    const x0 = padL + i * bw + (bw - groupW) / 2;
    const base = h - padB;
    const spentH = ((h - padT - padB) * s.spent) / max;
    const incomeH = ((h - padT - padB) * s.income) / max;
    ctx.fillStyle = i === series.length - 1 ? '#c96f4a' : '#6b8f71';
    ctx.fillRect(x0, base - spentH, spentW, spentH);
    ctx.fillStyle = '#b4552d';
    ctx.fillRect(x0 + spentW + gap, base - incomeH, incomeW, incomeH);
    ctx.fillStyle = '#2b2118';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`$${plain(s.spent)}`, x0 + spentW / 2, padT - 8);
    ctx.fillStyle = '#7a6f63';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText(monthShort(s.month), x0 + groupW / 2, h - 8);
  });
}
