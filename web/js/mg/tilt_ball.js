import { T } from '../i18n.js';
import { h, set, fill, keyed } from '../dom.js';
import { INK, drawIcon, timerBar, chip, label, box, finger, drawAnimal } from './kit.js';
import { roll, glide } from './ball.js';

// lato del joystick: più piccolo sui telefoni bassi, così non copre il labirinto
// (dvh conta anche la barra del browser; chi non lo conosce usa vh)
const SIDE = 'clamp(104px, 23vh, 150px)';

// `walls`: per ogni casella i bit N=1, E=2, S=4, O=8
function drawMaze(c, cols, rows, walls, x0, y0, k) {
  c.fillStyle = '#fbf3de'; c.fillRect(x0, y0, cols * k, rows * k);
  c.fillStyle = '#4fd08a'; c.fillRect(x0 + (cols - 1) * k, y0 + (rows - 1) * k, k, k);
  drawIcon(c, 'flag', x0 + (cols - .5) * k, y0 + (rows - .5) * k, k * .7);
  c.strokeStyle = INK; c.lineWidth = Math.max(2, k * .09); c.lineCap = 'round';
  c.beginPath();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const w = walls[y * cols + x], px = x0 + x * k, py = y0 + y * k;
    if (w & 1) { c.moveTo(px, py); c.lineTo(px + k, py); }
    if (w & 2) { c.moveTo(px + k, py); c.lineTo(px + k, py + k); }
    if (w & 4) { c.moveTo(px, py + k); c.lineTo(px + k, py + k); }
    if (w & 8) { c.moveTo(px, py); c.lineTo(px, py + k); }
  }
  c.stroke();
}

export default {
  demo(c, t) {
    const walls = [9, 1, 5, 3, 8, 6, 9, 2, 12, 5, 6, 14];
    drawMaze(c, 4, 3, walls, 250, 40, 100);
    const path = [[.5, .5], [1.5, .5], [2.5, .5], [3.5, .5], [3.5, 1.5], [3.5, 2.5]];
    const f = (t * 1.3) % 6, i = Math.min(4, Math.floor(f)), k = Math.min(1, f - i);
    const x = path[i][0] + (path[i + 1][0] - path[i][0]) * k, y = path[i][1] + (path[i + 1][1] - path[i][1]) * k;
    drawAnimal(c, 'gatto', 250 + x * 100, 40 + y * 100, 60, '#e6394a');
    // il joystick segue la direzione della pallina
    const dx = (path[i + 1][0] - path[i][0]) * 45, dy = (path[i + 1][1] - path[i][1]) * 45;
    c.fillStyle = INK; c.beginPath(); c.arc(780, 200, 88, 0, 7); c.fill();
    c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(780 + dx, 200 + dy, 38, 0, 7); c.fill();
    finger(c, 780 + dx, 215 + dy, true);
  },
  tv(root) {
    const canvas = h('canvas', { width: 700, height: 890 });
    const list = h('div', { style: 'display:flex;flex-direction:column;gap:10px;width:900px' });
    root.append(h('div', { style: 'display:flex;gap:60px;align-items:center' }, canvas, list));
    const c = canvas.getContext('2d');
    return {
      update(d, { players }) {
        const k = Math.min(672 / d.cols, 864 / d.rows);
        c.clearRect(0, 0, 700, 890);
        drawMaze(c, d.cols, d.rows, d.maze, 14, 13, k);
        for (const id of d.pids) {
          const p = players.get(id), b = d.balls[id];
          if (p && b) drawAnimal(c, p.animal, 14 + b[0] * k, 13 + b[1] * k, k * .85, p.color);
        }
        fill(list, d.pids.map(id => {
          const p = players.get(id);
          if (!p) return null;
          const done = d.finished[id] !== undefined;
          return h('div', { style: 'display:flex;align-items:center;gap:16px;font-size:28px;font-weight:bold' },
            h('span', { style: 'width:190px;overflow:hidden;white-space:nowrap' }, p.name),
            h('div', { style: 'flex:1;height:34px;background:#35208a;border-radius:17px;overflow:hidden' },
              h('div', { style: `height:100%;width:${d.progress[id] * 100}%;background:${p.color}` })),
            h('span', { style: 'width:150px;text-align:right' }, done ? `${d.finished[id]} s` : `${Math.round(d.progress[id] * 100)}%`));
        }));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    const bar = timerBar(api), head = h('p');
    const canvas = h('canvas', { width: 980, height: 1260, class: 'fit', style: ['vh', 'dvh'].map(u => `max-height:min(62${u}, calc(100${u} - 120px - ${SIDE}))`).join(';') });
    const knob = h('div', { style: 'position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px;border-radius:50%;background:#ffc93c;box-shadow:0 5px 0 #c28a10;pointer-events:none' });
    const stick = h('div', { class: 'stick', style: `position:relative;width:${SIDE};height:${SIDE};border-radius:50%;background:#35208a;touch-action:none;flex:none` }, knob);
    let touch = null, raf = 0, d = null, me = null, shown = null, sent = '0,0', at = 0, before = 0, drawn = '';
    const back = h('canvas', { width: 980, height: 1260 });      // il labirinto si disegna una volta sola
    root.append(bar.el, head, canvas, h('div', { class: 'grow' }, stick));
    const c = canvas.getContext('2d');

    function move(e) {
      const r = stick.getBoundingClientRect();
      let x = (e.clientX - r.left - r.width / 2) / (r.width * .4), y = (e.clientY - r.top - r.height / 2) / (r.height * .4);
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      touch = [x, y];
      knob.style.transform = `translate(${x * r.width * .3}px, ${y * r.width * .3}px)`;
    }
    // subito al tocco e al rilascio, poi solo se la leva cambia (e ogni tanto, se la linea è caduta)
    function flush() {
      const s = (touch || [0, 0]).map(q => +q.toFixed(2)), now = performance.now();
      if (!d || d.done || String(s) === sent && (!touch || now - at < 500)) return;
      sent = String(s); at = now; api.send({ a: 'tilt', x: s[0], y: s[1] });
    }
    const release = () => { touch = null; knob.style.transform = ''; flush(); };
    stick.addEventListener('pointerdown', e => { e.preventDefault(); stick.setPointerCapture?.(e.pointerId); move(e); flush(); });
    stick.addEventListener('pointermove', e => { if (touch) move(e); });
    stick.addEventListener('pointerup', release);
    stick.addEventListener('pointercancel', release);

    const frame = now => {
      raf = requestAnimationFrame(frame);
      if (!d) return;
      if (now - at > 40) flush();
      const dt = Math.min(.1, Math.max(0, (now - before) / 1000)); before = now;
      const ahead = d.done ? 0 : Math.max(0, Math.min(.2, (api.now() - d.at) / 1000));
      const aim = ahead ? roll(d, [d.x, d.y, d.vx, d.vy], touch || [0, 0], ahead) : [d.x, d.y];
      shown = shown ? glide(d, shown, aim, 1 - Math.exp(-dt * 25)) : [aim[0], aim[1]];
      const k = Math.min(952 / d.cols, 1224 / d.rows);
      if (drawn !== String(d.maze)) { drawn = String(d.maze); const b = back.getContext('2d'); b.clearRect(0, 0, 980, 1260); drawMaze(b, d.cols, d.rows, d.maze, 14, 18, k); }
      c.clearRect(0, 0, 980, 1260);
      c.drawImage(back, 0, 0);
      if (me) drawAnimal(c, me.animal, 14 + shown[0] * k, 18 + shown[1] * k, d.r * 2 * k * 1.3, me.color);
      canvas.dataset.ball = shown.map(q => q.toFixed(3)).join(' ');        // per le prove
    };
    raf = requestAnimationFrame(frame);
    return {
      update(data, { players, you }) {
        d = data; me = players.get(you);
        bar.set(d.deadline);
        set(head, d.done ? T('Arrivato! Aspetta gli altri.') : T('Porta la pallina alla bandierina'));
      },
      destroy() { cancelAnimationFrame(raf); bar.stop(); },
    };
  },
};
