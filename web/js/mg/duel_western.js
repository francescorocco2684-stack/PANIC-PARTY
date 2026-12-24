import { h, set, fill } from '../dom.js';
import { drawAnimal, label, finger, chip } from './kit.js';
import { cactus } from '../scenery.js';

const SAND = '#e9a55a';
function street(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6b2a18'); g.addColorStop(.62, '#e58a4a'); c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, W, H, 36); c.fill();
  c.save(); c.clip(); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(W / 2, H * .56, H * .2, 0, 7); c.fill();
  c.fillStyle = SAND; c.fillRect(0, H * .62, W, H); cactus(c, W * .3, H * .57, H / 480); cactus(c, W * .72, H * .59, H / 620); c.restore();
}
const hat = (c, x, y, s) => { c.fillStyle = '#5b3216'; c.beginPath(); c.ellipse(x, y, s * .62, s * .13, 0, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - s * .3, y - s * .36, s * .6, s * .38, [s * .16, s * .16, 0, 0]); c.fill(); c.fillStyle = '#d8343f'; c.fillRect(x - s * .3, y - s * .1, s * .6, s * .08); };
const shot = (c, x, y, s, side) => { c.fillStyle = '#ffc93c'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = s * (i % 2 ? .16 : .36); c.lineTo(x + side * s * .8 + Math.cos(a) * d, y + Math.sin(a) * d); } c.fill(); };

export default {
  demo(c, t) {
    street(c, 900, 420); const k = t % 5, word = k > 1 && k < 1.8 ? 'FUMO!' : k > 3 ? 'FUOCO!' : '';
    for (const [x, a, color, side] of [[170, 'gatto', '#e6394a', 1], [730, 'rana', '#2fb344', -1]]) { drawAnimal(c, a, x, 270, 130, color); hat(c, x, 212, 130); if (side > 0 && k > 3.35 && k < 3.8) shot(c, x, 270, 130, side); }
    if (word) label(c, word, 450, 110, 90, '#fff'); if (k > 3) finger(c, 450, 300, k > 3.35 && k < 3.8);
  },
  tv(root) {
    const W = 1500, H = 780, canvas = h('canvas', { width: W, height: H }), c = canvas.getContext('2d'), chips = h('div', { class: 'chips' });
    root.append(canvas, chips);
    let d = null, players = null, raf = 0, shownAt = 0;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      if (!d) return;
      street(c, W, H);
      d.pids.forEach((id, i) => {
        const p = players.get(id), side = i ? -1 : 1, x = W / 2 - side * 520, lost = d.stage === 'show' && d.roundWinner && d.roundWinner !== id, k = Math.min(1, (now - shownAt) / 450);
        if (!p) return;
        c.save(); c.translate(x, H * .62); if (lost) { c.translate(-side * 60 * k, 60 * k); c.rotate(-side * 1.3 * k); }
        drawAnimal(c, p.animal, 0, 0, 230, p.color); hat(c, 0, lost ? -105 - 150 * Math.sin(k * 2.6) : -105, 230); c.restore();
        if (d.stage === 'show' && d.roundWinner === id && !d.early && now - shownAt < 420) shot(c, x, H * .62, 230, side);
        label(c, String(d.score[id]), x, 90, 100, '#fff');
      });
      if (d.word) label(c, d.word, W / 2, 230, 170, '#fff');
    };
    raf = requestAnimationFrame(frame);
    return {
      update(data, ctx) {
        if (data.stage === 'show' && d?.stage !== 'show') shownAt = performance.now();
        d = data; players = ctx.players;
        fill(chips, d.pids.map(id => { const p = players.get(id); return p && chip(p, p.name + (d.early === id ? ' – troppo presto!' : d.times[id] ? ` – ${d.times[id]} ms` : ''), d.early === id ? 'out' : d.roundWinner === id ? 'done' : ''); }));
      },
      destroy() { cancelAnimationFrame(raf); },
    };
  },
  phone(root, api) {
    const head = h('h2'), button = h('button', { class: 'pad gun', onpointerdown: e => { e.preventDefault(); press(); } }), note = h('p');
    root.append(head, button, note);
    let d = null, round = 0, fired = false, fireAt = 0;
    function press() {
      if (!d || fired || d.stage === 'show') return;
      fired = true; api.vibrate(40);
      api.send(fireAt ? { a: 'press', r: d.round, ms: Math.round((performance.now() - fireAt) * api.speed()) } : { a: 'press', r: d.round, early: true });
      button.classList.add('fired');
    }
    return {
      update(data, { you, players }) {
        d = data;
        if (d.round !== round) { round = d.round; fired = false; fireAt = 0; button.className = 'pad gun'; }
        const other = d.pids.find(p => p !== you);
        set(head, `Tu ${d.score[you]} – ${d.score[other]} ${players.get(other)?.name || ''}`);
        if (d.stage === 'fire' && !fireAt && !fired) { fireAt = performance.now(); requestAnimationFrame(() => { fireAt = performance.now(); }); }
        const won = d.roundWinner === you;
        button.classList.toggle('won', d.stage === 'show' && won); button.classList.toggle('lost', d.stage === 'show' && !!d.roundWinner && !won);
        // la parola vera e quelle finte hanno lo stesso aspetto: bisogna leggere
        set(button, d.stage === 'show' ? (d.early === you ? 'Troppo presto!' : d.early ? 'Ha sparato prima!' : won ? 'Colpito!' : d.roundWinner ? 'Più lento…' : 'Nessuno') : fired ? '…' : d.word || '');
        set(note, d.stage === 'show' ? (d.times[you] ? `${d.times[you]} ms` : '') : 'Tocca solo quando leggi “FUOCO!”');
      },
      destroy() {},
    };
  },
};
