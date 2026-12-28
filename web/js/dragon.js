// Il drago in pixel: la tana, il drago e gli eroi. Un solo disegno per TV (orizzontale) e telefono (verticale).
// const scene = createDragon(canvas, 480, 270); scene.draw(stato) a ogni fotogramma.
import { INK, TAU, mix, dark, light, clamp, rnd, surface, R, E, P, T, TC, width, fit, FUR, head, finish, gradient } from './western.js';
import { T as str } from './i18n.js';

const SK = '#3fae6a', SD = '#23744f', SL = '#86dd8c', BELLY = '#f3dc9a', BD = '#cfa25c', MEM = '#a8386e', MD = '#6f2358', ML = '#d8608a', HORN = '#f7ead0', HD = '#c2a27a';
const cache = new Map();
const memo = (key, w, h, paint) => { if (!cache.has(key)) { if (cache.size > 160) cache.clear(); const [el, c] = surface(w, h); paint(c); finish(c, w, h); cache.set(key, el); } return cache.get(key); };
const line = (c, k, x1, y1, x2, y2, w) => { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let i = 0; i <= n; i++) R(c, k, x1 + (x2 - x1) * i / n - w / 2, y1 + (y2 - y1) * i / n - w / 2, w, w); };

// il drago in 250x190, seduto, zampe a y 180. mood: calm, hurt, roar, out
const X = 125;
function wings(c, f, mood) {
  const up = mood === 'out' ? -34 : [0, 4, 7, 3][f];
  for (const s of [-1, 1]) {
    const q = (x, y) => [X + s * x, y], a = q(24, 88), b = q(58, 26 - up), tips = [q(118, 40 - up), q(114, 86 - up * .6), q(88, 118 - up * .3), q(52, 130)];
    P(c, s < 0 ? MD : MEM, a, b, tips[0], q(98, 66 - up), tips[1], q(84, 92 - up * .5), tips[2], q(62, 112), tips[3]);
    P(c, s < 0 ? MEM : ML, b, tips[0], q(98, 66 - up), q(66, 56 - up)); for (let i = 0; i < 14; i++) R(c, MD, X + s * (44 + rnd(i) * 44), 60 - up * .7 + rnd(i + 30) * 44, 2, 1);
    for (const p of tips) line(c, SD, ...b, ...p, 2); line(c, SK, ...a, ...b, 6); line(c, SL, a[0] + s, a[1] - 2, b[0] + s, b[1] + 2, 1);
    P(c, HORN, q(55, 28 - up), q(60, 12 - up), q(63, 28 - up)); for (const p of tips.slice(0, 3)) R(c, HORN, p[0] - 1, p[1] - 1, 3, 3);
  }
}
function dragonBody(c, f, mood) {
  const b = [0, 1, 2, 1][f], y = mood === 'out' ? 18 : b, hurt = mood === 'hurt', sk = hurt ? '#ff9a7a' : SK, sl = hurt ? '#ffd9b0' : SL, sd = hurt ? '#d8564e' : SD;
  // coda arrotolata, con la punta
  for (let i = 0; i <= 26; i++) { const k = i / 26, a = -.2 + k * 2.1, tx = X + 34 + Math.sin(a) * 62, ty = 172 - (1 - Math.cos(a * 1.05)) * 26; E(c, i % 4 ? sd : dark(SD, .2), tx, ty, 11 - k * 7, 9 - k * 6); }
  P(c, MEM, [X + 88, 132], [X + 99, 112], [X + 108, 133], [X + 97, 141]); R(c, ML, X + 98, 116, 2, 16);
  wings(c, f, mood);
  for (const s of [-1, 1]) { E(c, s < 0 ? sd : sk, X + s * 34, 152, 21, 22); E(c, s < 0 ? sk : sl, X + s * 36, 145, 13, 10); E(c, sk, X + s * 34, 175, 19, 6); for (const q of [-13, -4, 5]) P(c, HORN, [X + s * 34 + q, 174], [X + s * 34 + q + 6, 174], [X + s * 34 + q + 3, 182]); }
  E(c, sd, X, 128 + y / 2, 37, 48); E(c, sk, X + 3, 126 + y / 2, 33, 46);
  // piastre della pancia
  for (let i = 0; i < 9; i++) { const w = 15 + Math.sin((i + 1) / 10 * Math.PI) * 9, q = 92 + i * 9 + y / 2; R(c, BELLY, X - w, q, w * 2, 8); R(c, BD, X - w, q + 7, w * 2, 2); R(c, '#fff1c4', X + 1, q + 1, w - 4, 2); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; R(c, i % 3 ? sd : sl, X + s * (26 + rnd(i) * 8), 100 + rnd(i + 9) * 60, 3, 2); }
  // collo e testa
  const hy = mood === 'out' ? 40 : b;
  P(c, sd, [X - 20, 62 + hy], [X + 20, 62 + hy], [X + 28, 100 + y], [X - 28, 100 + y]); P(c, sk, [X - 12, 62 + hy], [X + 20, 62 + hy], [X + 28, 100 + y], [X - 14, 100 + y]); for (let i = 0; i < 3 && mood !== 'out'; i++) { R(c, BELLY, X - 11 - i, 76 + i * 8 + hy, 22 + i * 2, 7); R(c, BD, X - 11 - i, 82 + i * 8 + hy, 22 + i * 2, 1); }
  for (const s of [-1, 1]) {
    P(c, HD, [X + s * 12, 34 + hy], [X + s * 22, 36 + hy], [X + s * 38, 18 + hy], [X + s * 36, 2 + hy], [X + s * 27, 17 + hy]); P(c, HORN, [X + s * 13, 33 + hy], [X + s * 18, 34 + hy], [X + s * 34, 15 + hy], [X + s * 36, 3 + hy], [X + s * 26, 17 + hy]);
    for (const [q, w] of [[42, 40], [50, 43], [58, 37]]) P(c, s < 0 ? MD : MEM, [X + s * 20, q - 4 + hy], [X + s * w, q + hy], [X + s * 20, q + 5 + hy]);
  }
  E(c, sd, X, 46 + hy, 27, 19); E(c, sk, X + 2, 44 + hy, 24, 17); E(c, sl, X + 8, 34 + hy, 9, 3); for (const q of [-6, 0, 6]) P(c, SD, [X + q - 3, 31 + hy], [X + q, 22 + hy + Math.abs(q) / 2], [X + q + 3, 31 + hy]);
  if (mood === 'roar') { E(c, '#4a1026', X, 74 + hy, 17, 13); E(c, '#ff7a2d', X, 77 + hy, 11, 8); E(c, '#ffe27a', X, 79 + hy, 6, 4); for (const q of [-14, -7, 1, 8]) { P(c, '#fff', [X + q, 66 + hy], [X + q + 6, 66 + hy], [X + q + 3, 73 + hy]); } R(c, sd, X - 14, 86 + hy, 29, 4); }
  E(c, sk, X, 60 + hy, 21, 11); E(c, sl, X + 2, 57 + hy, 15, 6); for (const s of [-1, 1]) { E(c, sd, X + s * 9, 56 + hy, 3, 2); R(c, INK, X + s * 9 - 1, 56 + hy, 3, 2); }
  if (mood !== 'roar') { R(c, INK, X - 15, 65 + hy, 31, 1); for (const q of [-13, 10]) P(c, '#fff', [X + q, 65 + hy], [X + q + 5, 65 + hy], [X + q + 2, 71 + hy]); }
  if (mood === 'out') P(c, '#ff7a8a', [X + 2, 66 + hy], [X + 11, 66 + hy], [X + 10, 80 + hy], [X + 4, 80 + hy]);
  for (const s of [-1, 1]) {
    const ex = X + s * 13, ey = 45 + hy;
    if (mood === 'out' || hurt) { for (let i = -4; i < 5; i++) { if (mood === 'out') { R(c, INK, ex + i, ey + i, 2, 2); R(c, INK, ex + i, ey - i, 2, 2); } else { R(c, INK, ex + i, ey + Math.round((i * s + 4) / 2) - 4, 2, 2); R(c, INK, ex + i, ey - Math.round((i * s + 4) / 2) + 4, 2, 2); } } }
    else { E(c, INK, ex, ey, 7, 6); E(c, mood === 'roar' ? '#ff7a2d' : '#ffd34d', ex, ey, 6, 5); E(c, '#fff3b0', ex + 1, ey - 2, 3, 1); R(c, INK, ex - s - 1, ey - 4, 2, 9); P(c, sd, [ex - s * 9, ey - 1], [ex + s * 9, ey - 8], [ex + s * 9, ey - 4], [ex - s * 9, ey + 3]); }
  }
  // braccia sulla pancia
  if (mood !== 'guard') for (const s of [-1, 1]) { P(c, s < 0 ? sd : sk, [X + s * 28, 98 + y], [X + s * 40, 106 + y], [X + s * 34, 130 + y], [X + s * 22, 130 + y]); E(c, sk, X + s * 25, 131 + y, 7, 5); for (const q of [-5, 0, 5]) P(c, HORN, [X + s * 25 + q - 2, 133 + y], [X + s * 25 + q + 2, 133 + y], [X + s * 25 + q, 139 + y]); }
}
const dragonSprite = (f, mood) => memo('d' + f + mood, 250, 190, c => dragonBody(c, f, mood));
// lo scudo: 110x120, acciaio e oro, con gli artigli che lo reggono
const shieldSprite = () => memo('shield', 116, 124, c => {
  const q = (k, m) => P(c, k, [6 + m, 14 + m], [34, 9 + m], [58, 3 + m], [82, 9 + m], [110 - m, 14 + m], [107 - m, 66], [90 - m / 2, 96 - m / 2], [58, 119 - m], [26 + m / 2, 96 - m / 2], [9 + m, 66]);
  q('#a8700f', 0); q('#ffd34d', 2); q('#2b4a86', 6); q('#4f8fd8', 8); P(c, '#7cc4f4', [58, 13], [98, 22], [96, 64], [82, 90], [58, 108]); P(c, '#4f8fd8', [66, 22], [90, 27], [88, 62], [77, 82], [66, 92]);
  for (const [x, y] of [[13, 21], [103, 21], [15, 64], [101, 64], [58, 9], [58, 112], [31, 94], [85, 94]]) { E(c, '#a8700f', x, y, 3, 3); R(c, '#fff3b0', x - 1, y - 2, 2, 2); }
  E(c, '#a8700f', 58, 56, 22, 22); E(c, '#ffd34d', 58, 55, 20, 20); E(c, '#b8283c', 58, 55, 15, 15); E(c, '#ffd34d', 58, 55, 11, 9); E(c, '#fff3b0', 60, 51, 5, 2); R(c, INK, 57, 46, 3, 19);
  for (const x of [22, 94]) { E(c, SK, x, 10, 12, 7); E(c, SL, x + 2, 7, 7, 2); for (const s of [-8, 0, 8]) P(c, HORN, [x + s - 3, 13], [x + s + 3, 13], [x + s, 23]); }
});

// eroe in 52x62, piedi a (22,58), rivolto a destra. pose: ready, strike, out
function hero(c, a, color, pose, f) {
  const x = 22, y = f % 2, s = dark(color, .4), l = light(color, .35), hit = pose === 'strike';
  P(c, s, [x - 7, 36 + y], [x + 2, 36 + y], [x + 1, 53], [x - 12 - f % 3, 54]); R(c, dark(color, .55), x - 9, 45, 1, 8);
  for (const [q, k] of [[-6, '#5a2d14'], [2, '#7a4522']]) { R(c, '#3d3459', x + q, 47, 5, 6); R(c, k, x + q, 51, 6, 6); R(c, '#2f1509', x + q, 56, 8, 2); }
  P(c, color, [x - 7, 35 + y], [x + 7, 35 + y], [x + 8, 50], [x - 7, 50]); R(c, l, x + 5, 37 + y, 2, 10); R(c, s, x - 7, 37 + y, 3, 12); R(c, '#4a2611', x - 7, 45 + y, 15, 3); R(c, '#ffd34d', x + 1, 45 + y, 3, 3);
  head(c, a, x + 1, 23 + y, pose === 'out' ? 'out' : 'hard');
  if (pose === 'out') return;
  if (hit) { P(c, color, [x + 4, 36], [x + 7, 34], [x + 18, 34], [x + 18, 39], [x + 5, 41]); E(c, FUR[a][0], x + 19, 36, 2, 2); line(c, '#8a4d22', x + 17, 40, x + 22, 32, 2); line(c, '#aab4d0', x + 22, 36, x + 29, 26, 3); line(c, '#fff', x + 23, 35, x + 29, 25, 1); }
  else { P(c, color, [x + 4, 37 + y], [x + 8, 36 + y], [x + 13, 43 + y], [x + 9, 45 + y]); E(c, FUR[a][0], x + 12, 44 + y, 2, 2); line(c, '#ffd34d', x + 10, 42 + y, x + 15, 45 + y, 2); line(c, '#aab4d0', x + 13, 41 + y, x + 19, 20 + y, 3); line(c, '#fff', x + 14, 40 + y, x + 20, 20 + y, 1); }
}
const heroSprite = (p, pose, f) => memo(['h', p.animal, p.color, pose, f].join(), 56, 62, c => hero(c, p.animal, p.color, pose, f));

// la tana: roccia viola, lava, montagne d'oro e la luna dal buco nel soffitto
function cave(W, H, gy) {
  const [el, c] = surface(W, H), cx = Math.round(W / 2), tall = H > W;
  gradient(c, 0, 0, W, gy, ['#170f33', '#231548', '#38205f', '#5a2c70', '#8a3a68']);
  for (let i = 0; i < W * gy / 260; i++) { const x = rnd(i) * W, y = rnd(i + 70) * gy, w = 6 + rnd(i + 5) * 18; R(c, y < gy * .5 ? '#2a1a52' : '#4a2768', x, y, w, 2); R(c, y < gy * .5 ? '#1b1138' : '#331c55', x + 2, y + 2, w, 2); }
  // buco nel soffitto, con la luna
  const mx = tall ? cx + 52 : cx - 66, my = tall ? 78 : 40; E(c, '#0d0924', mx, my, 27, 19); E(c, '#2b3f86', mx, my + 1, 24, 16); for (let i = 0; i < 12; i++) R(c, '#dfe8ff', mx - 18 + rnd(i) * 36, my - 10 + rnd(i + 8) * 20, 1, 1); E(c, '#fff6d8', mx + 5, my, 8, 8); E(c, '#e8d8b0', mx + 3, my + 2, 2, 2);
  // colonne e stalattiti
  for (let i = 0; i < W / 17; i++) { const x = i * 17 + rnd(i) * 9, q = 10 + rnd(i + 3) * (tall ? 22 : 34); if (Math.abs(x - mx) < 32) continue; P(c, '#120b2a', [x - 9, 0], [x + 9, 0], [x + 1, q], [x - 1, q]); P(c, '#33205c', [x + 1, 0], [x + 7, 0], [x + 1, q - 3]); }
  for (const [x, s] of [[-6, 1], [W + 6, -1]]) { P(c, '#1b1138', [x, 0], [x + s * 34, 0], [x + s * 22, gy * .45], [x + s * 40, gy], [x, gy]); P(c, '#3a2466', [x + s * 26, 0], [x + s * 34, 0], [x + s * 22, gy * .45], [x + s * 40, gy], [x + s * 30, gy], [x + s * 15, gy * .45]); }
  // pavimento
  gradient(c, 0, gy, W, H - gy, ['#7a4a70', '#5c3766', '#432a58', '#2c1c44', '#1c1232']);
  for (let i = 0; i < W * .5; i++) { const q = rnd(i) ** 1.4, y = gy + 2 + q * (H - gy - 4), w = 4 + q * 16; R(c, i % 3 ? '#38234e' : '#93608a', rnd(i + 400) * W, y, w, 1); }
  // montagne d'oro ai lati del drago
  const pile = (x, w, h, n) => { P(c, '#a8700f', [x - w, gy + 7], [x - w * .55, gy - h * .55], [x - w * .1, gy - h], [x + w * .4, gy - h * .7], [x + w, gy + 7]); for (let i = 0; i < n; i++) { const k = rnd(i + x) * 2 - 1, top = h * (1 - Math.abs(k)) * .95, px = x + k * w, py = gy + 5 - rnd(i * 3 + x) * top; E(c, i % 4 ? '#e0a51e' : '#ffe27a', px, py, 3, 1); R(c, '#fff3b0', px - 1, py - 1, 2, 1); } };
  if (tall) { pile(24, 46, 26, 70); pile(W - 22, 46, 30, 70); } else { pile(cx - 132, 74, 34, 170); pile(cx + 134, 78, 40, 190); }
  const gem = (x, y, k) => { P(c, k, [x - 5, y - 3], [x - 2, y - 7], [x + 3, y - 7], [x + 6, y - 3], [x, y + 4]); P(c, light(k, .6), [x - 2, y - 3], [x, y - 6], [x + 3, y - 3], [x, y + 1]); };
  for (const [x, y, k] of tall ? [[14, -10, '#d8343f'], [W - 18, -14, '#1d8fe1']] : [[cx - 150, -16, '#d8343f'], [cx - 104, -10, '#1d8fe1'], [cx + 118, -22, '#2fb344'], [cx + 166, -8, '#d8343f']]) gem(x, gy + y, k);
  if (!tall) { const x = cx + 143, y = gy - 34; P(c, '#ffd34d', [x - 9, y], [x - 11, y - 12], [x - 5, y - 6], [x, y - 14], [x + 5, y - 6], [x + 11, y - 12], [x + 9, y]); R(c, '#a8700f', x - 9, y - 1, 19, 2); R(c, '#d8343f', x - 1, y - 4, 3, 3); }
  return { el, mx, my };
}
const heart = (c, x, y, on) => { const k = on ? '#ff5468' : '#3a2b52'; R(c, k, x, y + 1, 7, 3); R(c, k, x + 1, y, 2, 1); R(c, k, x + 4, y, 2, 1); R(c, k, x + 1, y + 4, 5, 1); R(c, k, x + 2, y + 5, 3, 1); R(c, k, x + 3, y + 6, 1, 1); if (on) R(c, '#ffc2c8', x + 1, y + 1, 1, 1); };
function sign(c, s, x, y, z, bg, ink) { const f = fit(s, c.canvas.width - 224, z), w = f.w + 16, h = f.h; R(c, INK, x - w / 2 - 2, y - 2, w + 4, h + 14); R(c, dark(bg, .35), x - w / 2, y, w, h + 10); R(c, bg, x - w / 2, y, w, h + 7); R(c, light(bg, .5), x - w / 2, y, w, 1); for (const q of [x - w / 2 + 3, x + w / 2 - 5]) R(c, INK, q, y + 3, 2, 2); f.lines.forEach((l, i) => TC(c, l, x, y + 4 + i * 9 * f.z, f.z, ink)); }

export function createDragon(canvas, W, H) {
  canvas.width = W; canvas.height = H;
  const out = canvas.getContext('2d'), tall = H > W, gy = tall ? H - 148 : 194, bg = cave(W, H, gy), cx = Math.round(W / 2), base = tall ? gy + 8 : gy + 14, dy = base - 180;
  const [el, c] = surface(W, H), BY = H - 92;
  // posti: metà a sinistra e metà a destra, su due file
  const spot = (i, n) => { const s = i % 2 ? 1 : -1, k = i >> 1, side = Math.ceil(n / 2), back = side > 3 && k % 2; return { s: -s, x: cx + s * (72 + k * Math.min(40, (cx - 104) / Math.max(1, side - 1))), y: back ? 236 : 260 }; };
  function flame(x1, y1, x2, y2, k, t) { for (let i = 0; i < 46; i++) { const q = (i / 46 + t * 1.6) % 1; if (q > k * 3) continue; const r = 3 + q * 9, j = Math.sin(i * 7.3 + t * 30) * q * 9; E(c, q < .3 ? '#fff3b0' : q < .62 ? '#ffc23d' : i % 3 ? '#ff7a2d' : '#d8343f', x1 + (x2 - x1) * q, y1 + (y2 - y1) * q + j, r, r * .8); } }
  function draw(s) {
    const { t } = s, frame = Math.floor(t * 4) % 4, over = s.over !== null && s.over !== undefined, burnt = s.heroes.find(h => h.burn < .7), hitNow = s.heroes.some(h => h.hit < .3) && t % .42 < .1, up = over ? 0 : s.shield;
    c.setTransform(1, 0, 0, 1, 0, 0); if (!s.calm && (burnt?.burn < .3 || over && s.over < .35)) c.translate(Math.round(Math.sin(t * 90) * 2), Math.round(Math.cos(t * 70)));
    c.drawImage(bg.el, 0, 0);
    // raggio di luna, bagliore della lava
    c.globalAlpha = .1; P(c, '#cfe0ff', [bg.mx - 18, bg.my + 10], [bg.mx + 18, bg.my + 10], [bg.mx + 62, base], [bg.mx - 26, base]); c.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const k = (t * .12 + rnd(i)) % 1; R(c, i % 3 ? '#ffb04a' : '#ffe27a', rnd(i + 20) * W + Math.sin(t + i) * 6, gy + 20 - k * gy, k > .7 ? 1 : 2, k > .7 ? 1 : 2); }
    // il drago
    const mood = over ? 'out' : burnt ? 'roar' : hitNow && up < .5 ? 'hurt' : 'calm', drop = over ? Math.min(1, s.over * 3) * 4 : 0;
    c.globalAlpha = .4; E(c, INK, cx, base, 74, 7); c.globalAlpha = 1;
    c.drawImage(dragonSprite(over ? 0 : frame, mood), cx - X + (hitNow && up < .5 && !s.calm ? Math.round(Math.sin(t * 80) * 2) : 0), dy + drop);
    if (over) for (let i = 0; i < 5; i++) { const a = t * 3 + i / 5 * TAU; P(c, '#ffe27a', [cx + Math.cos(a) * 40, dy + 62 + Math.sin(a) * 8 - 4], [cx + Math.cos(a) * 40 + 4, dy + 62 + Math.sin(a) * 8], [cx + Math.cos(a) * 40, dy + 62 + Math.sin(a) * 8 + 4], [cx + Math.cos(a) * 40 - 4, dy + 62 + Math.sin(a) * 8]); }
    if (up > 0) { const sy = dy + 72 + Math.round((1 - up) * 70); c.globalAlpha = up * (.2 + .1 * Math.sin(t * 9)); E(c, '#7cc4f4', cx, sy + 58, 74, 72); c.globalAlpha = up; c.drawImage(shieldSprite(), cx - 58, sy); const g = t * 1.2 % 1; for (let j = 0; j < 40; j += 2) R(c, '#eaf8ff', cx - 40 + g * 70 - j / 3, sy + 22 + j, 3, 2); c.globalAlpha = 1; }
    if (!tall) {
      const n = s.heroes.length;
      [...s.heroes.keys()].sort((a, b) => spot(a, n).y - spot(b, n).y).forEach(i => {
        const p = s.heroes[i], q = spot(i, n), down = p.hp <= 0, strike = p.hit < .13 && !over, mvp = over && s.best.includes(i), hop = strike ? 7 : mvp ? Math.abs(Math.sin(t * 8)) * 9 : 0;
        c.globalAlpha = .4; E(c, INK, q.x, q.y, 14, 3); c.globalAlpha = 1;
        c.save(); c.translate(Math.round(q.x + q.s * (strike ? 7 : p.burn < .5 ? -8 : 0)), Math.round(q.y - (mvp ? hop : hop / 2))); c.scale(q.s, 1);
        if (down) { c.rotate(-Math.PI / 2); c.drawImage(heroSprite(p, 'out', 0), -4, -34); } else c.drawImage(heroSprite(p, p.burn < .8 ? 'out' : strike ? 'strike' : 'ready', (frame + i) % 4), -22, -58);
        c.restore();
        if (p.burn < .8) for (let j = 0; j < 5; j++) E(c, j % 2 ? '#4a4258' : '#8a7f9c', q.x - 8 + j * 4, q.y - 50 - p.burn * 26 - j % 3 * 4, 3, 3);
        if (mvp) { const hy = q.y - hop - 58; P(c, '#ffd34d', [q.x - 9, hy], [q.x - 11, hy - 11], [q.x - 5, hy - 6], [q.x, hy - 13], [q.x + 5, hy - 6], [q.x + 11, hy - 11], [q.x + 9, hy]); }
        // fendenti che volano sul drago
        if (p.hit < .3 && !over) { const k = p.hit / .3, tx = cx + (rnd(p.dmg + i * 9) - .5) * 60, ty = dy + 100 + rnd(p.dmg * 3 + i) * 50, x = q.x + q.s * 22 + (tx - q.x - q.s * 22) * k, y = q.y - 34 + (ty - q.y + 34) * k; if (k < .85) { E(c, light(p.color, .5), x, y, 5, 3); E(c, '#fff', x + q.s * 2, y, 3, 1); } else for (let j = 0; j < 6; j++) R(c, j % 2 ? '#fff' : '#ffe27a', tx + Math.cos(j) * 9, ty + Math.sin(j) * 9, 3, 3); }
        if (p.burn < .6) flame(cx, dy + 78, q.x, q.y - 26, p.burn, t);
      });
      // targhe: nome, danni e cuori
      s.heroes.forEach((p, i) => { const L = i % 2 === 0, x = L ? 6 : W - 106, y = 6 + (i >> 1) * 23, down = p.hp <= 0, top = p.dmg && p.dmg === Math.max(...s.heroes.map(q => q.dmg)); R(c, INK, x - 1, y - 1, 102, 22); R(c, down ? '#3a3048' : dark(p.color, .45), x, y, 100, 20); R(c, down ? '#554a66' : p.color, x, y, 3, 20); R(c, down ? '#554a66' : light(p.color, .3), x, y, 100, 1); T(c, p.name, x + 6, y + 3, 1, down ? '#9a8fae' : '#fff'); for (let j = 0; j < s.maxHp; j++) heart(c, x + 6 + j * 8, y + 12, j < p.hp); T(c, String(p.dmg), x + 97 - width(String(p.dmg), 1), y + 11, 1, top ? '#ffe27a' : '#fff'); });
    } else {
      const p = s.heroes[s.me], x = 40, y = gy + 48, strike = p.hit < .13 && !over;
      c.globalAlpha = .4; E(c, INK, x, y, 14, 3); c.globalAlpha = 1; c.drawImage(heroSprite(p, p.burn < .8 || p.hp <= 0 ? 'out' : strike ? 'strike' : 'ready', frame), x - 22 + (strike ? 8 : 0), y - 58 - (strike ? 4 : 0));
      if (p.hit < .3 && !over) { const k = p.hit / .3, tx = cx + (rnd(p.dmg) - .5) * 40, ty = dy + 110 + rnd(p.dmg * 3) * 40; if (k < .7) E(c, '#fff', x + 24 + (tx - x - 24) * k, y - 34 + (ty - y + 34) * k, 5, 3); else { for (let j = 0; j < 8; j++) R(c, j % 2 ? '#fff' : '#ffe27a', tx + Math.cos(j) * 11, ty + Math.sin(j) * 11, 3, 3); TC(c, '+1', tx, ty - 22 - k * 8, 2, '#fff'); } }
      if (p.burn < .6) flame(cx, dy + 78, x + 4, y - 26, p.burn, t);
      R(c, INK, 5, 5, W - 10, 28); R(c, dark(p.color, .45), 6, 6, W - 12, 26); R(c, light(p.color, .3), 6, 6, W - 12, 1); T(c, p.name, 11, 10, 1, '#fff'); for (let j = 0; j < s.maxHp; j++) heart(c, 11 + j * 9, 21, j < p.hp); T(c, String(p.dmg), W - 12 - width(String(p.dmg), 2), 12, 2, '#ffe27a');
      R(c, INK, 6, 36, W - 12, 6); R(c, s.left < .2 ? '#ff5468' : '#ffd34d', 7, 37, (W - 14) * clamp(s.left), 4);
      // il pulsante
      const stop = up > .2, k = p.hp <= 0 || over ? '#4a3a68' : stop ? '#d8343f' : '#2fb35c', q = strike ? 4 : 0; R(c, INK, 8, BY - 2, W - 16, 84); R(c, dark(k, .45), 10, BY, W - 20, 80); R(c, k, 10, BY + q, W - 20, 72); R(c, light(k, .45), 10, BY + q, W - 20, 2);
      const say = str(over ? s.best.includes(s.me) ? 'IL MIGLIORE!' : 'DRAGO K.O.!' : p.hp <= 0 ? 'A TERRA' : stop ? 'FERMO!' : 'COLPISCI'); TC(c, say, cx, BY + 24 + q, say.length > 9 || width(say, 3) > W - 28 ? 2 : 3, '#fff', W - 28);
    }
    if (up > .2 && !over && tall) { c.globalAlpha = .55 + .35 * Math.sin(t * 14); for (const [x, y, w, h] of [[0, 0, W, 4], [0, H - 4, W, 4], [0, 0, 4, H], [W - 4, 0, 4, H]]) R(c, '#ff5468', x, y, w, h); c.globalAlpha = 1; }
    const say = str(over ? 'DRAGO K.O.!' : burnt ? 'CHE SCOTTATA!' : up > .2 ? 'FERMI TUTTI!' : "ALL'ATTACCO!");
    if (!tall) { sign(c, say, cx, 4, 2, over ? '#ffd34d' : up > .2 ? '#d8343f' : '#2f9c63', over ? '#5a2430' : '#fff'); if (!over) { R(c, INK, cx - 61, 30, 122, 6); R(c, s.left < .2 ? '#ff5468' : '#ffd34d', cx - 60, 31, 120 * clamp(s.left), 4); } if (over) for (let i = 0; i < 60; i++) { const k = (s.over * .55 + rnd(i)) % 1.2; if (s.over * .55 + rnd(i) > .35) E(c, i % 3 ? '#ffd34d' : '#ffe99a', rnd(i + 90) * W, k * H, Math.abs(Math.cos(t * 6 + i)) * 3 + 1, 3); } }
    out.imageSmoothingEnabled = false; out.setTransform(1, 0, 0, 1, 0, 0); out.drawImage(el, 0, 0);
  }
  return { draw, pick: (x, y) => tall && y * H > BY - 14 };
}
