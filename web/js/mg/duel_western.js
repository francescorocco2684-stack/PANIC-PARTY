// Duello western: la scena in pixel sta in ../western.js, qui la si collega alla partita.
import { T, N } from '../i18n.js';
import { h } from '../dom.js';
import { createWestern } from '../western.js';

const INTRO = 1;            // secondi del primo piano degli sguardi: i tocchi non contano ancora
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cast = p => ({ animal: p?.animal || 'gatto', color: p?.color || '#e6394a', name: p?.name || '' });

// tiene la scena al passo con lo stato del server; `on` riceve i momenti che fanno rumore
function stage(root, on = {}) {
  const canvas = h('canvas'), el = h('div', { class: 'western' }, canvas);
  root.append(el);
  let scene = null, shape = '', d = null, players = null, raf = 0, round = 0, begun = 0, wordAt = 0, shownAt = 0;
  const now = () => performance.now() / 1000;
  function fit() {
    const w = el.clientWidth, t = el.clientHeight;
    if (!w || !t) return;
    const size = t > w ? [180, Math.max(230, Math.min(420, Math.round(180 * t / w)))] : [Math.max(400, Math.min(700, Math.round(270 * w / t))), 270];
    if (String(size) !== shape) { shape = String(size); scene = createWestern(canvas, ...size); }
  }
  const frame = () => {
    raf = requestAnimationFrame(frame); fit();
    if (!d || !scene) return;
    const t = now(), show = d.stage === 'show', index = id => id === null || id === undefined ? null : d.pids.indexOf(id);
    const won = show && d.roundWinner !== null && d.score[d.roundWinner] >= d.wins;
    scene.draw({ t, age: t - begun, seed: d.round * 1.3, calm, players: d.pids.map(id => cast(players.get(id))), stars: d.pids.map(id => d.score[id]), times: d.pids.map(id => d.times[id]),
      crowd: [...players.values()].filter(p => !d.pids.includes(p.id)).slice(0, 4).map(cast), word: show ? null : d.word, wordAge: t - wordAt, show: show ? t - shownAt : null, winner: show ? index(d.roundWinner) : null, early: show ? index(d.early) : null,
      note: won ? T('VINCE {0}!', cast(players.get(d.roundWinner)).name) : T(d.early ? 'TROPPO PRESTO!' : d.roundWinner ? 'COLPITO!' : 'NESSUNO!') });
  };
  raf = requestAnimationFrame(frame);
  return {
    el,
    age: () => now() - begun,
    update(data, people) {
      const before = d; d = data; players = people;
      if (d.round !== round) { begun = now() - (before || d.stage === 'wait' && !d.word ? 0 : 2); round = d.round; on.round?.(); }
      if (d.word && d.word !== before?.word) { wordAt = now(); on.word?.(); }
      if (d.stage === 'show' && (before?.stage !== 'show' || before.round !== d.round)) { shownAt = now(); on.show?.(d); }
    },
    destroy() { cancelAnimationFrame(raf); el.remove(); },
  };
}

const SAMPLE = [{ id: 1, animal: 'gatto', color: '#e6394a', name: N('Tu') }, { id: 2, animal: 'volpe', color: '#19b5b0', name: N('Rivale') }].map(cast);
let sample = null;
const sampled = () => SAMPLE.map(p => ({ ...p, name: T(p.name) }));

export default {
  demo(c, t) {
    if (!sample) { const canvas = document.createElement('canvas'); sample = { canvas, scene: createWestern(canvas, 480, 224) }; }
    const k = t % 7, word = k > 1.2 && k < 2.2 ? ['FUNGO!', k - 1.2] : k > 3 && k < 3.8 ? ['FUOCO!', k - 3] : null;
    sample.scene.draw({ t, age: 2 + k, seed: 1, calm: true, players: sampled(), stars: [k > 3.8 ? 1 : 0, 0], word: word?.[0], wordAge: word?.[1], show: k > 3.8 ? k - 3.8 : null, winner: k > 3.8 ? 0 : null, early: null, note: T('COLPITO!') });
    c.imageSmoothingEnabled = false; c.drawImage(sample.canvas, 0, 0, 900, 420);
  },
  tv(root, api) {
    let view = null, sfx = null;
    import('../tv/sound.js').then(m => { sfx = m.sfx; });
    view = stage(root, {
      round: () => sfx?.stare(), word: () => sfx?.plank(),
      show(d) { if (!d.roundWinner) return; const wait = d.early ? .55 : 0; if (d.early) sfx?.click(); setTimeout(() => sfx?.gun(), wait * 1000); },
    });
    return { update: (d, { players }) => view.update(d, players), destroy: view.destroy };
  },
  phone(root, api) {
    let d = null, round = 0, fired = false, fireAt = 0;
    const view = stage(root, { show: s => api.vibrate(s.roundWinner && !(d.pids.includes(s.roundWinner) && s.roundWinner === you) ? [60, 40, 300] : 60) });
    let you = null;
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!d || fired || d.stage === 'show' || view.age() < INTRO && !fireAt) return;
      fired = true; api.vibrate(40);
      api.send(fireAt ? { a: 'press', r: d.round, ms: Math.round((performance.now() - fireAt) * api.speed()) } : { a: 'press', r: d.round, early: true });
    });
    return {
      update(data, ctx) {
        d = data; you = ctx.you;
        if (d.round !== round) { round = d.round; fired = false; fireAt = 0; }
        view.update(d, ctx.players);
        if (d.stage === 'fire' && !fireAt && !fired) { fireAt = performance.now(); requestAnimationFrame(() => { fireAt = performance.now(); }); }
      },
      destroy: view.destroy,
    };
  },
};
