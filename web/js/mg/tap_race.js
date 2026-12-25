// Gara di tap allo stadio: la scena sta in ../pixelgames.js.
import { createRace } from '../pixelgames.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

const left = (d, api) => d.deadline ? cl((d.deadline - api.now()) / d.length) : 0;

export default {
  demo: pixelDemo(createRace, t => ({ goal: 40, left: 1 - t % 7 / 9, over: null, best: [], players: SAMPLE.map((p, i) => { const n = Math.min(40, Math.floor(t % 7 * (6.4 - i * .5))); return { ...p, taps: n, last: 0, done: n >= 40 }; }) })),
  tv(root, api) {
    const play = sounds(), seen = new Map();
    let d = null, players = null, overAt = 0, at = 0;
    const view = pixelStage(root, createRace, t => d && ({ t, calm: calmNow, goal: d.goal, left: left(d, api), over: d.over ? t - overAt : null, best: d.best.map(id => d.pids.indexOf(id)), players: d.pids.map(id => { const q = seen.get(id); return { ...cast(players.get(id)), taps: q.n, last: t - q.at, done: q.n >= d.goal }; }) }));
    return {
      update(data, ctx) {
        for (const id of data.pids) { const q = seen.get(id) || { n: data.taps[id], at: -9 }; if (data.taps[id] > q.n) { q.at = sec(); if (sec() - at > .12) { at = sec(); play('tick'); } if (data.taps[id] >= data.goal) play('ding'); } q.n = data.taps[id]; seen.set(id, q); }
        if (data.over && !d?.over) { overAt = sec(); play('fanfare'); }
        d = data; players = ctx.players;
      },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    let d = null, you = null, me = null, overAt = 0, hit = -9;
    const view = pixelStage(root, createRace, t => d && ({ t, calm: calmNow, goal: d.goal, left: left(d, api), over: d.over ? t - overAt : null, best: d.best.includes(you) ? [0] : [], me: 0, down: t - hit < .09, players: [{ ...cast(me), taps: d.taps, last: t - hit, done: d.taps >= d.goal }] }));
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); if (!d || d.over || d.taps >= d.goal || !view.pick(e)) return; hit = sec(); api.send({ a: 'tap' }); api.vibrate(8); });
    return {
      update(data, ctx) { if (data.over && !d?.over) overAt = sec(); if (d && data.taps >= data.goal && d.taps < d.goal) api.vibrate([60, 40, 160]); d = data; you = ctx.you; me = ctx.players.get(you); },
      destroy: view.destroy,
    };
  },
};
