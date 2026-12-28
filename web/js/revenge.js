// La rivincita: chi è finito a 0 HP tocca veloce per tirare su il sacco e salvare metà delle monete perse.
import { h } from './dom.js';
import { fullScene, sounds, mix, cl, wn, txt, fit, wrap, rr, el, poly, bar, YEL } from './mg/scene.js';
import { drawAnimal, INK } from './mg/kit.js';
import { T } from './i18n.js';

const ghost = (c, x, y, s, p, k, tt) => { c.save(); c.translate(x, y); c.globalAlpha = .92; c.fillStyle = '#f2efff'; c.beginPath(); c.moveTo(-s * .5, s * .62); c.lineTo(-s * .5, -s * .05); c.bezierCurveTo(-s * .5, -s * .78, s * .5, -s * .78, s * .5, -s * .05); c.lineTo(s * .5, s * .62); for (let i = 0; i < 4; i++) c.quadraticCurveTo(s * (.5 - i * .25 - .125), s * (.44 + Math.sin(tt * 5 + i) * .06), s * (.5 - (i + 1) * .25), s * .62); c.fill(); c.globalAlpha = 1; drawAnimal(c, p.animal, 0, -s * .1, s * .72, p.color); for (const q of [-1, 1]) { c.save(); c.translate(q * s * .4, s * .2); c.rotate(q * (-.5 - k * .5)); rr(c, -s * .08, 0, s * .16, s * .4, s * .08, '#e2dcff'); c.restore(); } c.restore(); };
const sack = (c, x, y, s) => { el(c, x, y + s * .15, s * .52, s * .5, '#8a5a24'); el(c, x - s * .05, y + s * .1, s * .47, s * .45, '#b97b35'); poly(c, '#b97b35', [[x - s * .2, y - s * .28], [x + s * .2, y - s * .28], [x + s * .3, y - s * .56], [x - s * .3, y - s * .56]]); rr(c, x - s * .24, y - s * .36, s * .48, s * .11, s * .05, '#ffe08a'); el(c, x, y + s * .16, s * .24, s * .24, '#c28a10'); el(c, x, y + s * .13, s * .24, s * .24, YEL); };
const graveyard = (c, { ox, oy }, W, H, gy, z, tt) => { const G = c.createLinearGradient(0, 0, 0, gy); G.addColorStop(0, '#171338'); G.addColorStop(1, '#4b3a86'); c.fillStyle = G; c.fillRect(-ox - 1, -oy - 1, W + ox * 2 + 2, H + oy * 2 + 2); for (let i = 0; i < 46; i++) { c.globalAlpha = .4 + .4 * Math.sin(tt * 2 + i); el(c, wn(i) * W, wn(i + 70) * gy * .8, 1.4, 1.4, '#fff'); } c.globalAlpha = 1; const mx = W * .8, my = gy * .26; el(c, mx, my, 46 * z, 46 * z, 'rgba(255,243,207,.16)'); el(c, mx, my, 34 * z, 34 * z, '#fff3cf'); el(c, mx - 9 * z, my - 6 * z, 6 * z, 5 * z, '#e6d6a8'); el(c, mx + 10 * z, my + 9 * z, 8 * z, 7 * z, '#e6d6a8');
      poly(c, '#2c2360', [[-ox, gy], [-ox, gy - 60 * z], [0, gy - 60 * z], [W * .2, gy - 100 * z], [W * .42, gy - 46 * z], [W * .65, gy - 90 * z], [W + ox, gy - 40 * z], [W + ox, gy]]); for (const [q, s] of [[.08, 1], [.92, -1]]) { c.strokeStyle = '#1b1540'; c.lineCap = 'round'; const x = W * q; for (const [a, b, d, e, w] of [[0, 0, 4, -120, 12], [3, -70, 40, -120, 6], [3, -90, -30, -140, 6], [28, -104, 34, -150, 4]]) { c.lineWidth = w * z; c.beginPath(); c.moveTo(x + a * s * z, gy + b * z); c.lineTo(x + d * s * z, gy + e * z); c.stroke(); } }
      c.fillStyle = '#2f5a4c'; c.fillRect(-ox - 1, gy, W + ox * 2 + 2, H + oy); c.fillStyle = '#3f7560'; c.fillRect(-ox - 1, gy, W + ox * 2 + 2, 9 * z); for (const [q, h] of [[.2, 52], [.31, 40], [.72, 46], [.84, 58]]) { const x = W * q, hh = h * z; rr(c, x - hh * .36, gy - hh + 4, hh * .72, hh + 2, [hh * .36, hh * .36, 3, 3], '#6d6690'); rr(c, x - hh * .36, gy - hh + 4, hh * .6, hh + 2, [hh * .36, hh * .36, 3, 3], '#a59fc4'); rr(c, x - hh * .16, gy - hh * .62, hh * .26, 4 * z, 2, '#6d6690'); } };
const pit = (c, p, q, cx, gy, pw, depth, z, tt) => { const k = cl(q.k), sy = gy + depth * (1 - k) - (k >= 1 ? 26 * z : 0) - q.pull * 5; rr(c, cx - pw / 2 - 10, gy - 4, pw + 20, depth + 70 * z, 20, '#5a3a26'); rr(c, cx - pw / 2, gy, pw, depth + 58 * z, 16, '#170f2c'); for (let i = 0; i < 9; i++) el(c, cx + (i % 2 ? 1 : -1) * pw * .5, gy + 20 + i * depth / 8, 9 * z, 6 * z, i % 3 ? '#6d4830' : '#87603f'); const lose = q.over && !q.good ? Math.min(depth + 160, q.end * q.end * 420) : 0; const gx = cx, ghY = gy - 92 * z - q.pull * 7 + Math.sin(tt * 3) * 4; c.save(); c.beginPath(); c.rect(cx - 400, -400, 800, gy + depth + 54 * z + 400); c.clip(); c.strokeStyle = '#ffe08a'; c.lineWidth = 5 * z; c.setLineDash([9 * z, 4 * z]); c.beginPath(); c.moveTo(gx, ghY + 40 * z); if (!lose) c.lineTo(cx, sy - 14 * z); else c.lineTo(gx + Math.sin(q.end * 9) * 12, ghY + 100 * z); c.stroke(); c.setLineDash([]); sack(c, cx, sy + 20 * z + lose, 64 * z); c.restore(); ghost(c, gx, ghY, 104 * z, p, q.pull, tt); if (q.good && q.over) for (let i = 0; i < 12; i++) { const a = -i / 11 * 3.14, r = q.end * 170 * z; el(c, cx + Math.cos(a) * r, gy + Math.sin(a) * r + q.end * q.end * 150 * z, 9 * z * Math.abs(Math.cos(q.end * 7 + i)) + 1, 9 * z, YEL); } };

// stato di ogni fantasma: k 0-1 quanto è salito il sacco, pull lo strattone, over/good/end l'esito
function follow(play = () => {}) {
  const Q = new Map();
  let r = null, doneAt = 0;
  return {
    get r() { return r; }, get: id => Q.get(id),
    update(next) {
      if (!next) { r = null; return; }
      if (r?.n !== next.n) { Q.clear(); doneAt = 0; }
      if (next.stage === 'done' && !doneAt) { doneAt = performance.now(); play(next.saved.length ? 'fanfare' : 'fall'); }
      for (const [id, n] of Object.entries(next.taps)) { const q = Q.get(+id) || { n: 0, k: 0, pull: 0, end: 0 }; if (n > q.n) { q.pull = 1; play('tick'); } q.n = n; Q.set(+id, q); }
      r = next;
    },
    step(dt) { for (const [id, q] of Q) { q.pull = Math.max(0, q.pull - dt * 6); q.k += (cl(Math.max(q.n, q.own || 0) / r.goal) - q.k) * Math.min(1, dt * 18); q.over = r.stage === 'done'; q.good = r.saved.includes(id); q.end = q.over ? (performance.now() - doneAt) / 1000 : 0; } },
  };
}
const kept = lost => Math.floor(lost / 2);

export function revengeTv(root, api) {
  const box = h('div', { class: 'layer revenge hidden' }), world = follow(sounds());
  root.append(box);
  let view = null, players = null;
  const paint = (c, v, dt) => {
    const r = world.r; if (!r) return;
    world.step(dt);
    const now = api.now(), tt = performance.now() / 1000, ids = Object.keys(r.lost).map(Number), n = ids.length, z = n === 1 ? 1.15 : n < 4 ? .8 : n < 6 ? .62 : .46, left = (r.end - now) / 1000, gy = n === 1 ? 268 : 290;
    graveyard(c, v, 960, 540, gy, 1.1, tt);
    ids.forEach((id, i) => {
      const p = players.get(id), q = world.get(id), x = 480 + (i - (n - 1) / 2) * Math.min(300, 920 / n); if (!p || !q) return;
      pit(c, p, q, x, gy, 130 * z, 152 * Math.min(1, z + .1), z, tt);
      if (n > 1) { bar(c, x - 60 * z, gy - 184 * z, 120 * z, 14, q.k, q.k >= 1 ? '#4fd08a' : YEL); fit(c, r.stage === 'done' ? q.good ? T('Salva {0}', kept(r.lost[id])) : T('Perde {0}', r.lost[id]) : p.name, x, gy - 202 * z, 20, Math.min(280, 900 / n)); }
    });
    if (n === 1) {
      const p = players.get(ids[0]), lost = r.lost[ids[0]], q = world.get(ids[0]); if (!p || !q) return;
      rr(c, 24, 20, 300, 88, 24, 'rgba(23,19,56,.85)'); drawAnimal(c, p.animal, 68, 64, 60, p.color); fit(c, p.name, 110, 48, 24, 200, '#fff', 600, 'left'); txt(c, T(lost === 1 ? '0 HP, {0} moneta a rischio' : '0 HP, {0} monete a rischio', lost), 110, 77, 16, '#dccfff', 500, 'left');
      rr(c, 846, 100, 40, 320, 20, '#171338'); if (q.k > .04) rr(c, 851, 105 + 310 * (1 - q.k), 30, 310 * q.k, 15, q.k >= 1 ? '#4fd08a' : YEL); txt(c, `${q.n} / ${r.goal}`, 866, 442, 24);
    }
    if (r.stage === 'done') { if (n === 1) { const good = r.saved.length, lost = r.lost[ids[0]], s = good ? T(kept(lost) === 1 ? 'Salva {0} moneta!' : 'Salva {0} monete!', kept(lost)) : T('Il sacco è caduto!'); rr(c, 270, 440, 420, 66, 33, good ? '#4fd08a' : '#d8343f'); txt(c, s, 480, 475, 36, good ? INK : '#fff', 700); } }
    else if (now < r.start) n > 1 ? txt(c, T('Seconda possibilità per tutti!'), 480, 50, 36, YEL, 700) : txt(c, T('Seconda possibilità!'), 540, 62, 32, YEL, 700);
    else { rr(c, 440, 18, 80, 44, 22, YEL); txt(c, Math.max(0, Math.ceil(left)), 480, 41, 28, INK, 700); }
  };
  return {
    update(s) {
      players = new Map(s.players.map(p => [p.id, p])); world.update(s.revenge);
      box.classList.toggle('hidden', !s.revenge);
      if (s.revenge && !view) view = fullScene(box, 960, 540, paint); else if (!s.revenge && view) { view.destroy(); view = null; }
      return !!s.revenge;
    },
    destroy() { view?.destroy(); view = null; },
  };
}

export function revengePhone(api) {
  const box = h('div', { class: 'revengestage' }), world = follow();
  document.body.append(box);
  let me = null, you = null, own = 0, n = null, told = false;
  const view = fullScene(box, 270, 500, (c, v, dt) => {
    const r = world.r; if (!r || !me) return;
    const q = world.get(you), now = api.now(); if (!q) return;
    q.own = own; world.step(dt); const tt = performance.now() / 1000, lost = r.lost[you];
    graveyard(c, v, 270, 500, 196, .72, tt); pit(c, me, q, 135, 196, 104, 120, .8, tt);
    if (r.stage === 'done') { rr(c, 15, 392, 240, 92, 22, q.good ? '#4fd08a' : '#d8343f'); wrap(c, q.good ? T(kept(lost) === 1 ? 'Ce l\'hai fatta! Salvi {0} moneta' : 'Ce l\'hai fatta! Salvi {0} monete', kept(lost)) : T('Il sacco è caduto: perdi {0} monete', lost), 135, 438, 21, 210, q.good ? INK : '#fff'); return; }
    if (now < r.start) { rr(c, 15, 392, 240, 92, 22, 'rgba(23,19,56,.9)'); wrap(c, T('Preparati a toccare velocissimo!'), 135, 438, 22, 210); return; }
    bar(c, 20, 14, 230, 16, (r.end - now) / Math.max(1, r.end - r.start)); const p = q.pull * 5; rr(c, 25, 410, 220, 76, 26, '#b53a30'); rr(c, 25, 400 + p, 220, 76, 26, '#ff6b5e'); txt(c, T(q.k > .99 ? 'Preso!' : 'Tira!'), 135, 439 + p, 40, INK, 700); bar(c, 60, 372, 150, 16, q.k, '#4fd08a');
  });
  box.addEventListener('pointerdown', e => {
    e.preventDefault();
    const r = world.r, now = api.now(), q = world.get(you);
    if (r?.stage !== 'play' || now < r.start || now > r.end || !q) return;
    own = Math.min(own + 1, q.n + 6); q.pull = 1; api.vibrate(15); api.send({ t: 'mg', d: { a: 'tap' } });
  });
  return {
    update(s) { you = s.you; me = s.players.find(p => p.id === you); if (s.revenge.n !== n) { n = s.revenge.n; own = 0; told = false; } world.update(s.revenge); if (s.revenge.stage === 'done' && !told) { told = true; own = 0; api.vibrate(s.revenge.saved.includes(you) ? [40, 40, 40, 40, 120] : 300); } },
    destroy() { view.destroy(); box.remove(); },
  };
}
