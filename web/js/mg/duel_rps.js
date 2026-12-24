import { h, set, fill, keyed } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { timerBar, drawIcon, label, box } from './kit.js';

const MOVES = [['rock', 'Sasso'], ['paper', 'Carta'], ['scissors', 'Forbici']];
const NAME = Object.fromEntries(MOVES);

export default {
  demo(c, t) {
    MOVES.forEach(([id, name], i) => {
      const x = 190 + i * 260, on = Math.floor(t) % 3 === i;
      box(c, x - 95, 90 - (on ? 14 : 0), 190, 210, on ? '#ffc93c' : '#35208a', 32); drawIcon(c, id, x, 175 - (on ? 14 : 0), 120); label(c, name, x, 268 - (on ? 14 : 0), 32, on ? '#0b2f2a' : '#fff');
    });
  },
  tv(root) {
    const head = h('div', { class: 'question' }), row = h('div', { class: 'versus' }), changed = keyed();
    root.append(head, row);
    return {
      update(d, { players }) {
        changed([d.round, d.stage, d.chosen, d.score, d.picks], () => {
          const winner = players.get(d.roundWinner);
          set(head, d.stage === 'pick' ? `Manche ${d.round}: scegliete sul telefono` : winner ? `Manche a ${winner.name}!` : 'Pari: si rigioca');
          fill(row, d.pids.map((id, i) => {
            const p = players.get(id), pick = d.picks[id];
            return [i ? h('span', null, 'VS') : null, p && h('div', { class: 'p' + (d.chosen.includes(id) ? ' ok' : '') }, avatar(p.animal, p.color, 130), p.name,
              h('div', { style: `width:330px;height:330px;border-radius:60px;display:flex;align-items:center;justify-content:center;background:${d.stage === 'show' && d.roundWinner === id ? 'var(--yellow)' : 'var(--panel)'}` }, pick ? icon(pick, 240) : d.stage === 'show' ? 'niente' : d.chosen.includes(id) ? 'scelto' : '?'),
              h('span', null, `${d.score[id]} su ${d.wins}`))];
          }));
        });
      },
      destroy() {},
    };
  },
  phone(root, api) {
    const bar = timerBar(api), head = h('h2'), body = h('div', { class: 'grow' }), changed = keyed();
    root.append(bar.el, head, body);
    return {
      update(d, { you, players }) {
        if (d.deadline) bar.set(d.deadline);
        bar.el.style.visibility = d.deadline ? 'visible' : 'hidden';
        changed([d.round, d.stage, d.mine, d.picks], () => {
          const other = d.pids.find(p => p !== you), foe = players.get(other)?.name || 'L\'altro';
          set(head, `Tu ${d.score[you]} – ${d.score[other]} ${foe}`);
          if (d.stage === 'pick') {
            fill(body, h('div', { class: 'opts rps' }, MOVES.map(([id, name]) => h('button', { class: d.mine === id ? 'accent' : '', disabled: !!d.mine, 'data-move': id, onclick: () => api.send({ v: id }) }, icon(id, 74), name))),
              h('p', null, d.mine ? `Aspettiamo ${foe}…` : 'Scegli in segreto'));
          } else {
            const pick = d.picks[other];
            api.vibrate(40);
            fill(body, h('p', null, `${foe}: ${pick ? NAME[pick] : 'non ha scelto'}`), pick ? icon(pick, 150) : null, h('div', { class: 'huge' }, d.roundWinner === null ? 'Pari' : d.roundWinner === you ? 'Punto tuo!' : 'Punto suo'));
          }
        });
      },
      destroy: () => bar.stop(),
    };
  },
};
