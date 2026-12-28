import { getLang, T } from '../i18n.js';
import { h, set, fill, keyed } from '../dom.js';
import { INK, timerBar, chip, label, box, finger, DEMO, drawAnimal } from './kit.js';

// 384400 -> 384.400
// le migliaia come le scrive chi guarda: 1,000 (en), 1 000 (fr), 1.000 (le altre)
const num = v => String(v).replace(/\B(?=(\d{3})+$)/g, { en: ',', fr: '\u00a0' }[getLang()] || '.');

export default {
  demo(c, t) {
    label(c, '🦒', 450, 90, 120); label(c, T('Quanto è alta?'), 450, 185, 36);
    const k = t % 4;
    box(c, 300, 220, 300, 80, '#fff'); label(c, k < 1 ? '…' : k < 2 ? '8' : T('8 metri'), 450, 262, 44, INK);
    if (k > 2.6) label(c, T('Risposta: 5 metri'), 450, 360, 44, '#ffc93c');
    finger(c, 620, 280, k > 1 && k < 2.2);
  },
  tv(root) {
    const head = h('h2'), icon = h('div', { style: 'font-size:190px;line-height:1.1' }), text = h('div', { class: 'panel question' }), answer = h('h1', { class: 'title' }), chips = h('div', { class: 'chips' });
    root.append(head, icon, text, answer, chips);
    return {
      update(d, { players }) {
        const reveal = d.stage === 'reveal';
        set(head, T('Domanda {0} di {1}: chi ci va più vicino?', d.q + 1, d.total));
        set(icon, d.icon); set(text, d.text);
        set(answer, reveal ? `${num(d.answer)} ${d.unit}` : `… ${d.unit}`);
        const ids = reveal ? [...d.pids].sort((a, b) => Math.abs((d.guesses[a] ?? 1e12) - d.answer) - Math.abs((d.guesses[b] ?? 1e12) - d.answer)) : d.pids;
        fill(chips, ids.map((id, i) => {
          const p = players.get(id);
          if (!p) return null;
          const text = reveal ? `${p.name}: ${d.guesses[id] === undefined ? '—' : num(d.guesses[id])}` : p.name + (d.answered.includes(id) ? ' ✔' : '');
          return chip(p, text, (reveal ? i === 0 && d.guesses[id] !== undefined : d.answered.includes(id)) ? 'done' : '', 46);
        }));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    const bar = timerBar(api), text = h('h2'), body = h('div', { class: 'grow' });
    root.append(bar.el, text, body);
    const changed = keyed();
    let typed = '', typedFor = null;
    return {
      update(d) {
        if (d.deadline) bar.set(d.deadline);
        bar.el.style.visibility = d.deadline ? 'visible' : 'hidden';
        set(text, `${d.icon} ${d.text}`);
        changed([d.q, d.stage, d.mine], () => {
          if (d.stage === 'reveal') return fill(body, h('p', null, T('Risposta')), h('div', { class: 'huge' }, `${num(d.answer)} ${d.unit}`), h('p', null, d.mine === null ? T('Non hai risposto.') : T('Tu: {0}', num(d.mine))));
          if (d.mine !== null) return fill(body, h('p', null, T('La tua stima')), h('div', { class: 'huge' }, `${num(d.mine)} ${d.unit}`));
          if (typedFor !== d.q) { typedFor = d.q; typed = ''; }      // cambiando lingua resta quello già battuto
          const screen = h('div', { class: 'card huge' }, `${typed ? num(typed) : '—'} ${d.unit}`);
          const ok = h('button', { class: 'good big', disabled: !typed, onclick: () => api.send({ a: 'guess', q: d.q, v: parseInt(typed, 10) }) }, T('Conferma'));
          const press = key => {
            if (key === '⌫') typed = typed.slice(0, -1);
            else if (typed === '0' || !typed) typed = key === '000' ? '0' : key;
            else if ((typed + key).length <= 7) typed += key;
            set(screen, `${typed ? num(typed) : '—'} ${d.unit}`);
            ok.disabled = !typed;
          };
          fill(body, screen, h('div', { class: 'keys' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', '⌫'].map(k => h('button', { onclick: () => press(k), 'data-key': k }, k))), ok);
        });
      },
      destroy: () => bar.stop(),
    };
  },
};
