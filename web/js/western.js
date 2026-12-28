// La scena del duello western in pixel: un solo disegno per TV (orizzontale) e telefono (verticale).
// const scene = createWestern(canvas, 480, 270); scene.draw(stato) a ogni fotogramma.
import { T as str, trn, getLang } from './i18n.js';
const FONT = { '+': '0004041F040400', '%': '18190204081303', ',': '00000000060204', '?': '0E110102040004', ':': '00040400040400', '/': '01010204081010', A: '0E1111 1F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', W: '11111115151B11', X: '11110A040A1111', Y: '11110A04040404', Z: '1F01020408101F', '!': '04040404040004', ' ': '00000000000000', '-': '0000001F000000', '.': '00000000000C0C', "'": '04040800000000', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C' };
Object.assign(FONT, { '=': '00001F001F0000', '"': '0A0A0A00000000', '„': '000000000A0A14', '«': '00050A140A0500', '»': '00140A050A1400', 'Œ': '0F14141714140F' });
// accenti: le due righe sopra la lettera, che si stringe di una riga; la cediglia va sotto
const MARKS = { '\u0300': '0804', '\u0301': '0204', '\u0302': '040A', '\u0303': '0D16', '\u0308': '000A', '\u0327': '040C' };
const INK = '#1c0f24', TAU = Math.PI * 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const dark = (h, k = .35) => mix(h, '#2a0f33', k), light = (h, k = .3) => mix(h, '#ffe9b0', k);
const clamp = k => Math.max(0, Math.min(1, k)), rnd = i => (Math.sin(i * 127.1 + 3.7) * 43758.5453 % 1 + 1) % 1;
const surface = (w, h) => { const el = document.createElement('canvas'); el.width = w; el.height = h; const c = el.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = false; return [el, c]; };

// pennelli a pixel interi: rettangolo, ellisse, poligono, scritta
const R = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const E = (c, k, x, y, rx, ry) => { c.fillStyle = k; for (let j = -Math.floor(ry); j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .4)) ** 2))); if (w > 0) c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } };
const P = (c, k, ...q) => { c.fillStyle = k; const ys = q.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; q.forEach(([x1, y1], i) => { const [x2, y2] = q[(i + 1) % q.length], m = y + .5; if ((y1 <= m) !== (y2 <= m)) xs.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) c.fillRect(a, y, b - a, 1); } } };
const norm = s => String(s).normalize('NFC').replace(/…/g, '...').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').toUpperCase();
const width = (s, z) => norm(s).length * 6 * z - z;
// una scritta più larga di `max` si rimpicciolisce e, se non basta, va a capo: mai tagliata
function fit(s, max, z) {
  while (z > 1 && width(s, z) > max) z--;
  const lines = [norm(s)];
  if (width(s, z) > max) { lines.length = 0; for (const word of norm(s).split(/ +/)) { const last = lines[lines.length - 1]; if (lines.length && width(last + ' ' + word, z) <= max) lines[lines.length - 1] += ' ' + word; else lines.push(word); } }
  return { z, lines, w: Math.max(...lines.map(l => width(l, z))), h: (lines.length * 9 - 2) * z };
}
function glyphs(c, s, x, y, z, k) {
  c.fillStyle = k;
  const dots = (hex, i, top) => { for (let r = 0; r * 2 < hex.length; r++) { const row = parseInt(hex.substr(r * 2, 2), 16); for (let b = 0; b < 5; b++) if (row >> (4 - b) & 1) c.fillRect(Math.round(x + (i * 6 + b) * z), Math.round(y + (top + r) * z), z, z); } };
  [...s].forEach((ch, i) => {
    let f = FONT[ch]; if (f) return dots(f.replace(' ', ''), i, 0);
    const [base, mark] = ch.normalize('NFD'), m = MARKS[mark]; f = (FONT[base] || FONT[' ']).replace(' ', '');
    if (!m || !FONT[base]) return dots(f, i, 0);
    if (mark === '\u0327') { dots(f, i, 0); return dots(m, i, 7); }
    const rows = f.match(/../g), twin = rows.findIndex((r, j) => j > 0 && j < 6 && r === rows[j - 1]); rows.splice(twin < 0 ? 1 : twin, 1);
    dots(rows.join(''), i, 1); dots(m, i, -2);
  });
}
function T(c, s, x, y, z, k, max = Infinity) { const f = fit(s, max, z), top = y + Math.round((7 * z - f.h) / 2); f.lines.forEach((l, i) => glyphs(c, l, x, top + i * 9 * f.z, f.z, k)); }
const TC = (c, s, x, y, z, k, max = c.canvas.width - 4) => { const f = fit(s, max, z), top = y + Math.round((7 * z - f.h) / 2); f.lines.forEach((l, i) => glyphs(c, l, x - width(l, f.z) / 2, top + i * 9 * f.z, f.z, k)); };

// ------------------------------------------------------------ gli animali
const FUR = { gatto: ['#f4a23c', '#ffd9a0', '#e0607a'], cane: ['#e8c08a', '#fff3dc', INK], coniglio: ['#efe8fb', '#ffffff', '#e0607a'], volpe: ['#e8672a', '#fff6ea', INK], panda: ['#fbf8ff', '#ffffff', INK], rana: ['#6cc24a', '#b7e08a', '#2c6b2a'], pinguino: ['#2f3a5c', '#ffffff', '#ff9a3d'], leone: ['#f3b84e', '#ffe3a6', '#7a3a1c'], koala: ['#9aa5b8', '#d8deea', '#2b2f42'], maiale: ['#f7a8b8', '#f58aa2', '#a83f5c'] };
// testa di tre quarti, girata verso destra; `mood`: hard (occhi stretti), out (a croce), blink
function head(c, a, x, y, mood) {
  const [f, m, n] = FUR[a], d = dark(f, .3), l = light(f, .45);
  if (a === 'leone') { E(c, '#8a4517', x - 1, y + 1, 18, 16); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; E(c, i % 2 ? '#a85a1e' : '#8a4517', x - 1 + Math.cos(g) * 16, y + 1 + Math.sin(g) * 14, 4, 4); } }
  if (a === 'coniglio') for (const [s, k] of [[-7, d], [4, f]]) { P(c, k, [x + s - 3, y - 6], [x + s - 5, y - 27], [x + s - 1, y - 31], [x + s + 4, y - 27], [x + s + 4, y - 6]); P(c, '#ffb8cf', [x + s - 1, y - 8], [x + s - 2, y - 25], [x + s, y - 27], [x + s + 2, y - 24], [x + s + 2, y - 8]); }
  if (a === 'koala') for (const [s, k] of [[-14, d], [13, f]]) { E(c, k, x + s, y - 5, 7, 7); E(c, '#e8c9d6', x + s, y - 4, 4, 4); }
  if (a === 'panda') for (const s of [-12, 11]) E(c, '#2b2338', x + s, y - 7, 5, 5);
  if (a === 'gatto' || a === 'volpe') for (const [s, k] of [[-11, d], [9, f]]) { P(c, k, [x + s - 6, y - 3], [x + s - 4, y - 18], [x + s + 6, y - 8]); P(c, a === 'gatto' ? '#ffb3b8' : '#3a2030', [x + s - 3, y - 6], [x + s - 3, y - 14], [x + s + 3, y - 8]); }
  if (a === 'maiale') for (const s of [-11, 9]) P(c, s < 0 ? d : m, [x + s - 4, y - 4], [x + s - 5, y - 14], [x + s + 7, y - 9]);
  E(c, f, x, y, 14, 12); E(c, d, x - 4, y + 7, 9, 5); E(c, f, x + 1, y + 1, 12, 10); E(c, l, x + 6, y - 5, 5, 3);
  if (a === 'cane') { P(c, '#8a5a34', [x - 15, y - 8], [x - 7, y - 9], [x - 8, y + 8], [x - 13, y + 11], [x - 17, y + 5]); P(c, '#6b4226', [x - 15, y - 2], [x - 12, y + 10], [x - 17, y + 5]); E(c, '#b07b47', x + 9, y - 3, 5, 5); }
  if (a === 'volpe') { P(c, m, [x - 11, y + 3], [x + 2, y + 2], [x + 6, y + 12], [x - 4, y + 11]); P(c, m, [x + 6, y + 1], [x + 14, y + 1], [x + 10, y + 10]); }
  if (a === 'gatto') { for (const s of [-10, -6, -2]) R(c, '#c97716', x + s, y - 9, 2, 5); R(c, '#c97716', x - 13, y + 1, 5, 2); R(c, '#c97716', x - 12, y + 5, 5, 2); }
  if (a === 'pinguino') { E(c, m, x + 1, y + 1, 6, 8); E(c, m, x + 9, y + 1, 5, 8); }
  if (a === 'rana') { for (const s of [-4, 9]) { E(c, f, x + s, y - 9, 6, 6); E(c, '#f7ffe8', x + s + 1, y - 9, 4, 4); } R(c, m, x - 5, y + 5, 17, 4); }
  if (a === 'panda') { E(c, '#2b2338', x - 1, y - 1, 4, 5); E(c, '#2b2338', x + 10, y - 1, 3, 5); }
  const ey = a === 'rana' ? y - 9 : y - 1, white = a === 'panda' ? '#fff' : INK;
  for (const s of a === 'rana' ? [-3, 10] : [-1, 9]) {
    if (mood === 'out') { for (let i = -2; i < 3; i++) { R(c, white, x + s + i, ey + i, 1, 1); R(c, white, x + s + i, ey - i, 1, 1); } }
    else if (mood === 'blink') R(c, white, x + s - 2, ey + 1, 4, 1);
    else { R(c, white, x + s - 1, ey - 1, 3, 4); if (a !== 'panda') R(c, '#fff', x + s + 1, ey - 1, 1, 1); else R(c, INK, x + s, ey, 2, 2); R(c, a === 'panda' ? '#2b2338' : a === 'pinguino' ? INK : d, x + s - 3, ey - 2, 6, 1); R(c, a === 'panda' ? '#fff' : INK, x + s - 3, ey - 3 + (s < 3 ? 0 : 1), 3, 1); R(c, a === 'panda' ? '#fff' : INK, x + s, ey - 3 + (s < 3 ? 1 : 0), 3, 1); }
  }
  if (a === 'pinguino') { P(c, n, [x + 4, y + 2], [x + 17, y + 5], [x + 4, y + 8]); R(c, '#c9641a', x + 5, y + 5, 9, 1); }
  else if (a === 'maiale') { E(c, m, x + 8, y + 5, 6, 4); R(c, n, x + 5, y + 4, 2, 3); R(c, n, x + 10, y + 4, 2, 3); }
  else if (a === 'koala') { E(c, n, x + 6, y + 4, 3, 5); R(c, '#5b6180', x + 6, y, 2, 2); }
  else if (a === 'rana') { R(c, n, x - 4, y + 4, 15, 1); R(c, n, x + 3, y - 1, 1, 1); R(c, n, x + 6, y - 1, 1, 1); }
  else { if (a !== 'volpe') E(c, m, x + 6, y + 6, 7, 4); R(c, n, x + 6, y + 2, 4, 2); R(c, n, x + 7, y + 4, 2, 1); R(c, INK, x + 4, y + 7, 7, 1); R(c, INK, x + 3, y + 6, 1, 1); }
}
function hat(c, x, y, band, hole) {
  P(c, '#4a2611', [x - 21, y - 2], [x - 16, y + 2], [x + 17, y + 2], [x + 23, y - 3], [x + 19, y - 1], [x - 17, y - 1]);
  R(c, '#7a4522', x - 18, y - 2, 37, 2); R(c, '#96592e', x - 10, y - 3, 28, 1);
  P(c, '#6b3a1b', [x - 12, y - 2], [x - 11, y - 14], [x - 6, y - 18], [x + 1, y - 15], [x + 7, y - 18], [x + 12, y - 13], [x + 12, y - 2]);
  P(c, '#8b5229', [x - 1, y - 6], [x + 1, y - 14], [x + 7, y - 17], [x + 11, y - 13], [x + 11, y - 6]); R(c, '#4a2611', x, y - 15, 2, 6);
  R(c, band, x - 12, y - 6, 25, 3); R(c, light(band, .5), x + 5, y - 6, 7, 1); R(c, '#ffd34d', x + 4, y - 6, 3, 3);
  if (hole) { R(c, INK, x - 5, y - 13, 3, 3); }
}
function revolver(c, x, y) { R(c, '#5b6480', x, y, 15, 3); R(c, '#aab4d0', x + 1, y, 14, 1); R(c, '#3a405a', x + 3, y + 1, 5, 5); R(c, '#7c86a6', x + 4, y + 2, 1, 3); R(c, '#8a4d22', x - 2, y + 3, 4, 7); R(c, '#b56d35', x - 1, y + 4, 1, 5); R(c, INK, x + 3, y + 6, 4, 1); R(c, '#aab4d0', x + 14, y - 1, 1, 1); }

// il corpo intero in 100x110, piedi a (46,104), rivolto a destra
function body(c, a, color, pose, frame) {
  const s = dark(color, .4), l = light(color, .35), b = frame % 2, y = b, f = FUR[a][0], x = 46, sway = [0, 2, 3, 1][frame];
  // falde dello spolverino, mosse dal vento
  P(c, '#4a2b1a', [x - 13, 56 + y], [x + 9, 56 + y], [x + 8, 92], [x - 2 - sway, 95], [x - 15 - sway * 2, 93]); P(c, '#6b4128', [x - 13, 56 + y], [x - 5, 56 + y], [x - 8 - sway, 94], [x - 16 - sway * 2, 93]); for (let i = 0; i < 5; i++) R(c, '#38200f', x - 11 - sway * i / 3, 68 + i * 5, 1, 4);
  if (a === 'gatto' || a === 'leone' || a === 'volpe') { const t = [[-14, 78], [-21, 76], [-26, 70 - sway], [-26, 62 - sway]]; t.forEach(([p, q], i) => E(c, i === 3 && a !== 'gatto' ? (a === 'volpe' ? '#fff6ea' : '#8a4517') : f, x + p, q, a === 'volpe' ? 5 : 3, 4)); }
  // gambe, sovrapantaloni con le frange, stivali con lo sperone
  for (const [q, k, m] of [[-9, '#2b2440', '#3d3459'], [3, '#3d3459', '#574c7d']]) { P(c, k, [x + q - 1, 74], [x + q + 10, 74], [x + q + 9, 97], [x + q, 97]); R(c, m, x + q + 6, 75, 2, 21); P(c, '#7d5230', [x + q - 1, 76], [x + q + 5, 76], [x + q + 4, 94], [x + q - 1, 94]); for (let i = 0; i < 6; i++) R(c, '#a8743f', x + q - 2, 77 + i * 3, 2, 2); }
  for (const q of [-10, 3]) { P(c, '#5a2d14', [x + q, 92], [x + q + 10, 92], [x + q + 10, 98], [x + q + 16, 101], [x + q + 16, 104], [x + q, 104]); R(c, '#8a4d22', x + q + 6, 93, 3, 6); R(c, '#2f1509', x + q, 103, 16, 2); R(c, '#ffd34d', x + q - 3, 99, 3, 1); R(c, '#ffd34d', x + q - 4, 98, 1, 3); }
  // braccio dietro
  P(c, s, [x - 11, 51 + y], [x - 5, 50 + y], [x - 8, 66 + y], [x - 15, 65 + y]); E(c, dark(f, .25), x - 11, 68 + y, 3, 3);
  // camicia, gilet, stella, fazzoletto
  P(c, color, [x - 11, 48 + y], [x + 9, 47 + y], [x + 12, 53 + y], [x + 10, 74], [x - 9, 74]); P(c, s, [x - 11, 48 + y], [x - 5, 48 + y], [x - 5, 74], [x - 9, 74]); R(c, l, x + 7, 52 + y, 2, 18); for (let i = 0; i < 4; i++) R(c, '#fff3c9', x + 4, 55 + y + i * 5, 1, 1);
  P(c, '#3f2a4a', [x - 10, 48 + y], [x - 1, 48 + y], [x + 2, 58 + y], [x, 73], [x - 9, 73]); P(c, '#5a3f69', [x + 7, 48 + y], [x + 11, 53 + y], [x + 10, 73], [x + 6, 73]); R(c, '#2b1b35', x - 2, 52 + y, 1, 20);
  for (const [q, w] of [[0, 1], [1, 3], [2, 7], [3, 5], [4, 5], [5, 3]]) R(c, q < 3 ? '#ffe27a' : '#e0a51e', x - 5 - (w >> 1), 57 + y + q, w, 1);
  // cinturone con proiettili, fibbia e fondina
  R(c, '#4a2611', x - 10, 71, 21, 5); R(c, '#7a4522', x - 10, 71, 21, 1); for (let i = 0; i < 4; i++) R(c, '#ffd34d', x - 8 + i * 3, 72, 1, 3); R(c, '#ffe27a', x + 5, 71, 5, 5); R(c, '#a8700f', x + 6, 72, 3, 3);
  P(c, '#6b3a1b', [x - 3, 75], [x + 5, 75], [x + 4, 88], [x - 1, 88]); R(c, '#96592e', x + 3, 76, 1, 11);
  if (pose !== 'shoot' && pose !== 'blow') { R(c, '#8a4d22', x - 2, 68, 4, 8); R(c, '#b56d35', x - 1, 69, 1, 6); R(c, '#5b6480', x + 1, 73, 4, 3); }
  // testa e fazzoletto
  head(c, a, x + 1, 33 + y, pose === 'out' ? 'out' : pose === 'blow' ? 'blink' : 'hard');
  P(c, '#d8343f', [x - 10, 44 + y], [x + 11, 43 + y], [x + 8, 49 + y], [x + 3, 56 + y], [x - 2, 50 + y]); R(c, '#ff7a72', x + 2, 45 + y, 7, 1); for (const [p, q] of [[-5, 46], [0, 48], [5, 47], [2, 52]]) R(c, '#ffe9c4', x + p, q + y, 1, 1); P(c, '#a8202e', [x - 10, 45 + y], [x - 16 - sway, 42 + y], [x - 17 - sway, 47 + y]);
  // braccio davanti: pronto sulla fondina, teso a sparare, o con la canna alla bocca
  if (pose === 'shoot') { P(c, color, [x + 2, 50], [x + 5, 47], [x + 24, 47], [x + 24, 53], [x + 4, 56]); R(c, l, x + 6, 47, 17, 1); R(c, s, x + 6, 53, 17, 2); R(c, '#4a2611', x + 22, 46, 3, 8); E(c, f, x + 28, 50, 3, 3); revolver(c, x + 30, 45); }
  else if (pose === 'blow') { P(c, color, [x + 2, 50 + y], [x + 9, 50 + y], [x + 19, 58 + y], [x + 14, 62 + y], [x + 3, 58 + y]); P(c, l, [x + 14, 60 + y], [x + 19, 58 + y], [x + 24, 47 + y], [x + 19, 46 + y]); E(c, f, x + 22, 44 + y, 3, 3); R(c, '#5b6480', x + 21, 29 + y, 3, 13); R(c, '#aab4d0', x + 23, 29 + y, 1, 12); R(c, '#3a405a', x + 20, 37 + y, 5, 5); R(c, '#8a4d22', x + 18, 43 + y, 4, 4); }
  else if (pose === 'out') { P(c, color, [x + 2, 50], [x + 8, 50], [x + 22, 38], [x + 18, 34]); E(c, f, x + 21, 35, 3, 3); }
  else { P(c, color, [x + 3, 50 + y], [x + 10, 50 + y], [x + 16, 62 + y], [x + 11, 66 + y], [x + 5, 60 + y]); R(c, l, x + 11, 55 + y, 2, 5); P(c, s, [x + 11, 66 + y], [x + 16, 62 + y], [x + 11, 71 + y], [x + 7, 70 + y]); E(c, f, x + 7, 71 + y, 3, 2); for (let i = 0; i < 3; i++) R(c, light(f, .3), x + 5 + i * 2, 73 + y, 1, (frame + i) % 3 ? 2 : 3); }
}
// contorno scuro, e un filo di sole sul lato rivolto al centro della strada
function finish(c, w, h) {
  const img = c.getImageData(0, 0, w, h), src = new Uint8ClampedArray(img.data), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 99, k = hex(INK);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (at(x, y)) { if (!at(x + 1, y) || !at(x + 2, y) && y % 2) { const g = [255, 222, 140]; for (let j = 0; j < 3; j++) img.data[i + j] = src[i + j] + (g[j] - src[i + j]) * .62; } } else if (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1)) { img.data[i] = k[0]; img.data[i + 1] = k[1]; img.data[i + 2] = k[2]; img.data[i + 3] = 255; } }
  c.putImageData(img, 0, 0);
}
const cache = new Map();
const memo = (key, w, h, paint) => { if (!cache.has(key)) { if (cache.size > 200) cache.clear(); const [el, c] = surface(w, h); paint(c); finish(c, w, h); cache.set(key, el); } return cache.get(key); };
const sprite = (p, pose, frame, hatted) => memo([p.animal, p.color, pose, frame, hatted].join(), 100, 110, c => { body(c, p.animal, p.color, pose, frame); if (hatted) hat(c, 46, (p.animal === 'rana' ? 19 : 24) + frame % 2, p.color); });
const hatSprite = p => memo('hat' + p.color, 60, 60, c => hat(c, 29, 38, p.color, true));
const face = p => memo('face' + p.animal, 44, 52, c => head(c, p.animal, 20, 36, 'open'));

// ---------------------------------------------------------------- lo sfondo
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function gradient(c, x, y, w, h, stops) { const img = c.createImageData(w, h), n = stops.length - 1, cols = stops.map(hex); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = j / h * n, k = Math.min(n, Math.floor(v) + (v % 1 > (BAYER[(j % 4) * 4 + i % 4] + .5) / 16 ? 1 : 0)), o = (j * w + i) * 4; img.data[o] = cols[k][0]; img.data[o + 1] = cols[k][1]; img.data[o + 2] = cols[k][2]; img.data[o + 3] = 255; } c.putImageData(img, x, y); }
export { INK, TAU, mix, dark, light, clamp, rnd, surface, R, E, P, T, TC, width, fit, FUR, head, finish, face, gradient };
function mesa(c, x, w, h, base, k, edge) { P(c, k, [x - w * .62, base], [x - w * .44, base - h * .42], [x - w * .4, base - h], [x + w * .36, base - h], [x + w * .42, base - h * .45], [x + w * .66, base]); for (let i = 0; i < w * .7; i += 4) R(c, i % 3 ? edge : dark(k, .18), x - w * .36 + i, base - h + 2 + rnd(i) * 3, 1 + (i % 3), h * (.25 + .35 * rnd(i + 4))); R(c, edge, x - w * .4, base - h, w * .76, 1); }
function house(c, o) {
  const { x, w, top, base, wall, name, sun, mid } = o, d = dark(wall, .35), l = light(wall, .2), h = base - top;
  R(c, wall, x, top + 14, w, h - 14); for (let y = top + 18; y < base; y += 5) { R(c, d, x, y, w, 1); for (let i = 0; i < 5; i++) R(c, i % 2 ? d : l, x + rnd(y + i * 9) * (w - 6), y + 2, 3 + rnd(i + y) * 6, 1); }
  // facciata finta, cornicione e insegna
  P(c, d, [x - 3, top + 16], [x - 3, top + 6], [x + w * .2, top + 6], [x + w * .26, top - 4], [x + w * .74, top - 4], [x + w * .8, top + 6], [x + w + 3, top + 6], [x + w + 3, top + 16]);
  P(c, wall, [x, top + 15], [x, top + 9], [x + w * .22, top + 9], [x + w * .28, top], [x + w * .72, top], [x + w * .78, top + 9], [x + w, top + 9], [x + w, top + 15]); R(c, l, x + w * .28, top - 4, w * .45, 1); for (let i = 3; i < w; i += 7) R(c, d, x + i, top + 16, 4, 3);
  const z = (o.z || 2) > 1 && width(name, 2) + 16 <= w ? 2 : 1, bw = width(name, z) + 12, sx = x + (w - bw) / 2; R(c, INK, sx - 2, top + 19, bw + 4, 7 * z + 9); R(c, '#f0d9a6', sx, top + 21, bw, 7 * z + 5); R(c, '#d9b878', sx, top + 24 + 7 * z, bw, 2); T(c, name, sx + 6, top + 23, z, '#7a2430'); for (const q of [sx + 2, sx + bw - 3]) R(c, INK, q, top + 23, 1, 1);
  // finestre accese al piano di sopra
  const wy = top + 32 + 7 * z; o.windows.forEach(q => { const wx = x + w * q - 11; R(c, INK, wx - 3, wy - 3, 28, 30); R(c, '#caa06a', wx - 2, wy - 2, 26, 28); gradient(c, wx, wy, 22, 24, ['#ffe9a0', '#ffc65c', '#f09a3c']); o.panes.push([wx, wy]); });
  // tettoia di scandole, pali, ombra del portico
  const py = mid; R(c, dark(wall, .62), x, py + 10, w, base - py - 10); for (let y = py + 14; y < base; y += 5) R(c, dark(wall, .75), x, y, w, 1);
  for (const q of o.lit) { R(c, INK, x + w * q - 9, py + 17, 18, 18); gradient(c, Math.round(x + w * q - 7), py + 19, 14, 14, ['#ffdf8c', '#f2a544']); R(c, INK, x + w * q - 1, py + 19, 1, 14); R(c, INK, x + w * q - 7, py + 25, 14, 1); }
  const dx = x + w * o.door; R(c, INK, dx - 11, py + 14, 22, base - py - 14); gradient(c, Math.round(dx - 9), py + 16, 18, base - py - 16, ['#ffb95a', '#b05a2c', '#4a2430']); if (o.swing) for (const s of [-1, 1]) { R(c, '#8a4d22', dx + (s < 0 ? -9 : 1), py + 26, 8, 16); for (let i = 0; i < 5; i++) R(c, '#5a2d14', dx + (s < 0 ? -8 : 2), py + 28 + i * 3, 6, 1); } else { R(c, '#6b3a1b', dx - 9, py + 16, 18, base - py - 16); R(c, '#ffd34d', dx + 5, py + 32, 2, 2); for (let i = 0; i < 4; i++) R(c, INK, dx - 5 + i * 3, py + 19, 1, 9); }
  P(c, '#5a3040', [x - 5, py + 11], [x + 2, py], [x + w - 2, py], [x + w + 5, py + 11]); for (let r = 0; r < 3; r++) for (let i = -1; i < w / 7 + 1; i++) R(c, (i + r) % 3 ? '#7a4650' : '#8f5860', x + i * 7 + (r % 2) * 3, py + 1 + r * 3, 6, 2); R(c, INK, x - 5, py + 11, w + 10, 2);
  for (let i = 0; i < 4; i++) { const px = x + 2 + i * (w - 8) / 3; R(c, INK, px - 1, py + 13, 6, base - py - 13); R(c, '#8a5a3a', px, py + 13, 4, base - py - 13); R(c, sun > 0 ? '#ffd08a' : '#5f3a28', px + 3, py + 13, 1, base - py - 13); R(c, sun < 0 ? '#ffd08a' : '#5f3a28', px, py + 13, 1, base - py - 13); }
  R(c, INK, x - 6, base, w + 12, 7); for (let i = -6; i < w + 6; i += 9) { R(c, i % 2 ? '#9a6540' : '#875536', x + i, base, 8, 5); R(c, '#c58a56', x + i, base, 8, 1); }
  R(c, '#ffd98a', sun > 0 ? x + w - 1 : x, top + 16, 1, py - top - 16);
}
const barrel = (c, x, y) => { P(c, '#6b3a1b', [x - 6, y], [x - 8, y - 9], [x - 6, y - 19], [x + 6, y - 19], [x + 8, y - 9], [x + 6, y]); for (const q of [-4, -1, 3]) R(c, '#8f5529', x + q, y - 18, 2, 17); R(c, '#3a405a', x - 7, y - 15, 15, 2); R(c, '#3a405a', x - 7, y - 5, 15, 2); E(c, '#4a2611', x, y - 19, 6, 1); };
const cactus = (c, x, y, s, k, l) => { const q = (a, b, w, h) => { R(c, k, x + a * s, y + b * s, w * s, h * s); R(c, l, x + (a + w) * s - 2, y + b * s + 1, 1, h * s - 2); }; q(-3, -34, 7, 34); q(-13, -24, 5, 12); q(-13, -15, 11, 5); q(9, -29, 5, 13); q(3, -19, 11, 5); };

function scenery(W, H, gy) {
  const [el, c] = surface(W, H), cx = Math.round(W / 2), panes = [], tall = H > W;
  gradient(c, 0, 0, W, gy, ['#3a1c55', '#6b2a66', '#a93a62', '#dd5a4e', '#f58a4a', '#ffbf62', '#ffe08e']);
  for (let i = 0; i < W / 9; i++) R(c, i % 4 ? '#c98fb8' : '#ffe9c4', rnd(i) * W, rnd(i + 60) * gy * .28, 1, 1);
  const sy = gy - 24, r = Math.round(Math.min(W, H) * .2); E(c, '#ffd070', cx, sy, r + 5, r + 5); E(c, '#ffe89a', cx, sy, r, r); E(c, '#fff6c9', cx, sy, r - 7, r - 7); for (const [o, h] of [[6, 1], [12, 2], [19, 3]]) R(c, '#ffc26a', cx - r - 4, sy + o, r * 2 + 9, h);
  mesa(c, cx - 78, 88, 48, gy, '#b0506a', '#d9736a'); mesa(c, cx + 92, 70, 60, gy, '#b0506a', '#d9736a'); mesa(c, cx + 34, 34, 26, gy, '#9c4468', '#cf6a66'); mesa(c, cx - 34, 26, 34, gy, '#9c4468', '#cf6a66');
  P(c, '#7a3558', [0, gy + 1], [0, gy - 10], [W * .2, gy - 14], [W * .36, gy - 5], [W * .5, gy - 3], [W * .66, gy - 7], [W * .85, gy - 13], [W, gy - 9], [W, gy + 1]);
  // la chiesetta in fondo alla strada e il serbatoio dell'acqua
  const k = '#5a2a4c', e = '#ffb070', bx = cx - 21; P(c, k, [bx - 11, gy + 2], [bx - 11, gy - 17], [bx, gy - 26], [bx + 11, gy - 17], [bx + 11, gy + 2]); R(c, k, bx - 4, gy - 38, 8, 16); P(c, k, [bx - 6, gy - 37], [bx, gy - 48], [bx + 6, gy - 37]); R(c, k, bx, gy - 54, 1, 7); R(c, k, bx - 2, gy - 52, 5, 1); R(c, '#ffd98a', bx - 1, gy - 34, 3, 5); R(c, '#ffd98a', bx - 2, gy - 8, 4, 10); R(c, e, bx + 10, gy - 17, 1, 18);
  const tx = cx + 27; for (const q of [-8, 7]) R(c, k, tx + q, gy - 18, 2, 20); R(c, k, tx - 7, gy - 10, 15, 1); R(c, k, tx - 10, gy - 34, 21, 17); P(c, k, [tx - 12, gy - 33], [tx, gy - 42], [tx + 13, gy - 33]); R(c, e, tx - 10, gy - 33, 1, 15); R(c, '#7a3a5c', tx - 6, gy - 33, 1, 15); R(c, '#7a3a5c', tx + 2, gy - 33, 1, 15);
  // la terra battuta, coi solchi dei carri che vanno verso il sole
  gradient(c, 0, gy, W, H - gy, ['#ffcf80', '#f0a75c', '#dc8a4a', '#c06f42', '#9a5340', '#7a3f3e']);
  for (const s of [-1, 1]) for (let y = gy + 2; y < H; y++) { const q = (y - gy) / (H - gy), wx = cx + s * (4 + q * W * .16) + Math.sin(y * .22) * q * 2; R(c, '#a8603f', wx, y, 1 + q * 6, 1); R(c, '#ffd694', wx + s * -1, y, 1, 1); }
  for (let i = 0; i < W * .6; i++) { const q = rnd(i) ** 1.5, y = gy + 3 + q * (H - gy - 4), x = rnd(i + 500) * W; R(c, i % 3 ? '#8a4c3c' : '#ffdc9c', x, y, 1 + q * 4, 1); if (i % 11 === 0) { E(c, '#8a5a4c', x, y, 2 + q * 3, 1 + q * 2); R(c, '#e0ae86', x, y - 1 - q, 2 + q * 2, 1); } }
  const base = gy + 17, top = tall ? gy - 122 : gy - 118, mid = base - 58, w = tall ? 52 : 126;
  if (!tall) { house(c, { x: cx - 122, w: 62, top: gy - 72, base: gy + 7, mid: gy - 38, wall: '#8a5068', name: str('EMPORIO'), z: 1, windows: [], lit: [.25], door: .7, sun: 1, panes: [] }); house(c, { x: cx + 60, w: 62, top: gy - 78, base: gy + 7, mid: gy - 38, wall: '#7a5a72', name: str('BANCA'), z: 1, windows: [], lit: [.75], door: .3, sun: -1, panes: [] }); }
  house(c, { x: tall ? -7 : -5, w, top, base, mid, wall: '#a85a48', name: str('SALOON'), z: tall ? 1 : 2, windows: tall ? [.52] : [.24, .74], lit: tall ? [] : [.2], door: tall ? .5 : .62, swing: true, sun: 1, panes }); house(c, { x: tall ? W - 45 : W - 121, w, top: top + 10, base, mid, wall: '#6d6488', name: tall ? str('BANCA') : str('SCERIFFO'), windows: tall ? [.48] : [.26, .76], z: tall ? 1 : 2, lit: tall ? [] : [.8], door: tall ? .5 : .38, sun: -1, panes });
  if (!tall) { barrel(c, 118, base + 5); barrel(c, 131, base + 8); R(c, INK, W - 148, base - 9, 24, 17); R(c, '#9a6540', W - 147, base - 8, 22, 15); for (let i = 0; i < 3; i++) R(c, '#6b4128', W - 147, base - 5 + i * 5, 22, 1); T(c, 'TNT', W - 145, base - 5, 1, '#7a2430'); }
  return { el, panes };
}

export function createWestern(canvas, W, H) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
  const tall = H > W, gy = Math.round(H * (tall ? .63 : .6)), feet = Math.round(H * (tall ? .885 : .925)), spots = tall ? [W * .23, W * .77] : [W * .235, W * .765], cx = W / 2, z = tall ? 1 : 1.12;
  let back, made;                                        // le insegne sono nel fondale: si ridisegna se cambia la lingua
  const front = surface(W, H)[0], fc = front.getContext('2d');
  if (!tall) { cactus(fc, 12, H + 2, 1.7, '#2f1a38', '#8a3f4e'); for (const x of [W - 62, W - 22]) { R(fc, '#2f1a38', x, H - 44, 8, 44); R(fc, '#a3505a', x, H - 44, 1, 44); } P(fc, '#2f1a38', [W - 74, H - 34], [W, H - 38], [W, H - 31], [W - 74, H - 27]); P(fc, '#2f1a38', [W - 74, H - 17], [W, H - 14], [W, H - 7], [W - 74, H - 10]); R(fc, '#a3505a', W - 74, H - 34, 30, 1); }

  // sprite coi piedi in (x,y); side 1 guarda a destra; turn = quanto è caduto all'indietro (0-1)
  function stand(img, x, y, side, turn = 0, sx = 1, sy = 1) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(side * z * sx, z * sy); if (turn) c.rotate(-Math.PI / 2 * turn); c.drawImage(img, -46, -104); c.restore(); }
  function shadow(x, y, k = 1, wide = 0) { c.globalAlpha = .34; for (let j = 0; j < 20; j++) { const w = (15 + j * .35 + wide) * k * (1 - j / 34); R(c, '#4a1c3a', x - w + (x - cx) * j * .006, y - 2 + j, w * 2, 1); } c.globalAlpha = 1; }
  function board(text, age, out) {
    const zz = Math.max(1, Math.min(tall ? 4 : 6, Math.floor((tall ? W - 26 : 270) / (width(text, 1) + 6)))), w = width(text, zz) + zz * 5, h = zz * 11, k = clamp(age / .11), end = tall ? H * .17 : 24, wob = age > .11 ? Math.sin(age * 34) * Math.exp(-age * 9) * 5 : 0, y = -h - 8 + (end + h + 8) * k * k + wob, x = cx - w / 2;
    for (const q of [x + 14, x + w - 18]) for (let j = Math.round(y) - 1; j > -6; j -= 5) { R(c, INK, q, j - 4, 4, 6); R(c, '#aab4d0', q + 1, j - 3, 2, 3); }
    R(c, 'rgba(28,15,36,.45)', x + 4, y + 5, w, h); R(c, INK, x - 3, y - 2, w + 6, h + 4); R(c, INK, x - 1, y - 4, w + 2, h + 8); R(c, '#a8683a', x, y, w, h); R(c, '#cf8d52', x, y, w, 2); R(c, '#7a4522', x, y + h - 3, w, 3);
    for (let j = 0; j < 4; j++) { R(c, '#7a4522', x, y + (j + 1) * h / 4, w, 1); for (let i = 0; i < w / 14; i++) R(c, i % 2 ? '#8f5529' : '#bd7a45', x + rnd(i + j * 9) * (w - 12), y + (j + rnd(i + j)) * h / 4 + 1, 4 + rnd(i) * 8, 1); }
    for (const [p, q] of [[4, 4], [w - 6, 4], [4, h - 7], [w - 6, h - 7]]) { R(c, INK, x + p, y + q, 3, 3); R(c, '#d9dff0', x + p, y + q, 1, 1); }
    const tx = cx - width(text, zz) / 2, ty = y + zz * 2; T(c, text, tx + zz * .5, ty + zz * .6, zz, '#4a1f1a'); T(c, text, tx, ty, zz, '#fff2cc');
  }
  function flash(x, y, s, t) { const k = 1 - t / .13; if (k <= 0) return; c.fillStyle = '#ff8a3d'; for (const [q, col] of [[1, '#ff7a2d'], [.72, '#ffd34d'], [.4, '#ffffff']]) { const r = 21 * k * q; for (let i = 0; i < 8; i++) { const g = i / 8 * TAU, e = r * (i % 2 ? .75 : 1.25); P(c, col, [x + Math.cos(g - .35) * r * .45, y + Math.sin(g - .35) * r * .45], [x + Math.cos(g) * e + s * r * .3, y + Math.sin(g) * e], [x + Math.cos(g + .35) * r * .45, y + Math.sin(g + .35) * r * .45]); } E(c, col, x, y, r * .5, r * .5); } }
  function puff(x, y, t, n, spread, col = '#f3d3a4') { for (let i = 0; i < n; i++) { const k = clamp(t / (.7 + rnd(i) * .6)); if (k >= 1) continue; const g = rnd(i + 7) * Math.PI, r = (2 + 6 * rnd(i + 2)) * (1 - k * k); E(c, i % 3 ? col : light(col, .5), x + Math.cos(g) * spread * k * (.4 + rnd(i)), y - Math.sin(g) * spread * .5 * k, r, r * .8); } }

  // stato: t, age (secondi dall'inizio della manche), players, stars, word, wordAge, show, winner, early, crowd, calm
  function draw(s) {
    if (made !== getLang()) { made = getLang(); back = scenery(W, H, gy); }
    const { t, players, calm } = s, show = s.show ?? -1, slip = s.early === null || s.early === undefined ? 0 : .55, hit = show - slip - .07, fired = show >= slip && s.winner !== null && show >= 0, loser = s.winner === null ? null : 1 - s.winner;
    c.save(); if (!calm && fired && hit < .3) c.translate(Math.round(Math.sin(t * 90) * 4 * (1 - hit / .3)), Math.round(Math.cos(t * 77) * 2 * (1 - hit / .3)));
    c.drawImage(back.el, 0, 0);
    // nuvole lunghe illuminate da sotto
    for (let i = 0; i < 5; i++) { const w = 34 + rnd(i) * 50, x = (rnd(i + 9) * (W + 160) + t * (1.2 + i * .5)) % (W + 160) - 90, y = gy * (.1 + .12 * i); if (y > gy * .5 && Math.abs(x + w / 2 - cx) < W) c.globalAlpha = .85; if (tall ? y < gy * .34 : Math.abs(x + w / 2 - cx) < 130) { R(c, '#7d3570', x + 6, y - 3, w * .6, 3); R(c, '#a84a72', x, y, w, 3); R(c, '#ffb27a', x + 4, y + 3, w * .8, 1); } c.globalAlpha = 1; }
    // la gente alle finestre: sono gli altri giocatori
    const scared = fired && hit < 1.1; back.panes.forEach(([x, y], i) => { const p = s.crowd?.[i]; if (!p) return; const bob = scared ? 15 : Math.max(0, Math.sin(t * 1.3 + i * 2) * 2); c.save(); c.beginPath(); c.rect(x, y, 22, 24); c.clip(); c.translate(x + 11, y + 25 + Math.round(bob)); c.scale((x < cx ? 1 : -1) * .72, .72); c.drawImage(face(p), -21, -49); c.restore(); R(c, 'rgba(90,45,20,.9)', x, y + 11, 22, 1); });
    // tremolio delle lanterne
    for (const [x, q] of tall ? [] : [[70, 0], [W - 70, 3]]) { const g = .75 + .25 * Math.sin(t * 9 + q) * Math.sin(t * 5.3 + q), y = gy - 28; c.globalAlpha = .16 * g; E(c, '#ffd070', x, y + 4, 17, 17); c.globalAlpha = .22 * g; E(c, '#ffe9a0', x, y + 4, 9, 9); c.globalAlpha = 1; R(c, INK, x - 3, y - 1, 7, 10); R(c, g > .8 ? '#fff3b8' : '#ffd34d', x - 1, y + 1, 3, 6); }
    // un avvoltoio gira davanti al sole
    { const a = t * .5, x = cx + Math.cos(a) * W * .16, y = gy * .36 + Math.sin(a * 2) * 6, f = Math.sin(t * 6) > 0 ? 0 : 3, d = Math.sin(a) > 0 ? -1 : 1; if (!s.word) { P(c, '#3a1838', [x - 9, y - 4 + f], [x, y], [x + 9, y - 4 + f], [x, y + 3]); R(c, '#3a1838', x + d * 4 - 1, y, 3, 2); } }
    // erba rotolante e polvere portata dal vento
    const roll = (s.age * 1 + s.seed * 1.7) % 6; if (roll < 4.6) { const x = -20 + roll / 4.6 * (W + 40), y = gy + (H - gy) * .4 - Math.abs(Math.sin(roll * 5)) * 13, a = roll * 6; shadow(x, gy + (H - gy) * .4 + 9, .5); E(c, '#8a5a34', x, y, 8, 8); for (let i = 0; i < 14; i++) { const g = a + i * .45; R(c, i % 2 ? '#c98d4e' : '#8a5a34', x + Math.cos(g) * (8 + i % 3), y + Math.sin(g) * (8 + i % 3), 2, 2); } for (let i = 0; i < 9; i++) { const g = a + i * .7, r = 3 + (i % 3) * 2.6; R(c, i % 2 ? '#d9a05c' : '#a8703a', x + Math.cos(g) * r - 1, y + Math.sin(g) * r - 1, 4, 1); R(c, '#e8bb78', x + Math.cos(g + 1) * r, y + Math.sin(g + 1) * r, 1, 3); } }
    for (let i = 0; i < 26; i++) { const x = (rnd(i) * W + t * (22 + 40 * rnd(i + 5))) % (W + 20) - 10, y = gy + rnd(i + 30) * (H - gy) + Math.sin(t * 2 + i) * 3; R(c, i % 2 ? '#ffe0a8' : '#f0b878', x, y, 2 + i % 3, 1); }

    // i due pistoleri
    players.forEach((p, i) => {
      const side = i ? -1 : 1, x = spots[i], frame = calm ? 0 : Math.floor(t * 2.6 + i * 1.7) % 4;
      if (i === loser && hit >= 0) {
        const k = clamp(hit / .5), turn = k < 1 ? k * k : 1 - .07 * Math.abs(Math.sin((hit - .5) * 13)) * Math.exp(-(hit - .5) * 7), room = Math.max(0, (tall ? 100 : 118) * z - (i ? W - x : x)), px = x + side * (room * k - 10 * k), hop = Math.sin(k * Math.PI) * 15;
        shadow(px - side * 40 * k, feet, 1, 30 * k); stand(sprite(p, 'out', 0, false), px, feet - hop - 12 * z * turn * .9, side, turn);
        if (hit > .45) puff(px - side * 45, feet + 2, hit - .45, 22, 62); if (hit < .5) puff(x + side * 6, feet - 52 * z, hit, 8, 20, '#ffd98a');
        // il cappello vola e si posa
        const h = clamp(hit / 1.15), hx = x - side * (tall ? -22 : 30) * h, hy = feet - 80 * z - Math.sin(h * Math.PI) * (tall ? 62 : 70) + h * h * (76 * z), land = h >= 1; c.save(); c.translate(Math.round(land ? x + side * (tall ? 22 : -30) : hx), Math.round(land ? feet + 4 : hy)); c.scale(side * z, z); if (!land) c.rotate(-h * TAU * 2); c.drawImage(hatSprite(p), -29, -34); c.restore();
        if (hit > .8) for (let j = 0; j < 4; j++) { const a = t * 4 + j * TAU / 4, sx = px - side * 72 * z + Math.cos(a) * 17, sy = feet - 33 + Math.sin(a) * 5; R(c, INK, sx - 3, sy - 1, 7, 3); R(c, INK, sx - 1, sy - 3, 3, 7); R(c, '#ffd34d', sx - 2, sy, 5, 1); R(c, '#ffd34d', sx, sy - 2, 1, 5); R(c, '#fff', sx, sy, 1, 1); }
        return;
      }
      const shooting = i === s.winner && show >= slip || i === s.early && show >= 0, since = i === s.early ? show : show - slip, blow = i === s.winner && since > 1;
      const kick = shooting && since < .25 ? Math.sin(since / .25 * Math.PI) * 5 : 0; shadow(x, feet); stand(sprite(p, blow ? 'blow' : shooting ? 'shoot' : 'idle', shooting && !blow ? 0 : frame, true), x - side * kick, feet, side);
      const gx = x + side * 46 * z, gyy = feet - 58 * z;
      if (shooting && i === s.early && since < .9) { puff(gx, gyy, since, 7, 14, '#c9c3dc'); if (since < .5) TC(c, str('CLIC'), x, feet - 106 * z - since * 14, tall ? 1 : 2, '#fff2cc'); }
      else if (shooting) { flash(gx + side * 6, gyy, side, since); if (since < 1) puff(gx + side * 8, gyy, since, 10, 26, '#d9d3e6'); }
      if (blow) for (let j = 0; j < 7; j++) { const k = (since * .7 + j / 7) % 1; c.globalAlpha = 1 - k; E(c, '#efe9f7', x + side * (24 * z + Math.sin(k * 7 + j) * 4 + k * 7), feet - 78 * z - k * 34, 1 + k * 4, 1 + k * 3); c.globalAlpha = 1; }
    });
    // la scia del proiettile
    if (fired && show - slip < .1) { const a = spots[s.winner] + (s.winner ? -52 : 52) * z, b = spots[loser], y = feet - 58 * z; R(c, '#fff', Math.min(a, b), y, Math.abs(a - b), 1); R(c, '#ffd34d', Math.min(a, b), y + 1, Math.abs(a - b), 1); }
    c.drawImage(front, 0, 0);

    if (s.word) board(trn('west.' + s.word, s.word), s.wordAge); else if (s.note && show > slip + .9) board(s.note, show - slip - .9);
    // stelle vinte, sotto i nomi
    players.forEach((p, i) => { const name = p.name.toUpperCase().slice(0, 12), q = tall || name.length > 7 ? 1 : 2, w = Math.max(width(name, q), 34) + 12, x = i ? W - w - 6 : 6, y = tall ? 8 : 8; R(c, INK, x - 1, y - 1, w + 2, 9 * q + 21); R(c, dark(p.color, .45), x, y, w, 9 * q + 19); R(c, p.color, x, y, w, 9 * q + 3); TC(c, name, x + w / 2 + 1, y + 3, q, 'rgba(28,15,36,.6)'); TC(c, name, x + w / 2, y + 2, q, '#fff'); for (let j = 0; j < 2; j++) { const sx = x + w / 2 - 8 + j * 16, sy = y + 9 * q + 11, on = s.stars[i] > j; for (const [d, l] of [[-5, 1], [-4, 1], [-3, 3], [-2, 11], [-1, 9], [0, 7], [1, 7], [2, 7], [3, 3]]) R(c, on ? (d < -1 ? '#ffe98a' : '#ffc02e') : 'rgba(28,15,36,.55)', sx - (l >> 1), sy + d, l, 1); if (on) { R(c, '#ffc02e', sx - 4, sy + 3, 3, 2); R(c, '#ffc02e', sx + 2, sy + 3, 3, 2); } else { R(c, 'rgba(28,15,36,.55)', sx - 4, sy + 3, 8, 2); } } if (s.times?.[i] && show > .9) { const tq = s.times[i] + ' MS', tw = width(tq, 1) + 8, ty = y + 9 * q + 22; R(c, INK, x + (w - tw) / 2, ty, tw, 13); TC(c, tq, x + w / 2, ty + 3, 1, '#fff2cc'); } });

    // primo piano degli sguardi all'inizio di ogni manche
    if (s.age < 1 && show < 0) { const k = Math.min(clamp(s.age / .16), clamp((1 - s.age) / .16)), h = Math.round(H * (tall ? .17 : .27)), zoom = tall ? 5 : 7; R(c, INK, 0, 0, W, H * .5 * k); R(c, INK, 0, H - H * .5 * k, W, H * .5 * k); players.forEach((p, i) => { const y = Math.round(H / 2 + (i ? 5 : -h - 5)), dx = Math.round((i ? 1 : -1) * W * (1 - k)); c.save(); c.beginPath(); c.rect(dx, y, W, h); c.clip(); R(c, dark(p.color, .3), dx, y, W, h); for (let j = 0; j < 18; j++) R(c, j % 2 ? p.color : dark(p.color, .15), dx + ((rnd(j) * W + s.age * (i ? -260 : 260)) % (W + 80) + W + 80) % (W + 80) - 40, y + j / 18 * h, 30 + rnd(j + 4) * 60, 2); c.translate(Math.round(W / 2 + dx), Math.round(y + h / 2)); c.scale(i ? -zoom : zoom, zoom); c.drawImage(sprite(p, 'idle', 0, true), -50, -33); c.restore(); R(c, '#ffe9b0', dx, y - 2, W, 2); R(c, '#ffe9b0', dx, y + h, W, 2); }); }
    if (!calm && fired && show - slip < .05) { c.globalAlpha = .75; R(c, '#fff6d9', 0, 0, W, H); c.globalAlpha = 1; }
    c.restore();
  }
  return { draw };
}
