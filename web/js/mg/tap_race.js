import { h, set } from '../dom.js';
import { FONT } from '../dom.js';
import { timerBar, pad, drawIcon, drawAnimal, DEMO, label, box, finger } from './kit.js';

function lane(c, x, y, w, progress, animal, color, name, size) {
  c.fillStyle = 'rgba(35,20,95,.5)'; c.beginPath(); c.roundRect(x, y - size * .5, w, size, size / 2); c.fill();
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y - size * .5, size * 1.2 + (w - size * 1.2) * progress, size, size / 2); c.fill();
  drawAnimal(c, animal, x + size * .6 + (w - size * 1.2) * progress, y - Math.abs(Math.sin(progress * 60)) * size * .15, size, color);
  if (name) { c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = `600 ${Math.min(36, size * .5)}px ${FONT}`; c.fillStyle = '#fff'; c.fillText(name, x - 16, y); }
}

export default {
  demo(c, t, w, h_) {
    DEMO.forEach(([animal, color], i) => lane(c, 40, 60 + i * 75, 640, (t * (.11 + i * .012)) % 1, animal, color, '', 62));
    box(c, 720, 140, 140, 140, '#ff6b5e', 70); finger(c, 790, 220, t * 8 % 1 < .5);
    drawIcon(c, 'flag', 700, 60, 70);
  },
  tv(root) {
    const canvas = h('canvas', { width: 1800, height: 880 });
    root.append(canvas);
    const c = canvas.getContext('2d');
    return {
      update(d, { players }) {
        c.clearRect(0, 0, 1800, 880);
        const ids = Object.keys(d.taps).map(Number), size = Math.min(110, 850 / ids.length - 8);
        ids.forEach((id, i) => {
          const p = players.get(id);
          if (p) lane(c, 320, 20 + (i + .5) * (850 / ids.length), 1380, Math.min(1, d.taps[id] / d.goal), p.animal, p.color, p.name, size);
        });
        drawIcon(c, 'flag', 1752, 440, 90);
      },
      destroy() {},
    };
  },
  phone(root, api) {
    const bar = timerBar(api), count = h('div', { class: 'huge' }, '0');
    const button = pad('TAP!', () => { api.send({ a: 'tap' }); api.vibrate(8); });
    root.append(bar.el, count, button);
    return {
      update(d) {
        bar.set(d.deadline);
        set(count, `${d.taps} / ${d.goal}`);
        button.disabled = d.taps >= d.goal;
        if (d.taps >= d.goal) set(button, 'Arrivato!');
      },
      destroy: () => bar.stop(),
    };
  },
};
