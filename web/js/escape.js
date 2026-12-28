// Fuga a ostacoli in pixel (stessi pennelli, font e pellicce del duello western) e le mosse del corridore.
// `act` e `advance` ripetono minigames/escape.py.
import { INK, TAU, dark, light, rnd, surface, R, E, P, TC, width, FUR, head, finish, gradient } from './western.js';
import { T as str } from './i18n.js';

export const runner = lane => ({ lane, jump: -9, roll: -9, queued: null, next: 0, out: null });
export function act(p, a, t, [JUMP, ROLL, BUFFER]) {
  const air = t < p.jump + JUMP, rolling = t < p.roll + ROLL;
  if (a === 'left') p.lane = Math.max(0, p.lane - 1);
  else if (a === 'right') p.lane = Math.min(2, p.lane + 1);
  else if (a === 'up') { if (!air) Object.assign(p, { jump: t, roll: -9, queued: null }); else if (p.jump + JUMP - t < BUFFER) p.queued = 'up'; }
  else if (a === 'down') { if (!(rolling && !air)) Object.assign(p, { roll: t, jump: -9, queued: null }); else if (p.roll + ROLL - t < BUFFER) p.queued = 'down'; }
}
export function lands(p, t, moves) {
  if (!p.queued) return;
  const end = p.queued === 'up' ? p.jump + moves[0] : p.roll + moves[1];
  if (t >= end) { const a = p.queued; p.queued = null; act(p, a, end, moves); }
}
// `rows` sono solo le righe vicine, ognuna col suo numero `i`
export function advance(p, rows, until, moves) {
  for (const row of rows) {
    if (p.out !== null || row.i < p.next || row.t > until) continue;
    lands(p, row.t, moves);
    const k = row.cells[p.lane];
    if (k && !(k === 'low' && p.jump <= row.t && row.t < p.jump + moves[0]) && !(k === 'hang' && p.roll <= row.t && row.t < p.roll + moves[1])) p.out = row.t;
    p.next = row.i + 1;
  }
}

const pxCache = new Map();
const memo2 = (key, w, h, paint) => { if (!pxCache.has(key)) { const [el, c] = surface(w, h); paint(c); finish(c, w, h); pxCache.set(key, el); } return pxCache.get(key); };
const say = (c, s, x, y, z, k = '#fff', max) => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) TC(c, s, x + a * z, y + b * z, z, INK, max); TC(c, s, x, y, z, k, max); };
const box = (c, k, x, y, w, h) => { R(c, INK, x - 1, y - 1, w + 2, h + 2); R(c, k, x, y, w, h); };

// orecchie viste da dietro, sopra la testa in (x, y)
function ears(c, a, x, y) {
  const [f, , n] = FUR[a], d = dark(f, .3);
  for (const s of [-1, 1]) {
    const k = s < 0 ? d : f;
    if (a === 'gatto' || a === 'volpe') { P(c, k, [x + s * 12, y - 1], [x + s * 10, y - 16], [x + s * 2, y - 8]); if (a === 'volpe') P(c, '#3a2030', [x + s * 11, y - 11], [x + s * 10, y - 16], [x + s * 7, y - 12]); }
    if (a === 'coniglio') P(c, k, [x + s * 2, y - 7], [x + s * 4, y - 24], [x + s * 8, y - 24], [x + s * 9, y - 6]);
    if (a === 'maiale') P(c, k, [x + s * 12, y - 2], [x + s * 13, y - 13], [x + s * 4, y - 8]);
    if (a === 'koala') E(c, k, x + s * 11, y - 6, 6, 6);
    if (a === 'panda') E(c, '#2b2338', x + s * 9, y - 8, 4, 4);
    if (a === 'rana') { E(c, k, x + s * 6, y - 9, 5, 5); E(c, '#f7ffe8', x + s * 9, y - 10, 2, 2); }
    if (a === 'cane') P(c, s < 0 ? '#6b4226' : '#8a5a34', [x + s * 9, y - 7], [x + s * 15, y - 4], [x + s * 16, y + 7], [x + s * 11, y + 8]);
  }
}
function tail(c, a, x, y, sway) {
  const f = FUR[a][0];
  if (a === 'volpe') { for (let i = 0; i < 5; i++) E(c, i > 3 ? '#fff6ea' : f, x + sway * i / 2, y + i * 3, 4 + (i > 0 && i < 4 ? 1 : 0), 3); }
  else if (a === 'gatto' || a === 'leone') { for (let i = 0; i < 7; i++) E(c, a === 'leone' && i > 5 ? '#8a4517' : dark(f, .15), x + i * 1.6 + sway * i / 4, y + 4 - i * i / 4, a === 'leone' && i > 5 ? 3 : 1, a === 'leone' && i > 5 ? 3 : 1); }
  else if (a === 'maiale') { for (const [p, q] of [[0, 0], [2, 1], [3, -1], [1, -2], [0, -1], [2, 3]]) R(c, FUR[a][1], x + p, y + q, 2, 2); }
  else E(c, a === 'coniglio' ? '#fff' : a === 'panda' || a === 'rana' ? dark(f, .1) : FUR[a][1], x, y, 3, 3);
}
// di spalle in 40x56, piedi a (20,54); maglietta col colore di chi gioca
function backBody(c, a, color, pose, frame) {
  const [f] = FUR[a], limb = a === 'panda' ? '#2b2338' : f, x = 20, air = pose === 'jump', y = air ? 0 : frame % 2, step = [0, 3, 0, -3][frame];
  for (const s of [-1, 1]) { const up = air ? 5 : Math.max(0, s * step); box(c, '#3d3459', x + s * 6 - 3, 44 - up, 6, 6); box(c, limb, x + s * 6 - 3, 49 - up, 6, 4); }
  for (const s of [-1, 1]) { const q = air ? -12 : s * step; P(c, dark(color, .2), [x + s * 9, 32 + y], [x + s * 16, 37 + y + q], [x + s * 13, 41 + y + q], [x + s * 8, 37 + y]); E(c, limb, x + s * 15, 40 + y + q, 2, 2); }
  E(c, color, x, 37 + y, 10, 10); E(c, dark(color, .25), x - 5, 39 + y, 4, 8); E(c, light(color, .3), x + 5, 34 + y, 3, 4); R(c, '#4a2611', x - 9, 43 + y, 19, 3);
  tail(c, a, x, 43 + y, air ? 0 : step / 2);
  if (a === 'leone') { E(c, '#8a4517', x, 23 + y, 15, 13); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; E(c, i % 2 ? '#a85a1e' : '#8a4517', x + Math.cos(g) * 13, 23 + y + Math.sin(g) * 11, 3, 3); } }
  if (a !== 'leone') ears(c, a, x, 24 + y);
  E(c, f, x, 24 + y, a === 'leone' ? 9 : 12, a === 'leone' ? 8 : 10); E(c, light(f, .4), x + 4, 19 + y, 4, 2);
  if (a === 'leone') ears(c, 'koala', x, 0);                     // niente: la criniera copre le orecchie
  if (a === 'cane') ears(c, a, x, 24 + y);
}
// capriola: una palla, con le orecchie che girano a quarti
const rollBody = (c, a, color) => { E(c, color, 20, 38, 11, 11); E(c, dark(color, .25), 16, 42, 6, 6); E(c, FUR[a][0], 20, 28, 9, 7); ears(c, a === 'leone' ? 'koala' : a, 20, 28); E(c, a === 'panda' ? '#2b2338' : FUR[a][0], 14, 48, 4, 3); E(c, a === 'panda' ? '#2b2338' : FUR[a][0], 27, 47, 4, 3); };
const backSprite = (r, pose, frame) => memo2(['b', r.animal, r.color, pose, frame].join(), 40, 56, c => backBody(c, r.animal, r.color, pose, frame));
const rollSprite = r => memo2(['r', r.animal, r.color].join(), 48, 64, c => { c.translate(4, 4); rollBody(c, r.animal, r.color); });
const faceSprite = (r, mood) => memo2(['f', r.animal, r.color, mood].join(), 48, 48, c => { E(c, r.color, 24, 24, 20, 20); head(c, r.animal, 22, 26, mood); });
// disegna girato di q quarti intorno al centro: i pixel restano interi
function turned(c, el, x, y, q) { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate((q % 4) * Math.PI / 2); c.drawImage(el, -el.width / 2, -el.height / 2); c.restore(); }

// l'animaletto che corre: (x, y) = piedi
function runner2(c, r, x, y, t, [JUMP, ROLL]) {
  const air = t - r.jump, roll = t - r.roll, inAir = air >= 0 && air < JUMP;
  const lift = inAir ? Math.sin(Math.PI * air / JUMP) * 30 : 0;
  E(c, 'rgba(28,15,36,.35)', x, y - 1, inAir ? 8 : 12, inAir ? 2 : 3);
  if (roll >= 0 && roll < ROLL) return turned(c, rollSprite(r), x, y - 18, Math.floor(roll / ROLL * 8));
  const f = Math.floor(t * 11 + r.i) % 4;
  if (!inAir && f % 2) for (const s of [-1, 1]) E(c, '#f3dcb0', x + s * 12, y - 1, 3, 2);      // polvere
  c.drawImage(backSprite(r, inAir ? 'jump' : 'run', inAir ? 0 : f), Math.round(x) - 20, Math.round(y - lift) - 54);
}

// ostacoli: larghi una corsia (w), appoggiati in (x, y)
function obstacle(c, kind, x, y, w) {
  w = Math.max(6, Math.round(w)); x = Math.round(x); y = Math.round(y);
  const u = Math.max(1, Math.round(w / 24));
  E(c, 'rgba(28,15,36,.3)', x, y, w * .48, Math.max(1, w * .06));
  if (kind === 'low') {
    for (let i = -2; i <= 2; i++) { const px = x + i * w * .19 - w * .05, ww = Math.max(1, w * .1); box(c, '#f4d9a6', px, y - w * .34, ww, w * .34); R(c, '#fff1cf', px, y - w * .34, u, w * .34); }
    for (const q of [.27, .13]) box(c, '#c07b36', x - w * .46, y - w * q, w * .92, Math.max(1, w * .07));
  } else if (kind === 'hang') {
    for (const s of [-1, 1]) box(c, '#8a5a34', x + s * w * .45 - u, y - w * 1.04, u * 3, w * 1.04);
    box(c, '#ff7ab6', x - w * .39, y - w * .98, w * .78, w * .58);
    for (let i = -1; i <= 1; i++) R(c, '#fff0f6', x + i * w * .25 - w * .06, y - w * .98, w * .12, w * .58);
    for (let i = 0; i < 6; i++) E(c, i % 2 ? '#ff7ab6' : '#d8548f', x - w * .33 + i * w * .132, y - w * .4, w * .065, w * .045);
    R(c, INK, x - w * .45, y - w * 1.0, w * .9, u);
  } else {
    E(c, INK, x, y - w * .72, w * .47 + 1, w * .3 + 1); box(c, '#14532d', x - w * .46, y - w * .72, w * .92, w * .72); E(c, '#14532d', x, y - w * .72, w * .46, w * .29);
    for (let i = 0; i < 22; i++) E(c, i % 3 ? '#1f7a3d' : '#35a852', x + (rnd(i) - .5) * w * .78, y - w * (.08 + rnd(i + 40) * .84), w * .07, w * .045);
    for (let i = 0; i < 4; i++) E(c, '#ff4d5e', x + (rnd(i + 9) - .5) * w * .7, y - w * (.2 + rnd(i + 3) * .6), w * .045, w * .045);
  }
}
function melon(c, x, y, r, t) {
  const b = Math.round(Math.abs(Math.sin(t * 7)) * r * .08), cy = y - b, turn = t * 1.6 % 1;
  E(c, 'rgba(28,15,36,.35)', x, y + r * .92, r, r * .18);
  E(c, INK, x, cy, r + 1, r + 1); E(c, '#2f9a4a', x, cy, r, r);
  for (let i = 0; i < 5; i++) {                    // strisce che scorrono: l'anguria rotola in avanti
    const off = (i + turn) / 5 * 2 - 1, half = r * Math.sqrt(Math.max(0, 1 - off * off));
    for (let j = -Math.floor(half); j <= half; j++) if (Math.abs(off * r) < Math.sqrt(r * r - j * j) - 2) R(c, '#14532d', x + j, cy + off * r - 2 + ((j / 3 | 0) % 2 ? 1 : 0), 1, Math.max(2, r * .12 * (1 - Math.abs(off) * .6)));
  }
  E(c, '#8fdc8a', x - r * .4, cy - r * .5, r * .16, r * .09);
}

const skies = new Map();
function sky(w, h) {
  const key = w + 'x' + h;
  if (!skies.has(key)) { const [el, c] = surface(w, h); gradient(c, 0, 0, w, h, ['#5ab6ff', '#86ccff', '#b8e4ff', '#e8f7ff']); for (let i = 0; i < 5; i++) { const x = rnd(i) * w, y = 4 + rnd(i + 7) * h * .45; for (const [dx, rr] of [[0, 7], [8, 5], [-8, 4]]) E(c, '#ffffff', x + dx, y, rr, rr * .5); } skies.set(key, el); }
  return skies.get(key);
}
// il giardino visto da dietro. H0 = orizzonte, Y = dove corrono, W = larghezza della corsia vicino
function garden(c, rows, t, cw, ch, H0, Y, W, runnersHere, me) {
  const cx = cw / 2, run = Math.max(0, t);
  c.drawImage(sky(cw, H0), 0, 0);
  for (let i = 0; i < 11; i++) { const x = i * cw / 10 + (i % 2) * 6, rx = cw / 13, ry = ch * (.04 + (i % 3) * .012); E(c, INK, x, H0, rx + 1, ry + 1); E(c, i % 2 ? '#2f8f4e' : '#1f7442', x, H0, rx, ry); E(c, '#4caf5b', x - rx * .3, H0 - ry * .5, rx * .3, ry * .2); }
  R(c, '#4caf5b', 0, H0, cw, ch - H0);
  for (let i = 0; i < 90; i++) R(c, i % 2 ? '#43a052' : '#62bf66', rnd(i) * cw, H0 + 2 + ((rnd(i + 5) + run * .45 * (.4 + rnd(i + 5))) % 1) * (ch - H0), 2, 1);
  const at = (z, lane) => { const s = 1 / (1 + 3 * z); return { s, x: cx + (lane - 1) * W * s, y: H0 + (Y - H0) * s }; };
  const far = at(4, 1), near = at(-.24, 1), side = (f, k) => [cx + k * W * f.s, f.y];
  P(c, '#8a5a34', side(far, -1.62), side(far, 1.62), side(near, 1.62), side(near, -1.62));
  P(c, '#e3bd87', side(far, -1.52), side(far, 1.52), side(near, 1.52), side(near, -1.52));
  for (let i = 0; i < 14; i++) {
    const z = ((i - run * 2.6) % 14 + 14) % 14 / 6 - .2;
    for (const l of [.5, 1.5]) { const p = at(z, l); R(c, '#f7dfb4', p.x - p.s, p.y - 7 * p.s, Math.max(1, 3 * p.s), Math.max(1, 13 * p.s)); }
    for (const l of [-.95, 2.95]) { const q = at(z, l); E(c, INK, q.x, q.y - 6 * q.s, 11 * q.s + 1, 8 * q.s + 1); E(c, '#2f8f4e', q.x, q.y - 6 * q.s, 11 * q.s, 8 * q.s); E(c, i % 2 ? '#ffd23f' : '#ff7ab6', q.x + 3 * q.s, q.y - 11 * q.s, 3 * q.s, 3 * q.s); }
  }
  const seen = rows.filter(r => r.t - run < r.lead && r.t - run > -r.lead * .08).sort((a, b) => b.t - a.t);
  const draw = row => { const z = (row.t - run) / row.lead; row.cells.forEach((k, l) => { if (!k) return; const p = at(z, l); obstacle(c, k, p.x, p.y, W * p.s * .9); }); };
  seen.filter(r => r.t > run).forEach(draw);
  runnersHere(at);
  c.save(); c.globalAlpha = .55; seen.filter(r => r.t <= run).forEach(draw); c.restore();     // già superate: non coprono
  const first = seen.filter(r => r.t > run).pop();
  if (first && first.t < 10.5 && me && me.out === null) { const k = first.cells[me.lane]; if (k) say(c, str(k === 'low' ? 'SU: SALTA' : k === 'hang' ? 'GIU: CAPRIOLA' : 'SCANSA!'), cx, H0 + 24, 2, '#ffc93c'); }
}
const panel = (c, x, y, w, h) => { box(c, '#2b1b55', x, y, w, h); R(c, '#4a3390', x + 2, y + 2, w - 4, 2); };
// stelline dell'urto
const burst = (c, x, y, k) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = 6 + k * 34; box(c, i % 2 ? '#ffc93c' : '#fff', x + Math.cos(a) * d, y + Math.sin(a) * d * .7, 3, 3); } };

// s: { t, rows, runners: [{ animal, color, name, lane, x, jump, roll, out, place }], me (indice, solo sul telefono), moves, over, winners, calm }
export function createEscape(canvas, W, H) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
  const tall = H > W;

  function phone(s) {
    const t = s.t, r = s.runners[s.me], left = s.runners.filter(q => q.out === null).length, hit = r.out !== null && t - r.out < 1.2 ? Math.max(0, t - r.out) : -1;
    const H0 = Math.round(H * .25), Y = H - 68;
    c.save();
    if (!s.calm && hit >= 0 && hit < .3) c.translate(Math.round(Math.sin(hit * 90) * 3), Math.round(Math.cos(hit * 70) * 3));
    garden(c, s.rows, t, W, H, H0, Y, 54, at => {
      if (r.out === null) runner2(c, r, at(0, r.x).x, Y, Math.max(0, t), s.moves);
      else if (hit >= 0) { const x = at(0, r.x).x; turned(c, faceSprite(r, 'out'), x, Y - 26 + hit * 50, Math.floor(hit * 10)); burst(c, x, Y - 30, hit); }
    }, s.over ? null : r);
    melon(c, W / 2 + Math.round(Math.sin(t * 2) * 12), H + 22 - (hit >= 0 ? Math.round(Math.sin(hit / 1.2 * Math.PI) * 80) : 0), 52, Math.max(0, t));
    c.restore();
    c.drawImage(faceSprite(r, 'hard'), 0, 0); say(c, r.name, 92, 15, 1); panel(c, W - 66, 30, 60, 19); say(c, str('IN GARA {0}', left), W - 36, 36, 1);
    if (t < 0) { say(c, str('PRONTI!'), W / 2, H0 + 46, 3, '#ffc93c'); say(c, str('SINISTRA E DESTRA: CORSIA'), W / 2, H0 + 76, 1); say(c, str('SU: SALTO  GIU: CAPRIOLA'), W / 2, H0 + 88, 1); }
    if (r.out !== null) {
      panel(c, 12, H0 + 20, W - 24, 96);
      say(c, str(s.over && r.place === 1 ? 'HAI VINTO!' : 'SEI FUORI!'), W / 2, H0 + 30, 2, '#ffc93c');
      say(c, str('{0} SU {1}', r.place, s.runners.length), W / 2, H0 + 54, 3);
      if (s.over) { say(c, str('VINCE'), W / 2, H0 + 84, 1); s.winners.slice(0, 2).forEach((n, i) => say(c, n, W / 2, H0 + 96 + i * 10, 1)); } else { say(c, str('RESTANO IN {0}', left), W / 2, H0 + 84, 1); say(c, str('GUARDA LA TV'), W / 2, H0 + 98, 1); }
    } else if (s.over) { panel(c, 12, H0 + 30, W - 24, 46); say(c, str('HAI VINTO!'), W / 2, H0 + 46, 2, '#ffc93c'); }
  }

  function tv(s) {
    const t = s.t, cx = W / 2, N = s.runners.length;
    garden(c, s.rows, t, W, H, 64, H - 48, 124, at => {
      const gone = r => r.out !== null && t > r.out;
      for (let lane = 0; lane < 3; lane++) {
        const here = s.runners.filter(r => !gone(r) && r.lane === lane);
        const gap = Math.min(34, 112 / Math.max(1, here.length - 1));
        here.map((r, i) => [r, i]).sort((a, b) => a[1] % 2 - b[1] % 2).forEach(([r, i]) => {
          const x = at(0, r.x).x + (i - (here.length - 1) / 2) * gap, y = H - 50 + (i % 2) * 24;
          runner2(c, r, x, y, Math.max(0, t), s.moves);
          say(c, r.name.slice(0, here.length > 2 ? 6 : 12), x, y + 4, 1);
        });
      }
      s.runners.forEach((r, i) => {
        if (!gone(r) || t - r.out > 1.6) return;
        const k = t - r.out, x = at(0, r.lane).x + (i % 3 - 1) * 20;
        turned(c, faceSprite(r, 'out'), x, H - 74 + k * k * 45, Math.floor(k * 8)); burst(c, x, H - 74, k);
        say(c, str('{0} FUORI!', r.name), x, H - 130 - k * 14 - (i % 3) * 20, 2, '#ffc93c');
      });
    });
    melon(c, 34, H + 10, 40, Math.max(0, t));
    const title = t < 0 ? str('FUGA A OSTACOLI') : str('RESTANO IN {0}', s.runners.filter(r => r.out === null).length), pw = Math.max(130, width(title, 1) + 14);
    panel(c, cx - pw / 2, 6, pw, 22); say(c, title, cx, 13, 1);
    s.runners.filter(r => r.out !== null).sort((a, b) => a.place - b.place).forEach((r, i) => { c.drawImage(faceSprite(r, 'out'), 0, i * 22, 30, 30); say(c, String(r.place), 36, 12 + i * 22, 1); });
    if (t < 0) say(c, str('GUARDATE IL TELEFONO!'), cx, 100, 3, '#ffc93c');
    if (s.over) {
      const who = s.runners.filter(r => r.place === 1), names = s.winners;
      panel(c, cx - 140, 44, 280, 100);
      who.slice(0, 5).forEach((r, i) => c.drawImage(faceSprite(r, 'open'), cx - 24 + (i - (Math.min(5, who.length) - 1) / 2) * 50, 50 - Math.round(Math.abs(Math.sin(t * 6 + i)) * 4)));
      say(c, names.length > 2 ? str('VINCONO INSIEME!') : names.length > 1 ? str('VINCE {0} E {1}!', ...names) : str('VINCE {0}!', names.join('')), cx, 112, 2, '#ffc93c', 272);
      if (!s.calm) for (let i = 0; i < 40; i++) box(c, ['#ffc93c', '#ff6b5e', '#4fd08a', '#8ec9ff'][i % 4], (i * 137) % W, (t * (45 + i % 7 * 15) + i * 27) % H, 3, 4);
    }
  }
  return { draw: s => s.me === undefined ? tv(s) : phone(s), pick: () => null };
}
