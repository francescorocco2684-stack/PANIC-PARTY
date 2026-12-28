// La scena della scherma in pixel: il cortile del castello di notte. Pennelli e animali vengono da western.js.
// const scene = createFencing(canvas, 480, 270); scene.draw(stato) a ogni fotogramma.
import { INK, TAU, mix, dark, light, clamp, rnd, surface, R, E, P, T, TC, width, fit, FUR, head, finish, face, gradient } from './western.js';

const L = (c, k, x0, y0, x1, y1, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(c, k, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w); };
function rapier(c, x, y, a, len = 40) { const p = (d, s = 0) => [x + Math.cos(a) * d - Math.sin(a) * s, y + Math.sin(a) * d + Math.cos(a) * s]; L(c, '#6b7699', ...p(4), ...p(len), 2); L(c, '#f2f6ff', ...p(4), ...p(len + 3)); L(c, '#8a4d22', ...p(-5), ...p(0), 3); L(c, '#ffd34d', ...p(3, -5), ...p(3, 5), 2); E(c, '#e0a51e', ...p(1), 3, 3); R(c, '#fff3b0', ...p(1), 1, 1); }
function plume(c, x, y, color) {
  P(c, '#1d1530', [x - 22, y], [x - 15, y + 4], [x + 15, y + 2], [x + 23, y - 5], [x + 18, y - 4], [x - 16, y - 1]); R(c, '#3c2f58', x - 17, y - 1, 34, 2);
  P(c, '#2a2044', [x - 11, y], [x - 10, y - 10], [x - 4, y - 14], [x + 7, y - 13], [x + 11, y - 1]); P(c, '#43345f', [x, y - 3], [x + 1, y - 12], [x + 7, y - 12], [x + 10, y - 3]); R(c, color, x - 11, y - 4, 22, 3); R(c, '#ffd34d', x + 4, y - 5, 4, 5);
  for (let i = 0; i < 9; i++) E(c, i % 2 ? '#fff6e0' : light(color, .55), x - 4 - i * 2.6, y - 9 - Math.sin(i / 8 * 2.6) * 9, 4 - i * .25, 3); L(c, color, x - 3, y - 9, x - 24, y - 12);
}
// 140x122, piedi a y 110, rivolto a destra
function fencer(c, a, color, pose, frame) {
  const s = dark(color, .4), l = light(color, .35), lunge = pose === 'high' || pose === 'low', out = pose === 'hit', f = FUR[a][0], x = lunge ? 52 : 46, b = lunge || out ? 0 : frame % 2, y = b + (lunge ? 6 : 6), sway = [0, 2, 4, 2][frame];
  // mantello
  P(c, s, [x - 9, 47 + y], [x + 4, 47 + y], [x - 2, 82], [x - 16 - sway, 97], [x - 27 - sway * 2, 93]); P(c, dark(color, .62), [x - 9, 47 + y], [x - 5, 47 + y], [x - 15 - sway, 96], [x - 27 - sway * 2, 93]); for (let i = 0; i < 5; i++) R(c, '#ffd34d', x - 25 - sway * 2 + i * 4, 93 + (i >> 1), 2, 1);
  if (a === 'gatto' || a === 'leone' || a === 'volpe') [[-14, 82], [-22, 80], [-28, 74 - sway], [-28, 66 - sway]].forEach(([p, q], i) => E(c, i === 3 && a !== 'gatto' ? (a === 'volpe' ? '#fff6ea' : '#8a4517') : f, x + p, q, a === 'volpe' ? 5 : 3, 4));
  // gambe: in affondo quella davanti si allunga
  const feet = lunge ? [[-9, -22], [4, 22]] : out ? [[-9, -6], [3, 10]] : [[-9, -13], [3, 8]];
  feet.forEach(([q, g], i) => {
    P(c, i ? '#574c7d' : '#3d3459', [x + q - 1, 74 + b], [x + q + 11, 74 + b], [x + (q + g) / 2 + 9, 92], [x + (q + g) / 2 - 2, 92]); R(c, i ? '#7a6da6' : '#4f4472', x + (q + g) / 2 + 5, 80, 2, 10);
    P(c, i ? '#6b3a1b' : '#4a2611', [x + (q + g) / 2 - 3, 88], [x + (q + g) / 2 + 10, 88], [x + g + 9, 104], [x + g + 15, 107], [x + g + 15, 110], [x + g - 1, 110]); P(c, '#96592e', [x + (q + g) / 2 - 4, 87], [x + (q + g) / 2 + 11, 87], [x + (q + g) / 2 + 9, 92], [x + (q + g) / 2 - 3, 92]); R(c, '#2f1509', x + g - 1, 109, 17, 2);
  });
  // braccio dietro, alzato per l'equilibrio
  if (!out) { P(c, s, [x - 10, 50 + y], [x - 4, 52 + y], [x - 15, 62 + y], [x - 20, 57 + y]); P(c, s, [x - 20, 60 + y], [x - 15, 60 + y], [x - 18, 47 + y], [x - 23, 47 + y]); E(c, dark(f, .2), x - 20, 44 + y, 3, 3); }
  // farsetto con bottoni, spacchi e fascia
  P(c, color, [x - 11, 48 + y], [x + 9, 47 + y], [x + 12, 53 + y], [x + 10, 76 + b], [x - 10, 76 + b]); P(c, s, [x - 11, 48 + y], [x - 5, 48 + y], [x - 5, 76 + b], [x - 10, 76 + b]); R(c, l, x + 8, 52 + y, 2, 18);
  for (let i = 0; i < 4; i++) { R(c, '#ffd34d', x + 3, 54 + y + i * 5, 2, 2); R(c, s, x - 3, 56 + y + i * 5, 5, 1); } L(c, '#ffd34d', x - 9, 52 + y, x + 9, 71 + b, 3); L(c, '#b87c14', x - 9, 55 + y, x + 9, 74 + b);
  R(c, '#4a2611', x - 11, 74 + b, 22, 4); R(c, '#ffe27a', x + 4, 73 + b, 6, 6); R(c, '#a8700f', x + 6, 75 + b, 2, 2); P(c, s, [x - 12, 78 + b], [x + 11, 78 + b], [x + 13, 84 + b], [x - 14, 84 + b]); for (let i = 0; i < 6; i++) R(c, l, x - 11 + i * 4, 79 + b, 1, 4);
  head(c, a, x + 1, 33 + y, out ? 'out' : 'hard'); plume(c, x, (a === 'rana' ? 16 : 23) + y, color);
  // gorgiera
  for (let i = 0; i < 7; i++) E(c, i % 2 ? '#ffffff' : '#d8dcf0', x - 9 + i * 3.2, 47 + y + (i % 2), 3, 3);
  const arm = (pts, hx, hy) => { P(c, color, ...pts); L(c, l, pts[0][0] + 2, pts[0][1] + 1, pts[1][0] - 1, pts[1][1] + 1); E(c, '#f3e6c8', hx, hy, 4, 4); E(c, '#d9c39a', hx - 1, hy + 2, 2, 2); };
  if (pose === 'high') { arm([[x + 2, 50 + y], [x + 22, 37 + y], [x + 25, 42 + y], [x + 6, 58 + y]], x + 27, 38 + y); rapier(c, x + 29, 37 + y, .16, 42); }
  else if (pose === 'low') { arm([[x + 3, 53 + y], [x + 24, 65 + y], [x + 22, 70 + y], [x + 3, 61 + y]], x + 26, 68 + y); rapier(c, x + 28, 69 + y, -.06, 42); }
  else if (pose === 'parry') { arm([[x + 3, 51 + y], [x + 20, 54 + y], [x + 20, 60 + y], [x + 4, 60 + y]], x + 23, 57 + y); rapier(c, x + 25, 56 + y, -1.42, 40); }
  else if (out) { arm([[x + 2, 51 + y], [x + 18, 37 + y], [x + 22, 41 + y], [x + 7, 58 + y]], x + 21, 36 + y); P(c, s, [x - 10, 51 + y], [x - 5, 54 + y], [x - 20, 42 + y], [x - 22, 46 + y]); E(c, f, x - 22, 42 + y, 3, 3); }
  else { arm([[x + 3, 52 + y], [x + 17, 58 + y], [x + 16, 64 + y], [x + 4, 61 + y]], x + 20, 61 + y); rapier(c, x + 22, 60 + y, -.5 - (frame % 2) * .05, 38); }
}
const cache = new Map(), sprite = (p, pose, fr) => { const k = [p.animal, p.color, pose, fr].join(); if (!cache.has(k)) { const [el, c] = surface(140, 122); fencer(c, p.animal, p.color, pose, fr); finish(c, 140, 122); cache.set(k, el); } return cache.get(k); };

const STONE = ['#4b4574', '#544d80', '#433d69', '#5e578c'];
function bricks(c, x, y, w, h, seed, base = STONE) { R(c, '#2b2650', x, y, w, h); for (let j = 0; j < h; j += 7) for (let i = -(j / 7 % 2) * 7; i < w; i += 14) { const q = rnd(seed + i * 3.1 + j * 7.7), bx = Math.max(0, i), bw = Math.min(w, i + 13) - bx, bh = Math.min(6, h - j); if (bw < 1) continue; R(c, base[Math.floor(q * 4)], x + bx, y + j, bw, bh); R(c, '#6f679f', x + bx, y + j, bw, 1); if (q > .86) R(c, '#38335c', x + bx + 3, y + j + 3, 4, 1); } }
function merlons(c, x, y, w, n) { const s = w / n; for (let i = 0; i < n; i++) { if (i % 2) continue; bricks(c, Math.round(x + i * s), y - 11, Math.ceil(s), 12, i + x); R(c, '#9a90c8', x + i * s, y - 12, Math.ceil(s), 1); } R(c, '#2b2650', x, y + 1, w, 2); }
function courtyard(W, H, gy) {
  const [el, c] = surface(W, H), tall = H > W, cx = W / 2, panes = [], torches = [];
  gradient(c, 0, 0, W, gy, ['#0f1036', '#191a52', '#2c2670', '#4c3488', '#7c4794', '#c06a92']);
  for (let i = 0; i < W * gy / 700; i++) R(c, i % 5 ? '#9fa4e0' : '#fff6d9', rnd(i) * W, rnd(i + 90) * gy * .7, 1, 1);
  const mx = cx + (tall ? 8 : -40), my = tall ? 74 : 62, mr = tall ? 21 : 28; E(c, '#3a3486', mx, my, mr + 9, mr + 9); E(c, '#5a4fa6', mx, my, mr + 4, mr + 4); E(c, '#fff3cf', mx, my, mr, mr); E(c, '#ead9ae', mx + 5, my + 5, mr - 8, mr - 9); E(c, '#fff3cf', mx + 2, my + 1, mr - 7, mr - 8); for (const [a, b, r] of [[-9, -6, 4], [6, 8, 5], [9, -9, 2], [-4, 11, 3]]) E(c, '#dcc791', mx + a, my + b, r, r - 1);
  // montagne e torri lontane
  P(c, '#3a2f74', [0, gy], [0, gy - 84], [W * .16, gy - 110], [W * .34, gy - 78], [W * .55, gy - 118], [W * .74, gy - 82], [W * .9, gy - 106], [W, gy - 88], [W, gy]);
  for (const [q, h] of [[.36, 122], [.43, 104], [.62, 128]]) { const tx = W * q; R(c, '#2a2360', tx, gy - h, 13, h); P(c, '#2a2360', [tx - 4, gy - h], [tx + 6, gy - h - 24], [tx + 17, gy - h]); R(c, '#ffcf70', tx + 5, gy - h + 9, 3, 5); R(c, '#5a4fa6', tx + 12, gy - h, 1, h); }
  // muro di cinta con camminamento
  const wt = gy - (tall ? 82 : 84); bricks(c, 0, wt, W, gy - wt + 4, 3); merlons(c, 0, wt, W, tall ? 13 : 33); R(c, '#2b2650', 0, wt + 12, W, 3); R(c, '#7d74ae', 0, wt + 11, W, 1);
  // portone con la grata
  const gw = tall ? 25 : 34, gt = gy - 50; for (let r = 5; r >= 0; r--) { const k = r > 3 ? '#8d84bd' : r > 1 ? '#6f679f' : '#0e0c26'; E(c, k, cx, gt, gw + r, gw * .8 + r); R(c, k, cx - gw - r, gt, gw * 2 + r * 2 + 1, gy - gt + 4); }
  gradient(c, Math.round(cx - gw + 2), gt, gw * 2 - 4, gy - gt + 4, ['#0e0c26', '#241c4a', '#6a3a4c']); for (let i = -gw + 5; i < gw; i += 8) { R(c, '#8089ad', cx + i, gt - 16, 2, 46); R(c, '#c3cbe6', cx + i, gt - 16, 1, 46); P(c, '#8089ad', [cx + i - 1, gt + 29], [cx + i + 3, gt + 29], [cx + i + 1, gt + 35]); } for (let j = -10; j < 28; j += 9) R(c, '#6a7296', cx - gw + 2, gt + j, gw * 2 - 4, 2);
  // torri di lato con le finestre da cui guardano gli altri
  const tw = tall ? 46 : 104, tt = gy - (tall ? 150 : 138);
  for (const s of [0, 1]) {
    const x = s ? W - tw : 0; bricks(c, x, tt, tw, gy - tt + 6, 40 + s * 9); R(c, '#241f48', s ? x : x + tw - 1, tt, 1, gy - tt); R(c, '#8d84bd', s ? x + 1 : x + tw - 2, tt, 1, gy - tt); bricks(c, x - (s ? 5 : 0), tt - 6, tw + 5, 9, 70); merlons(c, x - (s ? 5 : 0), tt - 6, tw + 5, tall ? 5 : 11);
    for (const q of tall ? [.5] : [.27, .73]) { const wx = Math.round(x + tw * q) - 11, wy = tt + 22; E(c, '#8d84bd', wx + 11, wy + 2, 15, 13); R(c, '#8d84bd', wx - 4, wy + 2, 31, 28); E(c, INK, wx + 11, wy + 2, 12, 10); R(c, INK, wx - 1, wy + 2, 25, 25); gradient(c, wx, wy, 22, 25, ['#ffe9a0', '#ffc65c', '#e88a3c']); R(c, '#a59cd0', wx - 6, wy + 28, 35, 4); R(c, '#2b2650', wx - 6, wy + 32, 35, 1); panes.push([wx, wy]); }
    torches.push([x + (s ? 6 : tw - 6), gy - 44]);
    for (let i = 0; i < 46; i++) { const q = rnd(i + s * 70), v = rnd(i + 31); E(c, ['#1f5a4a', '#2f7a58', '#4b9a62'][i % 3], s ? W - q * q * 20 : q * q * 20, gy - v * 72, 3, 2); }
  }
  if (!tall) for (const s of [-1, 1]) torches.push([cx + s * 50, gt + 2]);
  // selciato in prospettiva, più chiaro al centro
  gradient(c, 0, gy, W, H - gy, ['#6a5c92', '#5c5088', '#4d4378', '#3d3565', '#2d2750']);
  for (let y = gy, r = 0; y < H; r++) { const h = 4 + r * 2.3, s = 13 + r * 6; for (let i = -1; i < W / s / 2 + 2; i++) for (const m of [-1, 1]) { const x = cx + m * (i * s + (r % 2) * s / 2), q = rnd(r * 13 + i * 5 + m), near = clamp(1 - Math.abs(x - cx) / (W * .55)); R(c, mix(q > .5 ? '#5a4f86' : '#4a4174', '#b98a86', near * .5 + q * .12), x + 1, y + 1, s - 2, h - 2); R(c, mix('#7d72a8', '#ffd79a', near * .6), x + 2, y + 1, s - 4, 1); } y += h; }
  if (!tall) for (const [x, k] of [[128, 0], [W - 128, 1]]) { P(c, '#5a3420', [x - 13, gy + 22], [x - 11, gy - 4], [x + 11, gy - 4], [x + 13, gy + 22]); for (const q of [-8, -2, 4]) { L(c, '#c3cbe6', x + q + 2, gy - 22, x + q, gy + 12); L(c, '#8089ad', x + q + 3, gy - 22, x + q + 1, gy + 12); R(c, '#ffd34d', x + q - 1, gy - 9, 6, 2); R(c, '#8a4d22', x + q, gy - 15, 3, 6); } R(c, '#8f5529', x - 13, gy + 2, 26, 4); R(c, '#c98a4a', x - 13, gy + 2, 26, 1); R(c, '#8f5529', x - 14, gy + 18, 28, 5); }
  return { el, panes, torches };
}
function scroll(c, s, cx, y, z, k) { const f = fit(s, c.canvas.width - 40, z), w = f.w + 18, h = f.h + 10, x = Math.round(cx - w / 2); if (k < 1) y -= (1 - k) * 30; R(c, INK, x - 2, y - 2, w + 4, h + 4); R(c, '#f0dcae', x, y, w, h); R(c, '#fff1cc', x, y, w, 2); R(c, '#cfae74', x, y + h - 2, w, 2); for (const q of [x - 7, x + w - 1]) { R(c, INK, q - 1, y - 4, 10, h + 8); R(c, '#c98a4a', q, y - 3, 8, h + 6); R(c, '#ffd79a', q + 2, y - 3, 2, h + 6); } f.lines.forEach((l, i) => TC(c, l, cx, y + 5 + i * 9 * f.z, f.z, '#5a1f3a')); }
import { T as str, N as mark } from './i18n.js';
const NAMES = { high: mark('ALTO'), low: mark('BASSO'), parry: mark('PARATA') };
export function createFencing(canvas, W, H) {
  canvas.width = W; canvas.height = H; const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
  const tall = H > W, floor = tall ? H - 114 : H, gy = tall ? floor - 48 : 186, foot = tall ? floor - 6 : 254, back = courtyard(W, floor, gy), cx = W / 2, home = tall ? 42 : Math.round(W * .19), near = tall ? 26 : 40;
  // s: t, players, stars, crowd, show (s dallo scontro o null), moves [m, m], winner 0/1/null, note, left (0-1 tempo), mine, me, chosen [bool, bool]
  const draw = s => {
    const fr = Math.floor(s.t * 5) % 4, sh = s.show, go = sh === null ? 0 : clamp(sh / .28), hit = sh !== null && sh > .28, ha = hit ? sh - .28 : 0;
    c.save(); if (hit && ha < .25 && !s.calm) c.translate(Math.round(Math.sin(ha * 90) * 3), 0); c.drawImage(back.el, 0, 0);
    // stendardi coi colori dei due sfidanti
    s.players.forEach((p, i) => { const x = cx + (i ? 1 : -1) * (tall ? 32 : 82) - 8, y = gy - 74, w = Math.round(Math.sin(s.t * 1.6 + i) * 1.4); R(c, '#ffd34d', x - 2, y - 2, 20, 2); P(c, p.color, [x, y], [x + 16, y], [x + 16 + w, y + 34], [x + 8 + w, y + 28], [x + w, y + 34]); P(c, dark(p.color, .35), [x, y], [x + 4, y], [x + 4 + w, y + 31], [x + w, y + 34]); E(c, '#ffe27a', x + 9, y + 13, 4, 4); R(c, p.color, x + 8, y + 11, 2, 5); });
    back.panes.forEach(([x, y], i) => { const p = s.crowd[i]; if (!p) return; c.save(); c.beginPath(); c.rect(x, y - 12, 22, 37); c.clip(); const up = hit && s.winner !== null ? Math.round(Math.abs(Math.sin(ha * 9 + i)) * 4) : 0; c.drawImage(face(p), x - 9, y - 11 - up + (Math.floor(s.t * 1.3 + i) % 4 ? 0 : 1)); c.restore(); R(c, '#a59cd0', x - 6, y + 25, 35, 3); });
    back.torches.forEach(([x, y], i) => { const f = Math.floor(s.t * 9 + i * 3) % 3; c.globalAlpha = .13; E(c, '#ffb04a', x, y - 8, 24 + f, 24 + f); E(c, '#ffd070', x, y - 8, 13, 13); c.globalAlpha = 1; R(c, '#2f1509', x - 2, y, 4, 13); R(c, '#8089ad', x - 4, y - 1, 8, 3); E(c, '#ff7a2d', x, y - 6, 3, 5 + f % 2); E(c, '#ffd34d', x, y - 4, 2, 3 + f % 2); R(c, '#fff6d9', x, y - 4, 1, 2); });
    // i due schermitori
    [0, 1].forEach(i => {
      const p = s.players[i], lose = hit && s.winner !== null && s.winner !== i, win = hit && s.winner === i; let x = home + (cx - near - home) * go, pose = go > .3 && s.moves[i] || 'guard', lift = 0;
      if (sh === null) x += Math.sin(s.t * 2.2 + i * 2) * 2; if (lose) { const k = clamp(ha / .5); x -= k * (tall ? 20 : 44); lift = Math.sin(k * Math.PI) * 14; pose = 'hit'; } else if (hit && s.winner === null) x -= Math.sin(clamp(ha / .4) * Math.PI / 2) * 12; else if (win && ha > 1) pose = 'guard';
      const px = i ? W - x : x; c.globalAlpha = .4; E(c, '#120d2c', px, foot, 24, 4); c.globalAlpha = 1;
      c.save(); c.translate(Math.round(px), Math.round(foot - 110 - lift)); if (i) c.scale(-1, 1); c.drawImage(sprite(p, pose, lose ? 0 : fr), -48, 0); c.restore();
      if (lose) { const k = clamp(ha / 1), sx = px + (i ? -1 : 1) * (14 + k * 14), sy = foot - 72 - Math.sin(k * Math.PI) * 52 + k * 62; rapier(c, sx, sy, k < 1 ? ha * 13 : .1, 34); for (let q = 0; q < 4; q++) { const a = s.t * 4 + q * TAU / 4; R(c, '#ffe27a', px + Math.cos(a) * 18 - 1, foot - 100 - lift + Math.sin(a) * 4, 3, 3); } }
    });
    if (hit && ha < .35) { const y = foot - 58, k = ha / .35; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2, r = 5 + k * (18 + rnd(i) * 26); R(c, i % 2 ? '#fff6d9' : '#ffc93c', cx + Math.cos(a) * r, y + Math.sin(a) * r, 3 - k * 2, 3 - k * 2); } if (ha < .09 && !s.calm) { c.globalAlpha = .55; R(c, '#fff6d9', 0, 0, W, floor); c.globalAlpha = 1; } }
    if (hit && ha > .1) [0, 1].forEach(i => { const n = str(NAMES[s.moves[i]] || 'FERMO'), x = i ? W - (tall ? 38 : 92) : tall ? 38 : 92, y = tall ? 38 : 50, w = width(n, 1) + 10; R(c, INK, x - w / 2, y, w, 13); TC(c, n, x, y + 3, 1, s.winner === i ? '#ffe27a' : '#fff6d9'); });
    s.players.forEach((p, i) => { const n = p.name.toUpperCase().slice(0, 12), q = tall || n.length > 7 ? 1 : 2, w = Math.max(width(n, q) + 12, 46), x = i ? W - w - 6 : 6; R(c, INK, x - 1, 5, w + 2, 9 * q + 22); R(c, p.color, x, 6, w, 9 * q + 3); R(c, dark(p.color, .45), x, 9 * q + 9, w, 17); TC(c, n, x + w / 2, 9, q, '#fff'); for (let k = 0; k < 3; k++) { const hx = x + w / 2 - 19 + k * 14, hy = 9 * q + 12, on = s.stars[i] > k; P(c, on ? '#ffd34d' : dark(p.color, .72), [hx, hy], [hx + 10, hy], [hx + 10, hy + 6], [hx + 5, hy + 11], [hx, hy + 6]); if (on) R(c, '#fff6d9', hx + 2, hy + 2, 2, 4); } });
    if (s.note) scroll(c, s.note, cx, tall ? 60 : 16, tall ? 1 : s.note.length > 11 ? 2 : 3, clamp((sh === null ? s.age : ha - .15) / .2));
    if (sh === null && tall) s.chosen.forEach((on, i) => { if (on) { const x = i ? W - 38 : 38; R(c, INK, x - 21, 38, 42, 13); TC(c, str('PRONTO'), x, 41, 1, '#8df0a8'); } });
    if (sh === null && !tall) { R(c, INK, cx - 61, 62, 122, 8); R(c, '#ffd34d', cx - 60, 63, 120 * s.left, 6); s.chosen.forEach((on, i) => { if (on) { const x = i ? W - home : home; R(c, INK, x - 24, 134, 48, 13); TC(c, str('PRONTO'), x, 137, 1, '#8df0a8'); } }); }
    if (tall) {
      R(c, '#1a1540', 0, floor, W, H - floor); R(c, '#ffd34d', 0, floor, W * (sh === null ? s.left : 0), 3);
      ['high', 'low', 'parry'].forEach((m, i) => { const y = floor + 9 + i * 35, on = s.mine === m, dim = s.mine && !on || sh !== null; c.globalAlpha = dim && !on ? .4 : 1; R(c, INK, 7, y, W - 14, 31); R(c, on ? '#ffd34d' : ['#d8475a', '#2f86d0', '#2f9a68'][i], 9, y + 2, W - 18, 25); R(c, on ? '#fff3b0' : ['#ff8a8a', '#7cc0f5', '#7fdba6'][i], 9, y + 2, W - 18, 2); const k = on ? '#3a1f4a' : '#fff'; T(c, str(['ATTACCO ALTO', 'ATTACCO BASSO', 'PARATA'][i]), 45, y + 7, 1, k, W - 56); T(c, str(['VINCE SU BASSO', 'VINCE SU PARATA', 'VINCE SU ALTO'][i]), 45, y + 17, 1, k, W - 56); const ic = [[14, y + 19, -.7], [14, y + 10, .55], [25, y + 24, -1.57]][i]; rapier(c, ...ic, 19); c.globalAlpha = 1; });
    }
    c.restore();
  };
  return { draw, pick: (x, y) => { const i = Math.floor((y * H - floor - 7) / 35); return y * H > floor + 7 && i >= 0 && i < 3 ? ['high', 'low', 'parry'][i] : null; } };
}
