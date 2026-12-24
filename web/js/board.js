// Disegno del tabellone, usato dalla TV, dalla mini-mappa del telefono e dalle miniature.
import { drawIcon } from './icons.js';

export const SQUARES = {
  empty: ['#fbf3de', '#c9b58b'], coins: ['#ffc93c', '#c28a10'], damage: ['#ff6b5e', '#b53a30'], item: ['#9d7bff', '#6445c7'],
  heal: ['#4fd08a', '#23895a'], event: ['#4db8ff', '#1f7abb'], duel: ['#ff9a3d', '#bf6412'],
  plant: ['#c3e65a', '#7d9a26'], cannon: ['#6d7a96', '#3b455d'], glitch: ['#f04fd0', '#96197f'],
  treasure: ['#f3cd86', '#a8752c'], door: ['#a4673c', '#643717'], slide: ['#c4f0fd', '#5fb2cf'], crater: ['#6b3f3a', '#2c1414'], blackhole: ['#37288a', '#150d40'],
};
const ROAD = { garden: ['#e7d3a3', '#8c7440'], desert: ['#f3d9a4', '#a5682f'], pixel: ['#5b48c9', '#c9c0ff'],
  pirates: ['#f0d79c', '#a5783a'], castle: ['#8d86a6', '#352c4d'], glacier: ['#e6f6fd', '#5a9cc0'], volcano: ['#8f6a5f', '#331614'], space: ['#4757b8', '#c3ceff'] };

// le caselle di una mappa con quelle speciali dell'ambientazione (per le miniature)
export const themed = (map, square) => map.squares.map(s => map.special.includes(s.id) ? { ...s, type: square } : s);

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

export function drawTrap(c, x, y, s) { drawIcon(c, 'trap', x, y, s * 1.35); }
