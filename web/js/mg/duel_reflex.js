import { h, set, fill } from '../dom.js';
import { icon } from '../icons.js';
import { pad, chip } from './kit.js';
import reflex from './reflex.js';

export default {
  demo: reflex.demo,
  tv(root) {
    const note = h('div', { class: 'question' }), chips = h('div', { class: 'chips' });
    root.append(icon('sq_duel', 170), note, chips);
    return {
      update(d, { players }) {
        set(note, d.done ? 'Tempi' : d.green ? 'ORA!' : 'Occhio al telefono: premete quando diventa verde');
        fill(chips, d.pids.map(id => {
          const p = players.get(id);
          return p && chip(p, p.name + (d.early.includes(id) ? ' – in anticipo!' : d.done && d.times[id] ? ` – ${d.times[id]} ms` : ''), d.early.includes(id) ? 'out' : d.times[id] ? 'done' : '', 110);
        }));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    let greenAt = 0, pressed = false, green = false;
    const button = pad('Aspetta…', () => {
      if (pressed) return;
      pressed = true;
      api.send(greenAt ? { a: 'press', ms: Math.round((performance.now() - greenAt) * api.speed()) } : { a: 'press', early: true });
      button.textContent = greenAt ? 'Fatto!' : 'Troppo presto!';
    }, 'danger');
    root.append(h('p', null, 'Premi appena diventa verde. Se anticipi, perdi!'), button);
    return {
      update(d) {
        if (!d.green || green || pressed) return;
        green = true;
        greenAt = performance.now();
        requestAnimationFrame(() => { greenAt = performance.now(); });
        button.className = 'pad good'; button.textContent = 'ORA!'; api.vibrate(60);
      },
      destroy() {},
    };
  },
};
