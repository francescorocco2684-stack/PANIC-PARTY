// Fuga a ostacoli: il telefono muove subito il suo corridore, il server conferma (stesse regole).
import { createEscape, runner, act, lands, advance } from '../escape.js';
import { pixelStage, pixelDemo, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds } from './scene.js';

const SWIPE = 22;       // px: il gesto si riconosce senza alzare il dito
const rel = (d, api) => (api.now() - d.begin) / 1000;
// la posizione fra le corsie scorre verso quella vera
const glide = (memory, id, lane, dt) => { const x = memory[id] ?? lane; return (memory[id] = x + (lane - x) * Math.min(1, dt * 22)); };
const list = (d, players, xs, dt, mine) => d.pids.map(id => {
  const r = id === mine?.id ? mine.p : { lane: 1, jump: -9, roll: -9, ...d.runners?.[id], out: d.out[id] ?? null };
  return { ...cast(players.get(id)), i: d.pids.indexOf(id), lane: r.lane, x: glide(xs, id, r.lane, dt), jump: r.jump, roll: r.roll, out: r.out, place: d.places[id] };
});
const names = (d, players) => d.winners.map(id => players.get(id)?.name || '');

export default {
  demo: pixelDemo(createEscape, t => {
    const k = t % 6, row = (i, at, cells) => ({ i, t: at, lead: 2.4, cells });
    const moves = [.65, .6, .25], rows = [row(0, 1.6, [null, 'low', null]), row(1, 3.4, ['hang', 'hang', 'hang']), row(2, 5.2, [null, 'tall', null])];
    return { t: k, moves, rows, over: false, winners: [], runners: SAMPLE.map((p, i) => { const lane = i % 3 === 1 && k > 4.6 ? 0 : i % 3; return { ...p, i, lane, x: lane, jump: 1.3, roll: 3.1, out: null, place: 1 }; }) };
  }),
  tv(root) {
    const play = sounds(), xs = {};
    let d = null, players = null, api2 = null, last = 0;
    const view = pixelStage(root, createEscape, () => {
      if (!d) return null;
      const t = rel(d, api2), dt = Math.min(.05, Math.max(0, t - last)); last = t;
      return { t, calm: calmNow, rows: d.rows, moves: [.65, .6, .25], over: d.over, winners: names(d, players), runners: list(d, players, xs, dt) };
    });
    return {
      update(data, ctx) {
        if (d && Object.keys(data.out).length > Object.keys(d.out).length) play('fall');
        d = data; players = ctx.players; api2 = ctx.api;
      },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    let d = null, players = null, you = null, p = null, from = null, touched = 0, buzzed = false;
    const xs = {};
    const view = pixelStage(root, createEscape, (_, dt) => {
      if (!d || !p) return null;
      const t = rel(d, api);
      if (t > 0 && !d.over) { lands(p, t, d.moves); advance(p, d.rows, t, d.moves); }
      if (p.out !== null && !buzzed) { buzzed = true; api.vibrate([120, 60, 200]); }
      const out = { ...d.out };
      if (p.out !== null) out[you] = p.out;
      return { t, calm: calmNow, rows: d.rows, moves: d.moves, over: d.over, winners: names(d, players), me: d.pids.indexOf(you), runners: list({ ...d, out }, players, xs, dt, { id: you, p }) };
    });
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); from = [e.clientX, e.clientY]; view.el.setPointerCapture?.(e.pointerId); });
    view.el.addEventListener('pointermove', e => {
      if (!from || !d || !p) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      if (Math.hypot(dx, dy) < SWIPE) return;
      from = null;
      const t = rel(d, api), a = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      if (t < 0 || d.over) return;
      advance(p, d.rows, t, d.moves);
      if (p.out !== null) return;
      lands(p, t, d.moves); act(p, a, t, d.moves); touched = performance.now();
      api.send({ a, t: Math.round(api.now()) });
    });
    for (const k of ['pointerup', 'pointercancel']) view.el.addEventListener(k, () => { from = null; });
    return {
      update(data, ctx) {
        d = data; players = ctx.players; you = ctx.you;
        const server = d.me;
        // il server ha l'ultima parola; finché si sta giocando non si torna indietro sui propri gesti
        if (!p || server.out !== null) p = { ...server };
        else if (performance.now() - touched > 1000 && (p.out === null || rel(d, api) - p.out > 1)) p = { ...server, next: p.out === null ? Math.max(p.next, server.next) : server.next };
      },
      destroy: view.destroy,
    };
  },
};
