// La foto di gruppo: la domanda, i voti in segreto e la foto con il più votato al centro.
import { h, set, fill, keyed } from '../dom.js';
import { avatar } from '../animals.js';
import { timerBar, drawAnimal } from './kit.js';
import { fullScene, sounds, mix, back, ease, calm, txt, fit, wrap, rr, el, poly, btn, EDGE, YEL } from './scene.js';

const person = (c, p, x, y, s, king) => { rr(c, x - s * .46, y + s * .24, s * .92, s * 1.3, s * .34, p.color); el(c, x, y + s * .36, s * .2, s * .1, 'rgba(35,20,95,.25)'); for (const q of [-1, 1]) { c.save(); c.translate(x + q * s * .44, y + s * .5); c.rotate(q * (king ? -2.5 : -.25)); rr(c, -s * .1, 0, s * .2, s * .6, s * .1, mix(p.color, '#23145f', .18)); c.restore(); } drawAnimal(c, p.animal, x, y, s * 1.15, null); if (king) { const w = s * .3, b = y - s * .4; poly(c, '#c28a10', [[x - w, b + 4], [x - w * 1.2, b - w + 4], [x - w * .5, b - w * .4 + 4], [x, b - w * 1.3 + 4], [x + w * .5, b - w * .4 + 4], [x + w * 1.2, b - w + 4], [x + w, b + 4]]); poly(c, YEL, [[x - w, b], [x - w * 1.2, b - w], [x - w * .5, b - w * .4], [x, b - w * 1.3], [x + w * .5, b - w * .4], [x + w * 1.2, b - w], [x + w, b]]); } };
const photo = (c, P, star, x, y, w, h, tilt) => { c.save(); c.translate(x, y); c.rotate(tilt); c.fillStyle = 'rgba(35,20,95,.4)'; c.fillRect(-w / 2 + 6, -h / 2 + 10, w, h); c.fillStyle = '#fffaf0'; c.fillRect(-w / 2, -h / 2, w, h); const m = w * .035, pw = w - m * 2, ph = h - m * 2 - h * .13; c.beginPath(); c.rect(-pw / 2, -h / 2 + m, pw, ph); c.clip(); c.translate(0, -h / 2 + m); const G = c.createLinearGradient(0, 0, 0, ph); G.addColorStop(0, '#7cc8f5'); G.addColorStop(.7, '#d8f2ff'); c.fillStyle = G; c.fillRect(-pw / 2, 0, pw, ph); el(c, -pw * .3, ph * .95, pw * .42, ph * .38, '#5cb87a'); el(c, pw * .3, ph, pw * .5, ph * .42, '#3f9e66'); c.strokeStyle = '#4a3a8c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-pw / 2, ph * .06); c.quadraticCurveTo(0, ph * .26, pw / 2, ph * .06); c.stroke(); for (let i = 0; i < 11; i++) { const k = (i + .5) / 11, fx = -pw / 2 + pw * k, fy = ph * (.06 + .4 * k * (1 - k)); poly(c, ['#ff6b5e', YEL, '#4fd08a', '#4db8ff'][i % 4], [[fx - pw * .022, fy], [fx + pw * .022, fy], [fx, fy + ph * .1]]); } const rest = P.map((p, i) => i).filter(i => !star.includes(i)), s = ph * .27; rest.forEach((i, k) => { const side = k % 2 ? 1 : -1, d = Math.floor(k / 2); person(c, P[i], side * (pw * (.2 + Math.min(4, star.length) * .035) + d * pw * Math.min(.135, .24 / Math.max(1, Math.ceil(rest.length / 2) - 1))), ph * (.6 + (d % 2) * .06), s); }); star.forEach((i, k) => person(c, P[i], (k - (star.length - 1) / 2) * Math.min(ph * .42, pw * .85 / star.length), ph * .5, star.length > 5 ? ph * .2 : star.length > 3 ? ph * .3 : ph * .4, true)); c.restore(); c.save(); c.translate(x, y); c.rotate(tilt); fit(c, star.length ? star.map(i => P[i].name).join(star.length > 2 ? ', ' : ' e ') : 'Nessun voto', 0, h / 2 - h * .078, h * .085, w * .9, '#35208a'); c.restore(); };
const NOBODY = { animal: 'gatto', color: '#888', name: '' };
const SAMPLE = [['gatto', '#e6394a', 'Gatto'], ['rana', '#2fb344', 'Rana'], ['pinguino', '#1d8fe1', 'Pinguino'], ['volpe', '#ff7a2d', 'Volpe'], ['panda', '#8a4fd8', 'Panda']].map(([animal, color, name]) => ({ animal, color, name }));

export default {
  demo(c, t) { const k = t % 5; photo(c, SAMPLE, [Math.floor(t / 5) % 5], 450, 205, 500, 370, -.035 + (1 - ease(k / .5)) * .2); if (k < .25 && !calm) { c.globalAlpha = 1 - k / .25; c.fillStyle = '#fff'; c.fillRect(0, 0, 900, 420); c.globalAlpha = 1; } },
  tv(root, api) {
    const play = sounds();
    let d = null, players = null, asked = 0, round = 0;
    const view = fullScene(root, 960, 540, (c, v) => {
      if (!d) return;
      const now = api.now(), n = d.pids.length, P = d.pids.map(id => players.get(id) || NOBODY); c.fillStyle = '#5636b8'; c.fillRect(-v.ox - 1, -v.oy - 1, 962 + v.ox * 2, 542 + v.oy * 2);
      if (d.stage === 'vote') {
        rr(c, 18 - v.ox, 16, 150, 40, 20, '#35208a'); txt(c, `Domanda ${d.round} di ${d.rounds}`, 93 - v.ox, 37, 18);
        c.save(); const k = back((performance.now() - asked) / 500); c.translate(480, 196); c.scale(k, k); btn(c, -350, -90, 700, 180, '#fffaf0', EDGE, 34); wrap(c, d.question, 0, 2, 42, 630, '#35208a', 700); c.restore();
        P.forEach((p, i) => { const gap = Math.min(140, 930 / n), x = 480 + (i - (n - 1) / 2) * gap, on = d.voted.includes(d.pids[i]); drawAnimal(c, p.animal, x, 384 + (on ? 0 : Math.sin(now / 330 + i) * 5), Math.min(76, gap * .74), p.color, on ? YEL : '#fff'); fit(c, on ? 'Ha votato' : p.name, x, 446, 20, gap - 8, on ? YEL : '#fff'); });
        return;
      }
      const t = (now - d.at) / 1000, star = d.stars.map(id => d.pids.indexOf(id)), votes = id => d.pids.filter(q => d.votes[q] === id), row = Math.min(58, 370 / n);
      wrap(c, d.question, 480, 34, 28, 900); photo(c, P, star, 330, 286, 520, 400, -.035 + (1 - ease(t / .5)) * .2);
      rr(c, 626, 74, 316, 424, 24, '#35208a'); txt(c, 'I voti', 784, 98, 22);
      [...d.pids].sort((a, b) => votes(b).length - votes(a).length).forEach((id, k) => { if (t < .8 + k * .12) return; const p = players.get(id) || NOBODY, y = 118 + (k + .5) * row, on = d.stars.includes(id), list = votes(id), gap = Math.min(25, 116 / Math.max(1, list.length - 1)); drawAnimal(c, p.animal, 656, y, row * .66, p.color, on ? YEL : '#fff'); fit(c, p.name, 684, y + 1, 18, 104, on ? YEL : '#fff', 600, 'left'); list.forEach((q, m) => { const f = players.get(q) || NOBODY; drawAnimal(c, f.animal, 808 + m * gap, y, Math.min(26, row * .6), f.color); }); });
      if (t < .3 && !calm) { c.globalAlpha = Math.max(0, 1 - t / .3); c.fillStyle = '#fff'; c.fillRect(-v.ox, -v.oy, 960 + v.ox * 2, 540 + v.oy * 2); c.globalAlpha = 1; }
    });
    return {
      update(data, ctx) { if (data.round !== round) { round = data.round; asked = performance.now(); } if (d && data.stage === 'show' && d.stage === 'vote') play('shutter'); else if (d && data.voted.length > d.voted.length) play('confirm'); d = data; players = ctx.players; },
      destroy: view.destroy,
    };
  },
  phone(root, api) {
    const bar = timerBar(api), head = h('h2'), body = h('div', { class: 'grow' }), changed = keyed();
    root.append(bar.el, head, body);
    return {
      update(d, { you, players }) {
        if (d.deadline) bar.set(d.deadline);
        bar.el.style.visibility = d.deadline ? 'visible' : 'hidden';
        changed([d.stage, d.round, d.mine, d.pids, d.stars], () => {
          set(head, d.question);
          if (d.stage === 'vote') return fill(body, h('div', { class: 'faces' + (d.pids.length > 6 ? ' many' : '') }, d.pids.map(id => { const p = players.get(id); return p && h('button', { class: d.mine === id ? 'accent' : '', disabled: !!d.mine, 'data-vote': id, onclick: () => api.send({ a: 'vote', pid: id }) }, avatar(p.animal, p.color, d.pids.length > 6 ? 40 : 54), h('span', null, id === you ? 'Io' : p.name)); })), h('p', { class: 'muted' }, d.mine ? 'Votato! Aspettiamo gli altri.' : 'Chi voteranno tutti?'));
          const star = d.stars.includes(you), p = players.get(star ? you : d.mine); api.vibrate(star ? [60, 40, 120] : 40);
          fill(body, p && avatar(p.animal, p.color, 130), h('h1', null, star ? 'Sei al centro della foto!' : d.gain ? 'Hai votato come il gruppo!' : d.mine ? 'Il gruppo ha scelto un altro' : 'Non hai votato'), h('div', { class: 'huge' }, `+${d.gain}`));
        });
      },
      destroy: () => bar.stop(),
    };
  },
};
