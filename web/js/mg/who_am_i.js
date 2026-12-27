// Chi sono?: ogni telefono riceve i personaggi di tutti tranne il proprio.
import { h, set, fill, keyed } from '../dom.js';
import { chip } from './kit.js';
import { avatar } from '../animals.js';
import { name, who, turnPhone, demoTurn } from './turns.js';

const result = (d, id) => d.found[id] ? `indovinato al giro ${d.found[id]}` : d.wrong.includes(id) ? 'ha sbagliato' : 'non ha tentato';
const byPlace = d => [...d.pids].sort((a, b) => d.places[a] - d.places[b]);

export default {
  demo(c, t) { demoTurn(c, t, 'Tu vedi: ???', ['Sono vero?', 'Ho un cappello?', 'Sono Pinocchio!']); },
  tv(root) {
    const body = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:30px;width:100%' });
    root.append(body);
    const changed = keyed();
    return {
      update(d, { players }) {
        changed([d, [...players.keys()]], () => {
          if (d.stage === 'reveal') return fill(body, h('h2', { style: 'font-size:48px' }, 'Ecco chi eravate'),
            h('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:14px 30px' }, byPlace(d).map(id => players.get(id) && chip(players.get(id), `${d.places[id]}° ${players.get(id).name}: ${d.cast[id]}`, d.found[id] ? 'done' : '', 52))));
          fill(body, who(players.get(d.actor), `Tocca a ${name(players, d.actor)}`, 150),
            h('p', { style: 'font-size:42px;font-weight:700' }, d.round === d.rounds ? 'Ultimo giro!' : `Giro ${d.round} di ${d.rounds}`),
            h('p', { style: 'font-size:34px' }, 'Fai a voce una domanda da sì o no'),
            h('div', { class: 'chips' }, d.pids.map(id => players.get(id) && chip(players.get(id), d.found[id] ? `✓ ${players.get(id).name}` : d.wrong.includes(id) ? `✗ ${players.get(id).name}` : players.get(id).name, d.found[id] ? 'done' : d.wrong.includes(id) ? 'out' : '', 48))));
        });
      },
      destroy() {},
    };
  },
  phone(root, api) {
    let typing = false, note = null, last = null;
    const list = (d, players, you) => h('div', { style: 'display:flex;flex-direction:column;gap:3px;width:100%;overflow-y:auto;min-height:0' }, d.pids.map(id => players.get(id) && h('div', { style: 'display:flex;align-items:center;gap:8px;background:var(--panel);border-radius:14px;padding:2px 10px 2px 3px;flex:none;font-size:15px' },
      avatar(players.get(id).animal, players.get(id).color, 28), h('span', null, players.get(id).name), h('b', { style: 'margin-left:auto;text-align:right;line-height:1.1' }, d.cast[id] ?? (id === you ? '???' : '')))));
    const view = turnPhone(root, api, d => [d.stage, d.actor, d.round, d.found, d.wrong, typing], (d, { players, you }) => {
      note = null;
      if (d.stage === 'reveal') return h('div', { class: 'grow' }, h('p', { class: 'muted' }, 'Eri'), h('div', { class: 'huge', style: 'font-size:34px' }, d.cast[you]), h('div', { class: 'huge' }, `${d.places[you]}°`), h('p', null, result(d, you).replace('ha ', 'hai ')));
      const out = d.found[you] || d.wrong.includes(you), mine = d.actor === you && !out;
      const state = out ? h('p', { style: 'text-align:center' }, `${d.found[you] ? 'Indovinato' : 'Hai sbagliato'}: eri ${d.cast[you]}. Continua a rispondere agli altri.`)
        : h('p', { style: 'text-align:center;font-size:20px' }, mine ? 'Tocca a te!' : `Tocca a ${name(players, d.actor)}: rispondi sì o no`);
      if (mine && typing) {
        const input = h('input', { maxlength: 40, autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'send', 'aria-label': 'Chi sei' });
        note = h('p', { class: 'error', style: 'text-align:center;min-height:1.4em' });
        return [state, h('p', { style: 'text-align:center' }, 'Un solo tentativo! Chi sei?'),
          h('form', { class: 'list', onsubmit: e => { e.preventDefault(); if (input.value.trim()) api.send({ a: 'know', text: input.value }); } }, input, h('button', { class: 'primary big', type: 'submit' }, 'Confermo: è la mia risposta')),
          note, h('button', { class: 'small', onclick: () => turn(false) }, 'Indietro')];
      }
      if (mine) api.vibrate([80, 60, 80]);
      return [state, list(d, players, you), h('div', { style: 'flex:1' }),
        mine ? h('div', { class: 'opts two' }, h('button', { onclick: () => api.send({ a: 'asked' }) }, 'Ho fatto la domanda'), h('button', { class: 'accent', onclick: () => turn(true) }, 'So chi sono!')) : null];
    }, d => { if (note) set(note, d.near ? 'Controlla e riscrivi' : ''); });
    const turn = on => { typing = on; view.update(...last); };
    return {
      update(d, ctx) {
        if (d.actor !== ctx.you) typing = false;
        last = [d, ctx]; view.update(d, ctx);
      },
      destroy: view.destroy,
    };
  },
};
