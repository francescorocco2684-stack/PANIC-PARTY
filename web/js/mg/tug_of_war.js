// Tiro alla fune fra due navi, a squadre o in duello: la scena sta in ../pixelgames.js.
import { createTug } from '../pixelgames.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

// la fune si muove dolcemente anche se lo stato arriva a scatti
function smooth() { let k = 0; return (d, dt) => k += (cl(d.pull / d.goal, -1, 1) - k) * Math.min(1, dt * 9); }
const left = (d, api) => d.deadline ? cl((d.deadline - api.now()) / d.length) : 0;

export default {
  demo: pixelDemo(createTug, t => ({ teams: [[0, 2], [1, 3]].map(q => q.map(i => ({ ...SAMPLE[i], taps: Math.floor(t * (5 + i * .3)) % 90 }))), pull: Math.sin(t * 1.1) * .6, over: null, win: null, left: 1 - t / 25 % 1 })),
  tv(root, api) {
    const play = sounds(), pull = smooth();
    let d = null, players = null, overAt = 0, total = 0, at = 0;
    const view = pixelStage(root, createTug, (t, dt) => d && ({ t, calm: calmNow, left: left(d, api), pull: pull(d, dt), over: d.over ? t - overAt : null, win: d.win, teams: [0, 1].map(s => Object.keys(d.teams).filter(id => d.teams[id] === s).map(id => ({ ...cast(players.get(+id)), taps: d.taps[id] }))) }));
    return {
      update(data, ctx) {
        const n = Object.values(data.taps).reduce((a, b) => a + b, 0);
        if (n > total && sec() - at > .12) { at = sec(); play('tick'); } total = n;
        if (data.over && !d?.over) { overAt = sec(); if (data.win !== null) { setTimeout(() => play('splash'), 900); setTimeout(() => play('fanfare'), 1300); } }
        d = data; players = ctx.players;
      },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    const pull = smooth();
    let d = null, me = null, overAt = 0, hit = -9;
    const view = pixelStage(root, createTug, (t, dt) => { if (!d) return null; const p = { ...cast(me), taps: d.taps }; return { t, calm: calmNow, left: left(d, api), pull: pull(d, dt), over: d.over ? t - overAt : null, win: d.win, teams: d.team ? [[], [p]] : [[p], []], me: 0, down: t - hit < .09 }; });
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); if (!d || d.over || !view.pick(e)) return; hit = sec(); api.send({ a: 'tap' }); api.vibrate(8); });
    return {
      update(data, ctx) { if (data.over && !d?.over) { overAt = sec(); if (data.win !== null) api.vibrate(data.win === data.team ? [60, 40, 120] : 300); } d = data; me = ctx.players.get(ctx.you); },
      destroy: view.destroy,
    };
  },
};
