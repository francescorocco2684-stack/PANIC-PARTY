// Quattro minigiochi in pixel: tiro alla fune, porte trappola, patata bollente, gara di tap.
// Ogni create…(canvas, L, A) restituisce { draw(stato), pick(x, y) }: orizzontale per la TV, verticale per il telefono.
import { INK, TAU, mix, dark, light, clamp, rnd, surface, R, E, P, T, TC, width, fit, FUR, head, finish, face, gradient } from './western.js';
import { T as str } from './i18n.js';

export { line, memo, man, put, shade, sign, tag, gauge, button, screen, splash };
const cache = new Map();
const memo = (key, w, h, paint) => { if (!cache.has(key)) { if (cache.size > 400) cache.clear(); const [el, c] = surface(w, h); paint(c); finish(c, w, h); cache.set(key, el); } return cache.get(key); };
const line = (c, k, x1, y1, x2, y2, w) => { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let i = 0; i <= n; i++) R(c, k, x1 + (x2 - x1) * i / n - w / 2, y1 + (y2 - y1) * i / n - w / 2, w, w); };

// ------------------------------------------------------------ il personaggio, 60x66, piedi a (26,62), rivolto a destra
// kit: sailor, guard, miner, runner. pose: idle, pull, run, hold, up, out
function chap(c, a, color, kit, pose, f) {
  const x = 26, b = pose === 'run' ? [0, 2, 0, 2][f] : f % 2, y = 4 + b, l = pose === 'pull' ? -6 - f % 2 : pose === 'run' ? 3 : 0, s = dark(color, .4), hi = light(color, .4), fur = FUR[a][0];
  const pants = { sailor: '#3b4a7a', guard: '#4a3a5c', miner: '#3f5f9a', runner: s, tux: '#2a2540', keep: '#2a2540', pirate: '#4a3a2a' }[kit] || s, boot = kit === 'runner' || kit === 'keep' ? '#fff' : '#5a2d14';
  if (a === 'gatto' || a === 'volpe' || a === 'leone') { E(c, fur, x - 10 + l / 2, 46 + b, 3, 2); E(c, fur, x - 14 + l / 2, 43 + b, 3, 3); E(c, a === 'gatto' ? fur : a === 'volpe' ? '#fff6ea' : '#8a4517', x - 16 + l / 2, 39 + b, 3, 3); }
  // gambe
  const legs = pose === 'run' ? [[[-9, 56, -2], [8, 58, 2]], [[-3, 60, -1], [3, 60, 1]], [[8, 58, 2], [-9, 56, -2]], [[3, 60, 1], [-3, 60, -1]]][f] : pose === 'pull' ? [[-9, 61, -4], [9, 61, 5]] : [[-4, 61, -4], [4, 61, 4]];
  legs.forEach(([q, h, m], i) => { const k = i ? light(pants, .15) : dark(pants, .25); line(c, k, x + m / 2, 48 + b, x + q, h - 3, 5); R(c, boot, x + q - 3, h - 3, 8, 4); R(c, kit === 'runner' ? color : '#2f1509', x + q - 3, h, 8, 1); });
  // busto
  P(c, color, [x - 6 + l, 35 + y], [x + 7 + l, 35 + y], [x + 7, 50 + b], [x - 6, 50 + b]);
  if (kit === 'sailor') for (let i = 0; i < 4; i++) R(c, '#fff', x - 6 + l * (1 - i / 4), 37 + y + i * 3, 13, 1);
  if (kit === 'miner') { R(c, pants, x - 4 + l, 40 + y, 9, 8); R(c, light(pants, .3), x - 4 + l, 40 + y, 9, 1); R(c, '#ffd34d', x - 3 + l, 41 + y, 1, 1); R(c, '#ffd34d', x + 3 + l, 41 + y, 1, 1); }
  if (kit === 'runner') { R(c, '#fff', x - 2 + l, 38 + y, 7, 6); R(c, INK, x + l, 39 + y, 3, 4); }
  if (kit === 'guard') { R(c, '#4a2611', x - 6, 47 + b, 13, 3); R(c, '#ffd34d', x + 1, 47 + b, 3, 3); P(c, s, [x - 6 + l, 35 + y], [x - 1 + l, 35 + y], [x - 5, 50 + b], [x - 8, 52 + b]); }
  if (kit === 'tux') { P(c, '#2a2540', [x - 7 + l, 35 + y], [x - 1 + l, 35 + y], [x + 2, 50 + b], [x - 8, 53 + b]); P(c, '#fff', [x - 1 + l, 35 + y], [x + 7 + l, 35 + y], [x + 6, 48 + b], [x + 2, 48 + b]); R(c, color, x + 1 + l, 35 + y, 6, 3); }
  if (kit === 'wizard') { P(c, dark(color, .35), [x - 7 + l, 36 + y], [x + 8 + l, 36 + y], [x + 13, 60], [x - 13, 60]); P(c, color, [x - 3 + l, 36 + y], [x + 8 + l, 36 + y], [x + 12, 60], [x - 4, 60]); R(c, '#ffd34d', x - 13, 59, 26, 2); R(c, '#ffd34d', x - 6 + l, 47 + b, 14, 2); for (const [q, w] of [[2, 52], [7, 55], [-7, 54]]) R(c, '#ffe9a0', x + q, w, 2, 2); }
  if (kit === 'pirate') { for (let i = 0; i < 3; i++) R(c, '#fff', x - 6 + l, 38 + y + i * 4, 13, 2); P(c, '#6b3a1b', [x - 7 + l, 35 + y], [x - 2 + l, 35 + y], [x - 3, 50 + b], [x - 8, 50 + b]); R(c, '#ffd34d', x - 1, 47 + b, 4, 3); }
  R(c, hi, x + 5 + l, 37 + y, 1, 8);
  head(c, a, x + 1 + l, 22 + y, pose === 'out' ? 'out' : 'hard');
  const frog = a === 'rana';
  if (kit === 'miner') { const hy = 12 + y - (frog ? 6 : 0); P(c, '#e0a51e', [x - 11 + l, hy], [x - 9 + l, hy - 6], [x - 3 + l, hy - 9], [x + 5 + l, hy - 9], [x + 11 + l, hy - 6], [x + 14 + l, hy]); R(c, '#ffe27a', x - 2 + l, hy - 8, 8, 2); R(c, '#8a5a1e', x - 12 + l, hy, 28, 2); E(c, '#fff6c9', x + 10 + l, hy - 4, 3, 3); }
  if (kit === 'wizard') { const hx = x + l, hy = 15 + y - (frog ? 7 : 0); P(c, color, [hx - 12, hy], [hx - 6, hy - 9], [hx - 9, hy - 15], [hx - 1, hy - 13], [hx + 7, hy - 8], [hx + 13, hy]); P(c, dark(color, .35), [hx - 12, hy], [hx - 6, hy - 9], [hx - 9, hy - 15], [hx - 5, hy - 12], [hx - 3, hy]); R(c, '#ffd34d', hx - 11, hy - 3, 23, 3); P(c, dark(color, .2), [hx - 18, hy], [hx + 19, hy], [hx + 14, hy + 3], [hx - 14, hy + 3]); R(c, '#ffe9a0', hx + 3, hy - 8, 2, 2); }
  if (kit === 'pirate' && !frog) { P(c, color, [x - 12 + l, 16 + y], [x - 8 + l, 9 + y], [x + 4 + l, 7 + y], [x + 13 + l, 15 + y]); P(c, dark(color, .3), [x - 12 + l, 14 + y], [x - 20 + l, 12 + y], [x - 17 + l, 20 + y]); for (const q of [-5, 2, 8]) R(c, '#fff', x + q + l, 12 + y, 2, 2); }
  if (kit === 'sailor' && !frog) { R(c, '#fff', x - 11 + l, 13 + y, 23, 3); R(c, color, x - 10 + l, 11 + y, 21, 3); P(c, color, [x - 11 + l, 13 + y], [x - 18 + l, 11 + y + f % 2], [x - 17 + l, 17 + y]); }
  if (kit === 'runner' && !frog) R(c, '#fff', x - 11 + l, 14 + y, 24, 2);
  // braccia
  const arm = (x1, y1, x2, y2) => { line(c, color, x + x1 + l, y1 + y, x + x2, y2 + y, 4); E(c, kit === 'keep' ? '#fff' : fur, x + x2, y2 + y, kit === 'keep' ? 5 : 3, kit === 'keep' ? 5 : 3); };
  if (pose === 'pull') { arm(-1, 38, 11, 38); arm(4, 38, 17, 38); }
  else if (pose === 'run') { const k = [7, 2, -7, -2][f]; arm(3, 38, 4 + k, 45); }
  else if (pose === 'hold') { arm(-3, 38, 7, 43); arm(5, 38, 16, 42); }
  else if (pose === 'up') { arm(-4, 37, -13, 26 - y % 3); arm(5, 37, 16, 26 - y % 3); }
  else if (pose === 'out') { arm(-4, 38, -10, 45); arm(5, 38, 13, 45); }
  else if (pose === 'cast') { line(c, '#6b3a1b', x + 18, 34 + y, x + 25, 30 + y, 2); arm(-3, 38, 5, 45); arm(5, 38, 17, 35); R(c, '#fff', x + 25, 29 + y, 3, 3); }
  else arm(4, 38, 9, 46);
}
const man = (p, kit, pose, f) => memo([p.animal, p.color, kit, pose, f].join(), 60, 66, c => chap(c, p.animal, p.color, kit, pose, f));
// disegna il personaggio coi piedi in (x,y); s = 1 guarda a destra, -1 a sinistra
function put(c, p, kit, pose, f, x, y, s = 1, turn = 0) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, 1); if (turn) { c.translate(0, -28); c.rotate(turn); c.translate(0, 28); } c.drawImage(man(p, kit, pose, f), -26, -62); c.restore(); }
const shade = (c, x, y, w = 14) => { c.globalAlpha = .35; E(c, INK, x, y, w, 3); c.globalAlpha = 1; };
// cartelli: la scritta lunga si rimpicciolisce e va a capo, e il cartello resta dentro lo schermo
function sign(c, s, x, y, z, bg, ink = '#fff', max = c.canvas.width - 20) { const f = fit(s, max, z), w = f.w + 16, h = f.h; x = Math.max(w / 2 + 3, Math.min(c.canvas.width - w / 2 - 3, x)); R(c, INK, x - w / 2 - 2, y - 2, w + 4, h + 14); R(c, dark(bg, .35), x - w / 2, y, w, h + 10); R(c, bg, x - w / 2, y, w, h + 7); R(c, light(bg, .5), x - w / 2, y, w, 1); f.lines.forEach((l, i) => TC(c, l, x, y + 4 + i * 9 * f.z, f.z, ink)); }
const tag = (c, s, x, y, k = '#fff') => { const f = fit(s, c.canvas.width - 8, 1), w = f.w; c.globalAlpha = .72; R(c, INK, x - w / 2 - 2, y - 1, w + 4, f.h + 2); c.globalAlpha = 1; f.lines.forEach((l, i) => TC(c, l, x, y + i * 9, 1, k)); };
const gauge = (c, x, y, w, k, col = '#ffd34d') => { R(c, INK, x - 1, y - 1, w + 2, 7); R(c, k < .2 ? '#ff5468' : col, x, y, w * clamp(k), 5); };
function button(c, W, H, say, k, down) { const y = H - 92, q = down ? 4 : 0; R(c, INK, 8, y - 2, W - 16, 84); R(c, dark(k, .45), 10, y, W - 20, 80); R(c, k, 10, y + q, W - 20, 72); R(c, light(k, .45), 10, y + q, W - 20, 2); const z = width(say, 3) < W - 34 ? 3 : 2; TC(c, say, W / 2, y + (z === 3 ? 25 : 29) + q, z, '#fff', W - 28); }
// tela di lavoro comune: `paint(c, stato)` disegna, poi si copia tutta insieme
function screen(canvas, W, H, paint, pick = (x, y) => y * H > H - 106) {
  canvas.width = W; canvas.height = H; const out = canvas.getContext('2d'), [el, c] = surface(W, H);
  return { draw(s) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; paint(c, s); out.imageSmoothingEnabled = false; out.drawImage(el, 0, 0); }, pick };
}
const splash = (c, x, y, k) => { if (k < 0 || k > .8) return; for (let i = 0; i < 14; i++) { const a = -Math.PI * (i + .5) / 14, d = k * 60; R(c, i % 2 ? '#fff' : '#9be3f5', x + Math.cos(a) * d * .7, y + Math.sin(a) * d + k * k * 90, 3, 3); } };

// ============================================================ TIRO ALLA FUNE
const RED = '#d8343f', BLUE = '#2f7fd0';
export function createTug(canvas, W, H) {
  const tall = H > W, cx = W / 2, deck = tall ? H - 150 : 192, edge = 40, sea = deck + 22;
  const [bg, b] = surface(W, H);
  gradient(b, 0, 0, W, sea, ['#28245f', '#5b347f', '#a8487f', '#e8706a', '#ffad5e', '#ffdf92']);
  for (let i = 0; i < W / 8; i++) R(b, '#ffe9c4', rnd(i) * W, rnd(i + 40) * sea * .3, 1, 1);
  E(b, '#ffd070', cx, sea - 14, 34, 34); E(b, '#fff0b8', cx, sea - 14, 28, 28); for (const [o, h] of [[2, 2], [10, 3], [19, 4]]) R(b, '#ffb268', cx - 38, sea - 22 + o, 77, h);
  for (let i = 0; i < 6; i++) { const x = rnd(i + 3) * W, y = 34 + rnd(i + 9) * sea * .42; R(b, '#c8627f', x - 24, y, 48, 3); R(b, '#e88a86', x - 15, y - 3, 32, 3); R(b, '#ffc09a', x - 8, y - 5, 16, 2); }
  gradient(b, 0, sea, W, H - sea, ['#ff9d6a', '#7a4f9a', '#3a3f8f', '#23306f', '#171f52']);
  function ship(s, col) {                                   // s: -1 a sinistra, 1 a destra
    const q = v => cx + s * v, far = cx + 20, hull = '#7a4526';
    const rect = (k, v, y, w, h) => R(b, k, s < 0 ? q(v + w) : q(v), y, w, h);
    // albero, vela e bandiera
    const m = tall ? 74 : 168; rect(INK, m - 4, 8, 9, deck - 6); rect('#8a5a34', m - 3, 8, 7, deck - 6); rect('#b98352', m - 1, 8, 2, deck - 6);
    if (!tall) { P(b, INK, [q(m - 54), 30], [q(m + 56), 30], [q(m + 44), 108], [q(m - 44), 108]); P(b, col, [q(m - 52), 32], [q(m + 54), 32], [q(m + 42), 106], [q(m - 42), 106]); for (let i = -2; i < 3; i++) P(b, light(col, .35), [q(m + i * 21 - 5), 32], [q(m + i * 21 + 4), 32], [q(m + i * 17 + 4), 106], [q(m + i * 17 - 4), 106]); E(b, '#fff', q(m), 64, 12, 10); R(b, '#fff', q(m) - 6, 72, 12, 7); for (const e of [-5, 4]) R(b, INK, q(m) + e - 1, 62, 4, 5); for (const e of [-4, 0, 4]) R(b, INK, q(m) + e, 75, 1, 4); rect('#5a3520', m - 58, 27, 118, 5); rect('#5a3520', m - 47, 105, 96, 4); }
    // scafo
    P(b, INK, [q(edge - 2), deck - 2], [q(far), deck - 2], [q(far), H], [q(edge + 26), H]); P(b, hull, [q(edge), deck], [q(far), deck], [q(far), H], [q(edge + 28), H]);
    for (let y = deck + 6; y < H; y += 9) { rect(dark(hull, .35), edge + (y - deck) * .37, y, far, 1); for (let i = 0; i < 7; i++) rect(light(hull, .18), edge + 34 + rnd(i + y) * (far - 60), y + 3, 10, 1); }
    rect('#c58a56', edge, deck, far, 3); rect('#ffd98a', edge, deck, far, 1); P(b, '#ffd34d', [q(edge), deck + 4], [q(edge - 12), deck + 1], [q(edge - 4), deck + 13], [q(edge + 6), deck + 14]);
  }
  ship(-1, RED); ship(1, BLUE);
  function water(c, t) { for (let i = 0; i < 26; i++) { const y = sea + 3 + (i * 37 % 70), w = 6 + rnd(i) * 10; if (y > H) continue; R(c, i % 3 ? '#7fb2e8' : '#ffd6a8', cx - 38 + (rnd(i + 7) * 76 + Math.sin(t * 1.5 + i) * 5) - w / 2 * 0, y, w * .7, 1); } }
  function shark(c, t, bite) { const x = cx + (bite ? 0 : Math.sin(t * .9) * 18), y = sea + 24, s = Math.cos(t * .9) > 0 ? 1 : -1; if (bite) { P(c, INK, [x - 24, y + 14], [x - 13, y - 25], [x + 13, y - 25], [x + 24, y + 14]); P(c, '#6b7a9c', [x - 21, y + 14], [x - 11, y - 22], [x + 11, y - 22], [x + 21, y + 14]); E(c, '#7a1f3a', x, y - 7, 12, 12); for (let i = -2; i < 3; i++) { P(c, '#fff', [x + i * 5 - 3, y - 18], [x + i * 5 + 2, y - 18], [x + i * 5, y - 12]); P(c, '#fff', [x + i * 5 - 3, y + 4], [x + i * 5 + 2, y + 4], [x + i * 5, y - 2]); } } else { P(c, INK, [x - 10 * s, y + 2], [x + 5 * s, y - 15], [x + 10 * s, y + 2]); P(c, '#6b7a9c', [x - 7 * s, y + 1], [x + 4 * s, y - 12], [x + 7 * s, y + 1]); } R(c, '#cfe6ff', x - 13, y + 2, 26, 1); }
  // s: { t, teams: [[eroi], [eroi]], pull -1..1 (positivo: vince la sinistra), over, win 0|1|null, left, me, down }
  return screen(canvas, W, H, (c, s) => {
    const f = Math.floor(s.t * 6) % 4, over = s.over ?? null; c.drawImage(bg, 0, 0); water(c, s.t); shark(c, s.t, over !== null && over < 1.6 && s.win !== null);
    const jolt = over === null ? Math.sin(s.t * 13) * 1.5 : 0, shift = -s.pull * 26 + jolt, hand = deck - 20;
    const gap = i => 58 + i * Math.min(38, 172 / Math.max(1, Math.max(...s.teams.map(q => q.length)) - 1));
    if (!tall) {
      const lost = s.win === null || over === null ? -1 : 1 - s.win;
      if (lost < 0) { R(c, INK, cx - gap(s.teams[0].length - 1) - 24 + shift, hand - 1, gap(s.teams[0].length - 1) + gap(s.teams[1].length - 1) + 48, 5); for (let x = -W / 2; x < W / 2; x += 6) if (x > -gap(s.teams[0].length - 1) - 24 && x < gap(s.teams[1].length - 1) + 20) { R(c, '#e8cf94', cx + x + shift, hand, 5, 3); R(c, '#b98f52', cx + x + 4 + shift, hand, 1, 3); } P(c, RED, [cx + shift - 7, hand - 6], [cx + shift, hand + 1], [cx + shift - 7, hand + 9]); P(c, BLUE, [cx + shift + 7, hand - 6], [cx + shift, hand + 1], [cx + shift + 7, hand + 9]); }
      s.teams.forEach((team, side) => { const d = side ? -1 : 1; [...team.keys()].reverse().forEach(i => {
        const p = team[i], x0 = cx - d * gap(i) + shift; if (lost < 0) { shade(c, x0, deck); put(c, p, 'sailor', over !== null ? 'idle' : 'pull', (f + i) % 4, x0, deck, d); return; }
        if (side !== lost) { const hop = Math.abs(Math.sin(s.t * 8 + i)) * 7; shade(c, x0, deck); put(c, p, 'sailor', 'up', f, x0, deck - hop, d); return; }
        // chi perde viene trascinato giù uno dopo l'altro
        const run = over * 150, x = x0 + d * run, lip = cx - d * edge, past = (x - lip) * d; if (past < 0) { put(c, p, 'sailor', 'up', f, x, deck, d); return; }
        const q = past / 150, y = deck + q * q * 420; if (y < sea + 34) put(c, p, 'sailor', 'up', f, Math.min(x * d, (cx - d * 6) * d) * d, y, d, q * 2.4); else splash(c, cx - d * 6 + (i % 3 - 1) * 9, sea + 10, q - .32);
      }); });
      // elenco sullo scafo
      s.teams.forEach((team, side) => team.forEach((p, i) => { const x = side ? W - 146 : 12, y = deck + 10 + i * 11; if (y > H - 9) return; R(c, INK, x - 2, y - 2, 112, 11); R(c, dark(p.color, .45), x - 1, y - 1, 110, 9); R(c, p.color, x - 1, y - 1, 3, 9); T(c, p.name, x + 5, y, 1, '#fff'); T(c, String(p.taps), x + 106 - width(String(p.taps), 1), y, 1, '#ffe27a'); }));
      const say = over === null ? str('TIRATE!') : s.win === null ? str('PARI!') : s.teams[s.win].length === 1 ? str('VINCE {0}!', s.teams[s.win][0].name) : s.win ? str('VINCONO I BLU!') : str('VINCONO I ROSSI!'); sign(c, say, cx, 6, 2, over === null ? '#8a4d22' : s.win ? BLUE : RED);
      if (over === null) gauge(c, cx - 50, 33, 100, s.left);
    } else {
      const p = s.teams.flat()[s.me], side = s.teams[0].includes(p) ? 0 : 1, d = side ? -1 : 1, k = side ? BLUE : RED, mine = side ? -s.pull : s.pull, win = over !== null && s.win === side, lose = over !== null && s.win === 1 - side, x = cx - d * 48 - d * (mine * 12) + (s.down ? -d * 4 : 0);
      if (over === null) { const a = x + d * 8; R(c, INK, d > 0 ? a : 0, hand - 2, d > 0 ? W - a : a + 6, 7); for (let q = 0; q < W; q += 6) { const v = a + d * q; R(c, '#e8cf94', v, hand - 1, 5, 5); R(c, '#b98f52', v + 4, hand - 1, 2, 5); } shade(c, x, deck); }
      if (lose) { const q = Math.min(over, 1), y = deck + q * q * 200; if (y < sea + 40) put(c, p, 'sailor', 'up', f, x + d * over * 60, y, d, q * 2); else splash(c, cx - d * 8, sea + 10, over - .55); } else put(c, p, 'sailor', win ? 'up' : 'pull', f, x, deck - (win ? Math.abs(Math.sin(s.t * 8)) * 9 : 0), d);
      R(c, INK, 5, 5, W - 10, 30); R(c, dark(k, .3), 6, 6, W - 12, 28); T(c, str(side ? 'SQUADRA BLU' : 'SQUADRA ROSSA'), 11, 10, 1, '#fff', W - 52); T(c, p.name, 11, 22, 1, '#ffe9c4'); T(c, String(p.taps), W - 12 - width(String(p.taps), 2), 13, 2, '#ffe27a');
      gauge(c, 10, 40, W - 20, s.left);
      // il nodo della fune: verso la propria parte si vince
      R(c, INK, 10, 54, W - 20, 13); R(c, RED, 12, 56, (W - 24) / 2, 9); R(c, BLUE, cx, 56, (W - 24) / 2, 9); const m = cx - s.pull * (W / 2 - 18); R(c, INK, m - 4, 51, 9, 19); R(c, '#ffe27a', m - 2, 53, 5, 15);
      button(c, W, H, str(over === null ? 'TIRA!' : win ? 'VITTORIA!' : lose ? 'IN MARE!' : 'PARI!'), over === null ? k : '#4a3a68', s.down);
    }
  });
}

// ============================================================ PORTE TRAPPOLA
const DOOR = ['#e6644e', '#2fa3b8', '#e0a51e', '#8a5fd0'];
function stones(c, x, y, w, h, k) { R(c, k, x, y, w, h); for (let j = 0, r = 0; j < h; j += 9, r++) { R(c, dark(k, .35), x, y + j, w, 1); for (let i = r % 2 * 9; i < w; i += 18) R(c, dark(k, .35), x + i, y + j, 1, 9); for (let i = 0; i < w / 26; i++) R(c, light(k, .14), x + rnd(i + j) * (w - 8), y + j + 2, 6, 1); } }
// porta ad arco con i piedi in (x,y), larga w e alta h; open 0-1; what: null, 'trap', 'safe'
function gate(c, x, y, w, h, i, open, what, t, chosen) {
  const k = DOOR[i], arch = (col, m) => { E(c, col, x, y - h + w / 2, w / 2 - m, w / 2 - m); R(c, col, x - w / 2 + m, y - h + w / 2, w - m * 2, h - w / 2); };
  arch(chosen ? '#fff' : INK, -5); arch('#8d86a8', -3); arch('#b5aecb', -1); arch(INK, 1); if (open > 0) arch(what === 'safe' ? '#ffb73a' : '#1b0d2b', 3);
  if (open > 0 && what === 'safe') { E(c, '#ffe27a', x, y - h * .42, w * .32, h * .28); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + t; line(c, '#fff3b0', x + Math.cos(a) * 8, y - h * .5 + Math.sin(a) * 8, x + Math.cos(a) * w * .34, y - h * .5 + Math.sin(a) * w * .34, 1); } R(c, '#6b3a1b', x - 13, y - 17, 26, 16); R(c, '#a8602c', x - 12, y - 16, 24, 14); R(c, '#ffd34d', x - 13, y - 11, 26, 2); R(c, '#ffd34d', x - 3, y - 13, 6, 6); E(c, '#ffe27a', x, y - 18, 11, 3); }
  if (open > 0 && what === 'trap') { const q = Math.sin(t * 7) * 2; for (const s of [-1, 1]) { E(c, '#ffd34d', x + s * w * .17, y - h * .58 + q, w * .1, 5); R(c, INK, x + s * w * .17 - 1, y - h * .58 - 3 + q, 3, 7); P(c, '#3a1c55', [x + s * w * .32, y - h * .7 + q], [x + s * w * .04, y - h * .6 + q], [x + s * w * .32, y - h * .62 + q]); } E(c, '#b8283c', x, y - h * .24, w * .34, h * .17); E(c, INK, x, y - h * .24, w * .27, h * .12); for (let j = -2; j < 3; j++) { P(c, '#fff', [x + j * w * .12 - 4, y - h * .36], [x + j * w * .12 + 4, y - h * .36], [x + j * w * .12, y - h * .24]); P(c, '#fff', [x + j * w * .12 - 4, y - h * .11], [x + j * w * .12 + 4, y - h * .11], [x + j * w * .12, y - h * .21]); } }
  if (open < 1) {
    const lift = Math.round(open * h), top = y - h + 3; c.save(); c.beginPath(); c.rect(x - w / 2, top - 3, w, h + 1); c.clip(); c.translate(0, -lift); arch(k, 3); for (let j = -2; j < 3; j++) R(c, dark(k, .3), x + j * w * .18, top, 1, h); R(c, light(k, .4), x - w / 2 + 4, y - h + w / 2, 2, h - w / 2); for (const q of [.42, .82]) { R(c, INK, x - w / 2 + 3, y - h * (1 - q) - 3, w - 6, 5); R(c, '#8d86a8', x - w / 2 + 3, y - h * (1 - q) - 2, w - 6, 3); } E(c, INK, x, y - h * .74, 11, 11); E(c, '#fff3d0', x, y - h * .74, 9, 9); TC(c, String(i + 1), x + 1, y - h * .74 - 6, 2, INK); E(c, '#ffd34d', x + w * .27, y - h * .36, 3, 3); c.restore(); }
}
export function createDoors(canvas, W, H) {
  const tall = H > W, cx = W / 2, floor = tall ? H : 152, [bg, b] = surface(W, H);
  stones(b, 0, 0, W, floor, '#4a4266'); if (!tall) { for (let y = floor; y < H; y += 1) { const k = (y - floor) / (H - floor); R(b, mix('#6a5a82', '#2c2444', k), 0, y, W, 1); } for (let r = 0; r < 7; r++) { const y = floor + r * r * 2.6 + r * 4; R(b, '#3c3158', 0, y, W, 1); for (let i = -9; i < 10; i++) line(b, '#3c3158', cx + i * (34 + r * 9), y, cx + i * (34 + (r + 1) * 9), Math.min(H, floor + (r + 1) ** 2 * 2.6 + (r + 1) * 4), 1); } for (const x of [30, 208, 402]) { E(b, '#cfc6e0', x, floor + 13, 5, 4); R(b, INK, x - 2, floor + 12, 2, 2); R(b, INK, x + 1, floor + 12, 2, 2); } }
  const torch = (c, x, y, t) => { c.globalAlpha = .18 + .04 * Math.sin(t * 11 + x); E(c, '#ffb04a', x, y, 26, 26); c.globalAlpha = 1; R(c, '#5a3520', x - 2, y + 4, 4, 14); R(c, INK, x - 4, y + 3, 8, 3); const q = Math.sin(t * 13 + x) * 2; P(c, '#ff7a2d', [x - 5, y + 3], [x - 3 + q / 2, y - 7], [x + q, y - 14], [x + 4, y - 6], [x + 5, y + 3]); P(c, '#ffe27a', [x - 3, y + 3], [x + q / 2, y - 7], [x + 3, y + 3]); };
  // sul telefono basso le porte si accorciano: sotto resta la riga «tocca una porta»
  const low = Math.min(304, H - 62), tallness = Math.min(104, (low - 76) >> 1);
  const spot = (i, n) => tall ? { x: W * (i % 2 ? .74 : .26), y: i >> 1 ? low : Math.min(176, low - tallness - 6), w: 66, h: tallness } : { x: cx + (i - (n - 1) / 2) * (n > 3 ? 112 : 136), y: floor, w: 64, h: 98 };
  // s: { t, doors, traps[], open (0-1), round, players: [{...,pick,out}], shown, me, left, age (s dall'apertura) }
  let last = 3;
  return screen(canvas, W, H, (c, s) => {
    const n = last = s.doors, f = Math.floor(s.t * 4) % 4; c.drawImage(bg, 0, 0);
    if (!tall) {
      for (let i = 0; i <= n; i++) torch(c, cx + (i - n / 2) * (n > 3 ? 112 : 136), 78, s.t);
      for (let i = 0; i < n; i++) { const q = spot(i, n); gate(c, q.x, q.y, q.w, q.h, i, s.open, s.shown ? s.traps.includes(i) ? 'trap' : 'safe' : null, s.t); }
      const m = s.players.length, slots = {}, all = s.players.map((p, i) => {
        const home = { x: 26 + (m > 1 ? i / (m - 1) : .5) * (W - 52), y: 236 - i % 2 * 6 }; if (p.gone) return { p, i, ...home, gone: true };
        if (!s.shown) return { p, i, ...home }; const q = spot(p.pick, n), k = slots[p.pick] = (slots[p.pick] ?? -1) + 1, tot = s.players.filter(r => !r.gone && r.pick === p.pick).length, cols = Math.min(4, tot), row = k / 4 | 0, go = clamp(s.age / .5);
        const to = { x: q.x + (k % 4 - (Math.min(cols, tot - row * 4) - 1) / 2) * 24, y: 196 + row * 17 }; return { p, i, x: home.x + (to.x - home.x) * go, y: home.y + (to.y - home.y) * go, moving: go < 1, door: q };
      });
      all.sort((a, z) => a.y - z.y).forEach(({ p, i, x, y, moving, door, gone }) => {
        if (gone) { c.globalAlpha = .55; const by = y - 20 + Math.sin(s.t * 2 + i) * 3; E(c, '#e8e4ff', x, by, 11, 12); R(c, '#e8e4ff', x - 11, by, 23, 13); for (let j = 0; j < 4; j++) P(c, '#e8e4ff', [x - 11 + j * 6, by + 12], [x - 6 + j * 6, by + 12], [x - 9 + j * 6, by + 18]); R(c, INK, x - 5, by - 3, 3, 5); R(c, INK, x + 3, by - 3, 3, 5); R(c, p.color, x - 11, by + 6, 23, 3); c.globalAlpha = 1; }
        else { const caught = s.shown && s.traps.includes(p.pick), k = caught ? clamp((s.age - 1.4) / .5) : 0, safe = s.shown && !caught && s.age > 1.4; if (k >= 1) return; shade(c, x, y); const tx = x + (door ? (door.x - x) * k : 0), ty = y - k * 46; c.globalAlpha = 1 - k * .8; put(c, p, 'guard', caught && s.age > 1 ? 'out' : safe ? 'up' : moving ? 'run' : 'idle', f, tx, ty - (safe ? Math.abs(Math.sin(s.t * 8 + i)) * 7 : 0), x > cx ? -1 : 1, k * 3); c.globalAlpha = 1; if (!s.shown && p.pick !== null) { E(c, INK, x, y - 66, 7, 7); E(c, '#2fb35c', x, y - 66, 6, 6); line(c, '#fff', x - 3, y - 66, x - 1, y - 63, 2); line(c, '#fff', x - 1, y - 63, x + 3, y - 69, 2); } }
        if (!s.shown || gone) tag(c, p.name, Math.max(width(p.name, 1) / 2 + 4, Math.min(W - width(p.name, 1) / 2 - 4, x)), 244 + i % 2 * 11, gone ? '#9a8fae' : '#fff');
      });
      sign(c, s.shown ? str(s.age < 1.4 ? 'SI APRONO...' : 'ATTENTI AL MOSTRO!') : str('TURNO {0}: SCEGLIETE!', s.round), cx, 6, 2, s.shown && s.age > 1.4 ? '#b8283c' : '#6a4fb0'); if (!s.shown) gauge(c, cx - 50, 33, 100, s.left);
    } else {
      const p = s.players[s.me], mine = p.pick;
      R(c, INK, 5, 5, W - 10, 24); R(c, dark(p.color, .4), 6, 6, W - 12, 22); T(c, p.name, 11, 13, 1, '#fff'); T(c, str('TURNO {0}', s.round), W - 12 - width(str('TURNO {0}', s.round), 1), 13, 1, '#ffe27a'); if (!s.shown) gauge(c, 10, 36, W - 20, s.left);
      if (p.gone || s.shown) {
        const caught = p.gone || s.traps.includes(mine), wait = !p.gone && s.age < 1; torch(c, 24, 120, s.t); torch(c, W - 24, 120, s.t); gate(c, cx, H - 120, 92, 164, mine ?? 0, p.gone ? 1 : s.open, caught ? 'trap' : 'safe', s.t);
        if (!p.gone) { const k = caught ? clamp((s.age - 1.4) / .5) : 0; if (k < 1) { shade(c, cx, H - 92); put(c, p, 'guard', caught && s.age > 1 ? 'out' : !caught && s.age > 1.4 ? 'up' : 'idle', f, cx, H - 92 - k * 40, 1, k * 3); } } else { const by = H - 150 + Math.sin(s.t * 2) * 4; c.globalAlpha = .8; E(c, '#e8e4ff', cx, by, 15, 16); R(c, '#e8e4ff', cx - 15, by, 31, 18); for (let j = 0; j < 4; j++) P(c, '#e8e4ff', [cx - 15 + j * 8, by + 17], [cx - 8 + j * 8, by + 17], [cx - 12 + j * 8, by + 25]); R(c, INK, cx - 7, by - 4, 4, 6); R(c, INK, cx + 4, by - 4, 4, 6); R(c, p.color, cx - 15, by + 8, 31, 4); c.globalAlpha = 1; }
        sign(c, str(p.gone ? 'SEI UN FANTASMA' : wait ? 'SI APRE...' : caught ? 'IL MOSTRO!' : 'SALVO!'), cx, H - 44, p.gone ? 1 : 2, caught && !wait ? '#b8283c' : wait ? '#6a4fb0' : '#2fb35c'); return;
      }
      TC(c, str('QUALE PORTA?'), cx, 50, 2, '#fff', W - 12);
      for (let i = 0; i < n; i++) { const q = spot(i, n), x = n === 3 && i === 2 ? cx : q.x; c.globalAlpha = mine === null || mine === i ? 1 : .5; gate(c, x, q.y, q.w, q.h, i, 0, null, s.t, mine === i); c.globalAlpha = 1; }
      TC(c, str(mine === null ? 'TOCCA UNA PORTA' : 'PUOI CAMBIARE'), cx, H - 58, 1, '#e8e4ff'); TC(c, mine === null ? '' : str('IDEA'), cx, H - 46, 1, '#e8e4ff');
    }
  }, (x, y) => { if (!tall) return null; for (let i = 0; i < last; i++) { const q = spot(i, last), qx = last === 3 && i === 2 ? cx : q.x; if (Math.abs(x * W - qx) < q.w / 2 + 8 && y * H < q.y + 8 && y * H > q.y - q.h - 8) return i; } return null; });
}

// ============================================================ PATATA BOLLENTE
const BOMB = () => memo('bomb', 34, 40, c => { E(c, '#2b2f52', 16, 25, 12, 12); E(c, '#454c7c', 14, 22, 8, 7); E(c, '#8a94c8', 11, 19, 3, 3); R(c, '#6b7299', 12, 10, 9, 5); line(c, '#c9a56a', 17, 10, 23, 4, 2); });
const bomb = (c, x, y, t, z = 1) => { c.drawImage(BOMB(), Math.round(x - 16 * z), Math.round(y - 25 * z), 34 * z, 40 * z); const sx = x + 8 * z, sy = y - 22 * z; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 9, d = (i % 2 ? 6 : 3) * z; line(c, i % 2 ? '#ff7a2d' : '#ffe27a', sx, sy, sx + Math.cos(a) * d, sy + Math.sin(a) * d, z); } R(c, '#fff', sx - z, sy - z, 2 * z, 2 * z); };
const blast = (c, x, y, k, z = 1) => { if (k > 1) return; const r = (10 + Math.sqrt(k) * 40) * z; for (const [q, col] of [[1, '#5a3040'], [.85, '#d8343f'], [.66, '#ff7a2d'], [.45, '#ffd34d'], [.24, '#fff6d8']]) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + q * 5; E(c, col, x + Math.cos(a) * r * q * .55, y + Math.sin(a) * r * q * .5, r * q * .42 * (1 - k * .5), r * q * .42 * (1 - k * .5)); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; R(c, i % 2 ? '#ffe27a' : '#8a7f9c', x + Math.cos(a) * r * (1 + k), y + Math.sin(a) * r * (1 + k) + k * k * 30, 3, 3); } };
export function createPotato(canvas, W, H) {
  const tall = H > W, cx = W / 2, [bg, b] = surface(W, H), gy = tall ? H * .5 : 104;
  gradient(b, 0, 0, W, gy, ['#1c1220', '#2f1d2a', '#4a2d33', '#6b423a']); for (let i = 0; i < W * gy / 200; i++) { const x = rnd(i) * W, y = rnd(i + 90) * gy; R(b, i % 2 ? '#3b2530' : '#7a4d40', x, y, 4 + rnd(i + 4) * 12, 2); }
  gradient(b, 0, gy, W, H - gy, ['#a5714a', '#8a5a3e', '#6b4334', '#4d2f2c']); for (let i = 0; i < W * .8; i++) R(b, i % 3 ? '#5f3a30' : '#c08a5a', rnd(i + 200) * W, gy + 3 + rnd(i + 300) * (H - gy - 4), 2 + rnd(i) * 7, 1);
  // travi, cristalli e lanterne della miniera
  for (const x of tall ? [10, W - 10] : [16, W * .33, W * .67, W - 16]) { R(b, INK, x - 6, 0, 12, gy + 5); R(b, '#8a5a34', x - 4, 0, 8, gy + 4); R(b, '#b98352', x - 1, 0, 2, gy + 4); } R(b, INK, 0, 8, W, 12); R(b, '#8a5a34', 0, 10, W, 8); R(b, '#b98352', 0, 11, W, 2);
  const gem = (x, y, k, z) => { for (const [o, h, w] of [[-7, 13, 5], [0, 22, 6], [7, 15, 5]]) { P(b, INK, [x + (o - w) * z, y], [x + (o - w) * z, y - h * z * .6], [x + o * z, y - h * z - 2], [x + (o + w) * z, y - h * z * .6], [x + (o + w) * z, y]); P(b, k, [x + (o - w + 1) * z, y], [x + (o - w + 1) * z, y - h * z * .6], [x + o * z, y - h * z], [x + (o + w - 1) * z, y - h * z * .6], [x + (o + w - 1) * z, y]); P(b, light(k, .6), [x + o * z, y], [x + o * z, y - h * z], [x + (o + w - 2) * z, y - h * z * .6], [x + (o + w - 2) * z, y]); } };
  if (tall) { gem(38, gy + 3, '#3fc0d8', 1); gem(W - 34, gy + 4, '#b05fe0', 1); } else { gem(70, gy + 3, '#3fc0d8', 1.2); gem(W - 74, gy + 3, '#b05fe0', 1.3); gem(W / 2 - 34, gy + 2, '#5fd07a', .9); R(b, INK, cx + 8, gy - 27, 54, 25); P(b, '#6b7299', [cx + 10, gy - 25], [cx + 60, gy - 25], [cx + 55, gy - 4], [cx + 15, gy - 4]); R(b, '#aab4d0', cx + 10, gy - 25, 50, 2); for (let i = 0; i < 9; i++) E(b, i % 2 ? '#ffd34d' : '#e0a51e', cx + 15 + i * 5, gy - 27 - i % 3 * 2, 4, 3); for (const x of [20, 48]) { E(b, INK, cx + x, gy - 1, 6, 6); E(b, '#8d86a8', cx + x, gy - 1, 4, 4); } R(b, '#454052', 0, gy + 4, W, 2); }
  // due file, percorse in tondo: dietro da sinistra a destra, davanti al contrario
  const seat = (i, n) => { const k = Math.ceil(n / 2), back = i < k, m = back ? k : n - k, q = back ? i : m - 1 - (i - k), step = Math.min(110, (W - 88) / Math.max(1, k - 1)); return { x: cx + (q - (m - 1) / 2) * step, y: back ? 152 : 242 }; };
  const grid = n => ({ rows: Math.ceil(n / 2), h: Math.min(74, (H - 66) / Math.ceil(n / 2)) });
  let list = [];
  // s: { t, players:[{...,out}], holder, from, fly (s dal passaggio), blown, blow (s), over, win, me, stage: 'hit'|'pass', hits, spots }
  return screen(canvas, W, H, (c, s) => {
    const f = Math.floor(s.t * 4) % 4, n = s.players.length; c.setTransform(1, 0, 0, 1, 0, 0); if (s.blown !== null && s.blow < .3 && !s.calm) c.translate(Math.sin(s.t * 90) * 3 | 0, Math.cos(s.t * 70) * 2 | 0); c.drawImage(bg, 0, 0);
    if (!tall) {
      for (const x of [W * .33, W * .67]) { c.globalAlpha = .16; E(c, '#ffb04a', x, 38, 46, 36); c.globalAlpha = 1; R(c, INK, x - 5, 26, 10, 14); R(c, '#ffe27a', x - 3, 29, 6, 8); }
      const S = s.players.map((p, i) => ({ p, i, ...seat(i, n) })), H_ = q => [q.x + (q.x > cx ? -17 : 17), q.y - 22];
      [...S].sort((a, z) => a.y - z.y).forEach(({ p, i, x, y }) => { const d = x > cx ? -1 : 1, has = s.holder === i && s.fly > .3, boom = s.blown === i, win = s.over !== null && s.win === i; shade(c, x, y); if (p.out && !(boom && s.blow < .25)) { c.globalAlpha = boom ? 1 : .6; put(c, { ...p, color: '#4a4452' }, 'miner', 'out', 0, x, y + 2, d, boom ? 0 : -Math.PI / 2); c.globalAlpha = 1; for (let j = 0; j < 3; j++) { const k = (s.t * .5 + j / 3) % 1; c.globalAlpha = (1 - k) * .6; E(c, '#8a7f9c', x + Math.sin(j * 4 + s.t) * 5, y - 24 - k * 30, 3 + k * 4, 3 + k * 4); c.globalAlpha = 1; } } else put(c, p, 'miner', win ? 'up' : has ? 'hold' : 'idle', has ? Math.floor(s.t * 12) % 4 : f, x, y - (win ? Math.abs(Math.sin(s.t * 8)) * 9 : 0), d); tag(c, p.name, Math.max(40, Math.min(W - 40, x)), y + 5, s.holder === i ? '#ffe27a' : p.out ? '#9a8fae' : '#fff'); });
      if (s.holder !== null && s.over === null) { const to = H_(S[s.holder]), k = clamp(s.fly / .32), a = s.from === null || !S[s.from] ? to : H_(S[s.from]); bomb(c, a[0] + (to[0] - a[0]) * k, a[1] + (to[1] - a[1]) * k - Math.sin(k * Math.PI) * 46, s.t); }
      if (s.blown !== null) blast(c, S[s.blown].x, S[s.blown].y - 26, s.blow / .9);
      const h = s.players[s.holder]; sign(c, str(s.over !== null ? 'SALVO!' : s.blown !== null ? 'BOOM!' : 'PASSALA!'), cx, 26, 2, s.over !== null ? '#2fb35c' : '#b8283c'); if (h && s.over === null) tag(c, str('CE L\'HA {0}', h.name), cx, 60, '#ffe27a');
    } else {
      const p = s.players[s.me], mine = s.holder === s.me && s.over === null; if (mine) { c.globalAlpha = .28 + .12 * Math.sin(s.t * 10); R(c, '#d8343f', 0, 0, W, H); c.globalAlpha = 1; }
      R(c, INK, 5, 5, W - 10, 24); R(c, dark(p.color, .4), 6, 6, W - 12, 22); T(c, p.name, 11, 13, 1, '#fff'); list = [];
      if (mine && s.stage === 'hit') {
        TC(c, str('COLPISCI!'), cx, 38, 2, '#fff', W - 10); for (let i = 0; i < 3; i++) { R(c, INK, cx - 26 + i * 18, 57, 16, 8); R(c, i < s.hits ? '#2fb35c' : '#5a3040', cx - 25 + i * 18, 58, 14, 6); }
        const [x, y] = [20 + s.spots[s.hits][0] / 100 * (W - 40), 92 + s.spots[s.hits][1] / 100 * (H - 130)], r = 21 + Math.sin(s.t * 9) * 1.5; for (const [q, k] of [[r + 3, INK], [r + 1, '#d8343f'], [r - 5, '#fff'], [r - 10, '#d8343f'], [r - 15, '#ffe27a']]) E(c, k, x, y, q, q); list = [{ x, y, w: 34, h: 34, v: 'hit' }];
      } else if (mine) {
        TC(c, str('A CHI?'), cx, 38, 2, '#fff', W - 10); const live = s.players.map((q, i) => i).filter(i => i !== s.me && !s.players[i].out), g = grid(live.length); live.forEach((i, k) => { const q = s.players[i], one = live.length % 2 && k === live.length - 1, x = one ? cx : W * (k % 2 ? .74 : .26), y = 62 + (k >> 1) * g.h + g.h / 2; R(c, INK, x - 41, y - g.h / 2 + 2, 82, g.h - 4); R(c, dark(q.color, .3), x - 40, y - g.h / 2 + 3, 80, g.h - 6); R(c, q.color, x - 40, y - g.h / 2 + 3, 80, 2); c.save(); c.beginPath(); c.rect(x - 40, y - g.h / 2 + 5, 80, g.h - 8); c.clip(); c.drawImage(face(q), Math.round(x - 21), Math.round(y - 38 + (g.h < 50 ? 4 : 0))); c.restore(); R(c, dark(q.color, .55), x - 40, y + g.h / 2 - 14, 80, 11); TC(c, q.name, x, y + g.h / 2 - 12, 1, '#fff'); list.push({ x, y, w: 41, h: g.h / 2, v: i }); });
      } else {
        const who = s.blown !== null ? s.blown : s.over !== null ? s.win : s.holder, q = s.players[who], y = gy + 70; shade(c, cx, y); if (q) { const boom = s.blown !== null; put(c, boom && s.blow > .25 ? { ...q, color: '#4a4452' } : q, 'miner', boom ? 'out' : s.over !== null ? 'up' : 'hold', f, cx, y, 1); if (boom) blast(c, cx, y - 26, s.blow / .9); else if (s.over === null) bomb(c, cx + 17, y - 22, s.t); tag(c, q.name, cx, y + 7); }
        sign(c, str(p.out ? 'SEI SALTATO!' : s.blown !== null ? 'BOOM!' : s.over !== null ? 'SALVO!' : 'PER ORA SALVO'), cx, H - 50, 2, p.out || s.blown !== null ? '#b8283c' : '#2f7a5c');
      }
    }
  }, (x, y) => { const q = list.find(o => Math.abs(x * W - o.x) < o.w && Math.abs(y * H - o.y) < o.h); return q ? q.v : null; });
}

// ============================================================ GARA DI TAP
export function createRace(canvas, W, H) {
  const tall = H > W, cx = W / 2, top = tall ? H - 210 : 82, [bg, b] = surface(W, H), foot = tall ? H - 116 : 0;
  gradient(b, 0, 0, W, top, ['#2f7fd8', '#58a8ee', '#a5dcff']); for (let i = 0; i < 4; i++) { const x = rnd(i + 2) * W, y = 12 + rnd(i) * 14; E(b, '#fff', x, y, 15, 5); E(b, '#fff', x - 6, y - 4, 8, 5); }
  const sy = tall ? top - 78 : 30; R(b, '#3a4a7a', 0, sy, W, top - sy); for (let r = 0; r < (top - sy) / 9 - 1; r++) { R(b, '#55679c', 0, sy + 3 + r * 9, W, 2); }
  for (let x = 0; x < W; x += 22) P(b, ['#d8343f', '#ffd34d', '#2fb35c', '#2f7fd0'][x / 22 % 4 | 0], [x, sy - 2], [x + 22, sy - 2], [x + 11, sy + 9]); R(b, '#fff', 0, sy - 3, W, 2);
  function crowd(c, t) { for (let r = 0; r < Math.floor((top - sy) / 9) - 1; r++) for (let i = 0; i < W / 9; i++) { const q = rnd(i * 7 + r * 31), y = sy + 6 + r * 9 - (Math.sin(t * 9 + q * 20) > .5 ? 2 : 0); R(c, ['#e6394a', '#ffd34d', '#8df0a8', '#fff', '#ff9ec4', '#7cc4f4'][q * 6 | 0], i * 9 + r % 2 * 4, y + 3, 6, 5); R(c, ['#f4d0a0', '#c98f5f', '#f7a8b8', '#9aa5b8'][q * 97 % 4 | 0], i * 9 + 1 + r % 2 * 4, y - 1, 4, 4); } }
  R(b, '#fff', 0, top - 4, W, 4); R(b, '#c8cfe0', 0, top - 1, W, 1);
  if (tall) { gradient(b, 0, top, W, H - top, ['#d8643f', '#c4523a', '#a53f38']); }
  // s: { t, players:[{...,taps,done}], goal, left, over, best[], me, down }
  return screen(canvas, W, H, (c, s) => {
    const n = s.players.length; c.drawImage(bg, 0, 0); crowd(c, s.t);
    if (!tall) {
      const lane = (H - top - 6) / n, x0 = 92, x1 = W - 52, lean = n > 5 ? 3 : 0; for (let i = 0; i < n; i++) { const y = top + i * lane; R(c, i % 2 ? '#c4523a' : '#d2603f', 0, y, W, lane + 1); R(c, '#ffe9d8', 0, y, W, 1); }
      for (let j = 0; j < 2; j++) for (let y = 0; y < H - top; y += 5) R(c, (y / 5 + j) % 2 ? '#fff' : INK, x1 + 14 + j * 5, top + y, 5, 5);
      s.players.map((p, i) => ({ p, i })).forEach(({ p, i }) => { const y = top + (i + 1) * lane - 3, k = Math.min(1, p.taps / s.goal), x = x0 + k * (x1 - x0) + 0 * lean, on = p.last < .35 && !p.done, best = s.over !== null && s.best.includes(i), f = on ? p.taps % 4 : Math.floor(s.t * 4) % 4; R(c, INK, 0, y - 9, 78, 11); R(c, dark(p.color, .4), 0, y - 8, 77, 9); R(c, p.color, 0, y - 8, 3, 9); T(c, p.name, 5, y - 7, 1, best ? '#ffe27a' : '#fff'); shade(c, x, y, 11); if (on) for (let j = 1; j < 4; j++) R(c, '#ffd6b8', x - 14 - j * 6 - f, y - 8 - j * 7, 7, 1); put(c, p, 'runner', p.done || best ? 'up' : on ? 'run' : 'idle', f, x, y - (best ? Math.abs(Math.sin(s.t * 8)) * 6 : 0)); });
      const say = s.over !== null ? s.best.length > 1 ? str('ARRIVO ALLA PARI!') : str('VINCE {0}!', s.players[s.best[0]].name) : str('CORRETE!'); sign(c, say, cx, 5, 2, s.over !== null ? '#ffd34d' : '#2f7fd0', s.over !== null ? '#5a2430' : '#fff'); if (s.over === null) gauge(c, cx - 50, 32, 100, s.left);
    } else {
      const p = s.players[s.me], on = p.last < .35 && !p.done, k = Math.min(1, p.taps / s.goal), f = on ? p.taps % 4 : Math.floor(s.t * 4) % 4, go = p.taps * 14, best = s.over !== null && s.best.includes(s.me);
      R(c, '#ffe9d8', 0, top + 24, W, 2); R(c, '#ffe9d8', 0, foot + 10, W, 2); for (let i = 0; i < 9; i++) R(c, i % 2 ? '#a53f38' : '#e8805a', ((i * 47 - go) % (W + 40) + W + 40) % (W + 40) - 20, top + 32 + i * 7 % 56, 18, 1);
      const fin = cx + (s.goal - p.taps) * 14; if (fin < W + 20) for (let j = 0; j < 2; j++) for (let y = top; y < foot + 12; y += 6) R(c, (y / 6 + j | 0) % 2 ? '#fff' : INK, fin + j * 6, y, 6, 6);
      shade(c, cx - 6, foot); if (on) for (let j = 1; j < 5; j++) R(c, '#ffd6b8', cx - 22 - j * 8, foot - 8 - j * 9, 12, 1); put(c, p, 'runner', p.done || best ? 'up' : on ? 'run' : 'idle', f, cx - 6, foot);
      R(c, INK, 5, 5, W - 10, 28); R(c, dark(p.color, .4), 6, 6, W - 12, 26); T(c, p.name, 11, 16, 1, '#fff'); const q = String(p.taps), z = str('SU {0}', s.goal); T(c, z, W - 11 - width(z, 1), 19, 1, '#ffe9c4'); T(c, q, W - 16 - width(z, 1) - width(q, 2), 12, 2, '#ffe27a'); gauge(c, 10, 40, W - 20, s.left); R(c, INK, 9, 52, W - 18, 9); R(c, p.color, 10, 53, (W - 20) * k, 7);
      button(c, W, H, str(p.done ? 'ARRIVATO!' : s.over !== null ? 'FINE' : 'CORRI!'), p.done || s.over !== null ? '#4a3a68' : '#2fb35c', s.down);
    }
  });
}
