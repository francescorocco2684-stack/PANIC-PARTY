// Pezzi comuni ai minigiochi a turni: chi c'è, la classifica in TV, la risposta scritta sul telefono.
import { T } from '../i18n.js';
import { h, set, fill, keyed } from '../dom.js';
import { timerBar, chip, drawAnimal, box, label } from './kit.js';
import { avatar } from '../animals.js';

export const name = (players, id) => players.get(id)?.name || '?';
export const big = (text, size = 62) => h('div', { class: 'panel', style: `font-size:${size}px;font-weight:700;text-align:center;background:#fff;color:#0b2f2a;padding:24px 56px` }, text);
export const gainChips = (d, players, ids) => h('div', { class: 'chips' }, ids.map(id => players.get(id) && chip(players.get(id), `${players.get(id).name} +${d.gain[id] || 0}`, d.gain[id] ? 'done' : '', 48)));
export const who = (player, text, size = 110) => h('div', { style: 'display:flex;gap:26px;align-items:center' }, player ? avatar(player.animal, player.color, size) : null, h('h2', { style: 'font-size:54px' }, text));

// modulo per la risposta scritta; `hint(d)` mostra «quasi» o «no»
export function answerForm(api, question) {
  const input = h('input', { maxlength: 30, placeholder: T('Scrivi qui…'), autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'send', 'aria-label': question });
  const note = h('p', { class: 'error', style: 'min-height:1.4em;text-align:center' });
  const submit = e => { e.preventDefault(); if (input.value.trim()) { api.send({ a: 'guess', text: input.value }); input.value = ''; } };
  return {
    el: [h('p', { style: 'text-align:center' }, question), h('form', { class: 'list', onsubmit: submit }, input, h('button', { class: 'primary big', type: 'submit' }, T('Invia'))), note],
    hint: d => set(note, d.near ? T('Quasi!') : d.wrong ? T('No, riprova') : ''),
  };
}

// telefono: barra del tempo, poi ciò che `draw(d, ctx)` restituisce (rifatto solo se `key` cambia)
export function turnPhone(root, api, key, draw, patch = () => {}) {
  const bar = timerBar(api), body = h('div', { class: 'screen' });
  root.append(bar.el, body);
  const changed = keyed();
  return {
    update(d, ctx) {
      if (d.deadline) bar.set(d.deadline);
      bar.el.style.visibility = d.deadline ? 'visible' : 'hidden';
      changed(key(d), () => fill(body, draw(d, ctx)));
      patch(d, ctx);
    },
    destroy() { bar.stop(); },
  };
}

// telefono di chi ha indovinato e di chi guarda la soluzione
export const solved = points => h('div', { class: 'grow' }, h('div', { class: 'huge' }, T('Giusto!')), h('div', { class: 'huge' }, `+${points}`), h('p', { class: 'muted' }, T('Non dire la risposta ad alta voce.')));
export const answerWas = (d, text) => h('div', { class: 'grow' }, h('p', { class: 'muted' }, T('Era')), h('div', { class: 'huge' }, text), h('div', { class: 'huge' }, `+${d.gain[d.you] || 0}`));

// animazione d'esempio nella pre-lobby: chi fa la cosa e un fumetto
export function demoTurn(c, t, secret, bubbles) {
  box(c, 120, 90, 300, 260, '#fff');
  drawAnimal(c, 'gatto', 270, 220, 190, '#e6394a');
  label(c, secret, 270, 380, 34, '#ffc93c');
  drawAnimal(c, 'rana', 620, 250, 120, '#2fb344');
  const shown = bubbles[Math.floor(t / 1.6) % bubbles.length];
  box(c, 500, 80, 300, 80, '#fff', 40);
  label(c, shown, 650, 120, 34, '#0b2f2a');
}
