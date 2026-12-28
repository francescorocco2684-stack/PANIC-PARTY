// Il numero solitario: in TV i numeri si scoprono dal 10 all'1.
import { T } from '../i18n.js';
import { h, set, fill, keyed } from '../dom.js';
import { timerBar, drawAnimal, INK } from './kit.js';
import { fullScene, sounds, back, ease, cl, txt, fit, rr, el, poly, btn, EDGE, YEL } from './scene.js';

const EACH = .5, CROWN = 5.2, POINTS = 6.4;       // secondi: ogni numero, il vincitore, i punti
const purple = (c, { ox, oy }) => { c.fillStyle = '#5636b8'; c.fillRect(-ox - 1, -oy - 1, 962 + ox * 2, 542 + oy * 2); };
const MEDAL = [YEL, '#d5dcee', '#e09a5c'];
// `who(v)` -> giocatori che hanno scelto v; `rank(p)` -> posto fra i solitari, o -1
function columns(c, t, who, rank, y0 = 420) {
  for (let v = 1; v <= 10; v++) {
    const x = 57 + (v - 1) * 94, k = t - (11 - v) * EACH, list = who(v), dup = list.length > 1, place = t > CROWN && list.length === 1 ? rank(list[0]) : -1, gap = Math.min(62, (y0 - 100) / Math.max(1, list.length));
    btn(c, x - 41, y0, 82, 76, k < 0 ? '#6b4fd0' : dup ? '#c43f55' : list.length ? '#4fd08a' : '#472ba0', EDGE, 16); txt(c, v, x, y0 + 40, 46, list.length === 1 && k > 0 ? INK : '#fff', 700);
    if (!place) { c.globalAlpha = .25 + .1 * Math.sin(t * 6); poly(c, '#fff3b0', [[x - 20, y0 - 350], [x + 20, y0 - 350], [x + 58, y0], [x - 58, y0]]); c.globalAlpha = 1; }
    if (k < 0) continue;
    list.forEach((p, m) => {
      const y = y0 - 40 - m * gap, fall = (1 - back(k / .35)) * 300, sh = dup && k > .4 && k < .9 ? Math.sin(k * 60) * 5 : 0;
      c.globalAlpha = dup && k > .7 ? .5 : 1; drawAnimal(c, p.animal, x + sh, y - Math.max(-20, fall), place ? Math.min(58, gap + 14) : 74, p.color); c.globalAlpha = 1;
      if (dup && k > .7) { c.strokeStyle = '#ff6b5e'; c.lineWidth = 8; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x - 20, y - 20 * s); c.lineTo(x + 20, y + 20 * s); c.stroke(); } }
      if (!place) poly(c, YEL, [[x - 26, y - 40], [x - 32, y - 72], [x - 13, y - 56], [x, y - 80], [x + 13, y - 56], [x + 32, y - 72], [x + 26, y - 40]]);
      if (place > 0) { el(c, x + 26, y - 26, 15, 15, MEDAL[place]); txt(c, place + 1, x + 26, y - 25, 18, INK, 700); }
    });
  }
}
const SAMPLE = [['gatto', '#e6394a', 9], ['rana', '#2fb344', 9], ['pinguino', '#1d8fe1', 7], ['volpe', '#ff7a2d', 4]].map(([animal, color, v]) => ({ animal, color, v }));

export default {
  demo(c, t) { c.save(); c.scale(900 / 960, 900 / 960); columns(c, t % 8, v => SAMPLE.filter(p => p.v === v), p => ({ 7: 0, 4: 1 }[p.v] ?? -1), 340); c.restore(); },
  tv(root, api) {
    const play = sounds();
    let d = null, players = null, last = -1;
    const view = fullScene(root, 960, 540, (c, v) => {
      if (!d) return;
      const now = api.now(), n = d.pids.length, P = d.pids.map(id => players.get(id)); purple(c, v);
      if (d.stage === 'pick') {
        txt(c, T('Scegliete un numero da 1 a 10'), 480, 36, 36);
        P.forEach((p, i) => { if (!p) return; const gap = Math.min(146, 930 / n), w = Math.min(116, gap - 12), x = 480 + (i - (n - 1) / 2) * gap, on = d.picked.includes(p.id), y = 268 + (on ? 0 : Math.sin(now / 330 + i) * 5); btn(c, x - w / 2, y - 96, w, 168, on ? YEL : '#6b4fd0', on ? '#c28a10' : EDGE, 18); rr(c, x - w / 2 + 9, y - 86, w - 18, 148, 12, on ? '#ffe08a' : '#7d63dc'); txt(c, '?', x, y - 8, Math.min(92, w * .8), on ? '#8a5a00' : '#c9bcff', 700); drawAnimal(c, p.animal, x, y + 116, Math.min(62, gap * .6), p.color); fit(c, on ? T('Scelto') : p.name, x, y + 166, 20, gap - 6, on ? YEL : '#fff'); });
      } else {
        const t = Math.max(0, now - d.at) / 1000, step = Math.floor(t / EACH);
        if (step !== last && step > 0 && step < 11) { const k = Object.values(d.picks).filter(q => q === 11 - step).length; if (k) play(k > 1 ? 'buzz' : 'ding'); }
        last = step;
        if (t < POINTS) {
          const best = d.best[0]; txt(c, t < CROWN ? T('Chi è rimasto da solo?') : best ? T('Il numero solitario è il {0}!', d.picks[best]) : T('Nessun numero solitario!'), 480, 36, 36);
          columns(c, t, q => P.filter(p => p && d.picks[p.id] === q), p => d.best.indexOf(p.id));
        } else {
          txt(c, d.round === d.rounds ? T('Punti finali') : T('Punti dopo {0} manche', d.round), 480, 36, 36); const row = Math.min(66, 420 / n);
          P.filter(Boolean).sort((a, b) => d.points[b.id] - d.points[a.id]).forEach((p, k) => { const y = 78 + k * row, pts = d.points[p.id], w = 150 + 440 * ease((t - POINTS) / .7) * pts / 9, top = pts && pts === Math.max(...Object.values(d.points)); drawAnimal(c, p.animal, 180, y + row * .4, row * .74, p.color, top ? YEL : '#fff'); btn(c, 222, y + row * .08, w, row * .62, top ? YEL : '#6b4fd0', top ? '#c28a10' : EDGE, 14); fit(c, p.name, 236, y + row * .41, row * .34, w - 26, top ? INK : '#fff', 600, 'left'); txt(c, pts, 222 + w + 28, y + row * .41, row * .48); });
        }
      }
      rr(c, 18 - v.ox, 16, 130, 40, 20, '#35208a'); txt(c, T('Manche {0}', d.round), 83 - v.ox, 37, 19);
    });
    return { update(data, ctx) { if (d && data.picked.length > d.picked.length && data.stage === 'pick') play('confirm'); d = data; players = ctx.players; }, destroy: view.destroy };
  },
  phone(root, api) {
    const bar = timerBar(api), head = h('h2'), body = h('div', { class: 'grow' }), changed = keyed();
    root.append(bar.el, head, body);
    let d = null, timer = 0;
    const draw = () => {
      if (!d) return;
      const t = d.at ? (api.now() - d.at) / 1000 : 0, mine = d.mine, shown = d.stage === 'show' && (!mine || t > (11 - mine) * EACH + .5), end = d.stage === 'show' && t > CROWN;
      changed([d.stage, d.round, mine, shown, end, t > POINTS], () => {
        set(head, d.stage === 'pick' ? T('Il tuo numero') : T('Manche {0} di {1}', d.round, d.rounds));
        if (d.stage === 'pick') return fill(body, h('div', { class: 'numbers' }, Array.from({ length: 10 }, (_, i) => h('button', { class: mine === i + 1 ? 'accent' : '', disabled: !!mine, 'data-pick': i + 1, onclick: () => api.send({ a: 'pick', v: i + 1 }) }, i + 1))), h('p', { class: 'muted' }, mine ? T('Scelto! Non farlo vedere.') : T('Meglio non sceglierlo in due.')));
        const dup = mine && Object.values(d.picks).filter(v => v === mine).length > 1, place = d.me === undefined ? -1 : d.best.indexOf(d.me);
        if (shown && !end) api.vibrate(dup ? [60, 40, 60] : 40);
        fill(body, h('div', { class: 'mynumber' + (!shown ? '' : dup || !mine ? ' bad' : end && !place ? ' top' : ' ok') }, mine || '–'),
          h('h1', null, !mine ? T('Tempo scaduto') : !shown ? T('Vediamo…') : dup ? T("L'ha scelto anche qualcun altro!") : !end ? T('Sei da solo! Basterà?') : place === 0 ? T('Vinci la manche: +3') : place > 0 ? T('Da solo: +{0}', 3 - place) : T('Da solo, ma troppo basso')),
          t > POINTS ? h('p', { class: 'muted' }, T('Punti: {0}', d.points[d.me] ?? 0)) : null);
      });
    };
    timer = setInterval(draw, 100);
    return {
      update(data, ctx) { d = { ...data, me: ctx.you }; if (d.deadline) bar.set(d.deadline); bar.el.style.visibility = d.deadline ? 'visible' : 'hidden'; draw(); },
      destroy() { clearInterval(timer); bar.stop(); },
    };
  },
};
