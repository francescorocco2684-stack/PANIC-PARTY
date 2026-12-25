// Il duello sul telefono dei due sfidanti: regole, "Pronto", gioco, esito.
import { h, clear, fill, keyed } from '../dom.js';
import { minigame } from '../mg/index.js';

export function duelScreen(api) {
  const box = h('div', { class: 'screen' }), el = h('div', { class: 'duelstage', 'data-theme': 'mg' }, box);
  document.body.append(el);
  const send = { ...api, send: d => api.send({ t: 'mg', d }) }, changed = keyed();
  let stage = null, extra = false, inner = null, d = null, players = null, n = null;
  return {
    update(s) {
      d = s.duel; players = new Map(s.players.map(p => [p.id, p]));
      const ctx = () => ({ players, you: s.you, api: send });
      if (d.n !== n) { n = d.n; inner?.destroy?.(); inner = null; stage = null; changed(null, () => {}); }
      if (d.stage === 'ready') {
        stage = 'ready';
        const ready = d.ready.includes(s.you), foe = players.get(d.pids.find(p => p !== s.you));
        changed([d.ready, !!d.countdown, d.away], () => fill(box, h('p', { class: 'muted' }, `Duello contro ${foe?.name || ''}`), h('h1', null, d.name),
          h('div', { class: 'card' }, h('p', null, d.summary)),
          h('div', { class: 'grow' }, h('button', { class: 'big goready ' + (ready ? 'good' : 'accent'), disabled: ready, onclick: () => api.send({ t: 'ready' }) }, ready ? 'Pronto!' : 'Pronto'),
            h('p', null, d.away.length ? `Aspettiamo che ${foe?.name || 'l\'altro'} si ricolleghi…` : d.countdown ? 'Si parte!' : d.ready.length === 2 ? 'Gli altri stanno puntando…' : ready ? 'Aspettiamo l\'altro…' : 'Il vincitore ruba 5 monete allo sconfitto.'))));
        return;
      }
      if (d.stage === 'done') {
        if (stage === 'done') return;
        stage = 'done'; inner?.destroy?.(); inner = null; api.vibrate([80, 60, 80]);
        fill(box, h('div', { class: 'grow' }, h('div', { class: 'huge' }, d.winner === null ? 'Pari!' : d.winner === s.you ? 'Hai vinto!' : 'Hai perso'),
          h('p', null, d.left ? 'Qualcuno si è scollegato.' : d.winner === null ? 'Nessuno ha giocato, nessuno ruba niente.' : d.winner === s.you ? 'Rubi 5 monete all\'altro.' : 'L\'altro ti ruba 5 monete.')));
        return;
      }
      if (d.extra && !extra) api.toast('Parità: si va a oltranza!');
      extra = !!d.extra;
      if (stage !== 'play') {
        stage = 'play'; clear(box); api.vibrate(100);
        minigame(d.id).then(m => { if (stage === 'play' && d.data && el.isConnected) { inner = m.phone(box, send); inner.update(d.data, ctx()); } });
      } else if (d.data) inner?.update(d.data, ctx());
    },
    destroy() { inner?.destroy?.(); stage = null; el.remove(); },
  };
}
