import { T } from '../i18n.js';
import { h, set, FONT } from '../dom.js';
import { drawAnimal, label, box, finger } from './kit.js';

// posizione della pallina all'istante `now`, dall'ultimo colpo comunicato dal server
export function ballAt(d, now) {
  const [x, y, vx, vy, at] = d.ball, [length, plane, , r] = d.field;
  const t = Math.max(0, now - at) / 1000, span = 1 - 2 * r;
  const k = (((y - r + vy * t) % (2 * span)) + 2 * span) % (2 * span);
  let px = x + vx * t;
  if (d.stage === 'play') px = Math.max(plane, Math.min(length - plane, px));   // aspetta il verdetto del server
  return [px, r + (k <= span ? k : 2 * span - k)];
}

const COLORS = ['#ff8a7d', '#6cc4ff'];
function court(c, W, H) {
  c.fillStyle = '#23145f'; c.beginPath(); c.roundRect(0, 0, W, H, 28); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 6;
}

export default {
  demo(c, t) {
    c.save(); c.translate(150, 40); court(c, 600, 340);
    c.setLineDash([16, 16]); c.beginPath(); c.moveTo(300, 10); c.lineTo(300, 330); c.stroke(); c.setLineDash([]);
    const k = Math.abs(t * .6 % 2 - 1), y = 170 + Math.sin(t * 2.1) * 110;
    c.fillStyle = COLORS[0]; c.beginPath(); c.roundRect(24, 170 + Math.sin(t * 2.1) * 90 - 50, 20, 100, 10); c.fill();
    c.fillStyle = COLORS[1]; c.beginPath(); c.roundRect(556, 170 + Math.sin(t * 2.1 + .3) * 90 - 50, 20, 100, 10); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(56 + k * 488, y, 16, 0, 7); c.fill(); c.restore();
  },
  tv(root, api) {
    const W = 1360, H = 850;
    const canvas = h('canvas', { width: W + 440, height: H });
    root.append(canvas);
    const c = canvas.getContext('2d');
    let d = null, players = null, raf = 0;
    const shown = {};
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!d) return;
      const k = H, [, plane, paddle, r] = d.field;
      c.clearRect(0, 0, W + 440, H); c.save(); c.translate(220, 0); court(c, W, H);
      c.setLineDash([26, 26]); c.beginPath(); c.moveTo(W / 2, 20); c.lineTo(W / 2, H - 20); c.stroke(); c.setLineDash([]);
      d.pids.forEach((id, i) => {
        label(c, String(d.score[id]), W / 2 + (i ? 1 : -1) * 150, 110, 150, 'rgba(255,255,255,.4)');
        shown[id] = (shown[id] ?? d.paddle[id]) + (d.paddle[id] - (shown[id] ?? d.paddle[id])) * .35;
        const x = i ? W - plane * k : plane * k;
        c.fillStyle = COLORS[i]; c.beginPath(); c.roundRect(i ? x : x - 26, (shown[id] - paddle / 2) * k, 26, paddle * k, 13); c.fill();
      });
      const [x, y] = ballAt(d, api.now());
      if (x > -.1 && x < d.field[0] + .1) { c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(x * k, y * k, r * k, 0, 7); c.fill(); }
      c.restore();
      d.pids.forEach((id, i) => { const p = players.get(id); if (p) { drawAnimal(c, p.animal, i ? W + 330 : 110, H / 2 - 30, 150, p.color); label(c, p.name, i ? W + 330 : 110, H / 2 + 80, 36); } });
      if (d.stage === 'goal') { const p = players.get(d.scorer); if (p) label(c, T('Punto a {0}!', p.name), W / 2 + 220, H / 2, 90, '#ffc93c'); }
    };
    frame();
    return { update(data, ctx) { d = data; players = ctx.players; }, destroy() { cancelAnimationFrame(raf); } };
  },
  // il telefono ha il campo in verticale, con la propria racchetta in basso
  phone(root, api) {
    const head = h('h2'), area = h('div', { class: 'grow', style: 'touch-action:none' }), canvas = h('canvas', { class: 'fit' });
    area.append(canvas); root.append(head, area);
    const c = canvas.getContext('2d');
    let d = null, you = null, raf = 0, mine = null, sent = 0, W = 0, H = 0, foe = null, score = '';
    const size = () => {
      const k = Math.min(area.clientWidth, area.clientHeight / 1.6);
      if (Math.abs(k - W) < 1 || k < 50) return;
      W = k; H = k * 1.6;
      canvas.width = W * 2; canvas.height = H * 2; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      c.setTransform(2, 0, 0, 2, 0, 0);
    };
    const move = e => {
      if (!d) return;
      e.preventDefault();
      const b = canvas.getBoundingClientRect(), half = d.field[2] / 2;
      mine = Math.max(half, Math.min(1 - half, (e.clientX - b.left) / b.width));
      if (performance.now() - sent > 32) flush();
    };
    let last = null;
    const flush = () => { sent = performance.now(); if (mine !== null && mine !== last) { last = mine; api.send({ a: 'move', y: +mine.toFixed(3) }); } };
    area.addEventListener('pointerdown', move); area.addEventListener('pointermove', move);
    const frame = () => {
      raf = requestAnimationFrame(frame);
      size();
      if (!d || !W) return;
      if (performance.now() - sent > 32) flush();
      const [length, plane, paddle, r] = d.field, me = d.pids.indexOf(you), other = d.pids[1 - me];
      const Y = x => (me ? x : length - x) * W;
      court(c, W, H); c.setLineDash([10, 10]); c.beginPath(); c.moveTo(12, H / 2); c.lineTo(W - 12, H / 2); c.stroke(); c.setLineDash([]);
      foe = (foe ?? d.paddle[other]) + (d.paddle[other] - (foe ?? d.paddle[other])) * .4;
      const bar = (x, y, color) => { c.fillStyle = color; c.beginPath(); c.roundRect((x - paddle / 2) * W, y, paddle * W, 13, 7); c.fill(); };
      bar(foe, plane * W - 13, COLORS[1 - me]); bar(mine ?? d.paddle[you], H - plane * W, COLORS[me]);
      const [x, y] = ballAt(d, api.now());
      c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(y * W, Y(x), r * W, 0, 7); c.fill();
      if (d.stage === 'goal') label(c, d.scorer === you ? T('Punto!') : T('Punto suo'), W / 2, H * .4, 44, d.scorer === you ? '#8df0b8' : '#ffb3ab');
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
