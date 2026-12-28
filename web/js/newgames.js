// Sette minigiochi nuovi in pixel. Come in pixelgames.js: create…(canvas, L, A) -> { draw(stato), pick(x, y) }.
import { INK, TAU, mix, dark, light, clamp, rnd, surface, R, E, P, T, TC, width, gradient, face } from './western.js';
import { line, memo, man, put, shade, sign, tag, gauge, button, screen } from './pixelgames.js';
import { T as str } from './i18n.js';

const GOLD = '#ffd34d', GREEN = '#2fb35c', REDD = '#d8343f', NIGHT = '#6a4fb0';
const hdr = (c, W, p, right = '') => { R(c, INK, 5, 5, W - 10, 24); R(c, dark(p.color, .4), 6, 6, W - 12, 22); T(c, p.name, 11, 13, 1, '#fff'); T(c, right, W - 12 - width(right, 1), 13, 1, '#ffe27a', W - 24 - width(p.name, 1)); };
const big = (c, p, kit, pose, f, x, y, s, z) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s * z, z); c.drawImage(man(p, kit, pose, f), -26, -62); c.restore(); };
const hop = (t, i, h = 8) => Math.abs(Math.sin(t * 8 + i)) * h;
const inside = (x, W, w) => Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x));
// due file da cinque al massimo
const rows = (n, W, y1, y2) => i => { const k = Math.ceil(n / 2), back = i < k, m = back ? k : n - k, q = back ? i : i - k, step = Math.min(112, (W - 88) / Math.max(1, k - 1)); return { x: W / 2 + (q - (m - 1) / 2) * step, y: back ? y1 : y2 }; };
const coin = (c, x, y, z = 1) => { E(c, INK, x, y, 6 * z, 6 * z); E(c, '#e0a51e', x, y, 5 * z, 5 * z); E(c, '#ffe27a', x - z, y - z, 3 * z, 3 * z); R(c, '#a8700f', x, y - 2 * z, z, 5 * z); };
const planks = (b, x, y, w, h, k) => { R(b, k, x, y, w, h); for (let j = 0; j < h; j += 12) { R(b, dark(k, .4), x, y + j, w, 1); for (let i = 0; i < w / 40; i++) R(b, light(k, .13), x + rnd(i * 3 + j) * (w - 22), y + j + 4 + rnd(i + j) * 5, 20, 1); } };

// ============================================================ L'ORCHESTRA
export const LANES = ['#ff5f7a', '#ffc93c', '#3fc0e8'];
function tool(c, k, x, y, s, t) {                      // lo strumento in mano
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, 1);
  if (k === 0) { R(c, INK, 2, -11, 22, 5); R(c, GOLD, 3, -10, 20, 3); P(c, INK, [20, -9], [31, -17], [31, 0]); P(c, '#ffe27a', [22, -9], [29, -15], [29, -2]); R(c, '#a8700f', 9, -7, 6, 5); }
  if (k === 1) { E(c, INK, 11, -4, 8, 7); E(c, '#a8501e', 11, -4, 6, 5); R(c, INK, 11, -13, 14, 4); R(c, '#6b3a1b', 12, -12, 12, 2); const q = Math.sin(t * 9) * 5; line(c, '#fff3d0', 3 + q, 5, 19 + q, -15, 1); }
  if (k === 2) { E(c, INK, 5, 2, 9, 8); E(c, '#e8a23c', 5, 2, 7, 6); E(c, INK, 6, 1, 2, 2); line(c, INK, 11, -2, 29, -13, 5); line(c, '#8a5a34', 11, -2, 28, -12, 3); }
  if (k === 3) { R(c, INK, -1, -2, 26, 17); R(c, REDD, 0, 0, 24, 13); R(c, '#fff', 0, -1, 24, 3); for (let i = 0; i < 4; i++) line(c, GOLD, i * 6, 12, i * 6 + 5, 3, 1); const q = Math.sin(t * 14) > 0 ? -5 : 0; line(c, '#ffe9c4', 4, -12 + q, 9, -2 + q, 2); line(c, '#ffe9c4', 20, -17 - q, 15, -7 - q, 2); }
  if (k === 4) { R(c, INK, 1, -12, 27, 4); R(c, '#dfe8ff', 2, -11, 25, 2); for (let i = 0; i < 4; i++) R(c, '#5b6480', 10 + i * 4, -11, 1, 2); }
  c.restore();
}
const note = (c, x, y, k) => { E(c, INK, x, y, 5, 4); E(c, k, x, y, 4, 3); R(c, INK, x + 2, y - 14, 4, 14); R(c, k, x + 3, y - 13, 2, 13); P(c, k, [x + 4, y - 13], [x + 11, y - 9], [x + 4, y - 7]); };
export function createOrchestra(canvas, W, H) {
  const tall = H > W, cx = W / 2, [bg, b] = surface(W, H), top = tall ? 0 : 108, hitY = H - 98, x0 = 9, lw = (W - 18) / 3;
  if (!tall) {
    gradient(b, 0, 0, W, top, ['#2a0f33', '#4a1840', '#6b2348']); E(b, '#7a2f55', cx, 60, W * .3, 56);
    for (let i = 0; i < 9; i++) { const x = cx + (i - 4) * 36; R(b, '#8a3a5c', x - 9, 24 + Math.abs(i - 4) * 6, 18, top); R(b, GOLD, x - 9, 24 + Math.abs(i - 4) * 6, 18, 2); }
    planks(b, 0, top, W, H - top, '#a8693a'); R(b, '#ffd98a', 0, top, W, 2);
    for (const s of [0, 1]) for (let i = 0; i < 6; i++) { const w = 56 - i * 3, x = s ? W - w + i * 9 : -i * 9; P(b, i % 2 ? '#a81f3a' : '#d8343f', [x, 0], [x + w, 0], [x + w - (s ? 0 : 14), H], [x + (s ? 14 : 0), H]); }
    for (let i = 0; i < W / 30; i++) { E(b, '#a81f3a', i * 30 + 15, 0, 17, 20); E(b, '#d8343f', i * 30 + 15, -3, 16, 18); R(b, GOLD, i * 30 + 2, 13 - Math.abs(2), 1, 5); }
    for (let i = 0; i < W / 26; i++) { E(b, INK, i * 26 + 13, H, 9, 6); E(b, '#ffe27a', i * 26 + 13, H - 1, 5, 3); }
  } else { gradient(b, 0, 0, W, H, ['#1a1040', '#2a1560', '#3a1d70']); for (let i = 0; i < 3; i++) { gradient(b, x0 + i * lw + 1, 34, lw - 2, hitY - 34, [dark(LANES[i], .85), dark(LANES[i], .65)]); } }
  // s: { t, now, song: [{ at, lane, long }], hits: { i: 2 | 1 | 0 }, press: [età x3], word, players: [{ pts, last, best }], left, over, best, me }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); const over = s.over !== null, f = Math.floor(s.t * 4) % 4;
    if (!tall) {
      const at = rows(s.players.length, W - 70, 168, 242), all = s.players.map((p, i) => { const q = at(i); return { p, i, x: q.x + 35, y: q.y }; });
      for (const [x, k] of [[cx - 90, '#ffe27a'], [cx + 90, '#ffb8e0'], [cx, '#fff']]) { c.globalAlpha = .1; P(c, k, [x - 6, 0], [x + 6, 0], [x + 62, H], [x - 62, H]); c.globalAlpha = 1; }
      for (const { p, i, x, y } of all) {
        const d = x > cx ? -1 : 1, on = p.last < .28, win = over && s.best.includes(i); shade(c, x, y); const up = win ? hop(s.t, i) : on ? 2 : 0;
        put(c, p, 'tux', win ? 'up' : 'hold', f, x, y - up, d); if (!win) tool(c, i % 5, x + 4 * d, y - 18 - up, d, on ? s.t : 0);
        if (p.last < .9 && !over) { c.globalAlpha = clamp(1.4 - p.last * 1.5); note(c, x + d * (22 + p.last * 14), y - 50 - p.last * 26, LANES[p.lane || 0]); c.globalAlpha = 1; }
        tag(c, p.name, x, y + 3, win ? '#ffe27a' : '#fff'); const v = String(p.pts), w = width(v, 1); R(c, INK, x - w / 2 - 4, y + 12, w + 8, 10); R(c, win ? '#e0a51e' : dark(p.color, .3), x - w / 2 - 3, y + 13, w + 6, 8); TC(c, v, x, y + 14, 1, '#fff');
      }
      sign(c, over ? s.best.length > 1 ? str('BRAVISSIMI!') : str('APPLAUSI PER {0}!', s.players[s.best[0]].name) : str(s.now < 0 ? 'PRONTI...' : 'SUONATE!'), cx, 26, 2, over ? '#e0a51e' : '#a81f3a'); if (!over) gauge(c, cx - 50, 52, 100, s.left);
    } else {
      const p = s.players[s.me]; hdr(c, W, p, str('{0} PUNTI', p.pts));
      for (let i = 0; i < 3; i++) { const x = x0 + i * lw, a = s.press[i], q = a < .16; R(c, INK, x, 34, 1, hitY - 34); if (q) { c.globalAlpha = .35 * (1 - a / .16); R(c, LANES[i], x + 1, 34, lw - 2, hitY - 34); c.globalAlpha = 1; } R(c, INK, x + 1, hitY + 16, lw - 2, H - hitY - 22); R(c, dark(LANES[i], .45), x + 3, hitY + 18, lw - 6, H - hitY - 26); R(c, LANES[i], x + 3, hitY + 18 + (q ? 5 : 0), lw - 6, H - hitY - 34); R(c, light(LANES[i], .5), x + 3, hitY + 18 + (q ? 5 : 0), lw - 6, 2); note(c, x + lw / 2 - 2, hitY + 56 + (q ? 5 : 0), '#fff'); }
      R(c, INK, x0, hitY - 2, W - 18, 5); R(c, '#fff', x0, hitY - 1, W - 18, 3); for (let i = 0; i < 3; i++) { E(c, INK, x0 + (i + .5) * lw, hitY, 15, 10); E(c, dark(LANES[i], .5), x0 + (i + .5) * lw, hitY, 13, 8); }
      if (!over) s.song.forEach((n, i) => { const k = 1 - (n.at - s.now) / 1.7, h = s.hits[i]; if (k < 0 || k > 1.12 || h > 0) return; const x = x0 + (n.lane + .5) * lw, y = 40 + k * (hitY - 40); if (h === 0) c.globalAlpha = .3; E(c, INK, x, y, 16, 11); E(c, LANES[n.lane], x, y, 14, 9); E(c, light(LANES[n.lane], .6), x - 3, y - 3, 8, 3); c.globalAlpha = 1; });
      if (s.word && s.word.age < .5) sign(c, str(s.word.v === 2 ? 'PERFETTO!' : s.word.v === 1 ? 'BENE!' : 'STONATA!'), cx, hitY - 74 - s.word.age * 16, 2, s.word.v === 2 ? '#e0a51e' : s.word.v === 1 ? GREEN : '#6b5a86');
      if (s.now < 0) TC(c, String(Math.ceil(-s.now)), cx, 120, 6, '#fff');
      if (over) { const win = s.best.includes(s.me); shade(c, cx, 200); put(c, p, 'tux', win ? 'up' : 'idle', f, cx, 200 - (win ? hop(s.t, 0) : 0)); sign(c, str(win ? 'PRIMO VIOLINO!' : 'CHE CONCERTO!'), cx, 214, z2(str(win ? 'PRIMO VIOLINO!' : 'CHE CONCERTO!'), W), win ? '#e0a51e' : NIGHT); }
    }
  }, x => tall ? Math.max(0, Math.min(2, Math.floor((x * W - x0) / lw))) : null);
}
const z2 = (s, W) => width(s, 2) + 20 < W ? 2 : 1;

// ============================================================ L'IMPOSTORE
function balloon(c, s, x, y, W, k = '#fff', ink = INK) { const w = width(s, 1) + 10; const m = inside(x, W, w); R(c, INK, m - w / 2 - 1, y - 1, w + 2, 15); R(c, k, m - w / 2, y, w, 13); P(c, INK, [x - 4, y + 13], [x + 5, y + 13], [x, y + 20]); P(c, k, [x - 3, y + 12], [x + 4, y + 12], [x, y + 18]); TC(c, s, m, y + 3, 1, ink); }
function cage(c, x, y, k) { const h = 74, t = y - h - (1 - k) ** 2 * 200; R(c, INK, x - 27, t - 2, 55, 7); R(c, '#8d9ac0', x - 26, t - 1, 53, 4); for (let i = 0; i < 6; i++) { R(c, INK, x - 25 + i * 10, t + 4, 4, h); R(c, '#aab4d0', x - 24 + i * 10, t + 4, 2, h); } R(c, INK, x - 27, t + h, 55, 6); R(c, '#8d9ac0', x - 26, t + h + 1, 53, 3); }
export function createImpostor(canvas, W, H) {
  const tall = H > W, cx = W / 2, floor = tall ? H - 96 : 112, [bg, b] = surface(W, H);
  R(b, '#2c4a44', 0, 0, W, floor); for (let x = 0; x < W; x += 16) { R(b, '#365a50', x, 0, 8, floor); for (let y = 6; y < floor; y += 22) R(b, '#4a7362', x + 3, y + x / 16 % 2 * 11, 2, 4); }
  R(b, '#4a2a1c', 0, floor - 12, W, 12); R(b, '#7a4a2c', 0, floor - 12, W, 2); planks(b, 0, floor, W, H - floor, '#6b4030');
  const win = (x, y) => { R(b, INK, x - 27, y - 2, 54, 58); R(b, '#8a5a34', x - 25, y, 50, 54); gradient(b, x - 21, y + 4, 42, 46, ['#18204a', '#2c3a6e']); E(b, '#fff3d0', x + 8, y + 16, 7, 7); E(b, '#18204a', x + 11, y + 14, 6, 6); R(b, '#8a5a34', x - 1, y, 3, 54); R(b, '#8a5a34', x - 25, y + 25, 50, 3); };
  if (!tall) { win(52, 34); win(W - 52, 34); }
  let list = [];
  // s: { t, stage: write | vote | show, age, left, players: [{ clue, done, vote }], odd, caught, words: [quella di tutti, quella diversa], word, me, mine }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); const n = s.players.length, f = Math.floor(s.t * 4) % 4, told = s.stage === 'show' && s.age > 2.2; list = [];
    if (!tall) {
      const at = rows(n, W - 16, 128, 234), all = s.players.map((p, i) => ({ p, i, x: at(i).x + 8, y: at(i).y }));
      c.globalAlpha = .13; P(c, '#ffe9a0', [cx - 12, 0], [cx + 12, 0], [cx + 190, H], [cx - 190, H]); c.globalAlpha = 1; R(c, INK, cx - 1, 0, 2, 6);
      if (s.stage === 'show') { c.globalAlpha = .5; R(c, '#0d0820', 0, 0, W, H); c.globalAlpha = 1; const j = told ? s.odd : Math.floor(s.age * 9) % n, q = all[j]; c.globalAlpha = .35; P(c, '#fff3c0', [q.x - 8, 0], [q.x + 8, 0], [q.x + 34, q.y + 4], [q.x - 34, q.y + 4]); E(c, '#fff3c0', q.x, q.y, 34, 7); c.globalAlpha = 1; }
      for (const { p, i, x, y } of all) {
        const bad = told && i === s.odd, votes = s.players.filter(q => q.vote === i).length; shade(c, x, y); put(c, p, 'plain', bad ? s.caught ? 'out' : 'up' : 'idle', f, x, y - (bad && !s.caught ? hop(s.t, 0) : 0), x > cx ? -1 : 1);
        if (bad && s.caught) cage(c, x, y + 1, clamp((s.age - 2.2) / .35)); tag(c, p.name, inside(x, W, width(p.name, 1)), y + 5, bad ? '#ffe27a' : '#fff');
        if (s.stage === 'write') balloon(c, p.done ? str('FATTO!') : '.'.repeat(1 + Math.floor(s.t * 3 + i) % 3), x, y - 82, W, p.done ? '#c8f5c0' : '#fff'); else balloon(c, p.clue || '...', x, y - 82, W, bad ? GOLD : '#fff');
        if (s.stage === 'vote' && p.vote !== null) { E(c, INK, x + 20, y - 8, 7, 7); E(c, GREEN, x + 20, y - 8, 6, 6); line(c, '#fff', x + 17, y - 8, x + 19, y - 6, 2); line(c, '#fff', x + 19, y - 6, x + 23, y - 11, 2); }
        if (told && votes) { const v = str(votes > 1 ? '{0} VOTI' : '{0} VOTO', votes); tag(c, v, x, y - 6, '#ff9aa8'); }
      }
      sign(c, str(s.stage === 'write' ? 'SCRIVETE UN INDIZIO' : s.stage === 'vote' ? 'CHI HA LA PAROLA DIVERSA?' : told ? s.caught ? 'PRESO!' : 'L\'HA FATTA FRANCA!' : 'L\'IMPOSTORE ERA...'), cx, 5, 2, told ? s.caught ? GREEN : REDD : '#7a4a2c'); if (s.stage !== 'show') gauge(c, cx - 50, 31, 100, s.left);
      if (told) { const a = str('TUTTI: {0}', s.words[0]), z = str('IMPOSTORE: {0}', s.words[1]); sign(c, a, cx - 90, 249, 1, '#2f7a5c'); sign(c, z, cx + 60, 249, 1, '#b8283c'); }
    } else {
      const p = s.players[s.me]; hdr(c, W, p, str(s.stage === 'write' ? 'INDIZIO' : s.stage === 'vote' ? 'VOTO' : 'VERDETTO')); if (s.stage !== 'show') gauge(c, 10, 36, W - 20, s.left);
      const word = y => { R(c, INK, 13, y, W - 26, 62); R(c, '#fff3d0', 15, y + 2, W - 30, 58); R(c, '#e0c890', 15, y + 57, W - 30, 3); TC(c, str('LA TUA PAROLA'), cx, y + 10, 1, '#8a5a34', W - 30); TC(c, s.word, cx, y + 27, z2(s.word, W - 20) === 2 ? 2 : 1, INK, W - 32); };
      if (s.stage === 'write') { word(54); TC(c, str('SCRIVI UN INDIZIO:'), cx, 130, 1, '#fff'); TC(c, str('NON TROPPO CHIARO...'), cx, 143, 1, '#cfe6d8'); if (p.done) { sign(c, p.clue, cx, 172, z2(p.clue, W), GREEN); shade(c, cx, H - 40); put(c, p, 'plain', 'idle', f, cx, H - 40); TC(c, str('ASPETTIAMO GLI ALTRI'), cx, H - 26, 1, '#fff'); } }
      else if (s.stage === 'vote') {
        TC(c, str('PAROLA: {0}', s.word), cx, 48, 1, '#ffe27a'); const o = s.players.map((_, i) => i).filter(i => i !== s.me), g = Math.min(64, (H - 66) / Math.ceil(o.length / 2));
        o.forEach((i, k) => { const q = s.players[i], one = o.length % 2 && k === o.length - 1, x = one ? cx : W * (k % 2 ? .745 : .255), y = 62 + (k >> 1) * g + g / 2, on = s.mine === i; R(c, on ? '#fff' : INK, x - 43, y - g / 2 + 1, 86, g - 3); R(c, dark(q.color, .3), x - 41, y - g / 2 + 3, 82, g - 7); c.save(); c.beginPath(); c.rect(x - 41, y - g / 2 + 3, 82, g - 18); c.clip(); c.drawImage(face(q), Math.round(x - 21), Math.round(y - 40)); c.restore(); R(c, on ? '#c8f5c0' : '#fff3d0', x - 41, y + g / 2 - 16, 82, 12); TC(c, q.clue || '...', x, y + g / 2 - 13, 1, INK); list.push({ x, y, w: 43, h: g / 2, v: i }); });
      } else {
        const q = s.players[s.odd], lift = Math.max(0, 346 - H), y = 210 - lift; if (!told) { TC(c, str('L\'IMPOSTORE'), cx, 110, 2, '#fff', W - 8); TC(c, str('ERA...'), cx, 130, 2, '#fff', W - 8); }
        else { const me = s.odd === s.me, right = p.vote === s.odd; shade(c, cx, y); put(c, q, 'plain', s.caught ? 'out' : 'up', f, cx, y - (s.caught ? 0 : hop(s.t, 0))); if (s.caught) cage(c, cx, y + 1, clamp((s.age - 2.2) / .35)); tag(c, q.name, cx, y + 9); sign(c, str(me ? 'ERI TU!' : right ? 'INDOVINATO!' : 'SBAGLIATO!'), cx, 60, 2, me ? '#e0a51e' : right ? GREEN : REDD); sign(c, s.words[0], cx, 244 - lift, 1, '#2f7a5c'); sign(c, s.words[1], cx, 268 - lift, 1, '#b8283c'); const v = me ? s.caught ? str('TI HANNO PRESO') : str('+{0} PUNTI', 3) : str(right ? '+{0} PUNTI' : '{0} PUNTI', right ? 2 : 0); TC(c, v, cx, H - 60, 2, '#fff'); }
      }
    }
  }, (x, y) => { const q = list.find(o => Math.abs(x * W - o.x) < o.w && Math.abs(y * H - o.y) < o.h); return q ? q.v : null; });
}

// ============================================================ UN, DUE, TRE, STELLA!
const witch = front => memo('witch' + front, 70, 100, c => {
  const x = 35; P(c, '#2a1a4a', [x - 10, 42], [x + 10, 42], [x + 27, 96], [x - 27, 96]); P(c, '#4a2f86', [x - 8, 42], [x + 9, 42], [x + 20, 95], [x - 17, 95]); for (let i = 0; i < 5; i++) P(c, '#2a1a4a', [x - 27 + i * 11, 97], [x - 16 + i * 11, 97], [x - 21 + i * 11, 90]);
  if (front) { for (const s of [-1, 1]) { line(c, '#4a2f86', x + s * 9, 48, x + s * 24, 34, 7); E(c, '#7fc25a', x + s * 25, 31, 4, 4); for (const q of [-3, 0, 3]) line(c, '#7fc25a', x + s * 25 + q, 30, x + s * 26 + q * 1.6, 23, 2); } E(c, '#e8702a', x, 32, 16, 14); E(c, '#7fc25a', x, 33, 11, 11); E(c, '#a4dc7a', x + 2, 29, 6, 3); for (const s of [-5, 5]) { E(c, INK, x + s, 31, 4, 4); E(c, '#ffe27a', x + s, 31, 3, 3); R(c, REDD, x + s, 30, 2, 3); } line(c, INK, x - 10, 25, x - 2, 28, 2); line(c, INK, x + 10, 25, x + 2, 28, 2); P(c, '#5a9a3c', [x - 1, 33], [x + 3, 33], [x + 5, 41], [x, 40]); R(c, INK, x - 6, 42, 12, 2); R(c, '#fff', x - 3, 42, 2, 3); }
  else { E(c, '#c9541e', x, 33, 15, 15); for (let i = -3; i < 4; i++) line(c, '#e8702a', x + i * 4, 24, x + i * 5, 50, 2); line(c, '#4a2f86', x - 9, 50, x - 5, 34, 6); line(c, '#4a2f86', x + 9, 50, x + 5, 34, 6); }
  P(c, INK, [x - 27, 22], [x + 27, 22], [x + 20, 27], [x - 20, 27]); P(c, '#2a1a4a', [x - 14, 23], [x - 7, 6], [x + 6, 1], [x + 3, 8], [x + 14, 23]); R(c, '#e8702a', x - 13, 18, 26, 4); R(c, GOLD, x - 3, 17, 7, 6); R(c, '#e8702a', x - 1, 19, 3, 2);
});
const drawWitch = (c, x, y, z, front, t) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(z, z); c.drawImage(witch(front), -35, -96 + Math.round(Math.sin(t * 3))); c.restore(); };
export function createStatues(canvas, W, H) {
  const tall = H > W, cx = W / 2, top = tall ? 226 : 104, [bg, b] = surface(W, H);
  gradient(b, 0, 0, W, top, ['#101838', '#1c2a58', '#3a3f7a', '#6b4f86']); const mx = tall ? 40 : 84; E(b, '#fff3d0', mx, 42, 17, 17); E(b, '#e8d8b0', mx - 5, 38, 4, 4); E(b, '#e8d8b0', mx + 6, 48, 3, 3); for (let i = 0; i < W / 7; i++) R(b, '#dfe6ff', rnd(i) * W, rnd(i + 50) * top * .7, 1, 1);
  for (let r = 0; r < 2; r++) for (let i = 0; i < W / 26 + 1; i++) { const x = i * 26 + r * 13, h = 34 + rnd(i + r * 20) * 32, k = r ? '#15302e' : '#1f3f4a'; for (let j = 0; j < 3; j++) P(b, k, [x - 15 + j * 3, top - j * h * .28], [x + 15 - j * 3, top - j * h * .28], [x, top - j * h * .28 - h * .5]); }
  gradient(b, 0, top, W, H - top, ['#2f5a3c', '#254a38', '#1c3a34']); for (let i = 0; i < W * .8; i++) R(b, i % 2 ? '#3f7048' : '#1f4030', rnd(i + 9) * W, top + 2 + rnd(i + 70) * (H - top), 1, 3);
  const tree = (x, y, z) => { P(b, INK, [x - 13 * z, y], [x - 8 * z, y - 90 * z], [x + 9 * z, y - 90 * z], [x + 15 * z, y]); P(b, '#5a3a2c', [x - 11 * z, y], [x - 6 * z, y - 90 * z], [x + 7 * z, y - 90 * z], [x + 13 * z, y]); for (const [q, h, r] of [[-20, 88, 20], [17, 92, 22], [0, 110, 26]]) { E(b, '#15302e', x + q * z, y - h * z, r * z + 2, r * z * .8 + 2); E(b, '#2a5a3c', x + q * z, y - h * z, r * z, r * z * .8); E(b, '#3f7a48', x + (q - 5) * z, y - (h + 5) * z, r * z * .5, r * z * .3); } };
  tree(tall ? cx : W - 24, tall ? top + 6 : 132, tall ? 1.5 : 1);
  const say = s => str(s.mode === 'look' ? 'STELLA!' : s.k < .3 ? 'UN...' : s.k < .6 ? 'DUE...' : 'TRE...');
  // s: { t, mode: count | look, k, age, left, over, best, players: [{ pos, run, back, done }], me, hold }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); const n = s.players.length, f = Math.floor(s.t * 9) % 4, look = s.mode === 'look' && s.over === null;
    if (!tall) {
      const lane = (H - top - 14) / n, x0 = 96, x1 = W - 92; if (look) { c.globalAlpha = .2 + .06 * Math.sin(s.t * 14); P(c, '#ffe27a', [W - 48, 66], [0, top + 4], [0, H], [W - 60, H]); c.globalAlpha = 1; }
      for (let i = 0; i < 10; i++) R(c, i % 2 ? '#fff' : REDD, x1 + 14, top + i * (H - top) / 10, 3, (H - top) / 10);
      s.players.forEach((p, i) => { const y = top + 10 + (i + 1) * lane, x = x0 + clamp(p.pos) * (x1 - x0), win = s.over !== null && s.best.includes(i), hit = p.back < .9; R(c, INK, 0, y - 10, 78, 11); R(c, dark(p.color, .4), 0, y - 9, 77, 9); R(c, p.color, 0, y - 9, 3, 9); T(c, p.name, 5, y - 8, 1, win ? '#ffe27a' : '#fff'); shade(c, x, y, 11); put(c, p, 'plain', hit ? 'out' : win || p.done ? 'up' : p.run ? 'run' : 'hold', p.run ? f : 0, x, y - (win ? hop(s.t, i, 6) : hit ? Math.sin(p.back / .9 * 3.14) * 12 : 0)); if (hit) tag(c, str('BECCATO!'), x, y - 70 < top - 40 ? top - 40 : y - 70, '#ff9aa8'); });
      drawWitch(c, W - 38, 138, 1, look, s.t); sign(c, s.over !== null ? s.best.length > 1 ? str('ARRIVO ALLA PARI!') : str('VINCE {0}!', s.players[s.best[0]].name) : say(s), cx, 6, 3 - (s.over !== null), s.over !== null ? '#e0a51e' : look ? REDD : '#4a2f86'); if (s.over === null) gauge(c, cx - 50, 42, 100, s.left);
    } else {
      const p = s.players[s.me], hit = p.back < .9, win = s.over !== null && s.best.includes(s.me); hdr(c, W, p, Math.round(clamp(p.pos) * 100) + '%'); R(c, INK, 9, 34, W - 18, 9); R(c, p.color, 10, 35, (W - 20) * clamp(p.pos), 7);
      if (look) { c.globalAlpha = .25 + .08 * Math.sin(s.t * 14); P(c, '#ffe27a', [cx - 16, 110], [cx + 16, 110], [W + 20, H], [-20, H]); c.globalAlpha = 1; }
      drawWitch(c, cx, 238, 2 * .9, look, s.t); if (s.over === null) sign(c, say(s), cx, 48, 2, look ? REDD : '#4a2f86');
      put(c, p, 'plain', hit ? 'out' : win ? 'up' : p.run ? 'run' : 'hold', p.run ? f : 0, 30, H - 96, 1); if (hit) sign(c, str('BECCATO!'), cx, 200, 2, REDD);
      button(c, W, H, str(s.over !== null ? win ? 'HAI VINTO!' : 'FINE' : p.done ? 'ARRIVATO!' : look ? 'FERMO!' : 'CORRI!'), s.over !== null || p.done ? '#4a3a68' : look ? REDD : GREEN, s.hold); if (s.over === null && !p.done) TC(c, str(look ? 'TOGLI IL DITO' : 'TIENI PREMUTO'), cx, H - 32, 1, '#fff');
    }
  });
}

// ============================================================ RIGORI
export function createPenalty(canvas, W, H) {
  const tall = H > W, cx = W / 2, gw = tall ? W - 26 : 220, gh = tall ? 78 : 86, gy = tall ? 188 : 150, by = tall ? gy + 76 : 236, [bg, b] = surface(W, H);
  gradient(b, 0, 0, W, gy - 30, ['#0f1638', '#1c2a58', '#34487e']); for (let r = 0; r < 7; r++) for (let i = 0; i < W / 8; i++) { const q = rnd(i * 5 + r * 77); R(b, ['#d8343f', '#ffd34d', '#8df0a8', '#fff', '#7cc4f4', '#5a6aa0'][q * 6 | 0], i * 8 + r % 2 * 4, gy - 104 + r * 10, 5, 5); R(b, ['#f4d0a0', '#c98f5f', '#f7a8b8'][q * 97 % 3 | 0], i * 8 + 1 + r % 2 * 4, gy - 108 + r * 10, 3, 4); } R(b, '#22306a', 0, gy - 36, W, 26); if (!tall) for (let i = 0; i < 4; i++) TC(b, 'PARTY PANIC', W * (i + .5) / 4, gy - 27, 1, i % 2 ? '#ffe27a' : '#fff');
  for (let i = 0; i < 9; i++) { const y = gy - 10 + i * i * 1.8 + i * 6; R(b, i % 2 ? '#3f9a4a' : '#4aad55', 0, y, W, H - y); } R(b, '#eafbe8', 0, gy, W, 2); P(b, '#eafbe8', [cx - gw * .72, gy + 2], [cx - gw * .72 + 3, gy + 2], [cx - gw * .86 + 3, gy + 44], [cx - gw * .86, gy + 44]); P(b, '#eafbe8', [cx + gw * .72, gy + 2], [cx + gw * .72 - 3, gy + 2], [cx + gw * .86 - 3, gy + 44], [cx + gw * .86, gy + 44]); R(b, '#eafbe8', cx - gw * .86, gy + 43, gw * 1.72, 2); E(b, '#eafbe8', cx, by + 3, 5, 2);
  c0(b); function c0(c) { c.globalAlpha = .45; for (let x = -gw / 2; x <= gw / 2; x += 8) R(c, '#dfe8ff', cx + x, gy - gh, 1, gh); for (let y = 0; y < gh; y += 8) R(c, '#dfe8ff', cx - gw / 2, gy - y, gw, 1); c.globalAlpha = 1; R(c, INK, cx - gw / 2 - 6, gy - gh - 6, gw + 12, 8); for (const s of [-1, 1]) R(c, INK, cx + s * (gw / 2 + 2) - 4, gy - gh - 4, 8, gh + 5); R(c, '#fff', cx - gw / 2 - 4, gy - gh - 4, gw + 8, 4); for (const s of [-1, 1]) R(c, '#fff', cx + s * (gw / 2 + 2) - 2, gy - gh - 4, 4, gh + 4); }
  const ball = (c, x, y, z, t) => { E(c, INK, x, y, z + 1, z + 1); E(c, '#fff', x, y, z, z); const q = Math.floor(t * 14) % 3; R(c, INK, x - 1 + (q - 1) * z / 2, y - 1, Math.max(2, z / 2), Math.max(2, z / 2)); if (z > 4) { R(c, INK, x - z + 1, y + 1, 2, 2); R(c, INK, x + z - 3, y - 3, 2, 2); } };
  function score(c, s, y) { s.players.forEach((p, i) => { const l = i === 0, w = tall ? 82 : 150, x = l ? 6 : W - w - 6, g = s.marks[i].reduce((a, v) => a + v, 0); R(c, INK, x - 1, y - 1, w + 2, 26); R(c, dark(p.color, .4), x, y, w, 24); if (tall) T(c, p.name.slice(0, 9), x + 4, y + 3, 1, '#fff'); else T(c, p.name, x + 5, y + 3, 1, '#fff'); T(c, String(g), x + w - (tall ? 15 : 17), y + 5, 2, '#ffe27a'); const row = s.marks[i].slice(tall ? -6 : -11); for (let k = 0; k < Math.max(3, row.length); k++) { const v = row[k]; E(c, INK, x + 8 + k * 10, y + 17, 4, 4); E(c, v === undefined ? '#5a5478' : v ? '#5fe07a' : '#ff5468', x + 8 + k * 10, y + 17, 3, 3); } }); }
  // s: { t, stage: pick | shot | over, age, left, shooter, shoot, save, picked: [,], marks: [[],[]], players: [2], win, me, mine }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); const shot = s.stage === 'shot', S = s.players[s.shooter], K = s.players[1 - s.shooter], a = s.age, goal = shot && s.shoot !== s.save, f = Math.floor(s.t * 4) % 4;
    if (s.stage === 'over') { const w = s.win; s.players.forEach((p, i) => { const x = cx + (i ? 1 : -1) * (tall ? 38 : 70), y = gy + 56; shade(c, x, y); put(c, p, 'runner', w === i ? 'up' : 'out', f, x, y - (w === i ? hop(s.t, 0) : 0), i ? -1 : 1); }); sign(c, w === null ? str('PARI!') : tall ? str(w === s.me ? 'HAI VINTO!' : 'HAI PERSO!') : str('VINCE {0}!', s.players[w].name), cx, tall ? 44 : 38, 2, w === null ? NIGHT : tall && w !== s.me ? REDD : '#e0a51e'); score(c, s, 6); return; }
    // il portiere
    const d = shot ? s.save - 1 : 0, k = shot ? clamp((a - .55) / .3) : 0, kx = cx + d * gw * .3 * k + (shot ? 0 : Math.sin(s.t * 2.4) * 5); shade(c, kx, gy + 3); put(c, K, 'keep', shot && a > .5 ? 'up' : 'hold', f, kx, gy + 3 - (d ? 12 * k : 6 * Math.sin(k * 3.14)), d < 0 ? -1 : 1, Math.abs(d) * k * 1.15);
    // palla e chi tira
    const q = shot ? clamp((a - .5) / .38) : 0, tx = cx + (shot ? s.shoot - 1 : 0) * gw * .36, ty = gy - gh * .5; let x = cx + (tx - cx) * q, y = by + (ty - by) * q - Math.sin(q * 3.14) * 10, z = tall ? 7 - q * 2 : 8 - q * 3; if (shot && a > .88) { const e = Math.min(1, (a - .88) / .5); if (goal) y = ty + e * e * (gy - ty - 5); else { x = tx + (tx > cx ? 1 : tx < cx ? -1 : .6) * e * 40; y = ty + e * e * (gy + 34 - ty); z = 6; } }
    const run = shot ? clamp(a / .5) : 0, sx = cx - 40 + run * 24, sy = by + 20 - run * 14; if (goal || q < 1) ball(c, x, y, z, q > 0 && q < 1 ? s.t : 0); shade(c, sx, sy); put(c, S, 'runner', shot ? a < .5 ? 'run' : goal && a > 1 ? 'up' : 'idle' : 'idle', shot ? Math.floor(a * 12) % 4 : f, sx, sy - (goal && a > 1 ? hop(s.t, 0) : 0)); if (!(goal || q < 1)) ball(c, x, y, z, s.t);
    if (!tall) { score(c, s, 6); tag(c, str('{0} TIRA', S.name), cx - 116, by + 10, '#ffe27a'); tag(c, str('{0} PARA', K.name), cx + 116, by + 10, '#9be3f5'); if (!shot) gauge(c, cx - 50, 38, 100, s.left); if (shot && a > .95) sign(c, str(goal ? 'GOL!' : 'PARATA!'), cx, 34, 3, goal ? GREEN : '#2f7fd0'); else sign(c, str(shot ? 'TIRA...' : s.picked[0] && s.picked[1] ? 'VIA!' : (s.extra ? 'A OLTRANZA: SCEGLIETE' : 'SCEGLIETE IN SEGRETO')), cx, 10, 1, NIGHT); }
    else {
      const mine = s.me === s.shooter, good = goal === mine; score(c, s, 6); if (shot && a > .95) sign(c, str(goal ? 'GOL!' : 'PARATA!'), cx, 42, 3, good ? GREEN : REDD); else { sign(c, str(mine ? 'DOVE TIRI?' : 'DOVE PARI?'), cx, 40, 2, mine ? '#e0831e' : '#2f7fd0'); if (!shot) gauge(c, 10, 68, W - 20, s.left); }
      for (let i = 0; i < 3; i++) { const bx = 8 + i * (W - 16) / 3, w = (W - 16) / 3 - 4, on = s.mine === i, yy = H - 84, col = shot ? '#4a3a68' : on ? GREEN : mine ? '#e0831e' : '#2f7fd0'; R(c, on ? '#fff' : INK, bx, yy - 2, w + 4, 78); R(c, dark(col, .45), bx + 2, yy, w, 74); R(c, col, bx + 2, yy + (on ? 5 : 0), w, 66); const mx = bx + 2 + w / 2, my = yy + 30 + (on ? 5 : 0); if (i === 1) P(c, '#fff', [mx - 13, my + 5], [mx, my - 12], [mx + 13, my + 5]); else { const u = i ? 1 : -1; P(c, '#fff', [mx - u * 6, my - 14], [mx - u * 6, my + 10], [mx + u * 13, my - 2]); } TC(c, str(['SIN', 'CEN', 'DES'][i]), mx, yy + 49 + (on ? 5 : 0), 1, '#fff', w - 2); }
    }
  }, (x, y) => tall && y * H > H - 92 ? Math.max(0, Math.min(2, Math.floor((x * W - 8) / ((W - 16) / 3)))) : null);
}

// ============================================================ DUELLO DI MAGIA
export function createMagic(canvas, W, H) {
  const tall = H > W, cx = W / 2, z = tall ? 1 : 2, ground = tall ? 190 : 206, far = tall ? 60 : 86, tip = far - 27, reach = tip - 7, [bg, b] = surface(W, H);
  gradient(b, 0, 0, W, ground - 14, ['#0d1030', '#1a1a4e', '#38286e', '#6a3a82', '#a85a86']);
  for (let i = 0; i < W * ground / 700; i++) R(b, i % 4 ? '#dfe6ff' : '#ffe27a', rnd(i) * W, rnd(i + 50) * ground * .7, i % 9 ? 1 : 2, 1);
  const mx = tall ? 34 : 96, my = tall ? 74 : 56; E(b, '#fff3d0', mx, my, 15, 15); E(b, '#e8d8b0', mx - 4, my - 4, 4, 3); E(b, '#e8d8b0', mx + 5, my + 5, 3, 3);
  // castello lontano e pietre magiche
  const tower = (x, w, h) => { const y = ground - 12; R(b, '#2a1f56', x - w / 2, y - h, w, h); P(b, '#1d1540', [x - w / 2 - 3, y - h], [x + w / 2 + 3, y - h], [x, y - h - w * 1.1]); R(b, '#ffd98a', x - 1, y - h + 8, 3, 5); }; const kx = tall ? W - 40 : cx + 112; for (const [o, w, h] of [[-24, 14, 34], [0, 20, 54], [22, 14, 40]]) tower(kx + o, w, h); R(b, '#2a1f56', kx - 24, ground - 34, 46, 22);
  for (let i = 0; i < W; i++) R(b, '#1d1a48', i, ground - 14 - 6 * Math.abs(Math.sin(i / 37)) - 3 * Math.sin(i / 11), 1, 24);
  gradient(b, 0, ground - 4, W, H - ground + 4, ['#3f3a78', '#2e2a60', '#1d1a44']); R(b, '#6a5fae', 0, ground - 4, W, 1); for (let i = 0; i < W; i++) R(b, i % 2 ? '#524a92' : '#262250', rnd(i + 5) * W, ground + rnd(i + 80) * (H - ground), 3, 1);
  const stone = (x, h) => { P(b, INK, [x - 9, ground], [x - 7, ground - h], [x + 6, ground - h - 3], [x + 10, ground]); P(b, '#5a558c', [x - 8, ground], [x - 6, ground - h + 1], [x + 5, ground - h - 2], [x + 9, ground]); R(b, '#7d78b4', x - 5, ground - h + 1, 2, h - 2); for (let k = 0; k < 3; k++) R(b, '#8df0e0', x + (k % 2 ? 1 : -1), ground - h + 7 + k * 6, 3, 2); }; if (!tall) { stone(16, 44); stone(W - 16, 50); stone(44, 26); stone(W - 46, 28); }
  // un raggio: tre strati che ondeggiano, dal bordo colorato al cuore bianco
  function beam(c, k, x1, x2, t, seed) { const n = Math.abs(x2 - x1), d = Math.sign(x2 - x1); for (const [col, r] of [[dark(k, .25), 4], [k, 3], [light(k, .55), 2], ['#fff', 1]]) for (let i = 0; i <= n; i++) { const w = Math.sin(i * .45 - t * 17 + seed) * 1.6 * Math.min(1, i / 8), h = r + (Math.sin(i * .9 - t * 26 + seed) > .5 && r > 2 ? 1 : 0); R(c, col, x1 + d * i, w - h, 1, h * 2); } for (let i = 0; i < 5; i++) { const u = (t * 1.5 + i / 5) % 1; R(c, light(k, .6), x1 + d * n * u, Math.sin(i * 5 + t * 6) * 9, 1, 1); } }
  function duel(c, s) {
    const f = Math.floor(s.t * 5) % 4, L = s.lean, over = s.over, hit = over !== null && s.win !== null && over < .7, end = over !== null && !hit, wait = s.wait;
    for (const i of [0, 1]) {
      const d = i ? -1 : 1, p = s.players[i], win = over !== null && s.win === i, lose = over !== null && s.win === 1 - i, x = cx - d * far * z; if (hit && lose && over < .15) continue; shade(c, x, ground, 15 * z);
      if (lose) { c.save(); c.beginPath(); c.rect(0, 0, W, ground + z); c.clip(); big(c, { ...p, color: '#4a4452' }, 'wizard', 'out', 0, x - d * 5 * z, ground + 13 * z, d, z); c.restore(); for (let k = 0; k < 4; k++) { const u = (s.t * .5 + k / 4) % 1; c.globalAlpha = (1 - u) * .6; E(c, '#8a7f9c', x + Math.sin(k * 4 + s.t) * 8 * z, ground - (44 + u * 26) * z, (2 + u * 4) * z, (2 + u * 4) * z); c.globalAlpha = 1; } }
      else big(c, p, 'wizard', win && end ? 'up' : over !== null && s.win === null ? 'idle' : 'cast', f, x, ground - (win && end ? hop(s.t, 0, 7) * z : 0), d, z);
    }
    c.save(); c.translate(cx, ground - 28 * z); c.scale(z, z);
    if (over === null && !wait) {
      const m = L * reach, [A, B] = s.players.map(p => p.color), r = 7 + Math.sin(s.t * 21); beam(c, A, -tip, m - 3, s.t, 0); beam(c, B, tip, m + 3, s.t, 2);
      c.globalAlpha = .25; E(c, '#fff', m, 0, r + 8, r + 8); c.globalAlpha = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + s.t * 3, q = r + 2 + (i * 7 + Math.floor(s.t * 14)) % 7; line(c, i % 2 ? light(A, .4) : light(B, .4), m + Math.cos(a) * r * .7, Math.sin(a) * r * .7, m + Math.cos(a) * q, Math.sin(a) * q, 1); }
      E(c, A, m - 2, 0, r - 1, r); E(c, B, m + 3, 0, r - 2, r - 1); E(c, '#fff3b0', m, 0, r - 2, r - 2); E(c, '#fff', m, 0, r - 4, r - 4);
    } else if (wait) for (const d of [-1, 1]) { const k = s.players[d < 0 ? 0 : 1].color, r = 2 + Math.abs(Math.sin(s.t * 5)) * 2; E(c, k, d * (tip - 1), 0, r + 2, r + 2); E(c, '#fff', d * (tip - 1), 0, r, r); }
    if (hit) { const d = s.win ? -1 : 1, k = over / .7, r = 8 + Math.sqrt(k) * 22, col = s.players[s.win].color; for (const [q, w] of [[1, dark(col, .2)], [.75, col], [.5, light(col, .55)], [.28, '#fff']]) E(c, w, d * far, 6, r * q * (1 - k * .3), r * q * (1 - k * .3)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; R(c, i % 2 ? GOLD : '#fff', d * far + Math.cos(a) * r * (1 + k * .6), 6 + Math.sin(a) * r * (1 + k * .6), 2, 2); } }
    if (end && s.win !== null) for (let i = 0; i < 8; i++) { const u = (s.t * .7 + i / 8) % 1; R(c, i % 2 ? GOLD : light(s.players[s.win].color, .5), (s.win ? 1 : -1) * far + Math.sin(i * 9) * 22, 20 - u * 52, 2, 2); }
    c.restore();
  }
  // s: { t, lean (+: vince il primo), left, over, win, wait, cur, zone: [a, b], flash: { age, v }, players: [2], me, down }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); duel(c, s);
    if (!tall) {
      const say = s.over !== null ? s.win === null ? str('PARI!') : str('VINCE {0}!', s.players[s.win].name) : str(s.wait ? 'STA PER COMINCIARE...' : s.extra ? 'PARI: SI VA A OLTRANZA!' : 'DUELLO DI MAGIA!'); sign(c, say, cx, 6, 2, s.over !== null ? '#e0a51e' : NIGHT); if (s.over === null && !s.wait) gauge(c, cx - 50, 33, 100, s.left);
      s.players.forEach((p, i) => sign(c, p.name, i ? cx + far * z : cx - far * z, 216, 1, dark(p.color, .2)));
      if (s.over === null) { const m = 140 * (s.lean + 1) / 2; R(c, INK, cx - 72, 218, 144, 13); R(c, s.players[0].color, cx - 70, 220, m, 9); R(c, s.players[1].color, cx - 70 + m, 220, 140 - m, 9); R(c, '#fff', cx - 71 + m, 217, 3, 15); }
    } else {
      const p = s.players[s.me], end = s.over !== null, win = s.win === s.me; hdr(c, W, p, str('CONTRO {0}', s.players[1 - s.me].name.slice(0, 7))); if (!end) gauge(c, 10, 36, W - 20, s.left); if (end) { sign(c, str(s.win === null ? 'PARI!' : win ? 'HAI VINTO!' : 'HAI PERSO!'), cx, 44, 2, win ? '#e0a51e' : s.win === null ? NIGHT : REDD); button(c, W, H, str('FINE'), '#4a3a68', false); return; }
      const y = H - 142, w = W - 24, [a, e] = s.zone, m = .09, q = 12 + s.cur * w; R(c, INK, 10, y, w + 4, 34); R(c, '#8a2f3f', 12, y + 2, w, 30); R(c, '#e0a51e', 12 + clamp(a - m) * w, y + 2, (clamp(e + m) - clamp(a - m)) * w, 30); R(c, GREEN, 12 + a * w, y + 2, (e - a) * w, 30); R(c, '#8df0a8', 12 + a * w, y + 2, (e - a) * w, 3); if (!s.wait) { R(c, INK, q - 4, y - 5, 8, 44); R(c, '#fff', q - 2, y - 3, 4, 40); }
      if (s.flash && s.flash.age < .45) sign(c, str(['MANCATO!', 'QUASI!', 'FORTE!'][s.flash.v]), cx, 60 - s.flash.age * 10, 2, [REDD, '#e0831e', GREEN][s.flash.v]); button(c, W, H, str(s.wait ? 'PRONTI...' : 'MAGIA!'), s.wait ? '#4a3a68' : '#8a4fd8', s.down);
    }
  });
}

// ============================================================ TROVA L'INTRUSO
export const CROWD = { cols: 5, rows: 4 };
// i passi di ballo: [posa, gira] a tempo; l'intruso fa `odd`: braccia diverse, mai lo stesso ballo girato al contrario
const STEPS = [{ all: [['up', 1], ['idle', 1], ['up', 1], ['idle', 1]], odd: [['idle', 1], ['idle', -1], ['idle', 1], ['idle', -1]] }, { all: [['hold', 1], ['hold', -1], ['hold', 1], ['hold', -1]], odd: [['up', 1], ['up', -1], ['up', 1], ['up', -1]] }, { all: [['up', 1], ['hold', 1], ['up', -1], ['hold', -1]], odd: [['idle', 1], ['hold', 1], ['idle', -1], ['hold', -1]] }];
export function createIntruder(canvas, W, H) {
  const tall = H > W, cx = W / 2, { cols, rows: rr } = CROWD, area = tall ? W : W - 124, [bg, b] = surface(W, H), top = tall ? 64 : 70;
  gradient(b, 0, 0, W, H, ['#160a3a', '#2a1060', '#4a1a7a']);
  const cw = tall ? (W - 8) / cols : (area - 14) / cols, ch = tall ? Math.min(66, (H - top - 34) / rr) : 50, cell = i => tall ? { x: 4 + (i % cols + .5) * cw, y: top + ((i / cols | 0) + .5) * ch } : { x: 7 + (i % cols + .5) * cw, y: 104 + (i / cols | 0) * ch };
  // s: { t, beat, crowd: [{ animal, color }], odd, step, round, rounds, left, shown, players: [{ pts, place, bad }], me, stop, picked }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); const n = Math.floor(s.beat);
    if (!tall) {
      for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) { const k = ['#7a2fb0', '#2f5fc0', '#c02f8a', '#2f9ab0'][(x * 3 + y * 5 + n) % 4]; R(c, dark(k, (x + y + n) % 2 ? .25 : .55), x * area / 13, 74 + y * 26, area / 13 - 1, 25); }
      for (let i = 0; i < 4; i++) { const a = Math.sin(s.t * .9 + i * 1.7) * 110; c.globalAlpha = .13; P(c, ['#ff5fa8', '#5fe0ff', '#ffe27a', '#8df0a8'][i], [area / 2 - 4, 22], [area / 2 + 4, 22], [area / 2 + a + 34, H], [area / 2 + a - 34, H]); c.globalAlpha = 1; } const bx = area - 22; R(c, '#8d9ac0', bx, 0, 1, 14); E(c, INK, bx, 24, 13, 13); for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) if (x * x + y * y < 11) R(c, (x * 2 + y * 3 + n + 40) % 3 ? '#aab4d0' : '#fff', bx + x * 3.4 - 1, 24 + y * 3.4 - 1, 3, 3);
      const st = STEPS[s.step], m = n % 4, up = Math.abs(Math.sin(s.beat * Math.PI)) * 4;
      s.crowd.forEach((p, i) => { const q = cell(i), odd = i === s.odd, [pose, d] = (odd ? st.odd : st.all)[m]; shade(c, q.x, q.y + 4); if (s.shown && odd) { c.globalAlpha = .5; P(c, '#fff3c0', [q.x - 5, 0], [q.x + 5, 0], [q.x + 28, q.y + 6], [q.x - 28, q.y + 6]); c.globalAlpha = 1; } if (s.shown && !odd) c.globalAlpha = .45; put(c, p, 'plain', pose, n % 2, q.x, q.y + 4 - up, d); c.globalAlpha = 1; });
      if (s.shown) { const q = cell(s.odd); for (const u of [27, 28]) { const h = 36; R(c, GOLD, q.x - u, q.y - h - 26, u * 2, 1); R(c, GOLD, q.x - u, q.y + 8, u * 2, 1); R(c, GOLD, q.x - u, q.y - h - 26, 1, h + 34); R(c, GOLD, q.x + u, q.y - h - 26, 1, h + 34); } }
      R(c, INK, area, 0, W - area, H); R(c, '#22124e', area + 2, 0, W - area - 2, H); TC(c, str('BALLO {0}/{1}', s.round, s.rounds), area + 62, 9, 1, '#ffe27a'); s.players.map((p, i) => ({ p, i })).sort((x, y) => y.p.pts - x.p.pts || x.i - y.i).forEach(({ p }, k) => { const y = 24 + k * 21; R(c, dark(p.color, .4), area + 6, y, 112, 18); R(c, p.color, area + 6, y, 3, 18); T(c, p.name, area + 12, y + 2, 1, '#fff'); T(c, p.place ? str('TROVATO {0}', p.place) : str(p.bad ? 'SBAGLIATO' : 'CERCA...'), area + 12, y + 10, 1, p.place ? '#8df0a8' : p.bad ? '#ff9aa8' : '#b0a4d8', 100 - width(String(p.pts), 2)); const v = String(p.pts), tight = area + 15 + width(p.name, 1) > area + 114 - width(v, 2); T(c, v, area + 114 - width(v, tight ? 1 : 2), tight ? y + 10 : y + 2, tight ? 1 : 2, '#ffe27a'); /* nome lungo: punti sotto, piccoli */ });
      sign(c, str(s.shown ? 'ECCOLO!' : 'CHI BALLA DIVERSO?'), area / 2 - 18, 5, 2, s.shown ? GREEN : '#a8287a'); if (!s.shown) gauge(c, area / 2 - 68, 31, 100, s.left);
    } else {
      const p = s.players[s.me]; hdr(c, W, p, str('{0} PUNTI', p.pts)); if (!s.shown) gauge(c, 10, 36, W - 20, s.left); TC(c, s.shown ? str('ERA LUI!') : p.place ? str('TROVATO!') : s.stop > 0 ? str('NO! ASPETTA {0}', Math.ceil(s.stop)) : str('GUARDA LA TV E TOCCALO'), cx, 48, 1, s.stop > 0 && !s.shown ? '#ff9aa8' : '#fff');
      s.crowd.forEach((q, i) => { const { x, y } = cell(i), odd = (s.shown || p.place) && i === s.odd; R(c, odd ? GOLD : INK, x - cw / 2 + 1, y - ch / 2 + 1, cw - 2, ch - 2); R(c, odd ? '#2f7a4c' : s.picked === i && s.stop > 0 ? '#8a2f3f' : '#3a2270', x - cw / 2 + 3, y - ch / 2 + 3, cw - 6, ch - 6); c.globalAlpha = (s.stop > 0 || s.shown || p.place) && !odd ? .4 : 1; c.save(); c.beginPath(); c.rect(x - cw / 2 + 3, y - ch / 2 + 3, cw - 6, ch - 6); c.clip(); c.drawImage(face(q), Math.round(x - 21), Math.round(y - 30)); R(c, q.color, x - cw / 2 + 3, y + ch / 2 - 10, cw - 6, 7); c.restore(); c.globalAlpha = 1; });
      TC(c, str('CHI SBAGLIA ASPETTA 2 SECONDI'), cx, H - 18, 1, '#b0a4d8');
    }
  }, (x, y) => { if (!tall) return null; for (let i = 0; i < cols * rr; i++) { const q = cell(i); if (Math.abs(x * W - q.x) < cw / 2 && Math.abs(y * H - q.y) < ch / 2) return i; } return null; });
}

// ============================================================ LE SCOMMESSE
// Solo sul telefono di chi guarda: la TV e chi duella vedono il duello vero.
export function createBets(canvas, W, H) {
  const cx = W / 2, [bg, b] = surface(W, H), floor = H - 80; let list = [];
  gradient(b, 0, 0, W, floor, ['#2a0f2f', '#4a1838', '#7a2f3f']); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = cx + s * (36 + i * 54), k = dark(s < 0 ? '#d8343f' : '#2f7fd0', .3); R(b, k, x - 13, 0, 26, 56); P(b, k, [x - 13, 56], [x + 13, 56], [x, 70]); E(b, GOLD, x, 34, 6, 6); }
  gradient(b, 0, floor, W, H - floor, ['#d8a860', '#b98046', '#8a5a34']); R(b, '#ffe0a0', 0, floor, W, 2); for (let i = 0; i < W; i++) R(b, i % 2 ? '#e8c07a' : '#9a6a3c', rnd(i) * W, floor + 3 + rnd(i + 30) * (H - floor), 3, 1);
  // s: { t, stage: bet | duel | pay, left, duel: [2], win: 0 | 1 | null, bet: { side, coins }, purse, player }
  return screen(canvas, W, H, (c, s) => {
    c.drawImage(bg, 0, 0); const f = Math.floor(s.t * 4) % 4, pay = s.stage === 'pay', { side, coins } = s.bet; list = []; hdr(c, W, s.player, str('MONETE {0}', s.purse));
    if (s.stage === 'bet') {
      gauge(c, 10, 36, W - 20, s.left); TC(c, str('CHI VINCE?'), cx, 48, 2, '#fff', W - 10);
      s.duel.forEach((q, i) => {
        const h = Math.min(136, (H - 92) / 2), y = 70 + i * (h + 6), on = side === i; R(c, on ? '#fff' : INK, 6, y, W - 12, h); R(c, dark(q.color, .3), 8, y + 2, W - 16, h - 4); R(c, q.color, 8, y + 2, W - 16, 3);
        c.save(); c.beginPath(); c.rect(8, y + 5, 72, h - 24); c.clip(); c.drawImage(man(q, 'plain', 'idle', f), 16, y + h - 88); c.restore(); T(c, q.name, 13, y + h - 13, 1, '#fff');
        for (const n of [1, 2]) { const bx = 84 + (n - 1) * 43, sel = on && coins === n; R(c, INK, bx, y + 12, 40, h - 34); R(c, sel ? GREEN : s.purse < n ? '#4a3a68' : '#e0a51e', bx + 2, y + 14 + (sel ? 3 : 0), 36, h - 40); for (let j = 0; j < n; j++) coin(c, bx + 20 + (n > 1 ? j * 13 - 6 : 0), y + h / 2 - 16); TC(c, String(n), bx + 21, y + h / 2 - 2, 2, '#fff'); list.push({ x: bx + 20, y: y + 12 + (h - 34) / 2, w: 21, h: (h - 34) / 2, v: { side: i, coins: n } }); }
      });
      TC(c, str('SE INDOVINI RADDOPPI'), cx, H - 13, 1, '#fff'); return;
    }
    if (side === null) { sign(c, str('GUARDA LA TV'), cx, 44, 2, '#a81f3a'); shade(c, cx, 210); put(c, s.player, 'plain', 'idle', f, cx, 210); TC(c, str('NON HAI PUNTATO'), cx, 236, 1, '#fff'); return; }
    const q = s.duel[side], even = pay && s.win === null, won = pay && s.win === side; big(c, q, 'plain', !pay || even ? 'idle' : won ? 'up' : 'out', f, cx, 210 - (won ? hop(s.t, 0, 10) : 0), 1, 2); sign(c, str(!pay ? 'GUARDA LA TV' : even ? 'PARI!' : won ? 'INDOVINATO!' : 'PECCATO!'), cx, 44, 2, !pay ? '#a81f3a' : even ? NIGHT : won ? GREEN : REDD); sign(c, q.name, cx, 218, 1, dark(q.color, .15));
    if (pay && !even) { TC(c, (won ? '+' : '-') + coins, cx - 14, 252, 5, won ? '#8df0a8' : '#ff9aa8'); coin(c, cx + 34, 268, 2); } else { TC(c, str(even ? 'RIPRENDI' : 'HAI PUNTATO'), cx, 240, 1, '#fff'); for (let j = 0; j < coins; j++) coin(c, cx + (j - (coins - 1) / 2) * 34, 268, 2.4); }
  }, (x, y) => { const q = list.find(o => Math.abs(x * W - o.x) < o.w && Math.abs(y * H - o.y) < o.h); return q ? q.v : null; });
}
