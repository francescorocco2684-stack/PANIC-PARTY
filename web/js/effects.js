// Disegni animati degli effetti, usati dal tabellone in TV e dai telefoni.
import { drawIcon } from './icons.js';

const TAU = Math.PI * 2, clamp = k => Math.max(0, Math.min(1, k));
const disc = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };

// cubo di ghiaccio attorno a un personaggio largo `s`
export function iceCube(c, x, y, s) {
  const k = s * .62, face = (color, ...q) => { c.fillStyle = color; c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * k, y + b * k)); c.closePath(); c.fill(); };
  face('rgba(140,220,247,.5)', [-1, -.92], [.86, -.92], [.86, 1.08], [-1, 1.08]);
  face('rgba(232,250,255,.85)', [-1, -.92], [-.7, -1.22], [1.16, -1.22], [.86, -.92]);
  face('rgba(80,172,212,.75)', [.86, -.92], [1.16, -1.22], [1.16, .78], [.86, 1.08]);
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = s * .07; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - k * .74, y - k * .55); c.lineTo(x - k * .74, y + k * .12); c.moveTo(x - k * .5, y - k * .66); c.lineTo(x - k * .5, y - k * .34); c.stroke();
}

// nuvoletta viola sopra la testa, con gocce e teschietto
export function curseCloud(c, x, y, s, t) {
  y += Math.sin(t * 2.4) * s * .04;
  for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; c.globalAlpha = 1 - k; disc(c, x + (i - 1) * s * .24, y + s * (.18 + k * .5), s * .045, '#c79bff'); }
  c.globalAlpha = 1;
  for (const [a, b, r, color] of [[-.3, .04, .2, '#5b34a8'], [.3, .04, .2, '#5b34a8'], [0, -.08, .29, '#7a4bd0'], [-.18, -.06, .18, '#8f61e4'], [.16, .06, .2, '#6a3fc0']]) disc(c, x + a * s, y + b * s, r * s, color);
  drawIcon(c, 'curse', x, y - s * .02, s * .4);
}

// bolla dello scudo; `crack` da 0 a 1 = si incrina e va in pezzi
export function bubble(c, x, y, s, t, crack = 0) {
  const r = s * .72, burst = clamp((crack - .55) / .45);
  c.save(); c.globalAlpha *= 1 - burst;
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(.6, 'rgba(120,205,255,.1)'); g.addColorStop(1, 'rgba(77,184,255,.55)');
  disc(c, x, y, r * (1 + .025 * Math.sin(t * 3) + burst * .3), g);
  c.strokeStyle = '#bfe8ff'; c.lineWidth = s * .05; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * .8, 3.6, 4.5); c.stroke();
  if (crack) {
    c.lineWidth = s * .045; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = i * .9 + .3, reach = r * clamp(crack * 2.4);
      c.moveTo(x + r * .3, y - r * .3);
      for (let j = 1; j <= 3; j++) c.lineTo(x + r * .3 * (1 - j / 3) + Math.cos(a + (j % 2 ? .22 : -.18)) * reach * j / 3, y - r * .3 * (1 - j / 3) + Math.sin(a + (j % 2 ? .22 : -.18)) * reach * j / 3);
    }
    c.stroke();
  }
  c.restore();
  if (burst) for (let i = 0; i < 10; i++) {
    const a = i * .63 + .2, d = r * (1 + burst * 1.3), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + burst * burst * r * .5;
    c.save(); c.globalAlpha *= 1 - burst; c.translate(px, py); c.rotate(a + burst * 4); c.fillStyle = i % 2 ? '#bfe8ff' : '#6cc4ff'; c.beginPath(); c.moveTo(-s * .1, s * .06); c.lineTo(s * .1, s * .03); c.lineTo(0, -s * .12); c.fill(); c.restore();
  }
}

// ganasce della tagliola: `k` da 0 (aperte) a 1 (chiuse); `w` e `h` del buco fra le due
export function jaws(c, x, y, w, h, k) {
  const gap = h * (1 - k), teeth = 9, tw = w / teeth, th = tw * 1.15;
  for (const side of [-1, 1]) {
    c.save(); c.translate(x, y); c.scale(1, side);
    const edge = gap / 2 + th * (1 - k) * .2;
    c.fillStyle = '#4a566b'; c.beginPath(); c.roundRect(-w / 2 - tw * .4, edge + th * .7, w + tw * .8, h, tw * .3); c.fill();
    c.fillStyle = '#6b7a90'; c.beginPath(); c.roundRect(-w / 2 - tw * .4, edge + th * .7, w + tw * .8, tw * .55, tw * .25); c.fill();
    for (let i = 0; i < teeth; i++) {
      const a = -w / 2 + (i + (side > 0 ? .5 : 0)) * tw;
      if (side > 0 && i === teeth - 1) break;
      c.fillStyle = '#e3eaf3'; c.beginPath(); c.moveTo(a, edge + th * .8); c.lineTo(a + tw / 2, edge - th * .3); c.lineTo(a + tw, edge + th * .8); c.fill();
      c.fillStyle = '#b8c4d4'; c.beginPath(); c.moveTo(a + tw / 2, edge - th * .3); c.lineTo(a + tw, edge + th * .8); c.lineTo(a + tw / 2, edge + th * .8); c.fill();
    }
    c.restore();
  }
}

// tagliola del tabellone: due archi dentati che si chiudono sulla pedina
export function snare(c, x, y, r, k) {
  for (const side of [-1, 1]) {
    c.save(); c.translate(x, y + r * .5); c.rotate(side * (1.35 - 1.2 * k));
    c.strokeStyle = '#4a566b'; c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath(); c.arc(side * r * .1, -r * 1.05, r * 1.05, side > 0 ? -1.4 : Math.PI + 1.4, side > 0 ? 1.4 : Math.PI - 1.4, side < 0); c.stroke();
    c.fillStyle = '#e3eaf3';
    for (let i = -2; i <= 2; i++) { const a = (side > 0 ? 0 : Math.PI) + i * .52, px = side * r * .1 + Math.cos(a) * r * 1.05, py = -r * 1.05 + Math.sin(a) * r * 1.05; c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.moveTo(0, -r * .2); c.lineTo(-r * .5, 0); c.lineTo(0, r * .2); c.fill(); c.restore(); }
    c.restore();
  }
}

// casella coperta di lava
export function lava(c, x, y, r, t, seed = 0) {
  const g = c.createRadialGradient(x, y, r * .2, x, y, r * 1.7); g.addColorStop(0, 'rgba(255,120,30,.75)'); g.addColorStop(1, 'rgba(255,90,20,0)');
  disc(c, x, y, r * (1.6 + .1 * Math.sin(t * 3 + seed)), g);
  disc(c, x, y + r * .16, r * 1.04, '#8f1d0c'); disc(c, x, y, r * 1.02, '#ff5a1f');
  c.fillStyle = '#ffa02a'; c.beginPath();
  for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, d = r * (.62 + .09 * Math.sin(a * 3 + t * 1.7 + seed) + .06 * Math.sin(a * 5 - t * 2.3)); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.fill();
  for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3 + seed * .37) % 1, a = i * 2.1 + seed; disc(c, x + Math.cos(a) * r * .42, y + Math.sin(a) * r * .36, r * .24 * Math.sin(k * Math.PI), '#ffd75a'); }
}

export function coin(c, x, y, r, turn) {
  c.save(); c.translate(x, y); c.scale(Math.max(.18, Math.abs(Math.cos(turn))), 1); disc(c, 0, r * .1, r, '#c28a10'); disc(c, 0, 0, r, '#ffc93c'); disc(c, 0, 0, r * .68, '#e9a81e'); c.fillStyle = '#fff3cc'; c.fillRect(-r * .14, -r * .4, r * .28, r * .8); c.restore();
}
