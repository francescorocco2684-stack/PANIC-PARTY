// L'orchestra: note e melodia stanno sul telefono, con l'orologio del server; la TV mostra solo il palco, muta.
import { createOrchestra } from '../newgames.js';
import { melody, delay } from '../phone/ring.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds } from './scene.js';

const passed = (d, api) => (api.now() - d.begin) / 1000;

export default {
  demo: pixelDemo(createOrchestra, t => ({ now: 1, left: 1 - t % 12 / 12, over: null, best: [], players: SAMPLE.map((p, i) => ({ ...p, pts: Math.floor(t % 12 * (3 - i * .4)), last: (t + i * .17) % (.5 + i * .12), lane: Math.floor(t * 2 + i) % 3 })) })),
  tv(root, api) {
    const play = sounds(), seen = new Map(); let d = null, players = null, overAt = 0;
    const view = pixelStage(root, createOrchestra, t => { if (!d) return null; const now = passed(d, api); return { t, calm: calmNow, now, left: Math.max(0, 1 - Math.max(0, now) / d.length), over: d.over ? t - overAt : null, best: d.best.map(id => d.pids.indexOf(id)), players: d.pids.map(id => ({ ...cast(players.get(id)), pts: d.pts[id], lane: d.lane[id], last: t - seen.get(id).at })) }; });
    return {
      update(data, ctx) {
        for (const id of data.pids) { const q = seen.get(id) || { n: data.n[id], at: -9 }; if (data.n[id] > q.n) { q.n = data.n[id]; q.at = sec(); } seen.set(id, q); }
        if (data.over && !d?.over) { overAt = sec(); play('fanfare'); }
        d = data; players = ctx.players;
      },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    let d = null, me = null, you = null, overAt = 0, word = null, next = 0;
    const press = [-9, -9, -9], hits = {};             // il giudizio si dà subito qui, con la stessa regola del server
    const judge = v => { word = { v, at: sec() }; };
    const view = pixelStage(root, createOrchestra, t => {
      if (!d) return null;
      const now = passed(d, api), [late] = d.window;
      // la melodia di fondo, piano, non si interrompe mai: ogni nota si prenota un attimo prima, per suonare in tempo
      while (next < d.song.length && d.song[next].at - now < .25 + delay()) { const n = d.song[next++], wait = n.at - now - delay(); if (wait > -.3) melody(n.f, n.len, false, Math.max(0, wait)); }
      d.song.forEach((n, i) => { if (hits[i] === undefined && now > n.at + late) { hits[i] = d.hits[i] ?? 0; if (!hits[i]) judge(0); } });
      return { t, calm: calmNow, now, song: d.song, hits, press: press.map(a => t - a), word: word && { v: word.v, age: t - word.at }, left: 1, over: d.over ? t - overAt : null, best: d.best.includes(you) ? [0] : [], me: 0, players: [{ ...cast(me), pts: d.pts }] };
    });
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault(); if (!d || d.over) return;
      const lane = view.pick(e), at = passed(d, api), [late, exact] = d.window; if (lane === null) return;
      press[lane] = sec(); api.send({ a: 'tap', lane, t: api.now() }); api.vibrate(8);
      const near = d.song.map((n, i) => ({ i, n, gap: Math.abs(n.at - at) })).filter(q => hits[q.i] === undefined && q.gap < late).sort((a, b) => (a.n.lane !== lane) - (b.n.lane !== lane) || a.gap - b.gap)[0];
      if (!near) return;
      const v = near.n.lane !== lane ? 0 : near.gap < exact ? 2 : 1; hits[near.i] = v; judge(v); if (v) melody(near.n.f, near.n.len, true);
    });
    return { update(data, ctx) { if (data.over && !d?.over) { overAt = sec(); api.vibrate([60, 40, 160]); } d = data; you = ctx.you; me = ctx.players.get(you); }, destroy: view.destroy };
  },
};
