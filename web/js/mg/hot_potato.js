// Patata bollente in miniera: la scena sta in ../pixelgames.js.
import { createPotato } from '../pixelgames.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds } from './scene.js';

// segue la bomba: da chi arriva, da quanto vola, quando è scoppiata
function follow(on = () => {}) {
  let d = null, serial = null, holder = null, from = null, fly = -9, boom = -9, over = -9;
  return {
    get d() { return d; },
    see(data) {
      if (data.holder !== null && data.serial !== serial) { from = holder; fly = sec(); if (serial !== null) on('pass'); serial = data.serial; }
      if (data.blown !== null && d?.blown !== data.blown) { boom = sec(); on('boom', data.blown); }
      if (data.over && !d?.over) { over = sec(); on('over'); }
      holder = data.holder; d = data;
    },
    state(t, players, out) {
      const at = id => { const i = d.pids.indexOf(id); return i < 0 ? null : i; };
      return { t, calm: calmNow, holder: d.holder === null ? null : at(d.holder), from: from === null ? null : at(from), fly: t - fly, blown: d.blown === null ? null : at(d.blown), blow: t - boom, over: d.over ? t - over : null, win: d.over ? d.pids.findIndex(id => !out.includes(id)) : null, players: d.pids.map(id => ({ ...cast(players.get(id)), out: out.includes(id) })) };
    },
  };
}

export default {
  demo: pixelDemo(createPotato, t => { const k = t % 7, i = Math.floor(k / 1.2), boom = i > 3; return { players: SAMPLE.map((p, q) => ({ ...p, out: boom && q === 3 })), holder: boom ? null : i, from: i ? i - 1 : null, fly: k % 1.2, blown: boom ? 3 : null, blow: k - 4.8, over: null, win: null }; }),
  tv(root) {
    const play = sounds(), bomb = follow(k => play(k === 'pass' ? 'dash' : k === 'boom' ? 'boom' : 'fanfare')); let players = null;
    const view = pixelStage(root, createPotato, t => bomb.d && bomb.state(t, players, bomb.d.out));
    return { update(d, ctx) { players = ctx.players; bomb.see(d); }, destroy: view.destroy };
  },
  phone(root, api) {
    let players = null, you = null, hits = 0, serial = null, seen = null, tapped = 0;
    const bomb = follow((k, id) => { if (k === 'boom') api.vibrate(id === you ? [500] : 60); });
    const view = pixelStage(root, createPotato, t => {
      const d = bomb.d; if (!d) return null;
      const mine = d.holder === you;
      // la miccia parte solo quando la bomba è davvero sullo schermo
      if (mine && seen !== d.serial) { seen = d.serial; api.send({ a: 'seen', s: d.serial }); }
      return { ...bomb.state(t, players, d.pids.filter(id => !d.alive.includes(id))), me: d.pids.indexOf(you), stage: mine && d.passed ? 'pass' : 'hit', hits: Math.min(2, hits), spots: d.spots };
    });
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault(); const d = bomb.d; if (!d || d.holder !== you) return;
      const v = view.pick(e); if (v === null || v === undefined) return;
      if (v === 'hit') { if (d.passed || hits > 2 || sec() - tapped < .08) return; tapped = sec(); api.vibrate(20); api.send({ a: 'hit', i: hits, s: d.serial }); hits++; }
      else if (d.passed && typeof v === 'number') { api.vibrate(20); api.send({ a: 'pass', to: d.pids[v], s: d.serial }); }
    });
    return {
      update(d, ctx) { players = ctx.players; you = ctx.you; if (d.holder === you && d.serial !== serial) { hits = d.hits || 0; api.vibrate([200, 80, 200]); } serial = d.serial; bomb.see(d); },
      destroy: view.destroy,
    };
  },
};
