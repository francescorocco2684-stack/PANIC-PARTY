// L'impostore: indizi e voti; la scena sta in ../newgames.js.
import { T, N } from '../i18n.js';
import { h, set } from '../dom.js';
import { createImpostor } from '../newgames.js';
import { pixelStage, pixelDemo, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

const TOLD = 2200;      // ms: poi si accende la luce sull'impostore
function scene(d, players, api, t, extra = {}) {
  const show = d.stage === 'show', odd = show ? d.pids.indexOf(d.odd) : -1;
  if (show && odd < 0) return null;
  return { t, calm: calmNow, stage: d.stage, age: Math.max(0, api.now() - d.since) / 1000, left: d.deadline ? cl((d.deadline - api.now()) / d.length) : 0, odd, caught: d.caught, words: d.words || ['', ''],
    // il voto resta segreto fino alla fine: prima si vede solo chi ha votato
    players: d.pids.map(id => ({ ...cast(players.get(id)), clue: d.clues[id] || '', done: d.done.includes(id), vote: show ? d.votes[id] === undefined ? null : d.pids.indexOf(d.votes[id]) : d.voted.includes(id) ? -1 : null })), ...extra };
}
const CLUES = [N('Forno'), N('Sabato sera'), N('Olio'), N('Fette')];

export default {
  demo: pixelDemo(createImpostor, t => { const k = t % 12, stage = k < 3 ? 'write' : k < 6 ? 'vote' : 'show'; return { stage, age: stage === 'show' ? k - 6 : k % 3, left: 1 - k / 6, odd: 2, caught: true, words: [T('Pizza'), T('Focaccia')], word: T('Pizza'), players: SAMPLE.map((p, i) => ({ ...p, clue: T(CLUES[i]), done: k > .6 + i * .5, vote: k > 3.6 + i * .5 ? i === 2 ? 0 : 2 : null })) }; }),
  tv(root, api) {
    const play = sounds(); let d = null, players = null, timer = 0;
    const view = pixelStage(root, createImpostor, t => d && scene(d, players, api, t));
    return {
      update(data, ctx) {
        if (d && (data.done.length > d.done.length || data.voted.length > d.voted.length)) play('confirm');
        if (data.stage === 'show' && d?.stage !== 'show') { play('stare'); clearTimeout(timer); timer = setTimeout(() => play(data.caught ? 'gate' : 'glitch'), Math.max(0, data.since + TOLD - api.now())); }
        d = data; players = ctx.players;
      },
      destroy() { clearTimeout(timer); view.destroy(); },
    };
  },
  phone(root, api) {
    let d = null, players = null, you = null, timer = 0;
    const view = pixelStage(root, createImpostor, t => { const s = d && scene(d, players, api, t, { me: d.pids.indexOf(you), mine: d.mine ? d.pids.indexOf(d.mine) : null, word: d.word }); if (s) s.players[s.me].clue ||= d.clue || ''; return s; });
    const input = h('input', { maxlength: 13, autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'send' }), error = h('p'), send = h('button', { class: 'good', type: 'submit' });
    const form = h('form', { class: 'pixelsay', onsubmit: e => { e.preventDefault(); error.textContent = ''; if (input.value.trim()) { api.send({ a: 'clue', text: input.value }); input.blur(); } } }, input, error, send);
    view.el.append(form);
    view.el.addEventListener('pointerdown', e => {
      if (e.target.tagName !== 'CANVAS') return;
      e.preventDefault(); const v = d?.stage === 'vote' && !d.mine ? view.pick(e) : null;
      if (v !== null) { api.vibrate(20); api.send({ a: 'vote', pid: d.pids[v] }); }
    });
    return {
      update(data, ctx) {
        if (d && data.rejected > d.rejected) { error.textContent = T('Non puoi scrivere la tua parola!'); api.vibrate(120); }
        if (d?.stage === 'write' && data.stage === 'vote') api.vibrate(80);
        if (data.stage === 'show' && d?.stage !== 'show') { clearTimeout(timer); timer = setTimeout(() => api.vibrate(data.odd === ctx.you ? [200, 80, 200] : 80), Math.max(0, data.since + TOLD - api.now())); }
        input.placeholder = T('Il tuo indizio'); input.setAttribute('aria-label', T('Il tuo indizio')); set(send, T('Invia'));
        d = data; players = ctx.players; you = ctx.you; form.hidden = d.stage !== 'write' || d.clue !== null;
      },
      destroy() { clearTimeout(timer); view.destroy(); },
    };
  },
};
