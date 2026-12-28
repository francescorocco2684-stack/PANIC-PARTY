// Il mimo: la parola sta solo sul telefono di chi mima.
import { T } from '../i18n.js';
import { h, set, fill } from '../dom.js';
import { chip } from './kit.js';
import { name, big, gainChips, who, answerForm, turnPhone, solved, answerWas, demoTurn } from './turns.js';

const badge = ([label, color, icon], size = 34) => h('div', { style: `background:${color};color:#fff;border-radius:999px;padding:.3em 1em;font-size:${size}px;font-weight:700;align-self:center` }, `${icon} ${label}`);

export default {
  demo(c, t) { demoTurn(c, t, T('Animali'), [T('Un canguro?'), T('Una rana?'), T('Un coniglio!')]); },
  tv(root, api) {
    const body = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:30px;width:100%' });
    root.append(body);
    return {
      update(d, { players }) {
        const mimer = players.get(d.actor), mine = name(players, d.actor);
        if (d.stage === 'read') return fill(body, who(mimer, T('Tocca a {0}', mine), 170), badge(d.category, 48), h('p', { style: 'font-size:34px' }, T('Preparatevi a indovinare sul telefono')));
        if (d.stage === 'reveal') return fill(body, badge(d.category), big(d.word), h('p', { style: 'font-size:34px' }, d.guessed.length ? T('Hanno indovinato in {0}', d.guessed.length) : T('Nessuno ha indovinato')), gainChips(d, players, [d.actor, ...d.guessed]));
        fill(body, who(mimer, T('{0} sta mimando · {1} di {2}', mine, d.turn, d.turns)), badge(d.category), h('div', { class: 'chips' }, d.pids.filter(id => id !== d.actor && players.get(id)).map(id => chip(players.get(id), d.guessed.includes(id) ? `✓ ${players.get(id).name} +${d.gain[id]}` : players.get(id).name, d.guessed.includes(id) ? 'done' : '', 48))));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    let form = null, count = null;
    return turnPhone(root, api, d => [d.turn, d.stage, d.changed, d.word, d.mine !== null], (d, { players, you }) => {
      const mimer = name(players, d.actor);
      form = null; count = null;
      if (d.stage === 'reveal') return answerWas({ ...d, you }, d.word);
      if (d.actor === you) {
        if (d.stage === 'read') {
          api.vibrate([80, 60, 80]);
          return [h('p', { style: 'text-align:center' }, T('Tocca a te! Solo tu vedi la parola.')), badge(d.category, 24), h('div', { class: 'grow' }, h('div', { class: 'huge' }, d.word),
            h('button', { class: 'small', disabled: d.changed, onclick: () => api.send({ a: 'change' }) }, d.changed ? T('Parola cambiata') : T('Cambia parola (1 volta)')))];
        }
        count = h('p', { style: 'font-size:22px' });
        return [badge(d.category, 24), h('div', { class: 'grow' }, h('div', { class: 'huge' }, d.word), count, h('p', { class: 'error' }, T('Niente parole né suoni')))];
      }
      if (d.stage === 'read') return h('div', { class: 'grow' }, h('p', { style: 'font-size:22px;text-align:center' }, T('{0} si prepara a mimare', mimer)), badge(d.category, 30));
      if (d.mine !== null) return [badge(d.category, 24), solved(d.mine)];
      form = answerForm(api, T('Guarda {0} e indovina', mimer));
      return [badge(d.category, 24), form.el];
    }, d => {
      form?.hint(d);
      if (count) set(count, T('Hanno indovinato in {0}', d.guessed.length));
    });
  },
};
