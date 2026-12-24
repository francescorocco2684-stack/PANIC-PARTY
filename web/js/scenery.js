// Le ambientazioni: giardino di sera, deserto al tramonto e mondo a pixel. Le altre stanno in worlds.js.
import { WORLDS } from './worlds.js';
const SHADOW = 'rgba(11,47,42,.3)';
const oval = (c, x, y, rx, ry, color, rot = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); };

export function tree(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  oval(c, 5, 9, 36, 33, SHADOW);
  for (const [a, b, r] of [[-14, 4, 21], [14, 6, 22], [0, -10, 23]]) oval(c, a, b, r, r, '#2e8b5e');
  oval(c, -6, -14, 9, 9, '#4fab74');
  c.restore();
}
export function tent(c, x, y, r) {
  oval(c, x + 6, y + 10, r + 2, r, SHADOW);
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i % 2 ? '#ff6b5e' : '#fbf3de';
    c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, i * Math.PI / 6, (i + 1) * Math.PI / 6 + .01); c.closePath(); c.fill();
  }
  oval(c, x, y, r * .15, r * .15, '#ffc93c');
}
export function pond(c, x, y, r) {
  oval(c, x + 3, y + r * .16, r, r * .65, '#0f4334');
  oval(c, x, y, r, r * .65, '#58c7e8');
  oval(c, x - r * .27, y - r * .15, r * .4, r * .16, '#9be3f5');
  oval(c, x + r * .37, y + r * .2, r * .16, r * .1, '#4fd08a'); oval(c, x - r * .4, y + r * .24, r * .12, r * .08, '#4fd08a');
}
export function blanket(c, x, y, r) {
  c.save(); c.translate(x, y); c.rotate(-.17); c.scale(r / 50, r / 50);
  c.fillStyle = '#ff6b5e'; c.beginPath(); c.roundRect(-44, -30, 88, 60, 8); c.fill();
  c.fillStyle = 'rgba(251,243,222,.75)'; for (const a of [-26, 18]) c.fillRect(a, -30, 8, 60);
  c.fillRect(-44, -4, 88, 8);
  c.restore();
}

// ------------------------------------------------------------------ deserto
export function cactus(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  oval(c, 6, 36, 26, 8, SHADOW);
  c.lineCap = c.lineJoin = 'round';
  for (const [color, width, dx] of [['#2f7d55', 17, 0], ['#58a873', 4, -4]]) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(dx, 32); c.lineTo(dx, -34);
    c.moveTo(dx, 12); c.lineTo(-24 + dx, 12); c.lineTo(-24 + dx, -12); c.moveTo(dx, 2); c.lineTo(24 + dx, 2); c.lineTo(24 + dx, -22); c.stroke();
  }
  oval(c, 0, -43, 7, 6, '#ff5fa2'); oval(c, 24, -31, 5, 4, '#ff5fa2');
  c.restore();
}
export function pyramid(c, x, y, r) {
  oval(c, x + r * .15, y + r * .62, r * 1.1, r * .2, SHADOW);
  const tri = (color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * r, y + b * r)); c.closePath(); c.fill(); };
  tri('#e9b566', [0, -.75], [-1, .6], [.25, .6]); tri('#b97a35', [0, -.75], [.25, .6], [1, .6]);
  c.strokeStyle = 'rgba(122,58,5,.25)'; c.lineWidth = 3;
  for (const k of [.3, .55, .8]) { const h = -.75 + 1.35 * k; c.beginPath(); c.moveTo(x - k * r, y + h * r); c.lineTo(x + .25 * k * r, y + h * r); c.lineTo(x + k * r, y + h * r); c.stroke(); }
}
function palm(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  c.strokeStyle = '#7a4a24'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(4, 0, 12, -22); c.stroke();
  c.strokeStyle = '#3f9a5f'; c.lineWidth = 9;
  for (const [a, b] of [[-26, -18], [-14, -44], [14, -50], [40, -40], [46, -14]]) { c.beginPath(); c.moveTo(12, -24); c.quadraticCurveTo((12 + a) / 2, Math.min(b, -34), a, b); c.stroke(); }
  c.restore();
}
function oasis(c, x, y, r) { oval(c, x, y + r * .06, r * 1.12, r * .74, '#7fae52'); pond(c, x, y, r * .9); palm(c, x - r * .72, y - r * .3, r / 74); palm(c, x + r * .66, y - r * .25, r / 90); }
function bones(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r / 30, r / 30); c.strokeStyle = '#f5e6c8'; c.lineCap = 'round'; c.lineWidth = 5;
  oval(c, 2, 14, 30, 6, SHADOW); c.beginPath(); c.moveTo(-24, 8); c.lineTo(20, 8);
  for (const a of [-14, -3, 8]) { c.moveTo(a, 8); c.quadraticCurveTo(a + 9, -8, a - 2, -16); } c.stroke();
  oval(c, 25, 4, 9, 8, '#f5e6c8'); oval(c, 27, 2, 2.4, 2.4, '#5b2c17'); c.restore();
}
const rocks = (c, x, y, r) => { oval(c, x + 4, y + r * .5, r, r * .3, SHADOW); oval(c, x - r * .3, y + r * .1, r * .62, r * .5, '#a85f38'); oval(c, x + r * .4, y + r * .2, r * .46, r * .36, '#c47a4b'); oval(c, x - r * .42, y - r * .08, r * .26, r * .16, '#d99a6b'); };

// ------------------------------------------------------------------ pixel
const SPRITES = {
  tree: ['..ggg..', '.gGggg.', 'gGgggng', 'ggggnng', '.gnnng.', '...t...', '...t...', '..ttt..'],
  mushroom: ['..rrr..', '.rwrrr.', 'rrrrwrr', 'rwrrrrr', '.ccccc.', '.ckckc.', '..ccc..'],
  invader: ['..p...p..', '...p.p...', '..ppppp..', '.pp.p.pp.', 'ppppppppp', 'p.ppppp.p', 'p.p...p.p', '...p.p...'],
  block: ['yyyyyyy', 'yYYwYYo', 'yYwYwYo', 'yYYYwYo', 'yYYwYYo', 'yYYYYYo', 'yYYwYYo', 'ooooooo'],
  heart: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  pipe: ['nGGggggn', 'nGGggggn', '.nGgggn.', '.nGgggn.', '.nGgggn.', '.nGgggn.'],
  cloud: ['...bbb....', '.bbbbbbb..', 'bbbbbbbbbb', '.bbbbbbbb.'],
};
const PALETTE = { g: '#2fae66', G: '#7be8a8', n: '#1b7a48', t: '#b4682f', r: '#ff4f64', w: '#ffffff', c: '#ffe3b0', k: '#1b1440', p: '#5ff2ff', y: '#ffe59a', Y: '#ffc93c', o: '#c28a10', b: '#4a3aa8' };
export function sprite(c, name, x, y, size) {
  const rows = SPRITES[name], wide = Math.max(rows.length, rows[0].length), k = Math.max(1, Math.round(size / wide));
  const ox = Math.round(x - rows[0].length * k / 2), oy = Math.round(y - rows.length * k / 2);
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (PALETTE[ch]) { c.fillStyle = PALETTE[ch]; c.fillRect(ox + i * k, oy + j * k, k, k); } }));
}

// ------------------------------------------------------------------ sfondi
export function hills(c, w, h, theme = 'garden') {
  if (WORLDS[theme]) return WORLDS[theme].back(c, w, h);
  if (theme === 'pixel') {
    c.strokeStyle = 'rgba(123,104,238,.16)'; c.lineWidth = 2; c.beginPath();
    for (let x = 0; x < w; x += 48) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0; y < h; y += 48) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
    for (let i = 1; i < 60; i++) { c.fillStyle = ['#fff', '#5ff2ff', '#ff9be8'][i % 3]; const s = i % 4 ? 4 : 7; c.fillRect(i * 397 % w, i * i * 131 % h, s, s); }
    return;
  }
  const tall = [[.1, .2, .8, .12], [.95, .47, .7, .13], [.15, .78, .8, .14]], color = theme === 'desert' ? '#a9683c' : '#1b624c';
  for (const [x, y, rx, ry] of h > w ? tall : [[.17, .28, .22, .2], [.68, .36, .25, .18], [.35, .82, .26, .2], [.88, .8, .18, .2]]) oval(c, x * w, y * h, rx * w, ry * h, color);
}
// l'elemento tipico, usato attorno alle schermate
export function plantOf(c, theme, x, y, s) { WORLDS[theme] ? WORLDS[theme].plant(c, x, y, s) : theme === 'desert' ? cactus(c, x, y, s) : theme === 'pixel' ? sprite(c, 'tree', x, y, 76 * s) : tree(c, x, y, s); }

const DECOR = {
  garden: [[74, pond], [58, tent], [50, tent], [54, (c, x, y) => blanket(c, x, y, 50)]],
  desert: [[84, oasis], [78, pyramid], [56, pyramid], [50, tent], [32, bones], [30, bones]],
  pixel: [[56, (c, x, y) => sprite(c, 'block', x, y, 78)], [60, (c, x, y) => sprite(c, 'pipe', x, y, 90)], [56, (c, x, y) => sprite(c, 'invader', x, y, 90)], [48, (c, x, y) => sprite(c, 'mushroom', x, y, 72)], [48, (c, x, y) => sprite(c, 'invader', x, y, 68)], [54, (c, x, y) => sprite(c, 'cloud', x, y, 100)], [36, (c, x, y) => sprite(c, 'heart', x, y, 52)], [40, (c, x, y) => sprite(c, 'block', x, y, 58)]],
};

// Riempie lo sfondo lasciando liberi strade, caselle e il posto del dado. Sempre uguale per la stessa mappa.
export function ground(c, w, h, segments, r, spot, theme = 'garden') {
  hills(c, w, h, theme);
  const placed = [[spot[0], spot[1], 95]];
  const gap = (x, y) => Math.min(
    ...segments.map(([ax, ay, bx, by]) => {
      const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(x - ax - dx * k, y - ay - dy * k) - r * 1.25;
    }), ...placed.map(([px, py, pr]) => Math.hypot(x - px, y - py) - pr));
  let seed = 11;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const put = (size, draw, tries = 240) => {
    for (let i = 0; i < tries; i++) {
      const x = size + random() * (w - size * 2), y = 110 + size + random() * (h - 120 - size * 2);
      if (gap(x, y) > size) { placed.push([x, y, size + 8]); draw(x, y); return; }
    }
  };
  for (const [size, draw] of WORLDS[theme]?.decor || DECOR[theme]) put(size, (x, y) => draw(c, x, y, size));
  for (let i = 0; i < 26; i++) {
    const s = .6 + random() * .55, world = WORLDS[theme], stone = (world || theme === 'desert') && i % 3 === 2;
    put(40 * s, (x, y) => stone ? (world?.stone || rocks)(c, x, y, 34 * s) : plantOf(c, theme, x, y, s * (world || theme === 'desert' ? .85 : 1)), 60);
  }
}

// il punto libero più comodo, vicino al centro, dove far rotolare il dado
export function freeSpot(points, w, h) {
  let best = [w / 2, h / 2], score = -Infinity;
  for (let x = w * .2; x <= w * .8; x += 20) for (let y = h * .25; y <= h * .8; y += 20) {
    const clear = Math.min(...points.map(([a, b]) => Math.hypot(a - x, b - y)));
    const value = Math.min(clear, 170) - Math.hypot(x - w / 2, y - h / 2) * .12;
    if (value > score) { score = value; best = [x, y]; }
  }
  return best;
}

// filo di lucine lungo il bordo alto
export function lights(c, w, spans, drop) {
  const colors = ['#ffc93c', '#ff6b5e', '#4db8ff', '#4fd08a', '#9d7bff'], seg = w / spans;
  let n = 0;
  for (let i = 0; i < spans; i++) {
    c.strokeStyle = '#0b2f2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(i * seg, -4); c.quadraticCurveTo((i + .5) * seg, drop * 2 - 4, (i + 1) * seg, -4); c.stroke();
    for (const k of [.15, .38, .62, .85]) {
      const x = (i + k) * seg, y = -4 + 4 * drop * k * (1 - k);
      c.fillStyle = '#0b2f2a'; c.fillRect(x - 4, y - 2, 8, 8);
      oval(c, x, y + 15, 9, 12, colors[n++ % 5]);
    }
  }
}
