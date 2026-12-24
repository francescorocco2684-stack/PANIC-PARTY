import { h, set } from '../dom.js';
import { COLORS, timerBar } from './kit.js';
import memory from './memory.js';

const NAMES = ['rosso', 'blu', 'verde', 'giallo'];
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
        set(head, d.wrong ? `${players.get(d.wrong)?.name || ''} ha sbagliato!` : d.progress < d.length ? `${name}: ripeti la sequenza` : `${name}: aggiungi un colore`);
        set(foot, `Sequenza di ${d.length} color${d.length === 1 ? 'e' : 'i'} · ripetuti ${d.progress}`);
        flash.show(d);
      },
      destroy: () => flash.stop(),
    };
  },
  phone(root, api) {
    const bar = timerBar(api), head = h('h2'), note = h('p', { class: 'huge' });
    let d = null, mine = false, was = null;
    const buttons = COLORS.map((color, i) => h('button', {
      'aria-label': NAMES[i], 'data-color': i, style: `background:${color};min-height:130px;border-radius:32px`,
      onpointerdown: e => { e.preventDefault(); if (mine && !d.wrong) { api.vibrate(15); api.send({ a: 'press', c: i }); } },
    }));
    const flash = flasher(buttons, () => mine ? '.75' : '.25');
    root.append(bar.el, head, h('div', { class: 'grow' }, h('div', { class: 'opts two' }, buttons), note));
    return {
      update(data, { you, players }) {
        d = data; mine = d.turn === you;
        bar.set(d.deadline);
        if (mine !== was) { was = mine; if (mine) api.vibrate([60, 40, 60]); setTimeout(flash.refresh, 390); }
        set(head, d.wrong ? (d.wrong === you ? 'Sbagliato!' : 'Ha sbagliato!') : !mine ? `Tocca a ${players.get(d.turn)?.name || 'l\'altro'}: memorizza` : d.progress < d.length ? 'Ripeti la sequenza' : 'Ora aggiungi un colore');
        set(note, d.length ? `${d.progress} / ${d.length}` : '');
        flash.show(d);
      },
      destroy() { bar.stop(); flash.stop(); },
    };
  },
};
