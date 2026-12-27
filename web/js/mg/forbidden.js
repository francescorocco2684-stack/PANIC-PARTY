// Parola proibita: parola e vietate solo sui telefoni di chi spiega e dell'arbitro.
import { h, set, fill } from '../dom.js';
import { chip } from './kit.js';
import { name, big, gainChips, who, answerForm, turnPhone, solved, demoTurn } from './turns.js';

const banned = d => h('div', { class: 'list', style: 'gap:6px' }, d.banned.map(w => h('div', { style: 'background:var(--red);color:#fff;border-radius:14px;padding:6px;text-align:center;font-size:21px;font-weight:700' }, w)));

export default {
  demo(c, t) { demoTurn(c, t, 'Non dire: mare, sabbia…', ['Piscina?', 'Ombrellone?', 'Spiaggia!']); },
  tv(root) {
    const body = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:30px;width:100%' });
    root.append(body);
    return {
      update(d, { players }) {
        const actor = players.get(d.actor), mine = name(players, d.actor);
        if (d.stage === 'reveal') return fill(body, big(d.word), h('p', { style: 'font-size:34px' }, `Vietate: ${d.banned.join(', ')} · infrazioni: ${d.fouls}`), gainChips(d, players, [d.actor, ...d.guessed]));
        fill(body, who(actor, `${mine} spiega · ${d.turn} di ${d.turns}`), h('p', { style: 'font-size:40px' }, `${d.referee === null ? 'Senza arbitro' : 'Arbitro: ' + name(players, d.referee)} · infrazioni: ${d.fouls}`),
          h('div', { class: 'chips' }, d.pids.filter(id => id !== d.actor && id !== d.referee && players.get(id)).map(id => chip(players.get(id), d.guessed.includes(id) ? `✓ ${players.get(id).name} +${d.gain[id]}` : players.get(id).name, d.guessed.includes(id) ? 'done' : '', 48))));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    let form = null, info = null, asking = false, last = null;
    const view = turnPhone(root, api, d => [d.turn, d.stage, d.mine !== null, asking], (d, { players, you }) => {
      const actor = name(players, d.actor);
      form = null; info = null;
      if (d.stage === 'reveal') return h('div', { class: 'grow' }, h('p', { class: 'muted' }, 'Era'), h('div', { class: 'huge' }, d.word), h('div', { class: 'huge' }, `+${d.gain[you] || 0}`));
      if (d.actor === you) {
        api.vibrate([80, 60, 80]);
        info = h('p', { style: 'text-align:center' });
        return [h('p', { style: 'text-align:center' }, 'Spiega a voce questa parola'), h('div', { class: 'huge' }, d.word), h('p', { class: 'muted', style: 'text-align:center' }, 'Non puoi dire:'), banned(d), info];
      }
      if (d.referee === you) {
        info = h('p', { style: 'text-align:center' });
        const again = on => { asking = on; view.update(last[0], last[1]); };
        return [h('p', { style: 'text-align:center' }, `Sei l'arbitro: ascolta ${actor}!`), h('div', { class: 'huge', style: 'font-size:34px' }, d.word), banned(d),
          asking ? [h('p', { style: 'text-align:center' }, 'Sicuro? Toglie 20 punti'), h('button', { class: 'primary big', onclick: () => { api.send({ a: 'foul' }); again(false); } }, "Sì, l'ha detta"), h('button', { class: 'big', onclick: () => again(false) }, 'No, annulla')]
            : h('button', { class: 'primary big', style: 'min-height:110px;font-size:34px', onclick: () => again(true) }, "L'ha detta!"), info];
      }
      if (d.mine !== null) return solved(d.mine);
      form = answerForm(api, `Ascolta ${actor} e scrivi la parola`);
      return form.el;
    }, d => {
      form?.hint(d);
      if (info) set(info, d.referee === null ? 'Questo turno è senza arbitro' : `Infrazioni: ${d.fouls} · indovinato in ${d.guessed.length}`);
    });
    return {
      update(d, ctx) {
        if (last && last[0].turn !== d.turn) asking = false;
        last = [d, ctx]; view.update(d, ctx);
      },
      destroy: view.destroy,
    };
  },
};
