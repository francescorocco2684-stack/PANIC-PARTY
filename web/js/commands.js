// I comandi dell'host, uguali in TV (sul PC) e sul telefono: volumi, avanti, salta turno, espelli, nuova partita.
import { h, fill, keyed, set } from './dom.js';
import { avatar } from './animals.js';
import { icon } from './icons.js';
import { tr } from './i18n.js';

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
  if (s.duel) return s.duel.stage === 'ready' ? ['Fai partire il duello', 'Si comincia anche se qualcuno non è pronto.'] : ['Chiudi il duello', 'Il risultato si decide con i punti di adesso.'];
  return {
    turn: [current ? `Gioca al posto di ${current.name}` : 'Vai avanti', 'Il computer fa una mossa a caso, per esempio lancia il dado.'],
    prelobby: ['Inizia senza aspettare', 'Il minigioco parte anche se qualcuno non è pronto.'],
    minigame: ['Chiudi il minigioco', 'La classifica si decide con i punti di adesso.'],
    results: ['Passa oltre', s.solo ? 'Si va alla classifica generale.' : 'Si torna subito al tabellone.'],
    table: ['Prossimo minigioco', 'Si va avanti senza aspettare.'],
  }[s.phase];
};

export function commandPanel(send) {
  const sliders = volumeSliders(v => send({ t: 'host', a: 'volumes', set: v }));
  const body = h('div', { class: 'commands' }), changed = keyed();
  const quit = h('button', { 'data-cmd': 'quit', onclick: () => ask('Tornare alla schermata iniziale?', 'Questa partita si chiude senza vincitori. Giocatori e impostazioni restano, pronti per una nuova partita.', 'Sì, chiudi la partita', () => send({ t: 'host', a: 'quit' })) }, 'Torna alla schermata iniziale');
  const close = () => { el.remove(); question?.remove(); question = null; };
  const el = h('div', { class: 'overlay', onclick: e => { if (e.target === el) close(); } }, h('div', { class: 'sheet scroll commandsheet' }, h('h1', null, 'Comandi'), sliders.el, body, quit, h('button', { class: 'good big', onclick: close }, 'Fatto')));
  let question = null;
  const ask = (...args) => { question?.remove(); question = confirmSheet(...args); };
  function update(s) {
    sliders.update(s.volumes);
    changed([s.phase, !!s.solo, s.players.map(p => [p.id, p.name, p.skip, p.connected]), s.turn?.pid, s.duel?.stage], () => {
      const next = ahead(s);
      fill(body, next && h('button', { class: 'accent', 'data-cmd': 'skip', onclick: () => ask(`${next[0]}?`, next[1], 'Sì, vai', () => send({ t: 'host', a: 'skip' })) }, next[0]),
        s.players.map(p => h('div', { class: 'person' + (p.connected ? '' : ' off') }, avatar(p.animal, p.color, 44), h('span', { class: 'name' }, p.name),
          s.solo ? null : h('button', { class: 'small' + (p.skip ? ' accent' : ''), 'data-cmd': 'skipTurn', onclick: () => ask(p.skip ? `${p.name} può giocare di nuovo?` : `Far saltare il turno a ${p.name}?`, p.skip ? 'Il salto del turno viene annullato.' : s.turn?.pid === p.id ? 'Il turno di adesso finisce subito.' : 'Salterà il suo prossimo turno.', p.skip ? 'Sì, annulla il salto' : 'Sì, salta', () => send({ t: 'host', a: 'skipTurn', pid: p.id })) }, p.skip ? 'Salterà' : 'Salta turno'),
          h('button', { class: 'small danger', 'data-cmd': 'remove', onclick: () => ask(`Espellere ${p.name}?`, 'Esce dalla partita e non può rientrare fino alla prossima.', 'Sì, espelli', () => send({ t: 'host', a: 'remove', pid: p.id })) }, 'Espelli'))));
    });
  }
  return { open(s) { update(s); document.body.append(el); }, update, close, get isOpen() { return el.isConnected; } };
}
