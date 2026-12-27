// Dillo con emozione: stessa frase per tutti, l'emozione sta solo sul telefono di chi recita.
import { h, set, fill } from '../dom.js';
import { chip } from './kit.js';
import { name, big, gainChips, who, turnPhone, demoTurn } from './turns.js';

const said = (d, size) => big(`«${d.phrase}»`, size);

export default {
  demo(c, t) { demoTurn(c, t, '«È finito il latte»', ['Offeso?', 'Innamorato?', 'Terrorizzato!']); },
  tv(root) {
    const body = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:30px;width:100%' });
    root.append(body);
    return {
      update(d, { players }) {
        const actor = players.get(d.actor), mine = name(players, d.actor);
        if (d.stage === 'reveal') return fill(body, said(d, 48), h('h2', { style: 'font-size:54px' }, `${mine} era ${d.emotion}`), gainChips(d, players, d.pids.filter(id => id === d.actor || d.gain[id])));
        fill(body, who(actor, `${mine} sta recitando · ${d.turn} di ${d.turns}`), said(d),
          h('div', { class: 'chips' }, d.pids.filter(id => id !== d.actor && players.get(id)).map(id => chip(players.get(id), `${d.picked.includes(id) ? '✓ ' : ''}${players.get(id).name}`, d.picked.includes(id) ? 'done' : '', 48))));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    let count = null;
    return turnPhone(root, api, d => [d.turn, d.stage, d.mine, d.emotion], (d, { players, you }) => {
      count = null;
      const phrase = h('div', { class: 'card', style: 'font-size:24px;font-weight:700;text-align:center' }, `«${d.phrase}»`);
      if (d.stage === 'reveal') return [phrase, h('div', { class: 'grow' }, h('p', { class: 'muted' }, "L'emozione era"), h('div', { class: 'huge' }, d.emotion), h('div', { class: 'huge' }, `+${d.gain[you] || 0}`))];
      if (d.actor === you) {
        api.vibrate([80, 60, 80]);
        count = h('p', { style: 'font-size:20px' });
        return [phrase, h('p', { style: 'text-align:center' }, 'Tocca a te! Recita la frase come se fossi…'), h('div', { class: 'grow' }, h('div', { class: 'huge' }, d.emotion), h('p', { class: 'muted' }, 'Solo tu lo vedi. Non dirlo!'), count)];
      }
      return [phrase, h('p', { style: 'text-align:center' }, `Come si sente ${name(players, d.actor)}? ${d.mine === null ? 'Una sola scelta.' : 'Scelta fatta.'}`),
        h('div', { class: 'opts two' }, d.options.map((o, i) => h('button', { class: d.mine === i ? 'accent' : '', disabled: d.mine !== null, style: d.mine === i ? 'opacity:1' : '', onclick: () => api.send({ a: 'pick', i }) }, o)))];
    }, d => { if (count) set(count, `Hanno scelto ${d.picked.length}`); });
  },
};
