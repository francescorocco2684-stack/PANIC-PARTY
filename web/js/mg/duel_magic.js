// Duello di magia: la barra vive sul telefono e si calcola dall'orologio del server; la TV mostra solo i due raggi.
import { createMagic } from '../newgames.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

// i raggi scivolano verso il nuovo punto invece di saltare
function beams() { let lean = 0; return (d, players, api, t, dt, overAt) => { lean += (d.lean - lean) * Math.min(1, dt * 8); const win = d.leader === null ? null : d.pids.indexOf(d.leader); return { t, calm: calmNow, extra: d.extra, lean: d.over && win !== null ? win ? -1 : 1 : lean, left: cl((d.deadline - api.now()) / d.length), over: d.over ? t - overAt : null, win, players: d.pids.map(id => cast(players.get(id))) }; }; }

export default {
  demo: pixelDemo(createMagic, t => ({ lean: Math.sin(t * .9) * .6, left: 1 - t % 9 / 9, over: null, win: null, players: SAMPLE.slice(0, 2) })),
  tv(root, api) {
    const play = sounds(), draw = beams(); let d = null, players = null, overAt = 0;
    const view = pixelStage(root, createMagic, (t, dt) => d && draw(d, players, api, t, dt, overAt));
    return { update(data, ctx) { if (d && data.lean !== d.lean) play('dash'); if (data.over && !d?.over) { overAt = sec(); play(data.leader === null ? 'buzz' : 'boom'); } d = data; players = ctx.players; }, destroy: view.destroy };
  },
  phone(root, api) {
    const draw = beams(); let d = null, players = null, you = null, overAt = 0, hit = -9, flash = null, sent = -1;
    const cursor = b => { const q = (b.p + Math.max(0, api.now() - b.at) / 1000 * b.speed) % 2; return q < 1 ? q : 2 - q; };
    const view = pixelStage(root, createMagic, (t, dt) => d?.bar && ({ ...draw(d, players, api, t, dt, overAt), me: d.pids.indexOf(you), cur: cursor(d.bar), zone: d.bar.zone, flash: flash && { v: flash.v, age: t - flash.at }, down: t - hit < .1 }));
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); if (!d?.bar || d.over || sent === d.bar.n || (d.bar.n && api.now() - d.bar.at < 210)) return; sent = d.bar.n; hit = sec(); api.vibrate(12); api.send({ a: 'cast', n: d.bar.n, t: api.now() }); setTimeout(() => { if (sent === d?.bar?.n) sent = -1; }, 700); });
    return {
      update(data, ctx) {
        if (d?.bar && data.bar && data.bar.n > d.bar.n) { flash = { v: data.bar.v, at: sec() }; if (data.bar.v === 2) api.vibrate([40, 30, 80]); }
        if (data.over && !d?.over) { overAt = sec(); api.vibrate(data.leader === ctx.you ? [60, 40, 160] : 300); }
        d = data; players = ctx.players; you = ctx.you;
      },
      destroy: view.destroy,
    };
  },
};
