// Il ghiaccio sullo schermo di chi è congelato: cresce dai bordi, appanna fino al centro e poi
// si ritira in una cornice sottile, che resta finché il turno saltato non lo scioglie.
import { h } from '../dom.js';

// `edge`: a che distanza dal centro comincia il ghiaccio, in % (100 = metà dei lati, 141 = gli angoli)
const NONE = 145, FULL = -50, FRAME = 82;
const ease = k => k * (1.4 - .4 * k);

// Schegge attaccate ai bordi e rami di brina che corrono verso il centro.
function paint(c, w, hh) {
  const rnd = (a, b) => a + Math.random() * (b - a), size = Math.min(w, hh), cx = w / 2, cy = hh / 2;
  const border = () => {
    const p = Math.random() * 2 * (w + hh);
    return p < w ? [p, 0] : p < w + hh ? [w, p - w] : p < 2 * w + hh ? [p - w - hh, hh] : [0, p - 2 * w - hh];
  };
  c.lineCap = 'round';
  const branch = (x, y, angle, length, width) => {
    const steps = 5;
    for (let i = 0; i < steps; i++) {
      const nx = x + Math.cos(angle) * length / steps, ny = y + Math.sin(angle) * length / steps;
      c.lineWidth = Math.max(1, width * (1 - i / steps)); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
      x = nx; y = ny; angle += rnd(-.12, .12);
      if (length > size * .07) for (const side of [-1, 1]) branch(x, y, angle + side * 1.05, length * .32 * (1 - i / steps), width * .6);
    }
  };
  c.strokeStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 26; i++) {
    const [x, y] = border();
    branch(x, y, Math.atan2(cy - y, cx - x) + rnd(-.35, .35), Math.hypot(cx - x, cy - y) * rnd(.5, .95), size * .009);
  }
  const colors = ['#dff7ff', '#9be3f5', '#7ad6ef', '#58c7e8', '#f4fdff'];
  for (let i = 0; i < 90; i++) {
    const [x, y] = border(), angle = Math.atan2(cy - y, cx - x) + rnd(-.5, .5), length = size * rnd(.05, .2), half = size * rnd(.02, .06);
    const tip = [x + Math.cos(angle) * length, y + Math.sin(angle) * length], sx = -Math.sin(angle) * half, sy = Math.cos(angle) * half;
    c.globalAlpha = rnd(.45, .85);
    // due facce, una più chiara dell'altra, come il cubetto dell'icona
    [[sx, sy, i], [-sx, -sy, i + 2]].forEach(([a, b, n]) => {
      c.fillStyle = colors[n % colors.length];
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + a, y + b); c.lineTo(...tip); c.fill();
    });
  }
  c.globalAlpha = 1;
}

export function createFrost({ later, speed, vibrate }) {
  let el = null, edge = NONE, frozen = false, shown = true, waiting = 0, run = 0, generation = 0;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function build() {
    const canvas = h('canvas', { class: 'crystals' }), pixel = document.body.dataset.theme === 'pixel';
    const k = pixel ? 1 / 7 : Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.ceil(innerWidth * k); canvas.height = Math.ceil(innerHeight * k);
    canvas.classList.toggle('blocky', pixel);
    paint(canvas.getContext('2d'), canvas.width, canvas.height);
    el = h('div', { class: shown ? 'frost' : 'frost away' }, h('i', { class: 'mist' }), h('i', { class: 'haze' }), canvas);
    document.body.append(el);
  }
  function set(value) {
    edge = value;
    if (edge >= NONE) { el?.remove(); el = null; return; }
    if (!el) build();
    el.style.setProperty('--edge-at', edge + '%');
    el.classList.toggle('resting', edge === FRAME);      // ferma: niente sfocatura, si legge tutto
  }
  // passi: [arrivo, durata, attesa dopo]
  async function play(steps) {
    const id = ++run;
    for (const [to, seconds, hold] of steps) {
      const from = edge, start = performance.now(), dur = still() ? 0 : seconds;
      for (;;) {
        const k = dur ? Math.min(1, (performance.now() - start) / 1000 * speed() / dur) : 1;
        set(k === 1 ? to : from + (to - from) * ease(k));
        if (k === 1) break;
        await new Promise(requestAnimationFrame);
        if (id !== run) return;
      }
      await new Promise(done => setTimeout(done, hold * 1000 / speed()));
      if (id !== run) return;
    }
    if (edge === FRAME && !frozen && !waiting) play([[NONE, .8, 0]]);
  }
  const at = (time, fn) => { waiting++; const mine = generation; later(time, () => { if (mine === generation) { waiting--; fn(); } }); };

  return {
    // colpito dal Ghiaccio
    hit(time) { at(time, () => { vibrate([60, 40, 60, 40, 200]); play([[FULL, 3.2, 1], [FRAME, .9, 0]]); }); },
    // salta il turno: un'ultima gelata e si scioglie
    skip(time) { at(time, () => { vibrate(120); play([[FULL, .6, .5], [NONE, .8, 0]]); }); },
    // a ogni stato: `on` = congelato, `show` = non sta giocando a un minigioco o a un duello
    update(on, show) {
      const before = frozen;
      frozen = on; shown = show;
      if (!waiting && on !== before && !(on ? edge < NONE : edge !== FRAME)) play([[on ? FRAME : NONE, .8, 0]]);
      el?.classList.toggle('away', !show);
    },
    clear() { run++; generation++; waiting = 0; frozen = false; set(NONE); },
  };
}
