// Le schermate Game Over delle ambientazioni aggiunte dopo (le prime tre stanno in gameover.js).
import { drawAnimal } from './animals.js';
import { asteroid, bat, fin, grave, pine, planet, ship, stars, tower, volcano } from './worlds.js';

const TAU = Math.PI * 2, clamp = k => Math.max(0, Math.min(1, k)), ease = k => 1 - (1 - clamp(k)) ** 3;
const rnd = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;
const sky = (c, W, H, ...stops) => { const g = c.createLinearGradient(0, 0, 0, H); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const oval = (c, x, y, rx, ry, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
const wave = (c, W, H, y, high, t, color) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * W, y + Math.sin(i * .9 + t) * high); c.lineTo(W, H); c.fill(); };

export const SCENES = {
  // giù dalla passerella: arriva lo squalo
  pirates(c, W, H, t, p, u) {
    sky(c, W, H, '#13394f', '#e58a5a', '#ffcf8a'); oval(c, W * .76, H * .42, u * 12, u * 12, '#ffe9b8');
    ship(c, W * .1, H * .56, u * 34);
    c.fillStyle = '#8a5a2c'; c.fillRect(W * .1, H * .56, W * .24, u * 2.4);
    const sea = H * .7, k = clamp((t - .35) / .75), x = W * (.3 + .2 * k), y = H * (.45 + .9 * k * k - .35 * k), gone = y > sea + u * 14;
    if (!gone) { c.save(); c.translate(x, y); c.rotate(k * 2.6); drawAnimal(c, p.animal, 0, 0, u * 30, p.color); c.restore(); }
    wave(c, W, H, sea, u * 1.6, t * 2.2, '#1a7f9b');
    const s = clamp((t - 1) / .8);
    if (s > 0 && s < 1) for (let i = 0; i < 18; i++) { const a = -Math.PI * (.15 + .7 * rnd(i)), d = u * (14 + 26 * rnd(i + 9)) * s; oval(c, W * .5 + Math.cos(a) * d, sea + Math.sin(a) * d + s * s * u * 26, u * 1.8 * (1 - s * .5), u * 1.8 * (1 - s * .5), '#d5f3fb'); }
    // le bolle e le pinne che girano intorno
    if (t > 1.4) for (let i = 0; i < 2; i++) { const a = t * 1.9 + i * Math.PI; fin(c, W / 2 + Math.cos(a) * u * 34, sea + u * 5 + Math.sin(a) * u * 4, u * 9 * ease((t - 1.4) / .5)); }
    for (let i = 0; i < 9; i++) { const b = (t * .8 + rnd(i)) % 1; if (t > 1.3) oval(c, W / 2 + (rnd(i + 4) - .5) * u * 16, sea + u * 10 - b * u * 8, u * (1 + rnd(i)), u * (1 + rnd(i)), `rgba(230,250,255,${.8 - b * .7})`); }
    wave(c, W, H, sea + u * 9, u * 1.8, -t * 2.6 + 2, '#126c86');
  },
  // l'animaletto diventa un fantasma ed esce dalla tomba
  castle(c, W, H, t, p, u) {
    sky(c, W, H, '#150e29', '#3a2f5a', '#584a7d'); oval(c, W * .8, H * .22, u * 13, u * 13, '#f7edc8'); oval(c, W * .775, H * .2, u * 2.6, u * 2.2, '#e3d5a4'); oval(c, W * .825, H * .25, u * 1.8, u * 1.6, '#e3d5a4');
    tower(c, W * .12, H * .58, u * 32);
    c.fillStyle = '#2b2244'; c.beginPath(); c.ellipse(W / 2, H * 1.03, W * .8, H * .34, 0, 0, TAU); c.fill();
    for (const [x, y, s] of [[.27, .77, 8], [.74, .76, 9], [.88, .82, 11]]) grave(c, W * x, H * y, u * s);
    const drop = ease(t / .5), up = clamp((t - .75) / 2.2);
    grave(c, W / 2, H * (.78 - (1 - drop) * .9), u * 22);
    if (up > 0) {
      c.save(); c.globalAlpha = .9 * clamp(up * 4); const x = W / 2 + Math.sin(t * 2.4) * u * 7, y = H * (.76 - .2 * ease(up)), s = u * 15;
      c.shadowColor = '#bfe8ff'; c.shadowBlur = u * 5; c.fillStyle = '#eef3ff'; c.beginPath(); c.moveTo(x - s, y + s * 1.25); c.lineTo(x - s, y); c.arc(x, y, s, Math.PI, 0); c.lineTo(x + s, y + s * 1.25);
      for (let i = 0; i < 6; i++) c.lineTo(x + s - (i + .5) * s / 3, y + s * (i % 2 ? 1.3 : 1) + Math.sin(t * 7 + i) * s * .05); c.fill(); c.shadowBlur = 0;
      drawAnimal(c, p.animal, x, y, s * 1.65, p.color); c.restore();
    }
    for (let i = 0; i < 7; i++) { const k = (t * (.16 + rnd(i) * .1) + rnd(i + 3)) % 1.2 - .1; bat(c, W * (i % 2 ? k : 1 - k), H * (.12 + rnd(i + 8) * .36) + Math.sin(t * 5 + i) * u * 3, u * (4 + rnd(i) * 3)); }
    for (let i = 0; i < 6; i++) { const x = ((rnd(i) + t * .05 * (i % 2 ? 1 : -1)) % 1 + 1) % 1; oval(c, x * W, H * (.86 + rnd(i + 2) * .1), W * .24, H * .035, 'rgba(190,180,225,.16)'); }
  },
  // chiuso in un blocco di ghiaccio, nella bufera
  glacier(c, W, H, t, p, u) {
    sky(c, W, H, '#1c4a69', '#5aa3c9', '#cdeefa');
    for (const [x, y, s] of [[.08, .68, .5], [.2, .72, .34], [.92, .68, .5], [.8, .73, .32]]) pine(c, W * x, H * y, u * s);
    c.fillStyle = '#eaf7fd'; c.beginPath(); c.ellipse(W / 2, H * 1.02, W * .8, H * .29, 0, 0, TAU); c.fill();
    const grow = ease((t - .3) / .9), shake = (1 - grow) * Math.sin(t * 50) * u * .9, x = W / 2 + shake, y = H * .61, s = u * 21;
    drawAnimal(c, p.animal, x, y, u * 30, p.color);
    // il ghiaccio sale dai piedi
    c.save(); c.beginPath(); c.rect(x - s * 1.4, y + s * 1.15 - s * 2.6 * grow, s * 2.8, s * 2.7); c.clip();
    const face = (color, ...q) => { c.fillStyle = color; c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); c.closePath(); c.fill(); };
    face('rgba(150,222,246,.55)', [-1, -.95], [1, -.95], [1, 1.1], [-1, 1.1]); face('rgba(226,248,255,.8)', [-1, -.95], [-.72, -1.25], [1.28, -1.25], [1, -.95]); face('rgba(94,180,216,.7)', [1, -.95], [1.28, -1.25], [1.28, .8], [1, 1.1]);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = u * 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * .78, y - s * .6); c.lineTo(x - s * .78, y + s * .1); c.moveTo(x - s * .55, y - s * .72); c.lineTo(x - s * .55, y - s * .4); c.stroke(); c.restore();
    for (let i = 0; i < 130; i++) { const k = (t * (.5 + rnd(i) * .6) + rnd(i + 30)) % 1.15, r = u * (.4 + rnd(i + 5) * .9); oval(c, W * (1.1 - k * 1.2), (rnd(i + 60) + k * .3) % 1 * H, r, r, `rgba(255,255,255,${.45 + rnd(i) * .5})`); }
  },
  // affonda nella lava
  volcano(c, W, H, t, p, u) {
    sky(c, W, H, '#1a0a0c', '#5a1d17', '#c4431c'); volcano(c, W * .18, H * .5, u * 34); volcano(c, W * .86, H * .54, u * 24);
    for (let i = 0; i < 16; i++) { const k = (t * .55 + rnd(i)) % 1, a = (rnd(i + 5) - .5) * 1.5; oval(c, W * .18 + a * k * u * 60, H * .5 - u * 19 - Math.sin(k * Math.PI) * u * (18 + 22 * rnd(i + 2)) + k * u * 26, u * 1.3, u * 1.3, i % 2 ? '#ffc93c' : '#ff6a1f'); }
    const top = H * .7, sink = ease((t - .55) / 2), y = H * .59 + sink * H * .17 - Math.abs(Math.sin(t * 9)) * u * 3 * (1 - sink);
    drawAnimal(c, p.animal, W / 2, y, u * 32, p.color);
    c.fillStyle = `rgba(255,90,20,${.5 * sink})`; c.beginPath(); c.arc(W / 2, y, u * 16, 0, TAU); c.fill();
    const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#ffb02a'); g.addColorStop(.25, '#ff6a1f'); g.addColorStop(1, '#a3230f');
    wave(c, W, H, top + u * 3, u * 1.5, t * 1.6, g);
    for (let i = 0; i < 12; i++) { const k = (t * .7 + rnd(i + 1)) % 1; oval(c, W * rnd(i + 11), top + u * (7 + 16 * rnd(i)), u * 3.4 * k, u * 1.7 * k, `rgba(255,214,90,${.9 * (1 - k)})`); }
    for (let i = 0; i < 40; i++) { const k = (t * (.25 + rnd(i) * .3) + rnd(i + 8)) % 1; oval(c, W * rnd(i + 3) + Math.sin(t * 2 + i) * u * 3, H * (1 - k), u * .7, u * .7, `rgba(255,${150 + 80 * rnd(i) | 0},60,${1 - k})`); }
  },
  // alla deriva verso il buco nero
  space(c, W, H, t, p, u) {
    c.fillStyle = '#070919'; c.fillRect(0, 0, W, H); const k = Math.min(W, H) / 900; c.save(); c.scale(k, k); stars(c, W / k, H / k, 130); c.restore();
    planet(c, W * .14, H * .66, u * 22); planet(c, W * .88, H * .2, u * 13, '#4fd0c8', '#23808f', false);
    const X = W / 2, Y = H * .6;
    for (let i = 7; i > 0; i--) { c.strokeStyle = ['#ff9a3d', '#f04fd0', '#7b68ee'][i % 3]; c.globalAlpha = .75 - i * .07; c.lineWidth = u * 1.6; c.beginPath(); c.ellipse(X, Y, u * (10 + i * 4.4), u * (4 + i * 2.2), -.25, t * (3 - i * .25) + i, t * (3 - i * .25) + i + 4.4); c.stroke(); }
    c.globalAlpha = 1; oval(c, X, Y, u * 10, u * 8, '#000');
    for (let i = 0; i < 8; i++) { const q = 1 - (t * .28 + rnd(i)) % 1, a = i * .8 + (1 - q) * 6; asteroid(c, X + Math.cos(a) * u * 62 * q, Y + Math.sin(a) * u * 30 * q, u * .11 * q); }
    const q = 1 - ease(t / 2.9), a = -1.2 + (1 - q) * 7, d = u * 46 * q;
    c.save(); c.translate(X + Math.cos(a) * d, Y + Math.sin(a) * d * .62); c.rotate(t * 3.2); drawAnimal(c, p.animal, 0, 0, u * (5 + 27 * q), p.color);
    c.strokeStyle = 'rgba(190,230,255,.75)'; c.lineWidth = u * .9 * q + .5; c.beginPath(); c.arc(0, 0, u * (3 + 17.5 * q), 0, TAU); c.stroke(); c.restore();
  },
};
// colore del contorno della scritta
export const INKS = { pirates: '#0b3a4c', castle: '#150e29', glacier: '#12405c', volcano: '#2a0a08', space: '#1b1440' };
