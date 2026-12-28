// Duello di scherma: la scena in pixel sta in ../fencing.js, qui la si collega alla partita.
import { T, N } from '../i18n.js';
import { h } from '../dom.js';
import { createFencing } from '../fencing.js';
import { calm, sounds, cl } from './scene.js';

const NOTE = { high: N('STOCCATA ALTA!'), low: N('STOCCATA BASSA!'), parry: N('PARA E COLPISCE!') }, HIT = .28;      // s fra lo scatto e l'urto
const cast = p => ({ animal: p?.animal || 'gatto', color: p?.color || '#e6394a', name: p?.name || '' });

function stage(root, api, on = {}) {
  const canvas = h('canvas'), el = h('div', { class: 'western' }, canvas);
  root.append(el);
  let scene = null, shape = '', d = null, players = null, raf = 0, begun = 0, shownAt = 0, timer = 0;
  const now = () => performance.now() / 1000;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const w = el.clientWidth, t = el.clientHeight;
    if (!w || !t || !d) return;
    const size = t > w ? [180, cl(Math.round(180 * t / w), 300, 420)] : [cl(Math.round(270 * w / t), 400, 700), 270];
    if (String(size) !== shape) { shape = String(size); scene = createFencing(canvas, ...size); }
    const show = d.stage === 'show' ? now() - shownAt : null, i = d.roundWinner ? d.pids.indexOf(d.roundWinner) : null, hit = show !== null && show > HIT, over = show !== null && i !== null && d.score[d.roundWinner] >= d.wins;
    scene.draw({ t: now(), age: now() - begun, calm, players: d.pids.map(id => cast(players.get(id))), crowd: [...players.values()].filter(p => !d.pids.includes(p.id)).slice(0, 4).map(cast), show, winner: i,
      // il punto si accende solo quando la lama arriva
      stars: d.pids.map(id => d.score[id] - (show !== null && !hit && id === d.roundWinner ? 1 : 0)), moves: d.pids.map(id => d.picks[id] || null), chosen: d.pids.map(id => d.chosen.includes(id)), mine: d.mine || null,
      left: d.deadline ? cl((d.deadline - api.now()) / 6000) : 0, note: show === null ? T('EN GARDE!') : show < .4 ? null : over ? T('VINCE {0}!', cast(players.get(d.roundWinner)).name) : T(i === null ? 'PARI!' : NOTE[d.picks[d.roundWinner]]) });
  };
  raf = requestAnimationFrame(frame);
  return {
    pick(e) { const b = canvas.getBoundingClientRect(); return scene?.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); },
    el,
    update(data, people) {
      const before = d; d = data; players = people;
      if (before?.round !== d.round) begun = now();
      if (d.stage === 'show' && (before?.stage !== 'show' || before.round !== d.round)) { shownAt = now(); on.dash?.(); clearTimeout(timer); timer = setTimeout(() => on.hit?.(d), HIT * 1000); }
    },
    destroy() { cancelAnimationFrame(raf); clearTimeout(timer); el.remove(); },
  };
}
const SAMPLE = [{ animal: 'gatto', color: '#e6394a', name: N('Tu') }, { animal: 'volpe', color: '#19b5b0', name: N('Rivale') }];
let sample = null;

export default {
  demo(c, t) {
    if (!sample) { const canvas = document.createElement('canvas'); sample = { canvas, scene: createFencing(canvas, 480, 270) }; }
    const n = Math.floor(t / 4) % 3, k = t % 4, moves = [['high', 'low'], ['low', 'parry'], ['parry', 'high']][n], show = k > 1.4 ? k - 1.4 : null;
    sample.scene.draw({ t, age: k, calm: true, players: SAMPLE.map(p => ({ ...p, name: T(p.name) })), crowd: [], show, winner: show === null ? null : 0, stars: [n, 0], moves, chosen: [k > .5, k > .9], left: 1 - k / 6, note: show === null ? T('EN GARDE!') : show > .4 ? T(NOTE[moves[0]]) : null });
    c.imageSmoothingEnabled = false; c.drawImage(sample.canvas, 0, 0, 480, 224, 0, 0, 900, 420);
  },
  tv(root, api) {
    const play = sounds(), view = stage(root, api, { dash: () => play('dash'), hit: d => { play('clang'); if (d.roundWinner) play('thud'); } });
    return { update: (d, { players }) => view.update(d, players), destroy: view.destroy };
  },
  phone(root, api) {
    let d = null, you = null, sent = 0;
    const view = stage(root, api, { hit: s => api.vibrate(s.roundWinner && s.roundWinner !== you ? [60, 40, 200] : 60) });
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault();
      const move = d?.stage === 'pick' && !d.mine && sent !== d.round && view.pick(e);
      if (move) { sent = d.round; api.vibrate(30); api.send({ v: move }); }
    });
    return { update(data, ctx) { d = data; you = ctx.you; view.update(d, ctx.players); }, destroy: view.destroy };
  },
};
