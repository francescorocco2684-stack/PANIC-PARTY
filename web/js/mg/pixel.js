// Una scena in pixel a tutto schermo: orizzontale in TV, verticale sul telefono.
import { h } from '../dom.js';
import { T } from '../i18n.js';
import { cl } from './scene.js';

// `create(canvas, L, A)` -> { draw, pick }; `state(adesso, dt)` in secondi restituisce cosa disegnare, o null
export function pixelStage(root, create, state) {
  const canvas = h('canvas'), el = h('div', { class: 'western' }, canvas);
  root.append(el);
  let scene = null, shape = '', raf = 0, last = performance.now();
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const w = el.clientWidth, t = el.clientHeight, dt = Math.min(.1, Math.max(0, now - last) / 1000); last = now;
    if (!w || !t) return;
    const s = state(now / 1000, dt); if (!s) return;
    const size = t > w ? [180, cl(Math.round(180 * t / w), 300, 420)] : [cl(Math.round(270 * w / t), 400, 700), 270];
    if (String(size) !== shape) { shape = String(size); scene = create(canvas, ...size); }
    scene.draw(s);
  };
  raf = requestAnimationFrame(frame);
  return {
    el,
    pick(e) { const b = canvas.getBoundingClientRect(); return scene ? scene.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height) : null; },
    destroy() { cancelAnimationFrame(raf); el.remove(); },
  };
}
export const sec = () => performance.now() / 1000;
export const cast = p => ({ animal: p?.animal || 'gatto', color: p?.color || '#888888', name: p?.name || '' });
export const SAMPLE = [['gatto', '#e6394a', 'Tu'], ['volpe', '#19b5b0', 'Ada'], ['rana', '#2fb344', 'Leo'], ['pinguino', '#1d8fe1', 'Bea']].map(([animal, color, name]) => ({ animal, color, get name() { return T(name); } }));      // «Tu» nella lingua del momento
// riquadro delle regole: la stessa scena della TV, più piccola
export function pixelDemo(create, state) {
  let made = null;
  return (c, t) => { if (!made) { const canvas = document.createElement('canvas'); made = { canvas, scene: create(canvas, 480, 270) }; } made.scene.draw({ t, calm: true, ...state(t) }); c.imageSmoothingEnabled = false; c.drawImage(made.canvas, 0, 0, 480, 270, 77, 0, 746, 420); };
}
export const calmNow = matchMedia('(prefers-reduced-motion: reduce)').matches;
