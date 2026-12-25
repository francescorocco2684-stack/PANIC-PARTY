// Minigiochi disegnati a tutto schermo: 960x540 in TV, 270x500 sul telefono, più quello che avanza ai bordi.
import { h, FONT } from '../dom.js';
import { mix } from '../western.js';
import { INK } from './kit.js';

export { mix };
export const EDGE = '#23145f', YEL = '#ffc93c', WHITE = '#fff';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = k => 1 - (1 - cl(k)) ** 3, back = k => { k = cl(k) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k * k; };
export const wn = i => (Math.sin(i * 91.7 + 2.1) * 9173.3 % 1 + 1) % 1;       // casuale ma sempre uguale
export const txt = (c, s, x, y, z, k = WHITE, w = 600, al = 'center') => { c.font = `${w} ${z}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = k; c.fillText(s, x, y); };
// scritta che si restringe per stare in `max`
export const fit = (c, s, x, y, z, max, k, w = 600, al) => { c.font = `${w} ${z}px ${FONT}`; const m = c.measureText(s).width; txt(c, s, x, y, m > max ? z * max / m : z, k, w, al); };
export const wrap = (c, s, x, y, z, max, k = WHITE, w = 600) => { c.font = `${w} ${z}px ${FONT}`; const out = ['']; for (const q of s.split(' ')) { const t = (out.at(-1) + ' ' + q).trim(); if (c.measureText(t).width > max && out.at(-1)) out.push(q); else out[out.length - 1] = t; } out.forEach((l, i) => txt(c, l, x, y + (i - (out.length - 1) / 2) * z * 1.15, z, k, w)); };
export const rr = (c, x, y, w, h_, r, k) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h_), r); c.fill(); };
export const el = (c, x, y, a, b, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); c.fill(); };
export const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
export const btn = (c, x, y, w, h_, k, e, r = 14) => { rr(c, x, y + 5, w, h_, r, e); rr(c, x, y, w, h_, r, k); };
export const bar = (c, x, y, w, h_, k, col = YEL) => { rr(c, x, y, w, h_, h_ / 2, EDGE); if (k > .02) rr(c, x + 3, y + 3, (w - 6) * cl(k), h_ - 6, h_ / 2, col); };
export const banner = (c, x, y, z, s, k = 1) => { k = back(k); c.save(); c.translate(x, y); c.scale(k, k); c.font = `700 ${z}px ${FONT}`; const m = c.measureText(s).width + z * 1.6; btn(c, -m / 2, -z, m, z * 2, YEL, '#c28a10', z * .8); txt(c, s, 0, 3, z, INK, 700); c.restore(); };

// `paint(c, view, dt)` a ogni fotogramma; view = { ox, oy }: quanto spazio c'è oltre i bordi
export function fullScene(root, W, H, paint) {
  const canvas = h('canvas'), box = h('div', { class: 'fullscene' }, canvas), c = canvas.getContext('2d');
  root.append(box);
  let raf = 0, k = 1, ox = 0, oy = 0, last = performance.now(), size = '';
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const w = box.clientWidth, t = box.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !t) return;
    if (size !== w + 'x' + t) { size = w + 'x' + t; canvas.width = w * dpr; canvas.height = t * dpr; k = Math.min(w / W, t / H); ox = (w / k - W) / 2; oy = (t / k - H) / 2; }
    c.setTransform(k * dpr, 0, 0, k * dpr, ox * k * dpr, oy * k * dpr); c.globalAlpha = 1; c.lineCap = 'butt';
    paint(c, { ox, oy }, Math.min(.1, Math.max(0, now - last) / 1000)); last = now;
  };
  raf = requestAnimationFrame(frame);
  return {
    el: box,
    point(e) { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) * (box.clientWidth / b.width) / k - ox, (e.clientY - b.top) * (box.clientHeight / b.height) / k - oy]; },
    destroy() { cancelAnimationFrame(raf); box.remove(); },
  };
}
// la TV ha i suoni, il telefono no: si caricano solo dove servono
export function sounds() { let sfx = null; import('../tv/sound.js').then(m => { sfx = m.sfx; }); return (name, ...a) => sfx?.[name]?.(...a); }
