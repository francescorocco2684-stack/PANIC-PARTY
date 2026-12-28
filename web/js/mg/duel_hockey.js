import { T } from '../i18n.js';
import { h, set } from '../dom.js';
import { drawAnimal, label, finger } from './kit.js';

const COLORS = ['#ff6b5e', '#4db8ff'], DARK = ['#b53a30', '#1f7abb'];
// campo in orizzontale di altezza `k`, lungo `length`
function rink(c, k, [length, goal, , big]) {
  const W = length * k;
  c.fillStyle = '#dff3fb'; c.beginPath(); c.roundRect(0, 0, W, k, k * .08); c.fill();
  c.strokeStyle = '#ff9a8f'; c.lineWidth = k * .012; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, k); c.stroke();
  c.strokeStyle = '#8cc8e6'; c.beginPath(); c.arc(W / 2, k / 2, k * .16, 0, 7); c.stroke();
  for (const [x, i] of [[0, 0], [W, 1]]) { c.fillStyle = COLORS[i]; c.fillRect(i ? x - k * .022 : 0, (.5 - goal / 2) * k, k * .022, goal * k); c.strokeStyle = COLORS[i]; c.globalAlpha = .45; c.beginPath(); c.arc(x, k / 2, goal * k * .62, i ? Math.PI / 2 : -Math.PI / 2, i ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); c.globalAlpha = 1; }
}
const puck = (c, x, y, r) => { c.fillStyle = 'rgba(11,47,66,.25)'; c.beginPath(); c.arc(x + r * .12, y + r * .2, r, 0, 7); c.fill(); c.fillStyle = '#1d2433'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#46526b'; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.fill(); };
const mallet = (c, x, y, r, i) => { c.fillStyle = 'rgba(11,47,66,.25)'; c.beginPath(); c.arc(x + r * .1, y + r * .18, r, 0, 7); c.fill(); for (const [k, color] of [[1, DARK[i]], [.86, COLORS[i]], [.46, DARK[i]], [.38, '#fff']]) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fill(); } };

// dove sarà il disco adesso: lo stato è vecchio di un attimo
function ahead(d, now) {
  const [x, y, vx, vy, at] = d.puck, [L, goal, r] = d.field;
  if (d.stage !== 'play') return [x, y];
  const t = Math.max(0, Math.min(.12, (now - at) / 1000));
  let px = x + vx * t, py = y + vy * t;
  if (py < r) py = 2 * r - py; if (py > 1 - r) py = 2 * (1 - r) - py;
  if (Math.abs(py - .5) > goal / 2) { if (px < r) px = 2 * r - px; if (px > L - r) px = 2 * (L - r) - px; }
  return [px, py];
}

const FIELD = [1.6, .48, .05, .085];
export default {
  demo(c, t) {
    c.save(); c.translate(170, 35); rink(c, 350, FIELD);
    const k = Math.abs(t * .55 % 2 - 1), y = .5 + Math.sin(t * 2.3) * .2, a = .22 + (k < .12 ? .1 : 0), b = 1.38 - (k > .88 ? .1 : 0);
    mallet(c, a * 350, (.5 + Math.sin(t * 2.3) * .18) * 350, 30, 0); mallet(c, b * 350, (.5 + Math.sin(t * 2.3 + .2) * .18) * 350, 30, 1); puck(c, (.36 + k * .88) * 350, y * 350, 18); c.restore();
    finger(c, 170 + a * 350 + 6, 35 + (.5 + Math.sin(t * 2.3) * .18) * 350 + 30, true);
  },
  tv(root, api) {
    const K = 850, W = 1360, canvas = h('canvas', { width: W + 440, height: K }), c = canvas.getContext('2d');
    root.append(canvas);
    let d = null, players = null, raf = 0; const shown = {};
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!d) return;
      c.clearRect(0, 0, W + 440, K); c.save(); c.translate(220, 0); rink(c, K, d.field);
      d.pids.forEach((id, i) => {
        label(c, String(d.score[id]), W / 2 + (i ? 1 : -1) * 150, 110, 150, 'rgba(29,75,104,.35)');
        const m = d.mallet[id], s = shown[id] ||= [...m]; s[0] += (m[0] - s[0]) * .5; s[1] += (m[1] - s[1]) * .5; mallet(c, s[0] * K, s[1] * K, d.field[3] * K, i);
      });
      const [x, y] = ahead(d, api.now()); if (d.stage === 'play') puck(c, x * K, y * K, d.field[2] * K);
      c.restore();
      d.pids.forEach((id, i) => { const p = players.get(id); if (p) { drawAnimal(c, p.animal, i ? W + 330 : 110, K / 2 - 30, 150, p.color); label(c, p.name, i ? W + 330 : 110, K / 2 + 80, 36); } });
      const p = players.get(d.scorer); if (d.stage === 'goal' && p) label(c, T('Gol di {0}!', p.name), W / 2 + 220, K / 2, 90, '#d8343f'); else if (d.golden) label(c, T("Gol d'oro: chi segna vince"), W / 2 + 220, K - 50, 44, '#1d4b68');
    };
    frame();
    return { update(data, ctx) { d = data; players = ctx.players; }, destroy() { cancelAnimationFrame(raf); } };
  },
  // in verticale, con la propria porta in basso
  phone(root, api) {
    const head = h('h2'), area = h('div', { class: 'grow', style: 'touch-action:none' }), canvas = h('canvas', { class: 'fit' }), c = canvas.getContext('2d');
    area.append(canvas); root.append(head, area);
    let d = null, you = null, raf = 0, mine = null, sent = 0, K = 0, foe = null, score = '', last = '';
    const size = () => { const k = Math.min(area.clientWidth, area.clientHeight / 1.6); if (Math.abs(k - K) < 1 || k < 50) return; K = k; canvas.width = K * 2; canvas.height = K * 3.2; canvas.style.width = K + 'px'; canvas.style.height = K * 1.6 + 'px'; };
    const flush = () => { const now = mine && mine.map(v => +v.toFixed(3)); if (!now || String(now) === last) return; last = String(now); sent = performance.now(); api.send({ a: 'move', x: now[0], y: now[1] }); };
    const move = e => {
      if (!d || !K) return;
      e.preventDefault();
      const b = canvas.getBoundingClientRect(), [L, , , r] = d.field, me = d.pids.indexOf(you), up = (e.clientX - b.left) / b.width, down = (e.clientY - b.top) / b.height * L;
      // il dito copre la manopola: la si tiene un po' più avanti
      const far = Math.max(r, Math.min(L / 2 - r, L - down + .06)), side = Math.max(r, Math.min(1 - r, up));
      mine = me ? [L - far, 1 - side] : [far, side];
      if (performance.now() - sent > 30) flush();
    };
    area.addEventListener('pointerdown', move); area.addEventListener('pointermove', move);
    const frame = () => {
      raf = requestAnimationFrame(frame); size();
      if (!d || !K) return;
      if (performance.now() - sent > 30) flush();
      const [L, , r, big] = d.field, me = d.pids.indexOf(you), other = d.pids[1 - me], m = d.mallet[other];
      foe ||= [...m]; foe[0] += (m[0] - foe[0]) * .5; foe[1] += (m[1] - foe[1]) * .5;
      // il campo ruota: la mia porta (x = 0 per il primo, x = L per il secondo) va in basso
      c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, K, K * L); c.save();
      if (me) { c.translate(K, 0); c.rotate(Math.PI / 2); } else { c.translate(0, L * K); c.rotate(-Math.PI / 2); }
      rink(c, K, d.field); mallet(c, foe[0] * K, foe[1] * K, big * K, 1 - me);
      const own = mine || d.mallet[you]; mallet(c, own[0] * K, own[1] * K, big * K, me);
      const [x, y] = ahead(d, api.now()); if (d.stage === 'play') puck(c, x * K, y * K, r * K);
      c.restore();
      if (d.stage === 'goal') label(c, d.scorer === you ? T('Gol!') : T('Gol subito'), K / 2, K * .6, 48, d.scorer === you ? '#23895a' : '#d8343f'); else if (d.golden) label(c, T("Gol d'oro!"), K / 2, K * .8, 30, '#1d4b68');
    };
    frame();
    return {
      update(data, ctx) {
        d = data; you = ctx.you;
        const other = d.pids.find(p => p !== you), now = T('Tu {0} – {1} {2}', d.score[you], d.score[other], ctx.players.get(other)?.name || '');
        if (score && now !== score) api.vibrate(60);
        score = now; set(head, now);
      },
      destroy() { cancelAnimationFrame(raf); },
    };
  },
};
