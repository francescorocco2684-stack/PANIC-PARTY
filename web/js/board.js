// Disegno del tabellone, usato dalla TV, dalla mini-mappa del telefono e dalle miniature.
import { drawIcon } from './icons.js';

export const SQUARES = {
  empty: ['#fbf3de', '#c9b58b'], coins: ['#ffc93c', '#c28a10'], damage: ['#ff6b5e', '#b53a30'], item: ['#9d7bff', '#6445c7'],
  heal: ['#4fd08a', '#23895a'], event: ['#4db8ff', '#1f7abb'], duel: ['#ff9a3d', '#bf6412'],
  plant: ['#c3e65a', '#7d9a26'], cannon: ['#6d7a96', '#3b455d'], glitch: ['#f04fd0', '#96197f'],
  treasure: ['#f3cd86', '#a8752c'], door: ['#a4673c', '#643717'], gate: ['#c9c3dc', '#5d5478'], slide: ['#c4f0fd', '#5fb2cf'], crater: ['#6b3f3a', '#2c1414'], blackhole: ['#37288a', '#150d40'],
};
const ROAD = { garden: ['#e7d3a3', '#8c7440'], desert: ['#f3d9a4', '#a5682f'], pixel: ['#5b48c9', '#c9c0ff'],
  pirates: ['#f0d79c', '#a5783a'], castle: ['#8d86a6', '#352c4d'], glacier: ['#e6f6fd', '#5a9cc0'], volcano: ['#8f6a5f', '#331614'], space: ['#4757b8', '#c3ceff'] };

// le caselle di una mappa con quelle speciali dell'ambientazione (per le miniature)
export const themed = (map, theme) => map.squares.map(s => map.special.includes(s.id) ? { ...s, type: theme.square } : theme.extra && map.extra.includes(s.id) ? { ...s, type: theme.extra.square } : s);

// Trasformazione che fa stare tutta la mappa nel rettangolo dato; con `stretch` lo riempie,
// allontanando le caselle senza deformarle.
export function fitBoard(board, x, y, w, h, stretch = false) {
  const xs = board.map(s => s.x), ys = board.map(s => s.y);
  let near = Infinity;
  for (const a of board) for (const b of board) if (a.id < b.id) near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y));
  const pad = near * .5;
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
  const bw = Math.max(...xs) + pad - x0, bh = Math.max(...ys) + pad - y0;
  const k = Math.min(w / bw, h / bh);
  const kx = stretch ? w / bw : k, ky = stretch ? h / bh : k;
  const ox = x + (w - bw * kx) / 2, oy = y + (h - bh * ky) / 2;
  const points = board.map(s => [ox + (s.x - x0) * kx, oy + (s.y - y0) * ky]);
  return { points, r: near * k * .39 };
}

export function segments(board, view) {
  return board.flatMap(s => s.next.map(n => [...view.points[s.id], ...view.points[n]]));
}

export function drawBoard(c, board, view, theme = 'garden') {
  const [road, arrow] = ROAD[theme], pixel = theme === 'pixel';
  const tile = (x, y, r) => { c.beginPath(); pixel ? c.rect(x - r * .92, y - r * .92, r * 1.84, r * 1.84) : c.arc(x, y, r, 0, 7); c.fill(); };
  const { points: p, r } = view, roads = segments(board, view);
  c.lineCap = c.lineJoin = 'round';
  // un solo tracciato, così le ombre trasparenti non si sommano agli incroci
  for (const [color, dy, width] of [['rgba(11,47,42,.35)', r * .22, r * .95], [road, 0, r * .8]]) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath();
    for (const [ax, ay, bx, by] of roads) { c.moveTo(ax, ay + dy); c.lineTo(bx, by + dy); }
    c.stroke();
  }
  // frecce del verso di marcia
  c.strokeStyle = arrow; c.lineWidth = Math.max(1.5, r * .12);
  for (const [ax, ay, bx, by] of roads) {
    c.save(); c.translate((ax + bx) / 2, (ay + by) / 2); c.rotate(Math.atan2(by - ay, bx - ax));
    c.beginPath(); c.moveTo(-r * .12, -r * .18); c.lineTo(r * .12, 0); c.lineTo(-r * .12, r * .18); c.stroke();
    c.restore();
  }
  for (const s of board) {
    const [x, y] = p[s.id], [face, edge] = SQUARES[s.type] || SQUARES.empty;
    c.fillStyle = edge; tile(x, y + r * .2, r);
    c.fillStyle = face; tile(x, y, r);
    if (s.id === 0) drawIcon(c, 'sq_start', x, y, r * 1.3);
    else if (s.type !== 'empty') drawIcon(c, 'sq_' + s.type, x, y, r * 1.25);
  }
}

// miniatura per scegliere la mappa
export function thumbnail(squares, w, h) {
  const el = document.createElement('canvas');
  el.width = w * 2; el.height = h * 2; el.style.width = w + 'px'; el.style.height = h + 'px'; el.className = 'thumb';
  const c = el.getContext('2d');
  c.scale(2, 2);
  const { points } = fitBoard(squares, 8, 8, w - 16, h - 16, true);
  c.strokeStyle = '#e7d3a3'; c.lineWidth = w / 59; c.lineCap = 'round'; c.beginPath();
  for (const s of squares) for (const n of s.next) { c.moveTo(...points[s.id]); c.lineTo(...points[n]); }
  c.stroke();
  for (const s of squares) { c.fillStyle = SQUARES[s.type][0]; c.beginPath(); c.arc(...points[s.id], w / 45, 0, 7); c.fill(); }
  return el;
}

export function drawChest(c, x, y, s) {
  const k = s / 50, rect = (color, a, b, w, h, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(a, b, w, h, r); c.fill(); };
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(11,47,42,.35)'; c.beginPath(); c.ellipse(0, 26, 34, 8, 0, 0, 7); c.fill();
  rect('#b4682f', -29, -6, 58, 32, 6);
  rect('#d9853f', -29, -28, 58, 24, [18, 18, 0, 0]);
  rect('#ffc93c', -29, -7, 58, 6); rect('#ffc93c', -20, -28, 7, 54); rect('#ffc93c', 13, -28, 7, 54);
  rect('#ffe59a', -8, -11, 16, 17, 4);
  c.fillStyle = '#7a3a05'; c.beginPath(); c.arc(0, -3, 3.2, 0, 7); c.fill();
  c.restore();
}

// il cancello di traverso sulla strada `road`; `down` da 0 (alzato) a 1 (chiuso)
export function drawGate(c, view, [from, to], down = 1) {
  const [a, b] = [view.points[from], view.points[to]], r = view.r;
  portcullis(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r * .25, r * 1.75, down);
}
export function portcullis(c, x, y, w, down) {
  const k = w / 60, bar = (color, a, b, l, h) => { c.fillStyle = color; c.fillRect(a, b, l, h); };
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(11,8,30,.45)'; c.beginPath(); c.ellipse(0, 34, 42, 9, 0, 0, 7); c.fill();
  c.save(); c.beginPath(); c.rect(-30, -34, 60, 74); c.clip(); c.translate(0, (down - 1) * 70);
  for (let i = -24; i <= 24; i += 12) { bar('#241c38', i - 4, -34, 8, 62); bar('#aeb6cc', i - 2.5, -34, 5, 62); c.fillStyle = '#e8ecf7'; c.beginPath(); c.moveTo(i - 5, 27); c.lineTo(i + 5, 27); c.lineTo(i, 39); c.fill(); }
  for (const j of [-20, 0, 18]) { bar('#241c38', -30, j - 4, 60, 8); bar('#8f98b3', -30, j - 2.5, 60, 5); }
  c.restore();
  for (const s of [-1, 1]) { c.fillStyle = '#3b3152'; c.beginPath(); c.roundRect(s * 35 - 9, -42, 18, 80, 4); c.fill(); c.fillStyle = '#a79fc4'; c.beginPath(); c.roundRect(s * 35 - 6, -39, 12, 72, 3); c.fill(); }
  c.fillStyle = '#3b3152'; c.beginPath(); c.roundRect(-46, -50, 92, 20, 5); c.fill(); c.fillStyle = '#c9c3dc'; c.beginPath(); c.roundRect(-43, -47, 86, 13, 4); c.fill();
  c.restore();
}

export function drawTrap(c, x, y, s) { drawIcon(c, 'trap', x, y, s * 1.35); }
