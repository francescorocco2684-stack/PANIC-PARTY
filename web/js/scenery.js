// Il giardino di sera: alberi, tendoni, laghetto e lucine.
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
export function hills(c, w, h) {
  const tall = [[.1, .2, .8, .12], [.95, .47, .7, .13], [.15, .78, .8, .14]];
  for (const [x, y, rx, ry] of h > w ? tall : [[.17, .28, .22, .2], [.68, .36, .25, .18], [.35, .82, .26, .2], [.88, .8, .18, .2]]) oval(c, x * w, y * h, rx * w, ry * h, '#1b624c');
}

// Riempie il prato lasciando liberi strade, caselle e il posto del dado. Sempre uguale per la stessa mappa.
export function garden(c, w, h, segments, r, spot) {
  hills(c, w, h);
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
  put(74, (x, y) => pond(c, x, y, 74)); put(58, (x, y) => tent(c, x, y, 58)); put(50, (x, y) => tent(c, x, y, 50)); put(54, (x, y) => blanket(c, x, y, 50));
  for (let i = 0; i < 26; i++) { const s = .6 + random() * .55; put(40 * s, (x, y) => tree(c, x, y, s), 60); }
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
