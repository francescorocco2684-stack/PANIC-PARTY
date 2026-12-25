// Un, due, tre, stella!: ogni schermo gira la strega nell'istante deciso dal server, che arriva in anticipo.
import { createStatues } from '../newgames.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

function scene(d, players, api, t, overAt, pos, dt) {
  const now = api.now(), next = now >= d.until && !d.over, mode = next ? d.mode === 'count' ? 'look' : 'count' : d.mode;
  return { t, calm: calmNow, mode, k: next ? 0 : cl((now - d.since) / (d.until - d.since)), left: cl((d.deadline - now) / d.length), over: d.over ? t - overAt : null, best: d.best.map(id => d.pids.indexOf(id)),
    players: d.pids.map(id => { const at = pos.get(id) ?? d.pos[id]; pos.set(id, at + (d.pos[id] - at) * Math.min(1, dt * 14)); return { ...cast(players.get(id)), pos: pos.get(id), run: d.run.includes(id), back: d.back[id] ? Math.max(0, now - d.back[id]) / 1000 : 9, done: d.pos[id] >= 1 }; }) };
}

export default {
  demo: pixelDemo(createStatues, t => { const k = t % 5, look = k > 3; return { mode: look ? 'look' : 'count', k: k / 3, left: 1 - t % 15 / 15, over: null, best: [], players: SAMPLE.map((p, i) => ({ ...p, pos: Math.min(.95, (Math.floor(t % 15 / 5) * 3 + Math.min(3, k)) / 9 * (1 - i * .12) * .9), run: !look, back: look && i === 3 && k > 3.5 ? k - 3.5 : 9, done: false })) }; }),
  tv(root, api) {
    const play = sounds(), pos = new Map(); let d = null, players = null, overAt = 0;
    const view = pixelStage(root, createStatues, (t, dt) => d && scene(d, players, api, t, overAt, pos, dt));
    return {
      update(data, ctx) {
        if (d && data.mode === 'look' && d.mode === 'count') play('stare');
        if (d && Object.keys(data.back).some(id => data.back[id] !== d.back[id])) play('buzz');
        if (data.over && !d?.over) { overAt = sec(); play('fanfare'); }
        d = data; players = ctx.players;
      },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    const pos = new Map(); let d = null, players = null, you = null, overAt = 0, held = false, shown = '';
    const view = pixelStage(root, createStatues, (t, dt) => { if (!d) return null; const s = scene(d, players, api, t, overAt, pos, dt); if (s.mode !== shown) { if (s.mode === 'look' && s.over === null) api.vibrate(60); shown = s.mode; } return { ...s, me: 0, hold: held }; });
    const hold = on => { if (on === held) return; held = on; if (!d?.over) api.send({ a: 'hold', on }); };
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); if (d && !d.over) hold(true); });
    const off = () => hold(false), ways = ['pointerup', 'pointercancel', 'blur', 'pagehide'];
    for (const w of ways) addEventListener(w, off); document.addEventListener('visibilitychange', off);
    return {
      update(data, ctx) {
        you = ctx.you; if (d && data.back[you] !== d.back[you]) api.vibrate([150, 60, 150]);
        if (data.over && !d?.over) { overAt = sec(); held = false; if (data.best.includes(you)) api.vibrate([60, 40, 160]); }
        d = { ...data, best: data.best.includes(you) ? [you] : [] }; players = ctx.players;
      },
      destroy() { for (const w of ways) removeEventListener(w, off); document.removeEventListener('visibilitychange', off); view.destroy(); },
    };
  },
};
