// Pre-lobby, minigioco, premi e fine partita sul telefono.
import { h, clear, fill, keyed, GAME_NAME } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { minigame } from '../mg/index.js';
import { timerBar } from '../mg/kit.js';
import { header, discardPanel } from './game.js';
import { confirmSheet } from '../commands.js';
import { sensorBar } from '../sensors.js';

export function prelobby(root, api) {
  const changed = keyed();
  const el = h('div', { class: 'screen scroll' });
  root.append(el);
  return {
    update(s) {
      const ready = s.ready.includes(s.you);
      changed([s.mg, s.ready, s.players, s.countdown > 0], () => {
        const me = s.players.find(p => p.id === s.you);
        fill(el, header(s, api.data(), api) || '', h('h1', null, s.mg.name), h('div', { class: 'card' }, h('p', null, s.mg.summary)),
          h('div', { class: 'grow' }, !me ? h('p', null, 'Stai guardando.') : h('button', {
            class: 'big goready ' + (ready ? 'good' : 'accent'), disabled: ready,
            onclick: () => api.send({ t: 'ready' }),
          }, ready ? 'Pronto!' : 'Pronto'),
            s.solo ? h('p', { class: 'muted' }, `Minigioco ${s.solo.k} di ${s.solo.n}`) : null,
            h('p', null, s.countdown ? 'Si parte!' : `Pronti: ${s.ready.length} di ${s.players.length}`),
            // il permesso per i sensori su iPhone va chiesto con un tocco, meglio prima di iniziare
            s.mg.motion && me ? sensorBar() : null),
          s.host && !s.countdown ? h('button', { class: 'small host', onclick: () => confirmSheet('Iniziare senza aspettare?', 'Il minigioco parte anche se qualcuno non è pronto.', 'Sì, vai', () => api.send({ t: 'host', a: 'skip' })) }, 'Inizia senza aspettare') : '');
      });
    },
    destroy() {},
  };
}

export function play(root, api) {
  let state, inner = null, n = null, pending = [];
  const el = h('div', { class: 'screen' });
  root.append(el);
  const mgApi = { ...api, send: d => api.send({ t: 'mg', d }) };
  const ctx = () => ({ players: new Map(state.players.map(p => [p.id, p])), you: state.you, api: mgApi });
  return {
    update(s) {
      state = s;
      if (!s.data) { el.textContent = 'Minigioco in corso: guarda la TV.'; return; }
      if (s.mg.n !== n) {
        n = s.mg.n; inner?.destroy?.(); inner = null; clear(el);
        api.vibrate(100);
        minigame(s.mg.id).then(m => {
          if (n !== state.mg.n) return;
          inner = m.phone(el, mgApi);
          inner.update(state.data, ctx());
          pending.forEach(msg => inner.message?.(msg)); pending = [];
        });
      } else inner?.update(s.data, ctx());
    },
    message: msg => inner ? inner.message?.(msg) : pending.push(msg),
    error: text => api.toast(text),
    destroy() { inner?.destroy?.(); },
  };
}

export function results(root, api) {
  const changed = keyed();
  const bar = timerBar(api);
  const el = h('div', { class: 'screen scroll' });
  root.append(el);
  return {
    update(s) {
      const r = s.results;
      changed([r.rows, r.discarding, s.players, s.me, s.host], () => {
        const data = api.data(), row = r.rows.find(x => x.pid === s.you);
        fill(el, header(s, data, api) || '');
        if (!row) return el.append(h('h2', null, 'Guarda la classifica in TV'));
        if (s.solo) return el.append(h('div', { class: 'grow' }, h('div', { class: 'huge' }, row.rank ? row.rank + '° posto' : 'Saltato'), h('h1', null, `+${row.points} punti`),
          h('p', { class: 'muted' }, row.rank ? row.score : 'Chi non partecipa prende 0.')),
          s.host ? h('button', { class: 'small host', onclick: () => api.send({ t: 'host', a: 'skip' }) }, 'Continua') : '');
        if (s.me?.mustDiscard) { bar.set(r.deadline); return el.append(bar.el, ...discardPanel(data, s.me.inventory, api.send)); }
        const item = row.item && data.items[row.item];
        el.append(h('div', { class: 'grow' }, h('div', { class: 'huge' }, row.rank ? row.rank + '° posto' : 'Niente classifica'), h('p', { class: 'muted' }, row.score),
          row.coins ? h('div', { class: 'card' }, h('h1', null, `+${row.coins} `, icon('coins', 38)), item ? [h('div', { style: 'text-align:center;margin:10px 0 4px' }, icon(row.item, 84)), h('h2', null, item.name), h('p', null, item.desc)] : null)
            : h('p', null, 'Nessun premio stavolta.')),
          s.host ? h('button', { class: 'small host', onclick: () => api.send({ t: 'host', a: 'skip' }) }, 'Continua') : '');
      });
    },
    destroy() { bar.stop(); },
  };
}

// «Solo minigiochi»: il proprio posto nella classifica generale
export function table(root, api) {
  const changed = keyed();
  const el = h('div', { class: 'screen scroll' });
  root.append(el);
  return {
    update(s) {
      changed([s.standings, s.players, s.host], () => {
        const r = s.standings.find(x => x.pid === s.you);
        fill(el, header(s, api.data(), api) || '',
          r ? h('div', { class: 'grow' }, h('div', { class: 'huge' }, r.place + '°'), h('h2', null, `${r.total} punti`),
            r.move ? h('p', null, r.move > 0 ? `▲ sali di ${r.move}` : `▼ scendi di ${-r.move}`) : null) : h('h2', null, 'Guarda la classifica in TV'),
          s.host ? h('button', { class: 'primary big', onclick: () => api.send({ t: 'host', a: 'skip' }) }, s.solo.k >= s.solo.n ? 'Vai al podio' : 'Prossimo minigioco') : '');
      });
    },
    destroy() {},
  };
}

export function end(root, api) {
  const changed = keyed();
  const el = h('div', { class: 'screen scroll' });
  root.append(el);
  return {
    update(s) {
      changed([s.standings, s.winners, s.players, s.host], () => {
        const byId = new Map(s.players.map(p => [p.id, p]));
        const won = s.winners.includes(s.you);
        if (s.solo) {
          const mine = s.standings.find(r => r.pid === s.you);
          return fill(el, h('p', { class: 'muted' }, GAME_NAME), h('h1', null, won ? 'Hai vinto!' : 'Partita finita'),
            mine ? h('div', { class: 'huge' }, mine.place + '°') : null,
            h('div', { class: 'list card' }, s.standings.map(r => {
              const p = byId.get(r.pid);
              return p && h('div', { class: 'person' }, h('b', null, r.place + '°'), avatar(p.animal, p.color, 34), h('span', { class: 'name' }, p.name), h('span', { class: 'stats' }, `${r.total} punti`));
            })),
            s.host ? h('button', { class: 'primary big', onclick: () => api.send({ t: 'host', a: 'lobby' }) }, 'Nuova partita') : h('p', { class: 'muted' }, 'L\'host può avviare una nuova partita.'));
        }
        fill(el, h('p', { class: 'muted' }, GAME_NAME), h('h1', null, won ? 'Hai vinto!' : 'Partita finita'),
          h('div', { class: 'list card' }, s.standings.map((id, i) => {
            const p = byId.get(id);
            return p && h('div', { class: 'person' }, h('b', null, (i + 1) + '°'), avatar(p.animal, p.color, 34), h('span', { class: 'name' }, p.name), h('span', { class: 'stats' }, icon('trophy', 20), p.trophies, icon('coins', 20), p.coins));
          })),
          s.host ? h('button', { class: 'primary big', onclick: () => api.send({ t: 'host', a: 'lobby' }) }, 'Nuova partita') : h('p', { class: 'muted' }, 'L\'host può avviare una nuova partita.'));
      });
    },
    destroy() {},
  };
}
