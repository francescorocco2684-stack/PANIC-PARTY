// I comandi dell'host, uguali in TV (sul PC) e sul telefono: volumi, avanti, salta turno, espelli, nuova partita.
import { h, fill, keyed, set } from './dom.js';
import { avatar } from './animals.js';
import { icon } from './icons.js';
import { LANGS, LANG_NAMES, languagesOn, tr, T } from './i18n.js';

// tre cursori; `send` riceve solo il volume cambiato
export function volumeSliders(send) {
  const rows = [['music', 'note', 'music'], ['effects', 'sq_damage', 'effects'], ['other', 'bell', 'otherSounds']].map(([key, sign, name]) => {
    const value = h('b'), text = h('span'), input = h('input', { type: 'range', min: 0, max: 100, step: 5, 'data-volume': key });
    let timer = 0, touched = 0;
    const push = () => { clearTimeout(timer); timer = 0; send({ [key]: +input.value }); };
    input.addEventListener('input', () => { touched = performance.now(); set(value, input.value); timer ||= setTimeout(push, 120); });
    input.addEventListener('change', push);
    return { el: h('label', { class: 'volume' }, icon(sign, 30), text, input, value),
      update(v) {
        set(text, tr(name)); input.setAttribute('aria-label', tr(name));
        if (performance.now() - touched > 700) { input.value = v[key]; set(value, v[key]); }
      } };
  });
  return { el: h('div', { class: 'volumes' }, rows.map(r => r.el)), update: v => v && rows.forEach(r => r.update(v)) };
}

// domanda di conferma: niente succede senza il secondo tocco
export function confirmSheet(question, detail, yes, action) {
  const el = h('div', { class: 'overlay confirm' }, h('div', { class: 'sheet' }, h('h1', null, question), detail && h('p', null, detail),
    h('button', { class: 'danger big', 'data-yes': '', onclick: () => { el.remove(); action(); } }, yes), h('button', { class: 'big', onclick: () => el.remove() }, tr('cancel'))));
  document.body.append(el);
  return el;
}

const ahead = s => {
  const current = s.phase === 'turn' && s.players.find(p => p.id === s.turn.pid);
  if (s.duel) return s.duel.stage === 'ready' ? [T('Fai partire il duello'), T('Si comincia anche se qualcuno non è pronto.')] : [T('Chiudi il duello'), T('Il risultato si decide con i punti di adesso.')];
  return {
    turn: [current ? T('Gioca al posto di {0}', current.name) : T('Vai avanti'), T('Il computer fa una mossa a caso, per esempio lancia il dado.')],
    prelobby: [T('Inizia senza aspettare'), T('Il minigioco parte anche se qualcuno non è pronto.')],
    minigame: [T('Chiudi il minigioco'), T('La classifica si decide con i punti di adesso.')],
    results: [T('Passa oltre'), T(s.solo ? 'Si va alla classifica generale.' : 'Si torna subito al tabellone.')],
    table: [T('Prossimo minigioco'), T('Si va avanti senza aspettare.')],
  }[s.phase];
};

export function commandPanel(send) {
  const sliders = volumeSliders(v => send({ t: 'host', a: 'volumes', set: v }));
  const body = h('div', { class: 'commands' }), changed = keyed();
  // la lingua della TV, come nelle Impostazioni: i telefoni non cambiano
  const tvTitle = h('b'), tvChips = LANGS.map(l => h('button', { class: 'small', 'data-tv-lang': l, lang: l, onclick: () => send({ t: 'settings', set: { tvLang: l } }) }, LANG_NAMES[l]));
  const tvLang = languagesOn() ? h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center' }, h('div', { style: 'width:100%;text-align:center' }, tvTitle), tvChips) : null;
  const quit = h('button', { 'data-cmd': 'quit', onclick: () => ask(T('Tornare alla schermata iniziale?'), T('Questa partita si chiude senza vincitori. Giocatori e impostazioni restano, pronti per una nuova partita.'), T('Sì, chiudi la partita'), () => send({ t: 'host', a: 'quit' })) });
  const heading = h('h1'), doneButton = h('button', { class: 'good big', onclick: () => close() });
  const close = () => { el.remove(); question?.remove(); question = null; };
  const el = h('div', { class: 'overlay', onclick: e => { if (e.target === el) close(); } }, h('div', { class: 'sheet scroll commandsheet' }, heading, sliders.el, tvLang, body, quit, doneButton));
  let question = null;
  const ask = (...args) => { question?.remove(); question = confirmSheet(...args); };
  function update(s) {
    sliders.update(s.volumes);
    set(heading, T('Comandi')); set(doneButton, T('Fatto')); set(quit, T('Torna alla schermata iniziale'));
    set(tvTitle, tr('tvLang'));
    tvChips.forEach(b => b.classList.toggle('accent', b.dataset.tvLang === s.tvLang));
    changed([s.phase, !!s.solo, s.players.map(p => [p.id, p.name, p.skip, p.connected]), s.turn?.pid, s.duel?.stage], () => {
      const next = ahead(s);
      fill(body, next && h('button', { class: 'accent', 'data-cmd': 'skip', onclick: () => ask(`${next[0]}?`, next[1], T('Sì, vai'), () => send({ t: 'host', a: 'skip' })) }, next[0]),
        s.players.map(p => h('div', { class: 'person' + (p.connected ? '' : ' off') }, avatar(p.animal, p.color, 44), h('span', { class: 'name' }, p.name),
          s.solo ? null : h('button', { class: 'small' + (p.skip ? ' accent' : ''), 'data-cmd': 'skipTurn', onclick: () => ask(T(p.skip ? '{0} può giocare di nuovo?' : 'Far saltare il turno a {0}?', p.name), T(p.skip ? 'Il salto del turno viene annullato.' : s.turn?.pid === p.id ? 'Il turno di adesso finisce subito.' : 'Salterà il suo prossimo turno.'), T(p.skip ? 'Sì, annulla il salto' : 'Sì, salta'), () => send({ t: 'host', a: 'skipTurn', pid: p.id })) }, T(p.skip ? 'Salterà' : 'Salta turno')),
          h('button', { class: 'small danger', 'data-cmd': 'remove', onclick: () => ask(T('Espellere {0}?', p.name), T('Esce dalla partita e non può rientrare fino alla prossima.'), T('Sì, espelli'), () => send({ t: 'host', a: 'remove', pid: p.id })) }, T('Espelli')))));
    });
  }
  return { open(s) { update(s); document.body.append(el); }, update, close, get isOpen() { return el.isConnected; } };
}
