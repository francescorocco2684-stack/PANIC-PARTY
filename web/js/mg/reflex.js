import { T } from '../i18n.js';
import { h, set, fill, keyed } from '../dom.js';
import { pad, chip, box, label, finger } from './kit.js';

export default {
  demo(c, t, w) {
    const k = t % 3, green = k > 1.6;
    box(c, 330, 30, 240, 360, '#23145f', 30);
    box(c, 345, 55, 210, 300, green ? '#4fd08a' : '#d8343f', 12);
    label(c, green ? T('ORA!') : T('Aspetta…'), 450, 190, 44, green ? '#0b2f2a' : '#fff');
    finger(c, 500, 320, k > 1.9 && k < 2.3);
    label(c, T('Aspetta il verde'), 160, 200, 30); label(c, T('e tocca!'), 740, 200, 30);
  },
  tv(root) {
    const head = h('h2'), note = h('div', { class: 'question' }), chips = h('div', { class: 'chips' });
    root.append(head, note, chips);
    return {
      update(d, { players }) {
        set(head, T('Manche {0} di {1}', d.round, d.rounds));
        set(note, d.stage === 'pause' ? T('Tempi') : T('Guardate il telefono!'));
        fill(chips, d.pids.map(id => {
          const p = players.get(id);
          if (!p) return null;
          const out = d.out.includes(id);
          const info = out ? ' ✖' : d.times[id] ? ` ${d.times[id]} ms` : d.pressed.includes(id) ? ' ✔' : '';
          return chip(p, p.name + info, out ? 'out' : info ? 'done' : '');
        }));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    const head = h('h2');
    let state = null, greenAt = 0, round = 0, sent = false;
    const button = pad(T('Aspetta…'), () => {
      if (!state || sent || state.isOut || state.stage === 'pause') return;
      sent = true;
      api.send(greenAt ? { a: 'press', r: state.round, ms: Math.round((performance.now() - greenAt) * api.speed()) } : { a: 'press', r: state.round, early: true });
      paint();
    }, 'danger');
    root.append(head, button);
    function paint() {
      const d = state;
      let text = T('Aspetta…'), cls = 'danger';
      if (d.isOut) text = T('Partenza falsa: sei fuori');
      else if (d.stage === 'pause') { text = d.mine ? `${d.mine} ms` : T('Troppo lento!'); cls = 'secondary'; }
      else if (sent) { text = T('Fatto!'); cls = 'secondary'; }
      else if (d.stage === 'green') { text = T('ORA!'); cls = 'good'; }
      set(button, text);
      button.className = 'pad ' + cls;
    }
    return {
      update(d) {
        state = d;
        if (d.round !== round) { round = d.round; greenAt = 0; sent = false; }
        set(head, T('Manche {0} di {1}', d.round, d.rounds));
        if (d.stage === 'green' && !greenAt && !sent) {
          // il cronometro parte quando il verde è davvero sullo schermo
          greenAt = performance.now();
          requestAnimationFrame(() => { greenAt = performance.now(); });
          api.vibrate(40);
        }
        paint();
      },
      destroy() {},
    };
  },
};
