// Pre-lobby, minigioco, classifica e fine partita in TV.
import { h, clear, fill, keyed, set } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { hills, lights, plantOf } from '../scenery.js';
import { sfx } from './sound.js';
import { minigame } from '../mg/index.js';
import { T, ord, points, say, trn } from '../i18n.js';

export function prelobby(root, api) {
  let state, stop = 0, module = null, id = null, counted = 0, heard = 0;
  const changed = keyed();
  const title = h('h1', { class: 'title' }), rules = h('ul', { class: 'rules' });
  const demo = h('canvas', { width: 900, height: 420, class: 'demo' });
  const ready = h('div', { class: 'ready' }), count = h('div', { class: 'count hidden' });
  const which = h('h2'), hint = h('h2');
  root.append(h('div', { class: 'layer center' }, which, title, h('div', { style: 'display:flex;gap:30px;align-items:stretch' },
    h('div', { class: 'panel', style: 'width:820px;display:flex;align-items:center' }, rules), demo),
    hint, ready, count));
  const start = performance.now();
  const ctx = demo.getContext('2d');
  const frame = t => {
    stop = requestAnimationFrame(frame);
    ctx.clearRect(0, 0, 900, 420);
    ctx.save(); module?.demo?.(ctx, Math.max(0, t - start) / 1000, 900, 420); ctx.restore();
    const left = state?.countdown ? Math.ceil((state.countdown - api.now()) / 1000) : 0;
    count.classList.toggle('hidden', !state?.countdown);
    if (state?.countdown) { set(count, Math.max(1, left)); if (left !== counted) { counted = left; left > 0 ? sfx.tick() : sfx.go(); } }
  };
  stop = requestAnimationFrame(frame);
  return {
    update(s) {
      state = s;
      if (s.mg.id !== id) { id = s.mg.id; module = null; minigame(id).then(m => { module = m; }); }
      if (state && s.ready.length > heard) sfx.confirm();
      heard = s.ready.length;
      changed([s.mg, s.ready, s.players], () => {
        which.textContent = s.solo ? T('Minigioco {0} di {1}', s.solo.k, s.solo.n) : '';
        which.hidden = !s.solo;
        hint.textContent = T('Premi “Pronto” sul telefono') + (s.mg.mixed ? ' · ' + T('Attenzione: non avete tutti la stessa lingua.') : '');
        title.textContent = trn('mg.' + s.mg.id, s.mg.name);
        fill(rules, ...s.mg.rules.map(r => h('li', null, say(r))));
        fill(ready, ...s.players.map(p => h('div', { class: 'r' + (s.ready.includes(p.id) ? ' ok' : ' no') },
          avatar(p.animal, p.color, 90), h('span', null, p.name), h('small', null, T(s.ready.includes(p.id) ? 'pronto' : p.connected ? 'aspettiamo' : 'in pausa')))));
      });
    },
    destroy() { cancelAnimationFrame(stop); },
  };
}

export function play(root, api) {
  let state, inner = null, raf = 0, n = null, pending = [];
  const title = h('h1', { class: 'title mgtitle' }), area = h('div', { class: 'mgarea' }), clock = h('div', { class: 'clock' });
  root.append(h('div', { class: 'layer' }, title, area, clock));
  const ctx = () => ({ players: new Map(state.players.map(p => [p.id, p])), api });
  const tick = () => {
    raf = requestAnimationFrame(tick);
    const deadline = state?.data?.deadline;
    clock.classList.toggle('hidden', !deadline);
    if (deadline) set(clock, Math.max(0, Math.ceil((deadline - api.now()) / 1000)));
  };
  tick();
  return {
    update(s) {
      state = s;
      set(title, trn('mg.' + s.mg.id, s.mg.name));
      if (s.mg.n !== n) {
        n = s.mg.n; inner?.destroy?.(); inner = null; clear(area);
        minigame(s.mg.id).then(m => {
          if (n !== state.mg.n) return;
          inner = m.tv(area, api);
          inner.update(state.data, ctx());
          pending.forEach(msg => inner.message?.(msg)); pending = [];
        });
      } else inner?.update(s.data, ctx());
    },
    message: msg => inner ? inner.message?.(msg) : pending.push(msg),
    destroy() { cancelAnimationFrame(raf); inner?.destroy?.(); },
  };
}

export function results(root, api) {
  const changed = keyed();
  const box = h('div', { class: 'layer center' });
  root.append(box);
  sfx.fanfare();
  return {
    update(s) {
      const byId = new Map(s.players.map(p => [p.id, p]));
      changed([s.results.rows, s.results.discarding, s.players], () => {
        if (s.solo) return fill(box, h('h2', null, T('Minigioco {0} di {1}', s.solo.k, s.solo.n)), h('h1', { class: 'title' }, T('{0}: punti', say(s.results.name))),
          h('div', { class: 'ranking' }, s.results.rows.map(r => {
            const p = byId.get(r.pid);
            return p && h('div', { class: 'rank' + (r.rank === 1 ? ' win' : '') }, h('span', { class: 'pl' }, r.rank ? ord(r.rank) : '–'),
              avatar(p.animal, p.color, 56), h('span', { class: 'nm' }, p.name), h('span', { class: 'sc' }, p.connected ? say(r.score) : T('in pausa')), h('span', { class: 'ct' }, `+${r.points}`));
          })));
        fill(box, h('h1', { class: 'title' }, say(s.results.name)), h('h2', null, T('Classifica e premi')),
          h('div', { class: 'ranking' }, s.results.rows.map(r => {
            const p = byId.get(r.pid);
            if (!p) return null;
            return h('div', { class: 'rank' + (r.coins ? ' win' : '') }, h('span', { class: 'pl' }, r.rank ? ord(r.rank) : '–'),
              avatar(p.animal, p.color, 70), h('span', { class: 'nm' }, p.name), h('span', { class: 'sc' }, say(r.score)),
              r.coins ? h('span', { class: 'ct' }, `+${r.coins}`, icon('coins', 40), icon('sq_item', 38)) : null);
          })),
          s.results.discarding.length ? h('h2', null, T('Qualcuno sta scegliendo cosa scartare…')) : null);
      });
    },
    destroy() {},
  };
}

const arrow = r => h('span', { class: 'move ' + (r.move > 0 ? 'up' : r.move < 0 ? 'down' : '') }, r.move > 0 ? `▲${r.move}` : r.move < 0 ? `▼${-r.move}` : '=');

// «Solo minigiochi»: la classifica generale; le righe partono dalla posizione di prima e scorrono alla nuova
export function table(root) {
  const changed = keyed();
  const box = h('div', { class: 'layer center' });
  root.append(box);
  let timer = 0, slid = '';
  return {
    update(s) {
      const byId = new Map(s.players.map(p => [p.id, p]));
      changed([s.standings, s.players], () => {
        const slide = slid !== JSON.stringify(s.standings); slid = JSON.stringify(s.standings);      // ridisegnando per la lingua non riscorre
        const rows = s.standings.map((r, i) => {
          const p = byId.get(r.pid);
          return p && h('div', { class: 'rank' + (r.place === 1 ? ' win' : ''), style: slide ? `transform:translateY(calc(${r.from - i} * (100% + 8px)))` : '' }, h('span', { class: 'pl' }, ord(r.place)), arrow(r),
            avatar(p.animal, p.color, 56), h('span', { class: 'nm' }, p.name), h('span', { class: 'sc' }, p.connected ? '' : T('in pausa')), h('span', { class: 'ct' }, r.total));
        });
        fill(box, h('h2', null, T('Minigioco {0} di {1}', s.solo.k, s.solo.n)), h('h1', { class: 'title' }, T('Classifica generale')), h('div', { class: 'ranking slide' }, rows));
        clearTimeout(timer);
        timer = setTimeout(() => rows.forEach(el => { if (el) el.style.transform = ''; }), 350);
      });
    },
    destroy() { clearTimeout(timer); },
  };
}

// il podio: primo al centro; chi è dal quarto posto in giù in una riga sotto
function podium(box, s, api) {
  const byId = new Map(s.players.map(p => [p.id, p]));
  const top = s.standings.filter(r => r.place <= 3 && byId.has(r.pid)), winners = s.winners.map(id => byId.get(id)).filter(Boolean);
  const steps = top.length > 2 ? [top[1], top[0], ...top.slice(2)] : top, size = steps.length > 5 ? 70 : 110;
  fill(box, h('h1', { class: 'title' }, winners.length > 1 ? T('Vittoria condivisa!') : T('Vince {0}!', winners[0]?.name)),
    h('div', { class: 'podium' }, steps.map(r => {
      const p = byId.get(r.pid);
      return h('div', { class: 'step' + (r.place === 1 ? ' win' : '') }, avatar(p.animal, p.color, size), h('span', null, p.name), h('small', null, points(r.total)),
        h('div', { class: 'block', style: `height:${[0, 190, 135, 90][r.place]}px` }, ord(r.place)));
    })),
    h('p', { class: 'others' }, s.standings.filter(r => r.place > 3 && byId.has(r.pid)).map(r => `${ord(r.place)} ${byId.get(r.pid).name} ${r.total}`).join(' · ')),
    s.host ? h('button', { class: 'primary big', onclick: () => api.send({ t: 'host', a: 'lobby' }) }, T('Nuova partita')) : null);
}

export function end(root, api) {
  const changed = keyed();
  const box = h('div', { class: 'layer center finale' }), scene = h('canvas', { class: 'scene' });
  root.append(scene, box);
  const paint = () => {
    const stage = document.getElementById('stage'), W = scene.width = stage.offsetWidth, H = scene.height = stage.offsetHeight, c = scene.getContext('2d');
    const theme = api.data()?.theme || 'garden';
    hills(c, W, H, theme); lights(c, W, 5, 34);
    for (const [x, y, s] of [[.04, .94, 1.6], [.96, .95, 1.5], [.06, .3, 1.1], [.93, .26, 1.2]]) plantOf(c, theme, x * W, y * H, s);
  };
  paint();
  sfx.fanfare();
  return {
    resize: paint,
    update(s) {
      const byId = new Map(s.players.map(p => [p.id, p]));
      changed([s.standings, s.winners, s.players, s.host], () => {
        scene.classList.toggle('hidden', !!s.solo);      // il podio sta sul viola, come nell'anteprima
        if (s.solo) return podium(box, s, api);
        const winners = s.winners.map(id => byId.get(id)).filter(Boolean);
        fill(box, h('h1', { class: 'title' }, T(winners.length > 1 ? 'Vittoria a pari merito!' : 'Abbiamo un vincitore!')),
          h('div', { class: 'ready' }, winners.map(p => h('div', { class: 'r', style: 'width:auto' }, icon('crown', 70), avatar(p.animal, p.color, 150), h('span', { style: 'font-size:44px' }, p.name)))),
          h('div', { class: 'ranking' }, s.standings.map((id, i) => {
            const p = byId.get(id);
            return p && h('div', { class: 'rank' + (s.winners.includes(id) ? ' win' : '') }, h('span', { class: 'pl' }, ord(i + 1)),
              avatar(p.animal, p.color, 56), h('span', { class: 'nm' }, p.name), h('span', { class: 'ct' }, icon('trophy', 38), p.trophies), h('span', { class: 'ct' }, icon('coins', 38), p.coins));
          })),
          s.host ? h('button', { class: 'primary big', onclick: () => api.send({ t: 'host', a: 'lobby' }) }, T('Nuova partita')) : null);
      });
    },
    destroy() {},
  };
}
