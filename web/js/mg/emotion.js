// Dillo con emozione: stessa frase per tutti, l'emozione sta solo sul telefono di chi recita.
import { T } from '../i18n.js';
import { h, set, fill } from '../dom.js';
import { chip } from './kit.js';
import { name, big, gainChips, who, turnPhone, demoTurn } from './turns.js';

const said = (d, size) => big(T('«{0}»', d.phrase), size);

export default {
  demo(c, t) { demoTurn(c, t, T('«È finito il latte»'), [T('Offeso?'), T('Innamorato?'), T('Terrorizzato!')]); },
  tv(root) {
    const body = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:30px;width:100%' });
    root.append(body);
    return {
      update(d, { players }) {
        const actor = players.get(d.actor), mine = name(players, d.actor);
        if (d.stage === 'reveal') return fill(body, said(d, 48), h('h2', { style: 'font-size:54px' }, T('{0} era {1}', mine, d.emotion)), gainChips(d, players, d.pids.filter(id => id === d.actor || d.gain[id])));
        fill(body, who(actor, T('{0} sta recitando · {1} di {2}', mine, d.turn, d.turns)), said(d),
          h('div', { class: 'chips' }, d.pids.filter(id => id !== d.actor && players.get(id)).map(id => chip(players.get(id), `${d.picked.includes(id) ? '✓ ' : ''}${players.get(id).name}`, d.picked.includes(id) ? 'done' : '', 48))));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    let count = null;
    return turnPhone(root, api, d => [d.turn, d.stage, d.mine, d.emotion], (d, { players, you }) => {
      count = null;
      const phrase = h('div', { class: 'card', style: 'font-size:24px;font-weight:700;text-align:center' }, T('«{0}»', d.phrase));
      if (d.stage === 'reveal') return [phrase, h('div', { class: 'grow' }, h('p', { class: 'muted' }, T("L'emozione era")), h('div', { class: 'huge' }, d.emotion), h('div', { class: 'huge' }, `+${d.gain[you] || 0}`))];
      if (d.actor === you) {
        api.vibrate([80, 60, 80]);
        count = h('p', { style: 'font-size:20px' });
        return [phrase, h('p', { style: 'text-align:center' }, T('Tocca a te! Recita la frase come se fossi…')), h('div', { class: 'grow' }, h('div', { class: 'huge' }, d.emotion), h('p', { class: 'muted' }, T('Solo tu lo vedi. Non dirlo!')), count)];
      }
      return [phrase, h('p', { style: 'text-align:center' }, `${T('Come si sente {0}?', name(players, d.actor))} ${d.mine === null ? T('Una sola scelta.') : T('Scelta fatta.')}`),
        h('div', { class: 'opts two' }, d.options.map((o, i) => h('button', { class: d.mine === i ? 'accent' : '', disabled: d.mine !== null, style: d.mine === i ? 'opacity:1' : '', onclick: () => api.send({ a: 'pick', i }) }, o)))];
    }, d => { if (count) set(count, T('Hanno scelto {0}', d.picked.length)); });
  },
};
