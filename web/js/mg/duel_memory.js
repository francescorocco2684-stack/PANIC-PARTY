import { N, T } from '../i18n.js';
import { h, set } from '../dom.js';
import { COLORS, timerBar } from './kit.js';
import memory from './memory.js';

const NAMES = [N('rosso'), N('blu'), N('verde'), N('giallo')];
// accende per un attimo l'ultimo colore toccato
function flasher(items, low) {
  let seen = 0, timer = 0;
  const paint = on => items.forEach((el, i) => { el.style.opacity = on === i ? '1' : low(); el.style.transform = on === i ? 'scale(1.07)' : ''; });
  return {
    show(d) { if (d.presses !== seen) { seen = d.presses; paint(d.last); clearTimeout(timer); timer = setTimeout(() => paint(-1), 380); } else if (!timer) paint(-1); },
    refresh: () => paint(-1), stop: () => clearTimeout(timer),
  };
}

export default {
  demo: memory.demo,
  tv(root) {
    const head = h('div', { class: 'question' }), squares = COLORS.map(color => h('div', { style: `width:300px;height:260px;border-radius:40px;background:${color};opacity:.3;transition:transform .1s` }));
    const foot = h('h2'), flash = flasher(squares, () => '.3');
    root.append(head, h('div', { style: 'display:flex;gap:40px' }, squares), foot);
    return {
      update(d, { players }) {
        const name = players.get(d.turn)?.name || '';
        set(head, d.wrong ? T('{0} ha sbagliato!', players.get(d.wrong)?.name || '') : d.progress < d.length ? T('{0}: ripeti la sequenza', name) : T('{0}: aggiungi un colore', name));
        set(foot, T(d.length === 1 ? 'Sequenza di {0} colore · ripetuti {1}' : 'Sequenza di {0} colori · ripetuti {1}', d.length, d.progress));
        flash.show(d);
      },
      destroy: () => flash.stop(),
    };
  },
  phone(root, api) {
    const bar = timerBar(api), head = h('h2'), note = h('p', { class: 'huge' });
    let d = null, mine = false, was = null;
    const buttons = COLORS.map((color, i) => h('button', {
      'aria-label': T(NAMES[i]), 'data-color': i, style: `background:${color};min-height:130px;border-radius:32px`,
      onpointerdown: e => { e.preventDefault(); if (mine && !d.wrong) { api.vibrate(15); api.send({ a: 'press', c: i }); } },
    }));
    const flash = flasher(buttons, () => mine ? '.75' : '.25');
    root.append(bar.el, head, h('div', { class: 'grow' }, h('div', { class: 'opts two' }, buttons), note));
    return {
      update(data, { you, players }) {
        d = data; mine = d.turn === you;
        bar.set(d.deadline);
        if (mine !== was) { was = mine; if (mine) api.vibrate([60, 40, 60]); setTimeout(flash.refresh, 390); }
        set(head, d.wrong ? (d.wrong === you ? T('Sbagliato!') : T('Ha sbagliato!')) : !mine ? T('Tocca a {0}: memorizza', players.get(d.turn)?.name || T("l'altro")) : d.progress < d.length ? T('Ripeti la sequenza') : T('Ora aggiungi un colore'));
        set(note, d.length ? `${d.progress} / ${d.length}` : '');
        flash.show(d);
      },
      destroy() { bar.stop(); flash.stop(); },
    };
  },
};
