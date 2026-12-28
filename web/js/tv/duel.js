// Il duello in TV: regole e "Pronto", poi il gioco a tutto schermo e il vincitore.
import { h, clear, fill, keyed, set } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { minigame } from '../mg/index.js';
import { sfx } from './sound.js';
import { T, say, trn, getLang } from '../i18n.js';

const title = name => name.startsWith('Duello') ? say(name) : T('Duello: {0}', say(name));
export function duelStage(root, api) {
  const box = h('div', { class: 'layer duelstage hidden', 'data-theme': 'mg' });
  root.append(box);
  let d = null, players = null, n = null, stage = null, inner = null, module = null, raf = 0, counted = 0, drawTop = null, winner = null;
  const changed = keyed();

  function ready() {
    const call = h('h2'), versus = h('div', { class: 'versus' }), demo = h('canvas', { width: 900, height: 420, class: 'demo' });
    const count = h('div', { class: 'count hidden' }), ctx = demo.getContext('2d'), start = performance.now();
    const head = h('h1', { class: 'title' }), rules = h('ul', { class: 'rules' });
    fill(box, h('div', { class: 'layer center' }, head,
      h('div', { style: 'display:flex;gap:30px;align-items:stretch' }, h('div', { class: 'panel', style: 'width:820px;display:flex;align-items:center' }, rules), demo),
      versus, call), count);
    drawTop = () => changed([d.ready, d.pids.map(id => players.get(id)?.connected)], () => {
      set(head, title(d.name)); fill(rules, d.rules.map(r => h('li', null, say(r))));
      fill(versus, d.pids.map((id, i) => {
        const p = players.get(id), ok = d.ready.includes(id);
        return [i ? icon('sq_duel', 110) : null, p && h('div', { class: 'p' + (ok ? ' ok' : '') }, avatar(p.animal, p.color, 130), p.name, h('small', null, T(ok ? 'pronto' : p.connected ? 'aspettiamo' : 'in pausa')))];
      }));
    });
    const frame = t => {
      const all = d?.pids.every(id => d.ready.includes(id) || !players.get(id)?.connected);
      set(call, T(all && !d.countdown ? 'Sfidanti pronti! Un attimo per le puntate degli altri…' : 'Sfidanti, premete “Pronto” sul telefono'));
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, 900, 420); ctx.save(); module?.demo?.(ctx, Math.max(0, t - start) / 1000, 900, 420); ctx.restore();
      count.classList.toggle('hidden', !d?.countdown);
      if (d?.countdown) { const left = Math.ceil((d.countdown - api.now()) / 1000); set(count, Math.max(1, left)); if (left !== counted) { counted = left; left > 0 ? sfx.tick() : sfx.go(); } }
    };
    raf = requestAnimationFrame(frame);
  }

  function play() {
    const area = h('div', { class: 'mgarea' }), clock = h('div', { class: 'clock hidden' }), mine = n, head = h('h1', { class: 'title mgtitle' });
    fill(box, head, area, clock);
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (d) set(head, title(d.name) + (d.extra ? T(' · parità, si va a oltranza!') : ''));
      const deadline = d?.stage === 'play' && d.data?.deadline;
      clock.classList.toggle('hidden', !deadline);
      if (deadline) set(clock, Math.max(0, Math.ceil((deadline - api.now()) / 1000)));
    };
    tick();
    minigame(d.id).then(m => { if (n === mine && d?.data) { inner = m.tv(area, api); inner.update(d.data, { players, api }); } });
  }

  function stop() { cancelAnimationFrame(raf); inner?.destroy?.(); inner = null; drawTop = null; changed(null, () => {}); clear(box); }

  return {
    update(s) {
      d = s.duel || null;
      players = new Map(s.players.map(p => [p.id, p]));
      box.classList.toggle('hidden', !d);
      if (!d) { if (n !== null) { n = stage = null; stop(); } return false; }
      if (d.n !== n) { n = d.n; stage = null; module = null; minigame(d.id).then(m => { module = m; }); }
      if (d.stage !== stage) {
        const before = stage;
        stage = d.stage;
        if (stage === 'ready') { stop(); ready(); }
        else if (d.data && before !== 'play') { stop(); play(); }
        if (stage === 'done') {
          const p = players.get(d.winner);
          sfx.fanfare();
          winner = h('span');
          box.append(h('div', { class: 'duelwin' }, h('div', null, p ? avatar(p.animal, p.color, 92) : icon('sq_duel', 84), winner)));
        }
      }
      drawTop?.();
      if (stage === 'done') { const p = players.get(d.winner); set(winner, p ? T('Vince {0}!', p.name) : T('Pari: nessuno ha giocato')); }
      if (d.data) inner?.update(d.data, { players, api });
      return true;
    },
    destroy: stop,
  };
}
