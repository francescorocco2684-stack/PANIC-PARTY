// Trova l'intruso: il ballo si vede solo in TV, sul telefono ci sono le facce nella stessa posizione.
import { createIntruder } from '../newgames.js';
import { pixelStage, pixelDemo, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

const common = (d, api, t) => ({ t, calm: calmNow, beat: Math.max(0, api.now() - d.since) / 1000 * 2.1, crowd: d.crowd, odd: d.odd, step: (d.round - 1) % 3, round: d.round, rounds: d.rounds, shown: d.shown, left: d.deadline ? cl((d.deadline - api.now()) / d.length) : 0 });
const crowd = Array.from({ length: 20 }, (_, i) => SAMPLE[i * 7 % 4]);

export default {
  demo: pixelDemo(createIntruder, t => ({ beat: t * 2.1, crowd, odd: 7, step: 0, round: 1, rounds: 3, shown: t % 8 > 5.5, left: 1 - t % 8 / 7, players: SAMPLE.map((p, i) => ({ ...p, pts: 0, place: t % 8 > 4 + i * .4 ? i + 1 : null, bad: false })) })),
  tv(root, api) {
    const play = sounds(); let d = null, players = null;
    const view = pixelStage(root, createIntruder, t => d && ({ ...common(d, api, t), players: d.pids.map(id => ({ ...cast(players.get(id)), pts: d.points[id], place: d.found.indexOf(id) + 1 || null, bad: (d.stop[id] || 0) > api.now() })) }));
    return { update(data, ctx) { if (d && data.round === d.round) { if (data.found.length > d.found.length) play('ding'); if (data.shown && !d.shown) play('fanfare'); } d = data; players = ctx.players; }, destroy: view.destroy };
  },
  phone(root, api) {
    let d = null, me = null, sent = 0;
    const view = pixelStage(root, createIntruder, t => d && ({ ...common(d, api, t), me: 0, stop: Math.max(0, d.stop - api.now()) / 1000, picked: d.picked, players: [{ ...cast(me), pts: d.points, place: d.found || null }] }));
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault(); if (!d || d.shown || d.found || d.stop > api.now() || performance.now() - sent < 250) return;
      const i = view.pick(e); if (i === null) return;
      sent = performance.now(); api.vibrate(15); api.send({ a: 'pick', r: d.round, i });
    });
    return { update(data, ctx) { if (d && data.found && !d.found) api.vibrate([60, 40, 160]); if (d && data.stop > d.stop) api.vibrate(250); d = data; me = ctx.players.get(ctx.you); }, destroy: view.destroy };
  },
};
