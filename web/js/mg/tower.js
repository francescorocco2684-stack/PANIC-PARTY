// La torre: il piano che scorre lo calcola ogni schermo dall'orologio del server (vedi sway in tower.py).
import { T } from '../i18n.js';
import { drawAnimal, INK } from './kit.js';
import { fullScene, sounds, mix, cl, wn, rr, el, txt, btn, banner, YEL } from './scene.js';

const sway = ([speed, faster, swing], n, age) => { const k = (Math.max(0, age) * (speed + Math.min(n, 22) * faster) + (n % 2 ? 0 : 2)) % 4; return (k < 2 ? k - 1 : 3 - k) * swing; };
const floor = (c, p, x, y, w, h, n) => { const k = mix(p.color, '#ffffff', n % 2 ? .12 : .3); rr(c, x - w / 2, y - h, w, h - 1, 3, k); c.fillStyle = 'rgba(35,20,95,.2)'; c.fillRect(x + w / 2 - Math.min(w, 5), y - h, Math.min(w, 5), h - 1); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - w / 2, y - h, w, 2.5); const m = Math.floor((w - 6) / (h * .72)); for (let i = 0; i < m; i++) rr(c, x - m * h * .36 + i * h * .72 + h * .15, y - h * .72, h * .42, h * .46, 2, wn(n * 7 + i) > .35 ? '#fff0b0' : '#3b2b7c'); };
function sky(c, { ox, oy }, w, h, up, t) {
  const G = c.createLinearGradient(0, -oy, 0, h + oy), k = cl(up / 14), W = w + ox * 2, x0 = -ox - 1;
  G.addColorStop(0, mix('#3f7fd6', '#2a2470', k)); G.addColorStop(1, mix('#bfe6ff', '#e08ab0', k)); c.fillStyle = G; c.fillRect(x0, -oy - 1, W + 2, h + oy * 2 + 2);
  for (let i = 0; i < 8; i++) { const x = x0 + (wn(i) * 1.3 * W + t * 6 * (.5 + wn(i + 4))) % (W * 1.3) - W * .15, y = wn(i + 30) * h * 1.6 - h * .8 + up * 12, z = w / 960 * 26 + 8; c.globalAlpha = .75; el(c, x, y, z * 1.6, z * .6, '#fff'); el(c, x - z * .5, y - z * .4, z * .8, z * .6, '#fff'); el(c, x + z * .6, y - z * .3, z * .7, z * .5, '#fff'); c.globalAlpha = 1; }
}
// q: { b: piani, x: posizione del piano nuovo (null se fermo), cut, cutAge, good (s dall'incastro perfetto) }
function draw(c, p, q, x, base, u, h, view) {
  const y = n => base - (n - view) * h, top = q.b.length;
  q.b.forEach(([bx, bw], n) => { if (y(n) < -h * 40 || y(n) > base + h * 3) return; n ? floor(c, p, x + bx * u, y(n), bw * u, h, n) : rr(c, x - u * .56, y(0) - h, u * 1.12, h + 60, 5, '#4a3a8c'); });
  if (q.cut && q.cutAge < 1.4) { const [cx, cw, n, s] = q.cut, k = q.cutAge; c.save(); c.translate(x + (cx + s * k * .3) * u, y(n) + k * k * 420 * h / 24 - h / 2); c.rotate(s * k * 2.2); floor(c, p, 0, h / 2, cw * u, h, n); c.restore(); }
  const [lx, lw] = q.b.at(-1);
  if (q.good < .8) { c.globalAlpha = 1 - q.good / .8; const r = q.good * h; c.strokeStyle = '#fff6c9'; c.lineWidth = 3; c.strokeRect(x + (lx - lw / 2) * u - r, y(top - 1) - h - r / 2, lw * u + r * 2, h + r); c.globalAlpha = 1; }
  if (q.x !== null) { const cy = y(top) - h * .35, cx = x + q.x * u; c.strokeStyle = '#33246e'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, cy - h * 2); c.lineTo(cx + s * lw * u * .4, cy - h); c.stroke(); } c.beginPath(); c.moveTo(cx, cy - h * 2); c.lineTo(cx, cy - h * 60); c.stroke(); el(c, cx, cy - h * 2, 4, 4, YEL); floor(c, p, cx, cy, lw * u, h, top); }
}
const look = (d, id, now, held = null) => { const w = d.towers[id], age = (now - w.at) / 1000; return { b: w.b, x: w.dead || d.over || now < d.begin ? null : held ?? sway(d.swing, w.b.length, age), cut: w.cut, cutAge: w.cut ? (now - w.cut[4]) / 1000 : 9, good: w.good ? (now - w.good) / 1000 : 9 }; };
const DEMO = { color: '#1d8fe1' };

export default {
  demo(c, t) {
    c.save(); c.beginPath(); c.rect(0, 0, 900, 420); c.clip(); sky(c, { ox: 0, oy: 0 }, 900, 420, 0, t);
    const b = [[0, 1], [.05, .95], [.02, .88], [.06, .8]], k = t % 4, down = k > 2, x = down ? .22 : Math.sin(k * 2.4) * .9;
    draw(c, DEMO, { b: down ? [...b, [.14, .64]] : b, x: down ? null : x, cut: down ? [.55, .16, 4, 1] : null, cutAge: k - 2, good: 9 }, 450, 390, 190, 46, 0); c.restore();
  },
  tv(root, api) {
    const play = sounds();
    let d = null, players = null, H = 24;            // piani più bassi quando si sale: tutte le torri restano intere
    const view = fullScene(root, 960, 540, (c, v, dt) => {
      if (!d) return;
      const now = api.now(), n = d.pids.length, base = 452, left = -v.ox + 10, col = (940 + v.ox * 2) / n, u = Math.min(80, col * .54);
      H += (Math.min(24, 330 / (d.best + 2)) - H) * Math.min(1, dt * 3); const up = Math.max(0, 330 / H - 13.75); sky(c, v, 960, 540, up, now / 1000);
      for (let i = 0; i < 60; i++) { const w = 26 + wn(i) * 34, t = 60 + wn(i + 50) * 130; c.fillStyle = 'rgba(70,60,140,.28)'; c.fillRect(-v.ox + i * 38 - 10, 476 - t + up * 3, w, t + 80); }
      c.fillStyle = '#35208a'; c.fillRect(-v.ox - 1, base, 962 + v.ox * 2, 300);
      c.save(); c.beginPath(); c.rect(-v.ox, -v.oy, 960 + v.ox * 2, 462 + v.oy); c.clip(); d.pids.forEach((id, i) => { const p = players.get(id); if (p) draw(c, p, look(d, id, now), left + col * (i + .5), base, u, H, 0); }); c.restore();
      c.fillStyle = '#35208a'; c.fillRect(-v.ox - 1, 462, 962 + v.ox * 2, 80 + v.oy);
      d.pids.forEach((id, i) => { const p = players.get(id), w = d.towers[id], x = left + col * (i + .5), f = w.b.length - 1; if (!p) return; drawAnimal(c, p.animal, x - 22, 489, 34, p.color, d.over && f === d.best ? YEL : '#fff'); txt(c, f, x + 18, 490, 28, w.dead ? '#ffc2bb' : '#fff'); });
      rr(c, 14 - v.ox, 14 - v.oy, 300, 42, 21, 'rgba(35,20,95,.75)'); txt(c, now < d.begin ? T('Pronti…') : T('Chi costruisce più in alto?'), 164 - v.ox, 36 - v.oy, 20);
      if (d.over) { const win = d.pids.filter(id => d.towers[id].b.length - 1 === d.best); banner(c, 480, 230, 44, win.length === 1 ? T('Vince {0}!', players.get(win[0])?.name) : T('Vittoria a pari merito!')); }
    });
    return {
      update(data, ctx) {
        for (const id of data.pids) { const a = d?.towers[id], b = data.towers[id]; if (!a) continue; if (b.dead && !a.dead) play('fall'); else if (b.b.length > a.b.length) b.good > a.good ? play('ding') : play('thud'); }
        d = data; players = ctx.players;
      },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    let d = null, you = null, me = null, held = null, heldFor = 0, heldAt = 0, cam = 0;
    const view = fullScene(root, 270, 500, (c, v, dt) => {
      if (!d || !me) return;
      const now = api.now(), w = d.towers[you], n = w.b.length;
      cam += (Math.max(0, n - 6) - cam) * Math.min(1, dt * 8);
      if (held !== null && (heldFor !== n || performance.now() - heldAt > 900)) held = null;
      sky(c, v, 270, 500, n, now / 1000); draw(c, me, look(d, you, now, held), 135, 396, 122, 34, cam);
      rr(c, 85, 14, 100, 52, 26, 'rgba(35,20,95,.8)'); txt(c, n - 1, 135, 41, 34);
      if (w.dead || d.over) { rr(c, 20, 416, 230, 64, 20, '#35208a'); const top = d.over && n - 1 === d.best; txt(c, top ? T('La più alta!') : w.dead ? T('Mancata! Torre finita') : T('Tempo scaduto'), 135, 449, 21, top ? YEL : '#fff'); } else { btn(c, 25, 416, 220, 62, YEL, '#c28a10', 22); txt(c, now < d.begin ? T('Pronti…') : T('Tocca per lasciare'), 135, 448, 22, INK); }
    });
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault();
      const w = d?.towers[you], now = api.now();
      if (!w || w.dead || d.over || held !== null || now < w.at + 60) return;
      heldFor = w.b.length; heldAt = performance.now(); held = sway(d.swing, heldFor, (now - w.at) / 1000); api.vibrate(20);
      api.send({ a: 'drop', n: heldFor, t: Math.round(now) });
    });
    return {
      update(data, ctx) { const before = d?.towers[ctx.you]; d = data; you = ctx.you; me = ctx.players.get(you); if (d.towers[you]?.dead && !before?.dead) api.vibrate([80, 50, 160]); },
      destroy: view.destroy,
    };
  },
};
