// Le scene sul telefono per eventi, caselle speciali, colpi subiti e trofeo. fx.js le fa partire
// nell'istante in cui la stessa cosa passa in TV.
import { FONT } from '../dom.js';
import { drawIcon } from '../icons.js';
import { drawAnimal } from '../animals.js';
import { coin, bubble } from '../effects.js';
import { portcullis } from '../board.js';
import { T, N } from '../i18n.js';

const TAU = Math.PI * 2;
export const clamp = k => Math.max(0, Math.min(1, k));
export const rnd = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;
export const disc = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
export const star = (c, x, y, r, spikes, turn, color) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < spikes * 2; i++) { const a = turn + i * Math.PI / spikes, d = r * (i % 2 ? .62 : 1 + .12 * Math.sin(i * 5)); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } c.fill(); };

const veil = (c, W, H, color) => { c.fillStyle = color; c.fillRect(0, 0, W, H); };
const pop = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;      // cresce, supera un po' e torna
const fade = (t, dur, into = .2, out = .35) => Math.min(1, clamp(t / into), clamp((dur - t) / out));
const path = (c, color, ...q) => { c.fillStyle = color; c.beginPath(); q.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
const plural = n => T(n === 1 ? '{0} moneta' : '{0} monete', n);
// scritta col bordo scuro, rimpicciolita se non ci sta
function label(c, text, x, y, W, color, size = .115) {
  c.font = `700 ${W * size}px ${FONT}`; const s = W * size * Math.min(1, W * .9 / c.measureText(text).width);
  c.font = `700 ${s}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = s * .26; c.strokeStyle = '#14082e'; c.fillStyle = color; c.strokeText(text, x, y); c.fillText(text, x, y);
}
const turned = (c, x, y, a, s, fn) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fn(); c.restore(); };
const CONFETTI = ['#ff6b5e', '#ffc93c', '#4fd08a', '#4db8ff', '#9d7bff'];
function confetti(c, W, H, t, n) {
  for (let i = 0; i < n; i++) { const k = t * (.45 + rnd(i) * .4) - rnd(i + 50) * .35; if (k < 0) continue; turned(c, W * rnd(i + 3) + Math.sin(t * 4 + i) * W * .04, H * (k * 1.15 - .06), t * 5 + i, 1, () => { c.fillStyle = CONFETTI[i % 5]; const w = W * .032; c.fillRect(-w / 2, -w / 4, w, w * .5 * (.3 + Math.abs(Math.cos(t * 7 + i)))); }); }
}

// il cancello che cade davanti agli occhi: per chi lo chiude e per chi se lo trova davanti
const gateScene = (title, note, color) => ({ dur: 1.9, wait: .32, shake: .35, vibrate: [30, 40, 30, 40, 260], draw(c, W, H, t, dur) {
  c.globalAlpha = fade(t, dur, .12); veil(c, W, H, 'rgba(20,14,40,.62)');
  const k = clamp(t / .32), q = t - .32, down = k < 1 ? k * k : 1 - .07 * Math.abs(Math.sin(q * 15)) * Math.exp(-q * 7), y = H * .42;
  portcullis(c, W / 2, y, W * .56, down);
  if (q > 0) for (let i = 0; i < 14; i++) { const p = clamp(q * 1.7 - rnd(i) * .1), s = i % 2 ? 1 : -1; disc(c, W / 2 + s * W * (.1 + (.28 + .2 * rnd(i + 2)) * p), y + W * .34 - H * .07 * p * rnd(i + 5), W * (.02 + .05 * p), `rgba(201,195,220,${.6 * (1 - p)})`); }
  const p = pop(clamp((q - .08) / .3)); if (p) { turned(c, W / 2, H * .72, 0, p, () => label(c, T(title), 0, 0, W, color, .125)); label(c, T(note), W / 2, H * .79, W, '#fff', .062); }
} });

const TRIP = { player: N('Scontro!'), bank: N('Nella neve!'), chest: N('Fino al forziere!'), trap: N('Dritto in trappola!') };
const slid = e => Math.max(0, e.path.length - 1) * e.slideTime;

export const SCENES = {
  // ---------- eventi
  rain: { dur: 2.1, vibrate: [30, 50, 30, 50, 30, 50, 30], draw(c, W, H, t, dur, e) {
    c.globalAlpha = fade(t, dur); veil(c, W, H, 'rgba(30,18,80,.45)');
    for (let i = 0; i < 42; i++) {
      const r = W * (.035 + .02 * rnd(i)), row = Math.floor(i / 9), floor = H - r * (.8 + row * 1.25), q = t * 1.55 - rnd(i + 20) * .9 - row * .1;
      if (q < 0) continue;
      const down = q / .62, y = down < 1 ? -r + (floor + r) * down * down : floor - Math.abs(Math.sin((down - 1) * 5)) * H * .11 * Math.exp(-(down - 1) * 4.5);
      coin(c, W * ((i % 9 + .5) / 9 + (rnd(i + 9) - .5) * .05), y, r, down < 1 ? t * 9 + i : Math.sin(i * 2) * .5);
    }
    const p = pop(clamp((t - .75) / .3)); if (p) turned(c, W / 2, H * .42, 0, p, () => label(c, '+' + plural(e.amount), 0, 0, W, '#ffc93c', .13));
  } },
  lightning: { dur: 1.9, wait: .3, shake: .6, vibrate: [400], draw(c, W, H, t, dur, e) {
    const hit = t - .3, out = clamp((dur - t) / .5);
    veil(c, W, H, `rgba(8,8,34,${.72 * Math.min(1, t * 5) * out})`);
    if (hit < 0) return;
    // segno bruciacchiato, poi la saetta e un lampo solo
    const g = c.createRadialGradient(W / 2, H * .62, 0, W / 2, H * .62, W * .5); g.addColorStop(0, 'rgba(10,5,5,.95)'); g.addColorStop(.45, 'rgba(60,25,12,.7)'); g.addColorStop(1, 'rgba(60,25,12,0)'); c.globalAlpha = out; c.fillStyle = g; c.beginPath(); c.ellipse(W / 2, H * .62, W * .5, W * .3, 0, 0, TAU); c.fill();
    for (let i = 0; i < 9; i++) { const k = clamp(hit * 1.1 - i * .03); disc(c, W * (.3 + .4 * rnd(i)), H * .6 - k * H * .22, W * (.02 + .045 * k), `rgba(190,180,200,${.4 * (1 - k)})`); }
    const bolt = clamp((.75 - hit) / .35);
    if (bolt) { c.globalAlpha = bolt; for (const [w, color] of [[.1, 'rgba(140,190,255,.55)'], [.05, '#ffe98a'], [.02, '#fff']]) { c.strokeStyle = color; c.lineWidth = W * w; c.lineJoin = 'miter'; c.beginPath(); [[.62, -.03], [.36, .2], [.56, .24], [.32, .43], [.6, .4], [.5, .62]].forEach(([x, y]) => c.lineTo(W * x, H * y)); c.stroke(); } }
    c.globalAlpha = 1; veil(c, W, H, `rgba(255,255,255,${.85 * clamp(1 - hit / .28)})`);
    c.globalAlpha = out; const p = pop(clamp((hit - .35) / .3)); if (p) turned(c, W / 2, H * .75, 0, p, () => label(c, `-${e.amount} HP`, 0, 0, W, '#ff8a7d', .15));
  } },
  party: { dur: 2.2, vibrate: [40, 60, 40, 60, 90], draw(c, W, H, t, dur, e) {
    c.globalAlpha = fade(t, dur); veil(c, W, H, 'rgba(90,40,170,.3)');
    for (let i = 0; i < 7; i++) {
      const k = t * (.52 + .2 * rnd(i + 4)) - rnd(i) * .25, x = W * (.08 + .14 * i) + Math.sin(t * 2.4 + i) * W * .03, y = H * (1.12 - k * 1.25), r = W * (.075 + .025 * rnd(i + 8));
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = W * .006; c.beginPath(); c.moveTo(x, y + r * 1.2); c.quadraticCurveTo(x + r * .5 * Math.sin(t * 5 + i), y + r * 2, x, y + r * 3); c.stroke();
      c.fillStyle = CONFETTI[i % 5]; c.beginPath(); c.ellipse(x, y, r, r * 1.2, 0, 0, TAU); c.fill(); path(c, CONFETTI[i % 5], [x, y + r * 1.1], [x - r * .2, y + r * 1.4], [x + r * .2, y + r * 1.4]);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .35, y - r * .5, r * .16, r * .3, .5, 0, TAU); c.fill();
    }
    confetti(c, W, H, t, 60);
    turned(c, W / 2, H * .4, -.05, pop(clamp((t - .15) / .35)), () => { label(c, T('Festa!'), 0, 0, W, '#fff', .2); label(c, '+' + plural(e.amount), 0, W * .18, W, '#ffc93c'); });
  } },
  hole: { dur: 2.1, vibrate: [60, 80, 40, 80, 40], draw(c, W, H, t, dur, e) {
    // la tasca di stoffa sale dal basso e si strappa
    const up = clamp(t / .3) * clamp((dur - t) / .3), y0 = H * (1 - .46 * (1 - (1 - up) ** 2)), open = clamp((t - .4) / .25), mx = W / 2, my = y0 + H * .24;
    veil(c, W, H, `rgba(20,12,55,${.4 * up})`);
    c.fillStyle = '#3f63b8'; c.beginPath(); c.roundRect(W * .07, y0, W * .86, H * .6, W * .1); c.fill(); c.fillStyle = '#5179d3'; c.beginPath(); c.roundRect(W * .07, y0, W * .86, H * .055, W * .05); c.fill();
    c.strokeStyle = '#ffd98a'; c.lineWidth = W * .009; c.setLineDash([W * .035, W * .025]); c.beginPath(); c.roundRect(W * .11, y0 + H * .072, W * .78, H * .6, W * .08); c.stroke(); c.setLineDash([]);
    if (open) { c.fillStyle = '#14103a'; c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, d = i % 2 ? .82 : 1.08; c.lineTo(mx + Math.cos(a) * W * .25 * d * open, my + Math.sin(a) * W * .11 * d * open); } c.fill(); for (let i = -3; i <= 3; i++) { c.strokeStyle = '#9db7ee'; c.lineWidth = W * .007; c.beginPath(); c.moveTo(mx + i * W * .07, my - W * .1 * open); c.lineTo(mx + i * W * .075, my - W * .055 * open); c.stroke(); } }
    for (let i = 0; i < Math.min(5, e.amount) * 2; i++) { const q = t - .6 - i * .09; if (q > 0) coin(c, mx + (rnd(i) - .5) * W * (.25 + q * .5), my + q * q * H * 1.1, W * .05 * clamp(q * 8), t * 10 + i); }
    const p = pop(clamp((t - .7) / .3)); c.globalAlpha = clamp((dur - t) / .3); if (p) turned(c, W / 2, H * .38, 0, p, () => label(c, e.amount ? '-' + plural(e.amount) : T('Erano già vuote!'), 0, 0, W, '#ff8a7d', .13));
  } },
  picnic: { dur: 2.2, vibrate: [40, 60, 40], draw(c, W, H, t, dur, e) {
    const up = 1 - (1 - clamp(t / .4)) ** 3, out = clamp((dur - t) / .35), top = H * (1 - .42 * up), n = 8, w = W / n;
    c.globalAlpha = out; veil(c, W, H, 'rgba(79,208,138,.22)');
    c.fillStyle = '#fff6e8'; c.fillRect(0, top, W, H); for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) { c.fillStyle = 'rgba(232,72,72,.5)'; if (i % 2) c.fillRect(i * w, top + j * w, w, w); if (j % 2) c.fillRect(i * w, top + j * w, w, w); }
    for (let i = 0; i < n; i++) disc(c, (i + .5) * w, top, w / 2, i % 2 ? '#f2a3a0' : '#fff6e8');
    const food = [[.24, .16, 0], [.52, .11, 1], [.79, .17, 2], [.36, .29, 3], [.68, .3, 4]];
    food.forEach(([x, y, kind], i) => turned(c, W * x, top + H * y, 0, W / 390 * pop(clamp((t - .3 - i * .08) / .3)), () => {
      if (kind === 0) { disc(c, 0, 0, 30, '#e8433f'); disc(c, -10, -10, 7, '#ff9d92'); c.fillStyle = '#7a4a22'; c.fillRect(-3, -42, 6, 16); c.fillStyle = '#4fb65f'; c.beginPath(); c.ellipse(12, -36, 13, 6, -.4, 0, TAU); c.fill(); }
      else if (kind === 1) drawIcon(c, 'picnic', 0, 0, 96);
      else if (kind === 2) { path(c, '#e2a55a', [-42, 22], [42, 22], [0, -34]); path(c, '#fff0c9', [-32, 16], [32, 16], [0, -24]); path(c, '#6cc36a', [-30, 18], [30, 18], [24, 8], [-24, 8]); path(c, '#ff7a6a', [-24, 9], [24, 9], [18, 1], [-18, 1]); }
      else if (kind === 3) { c.fillStyle = '#3aa655'; c.beginPath(); c.arc(0, -12, 42, 0, Math.PI); c.fill(); c.fillStyle = '#ff5e5e'; c.beginPath(); c.arc(0, -12, 34, 0, Math.PI); c.fill(); for (const x of [-16, 0, 16]) disc(c, x, 2, 3, '#3a1010'); }
      else for (const [x, y] of [[-14, -8], [2, -10], [18, -8], [-6, 6], [10, 6], [2, 20]]) { disc(c, x, y, 10, '#8a5bd6'); disc(c, x - 3, y - 3, 3, '#d3bcff'); }
    }));
    for (let i = 0; i < 9; i++) { const k = clamp((t - .5 - rnd(i) * .6) / 1.1); if (k > 0 && k < 1) { c.globalAlpha = out * Math.sin(k * Math.PI); drawIcon(c, 'heart', W * (.12 + .76 * rnd(i + 5)) + Math.sin(t * 4 + i) * W * .02, top - k * H * .42, W * (.06 + .05 * rnd(i + 2))); } }
    c.globalAlpha = out; const p = pop(clamp((t - .7) / .3)); if (p) turned(c, W / 2, H * .36, 0, p, () => label(c, e.amount ? `+${e.amount} HP` : T('Già in forma!'), 0, 0, W, '#7be8a8', .15));
  } },

  // ---------- colpi degli altri
  // scudo piccolo al centro: il colpo rimbalza; intanto scoppia la bollicina attorno alla faccina
  blocked: { dur: 1.35, wait: .3, vibrate: [50, 40, 90], draw(c, W, H, t, dur, e) {
    const s = W * .3, x = W / 2, y = H * .46, hit = t - .3, from = [W * 1.1, H * .16], edge = [x + s * .42, y - s * .3];
    if (e.face) { const [fx, fy, fs] = e.face; bubble(c, fx, fy, fs, t, hit < 0 ? 0 : Math.max(.05, clamp(hit / .55))); }
    const fall = clamp((hit - .5) / .5), grow = pop(clamp(t / .22)), jolt = hit > 0 ? Math.exp(-hit * 9) * Math.cos(hit * 45) : 0;
    c.globalAlpha = fade(t, dur, .15, .3); const g = c.createRadialGradient(x, y + s * .15, s * .3, x, y + s * .15, s * 1.35); g.addColorStop(0, 'rgba(10,24,60,.88)'); g.addColorStop(.6, 'rgba(10,24,60,.7)'); g.addColorStop(1, 'rgba(10,24,60,0)'); disc(c, x, y + s * .15, s * 1.35, g); c.globalAlpha = 1;
    c.save(); c.globalAlpha = 1 - fall; turned(c, x - jolt * s * .12, y + fall * fall * H * .16, fall * .5 + jolt * .1, grow, () => {
      drawIcon(c, 'shield', 0, 0, s);
      const k = clamp(hit / .25); if (k) { c.strokeStyle = '#0d3a66'; c.lineWidth = s * .03; c.lineJoin = 'round'; for (const q of [[[.32, -.25], [.12, -.12], [.16, .04], [-.06, .12], [-.1, .34]], [[.12, -.12], [-.1, -.16], [-.24, -.3]], [[.16, .04], [.3, .12]]]) { c.beginPath(); q.slice(0, 1 + Math.ceil(k * (q.length - 1))).forEach(([a, b]) => c.lineTo(a * s, b * s)); c.stroke(); } }
    }); c.restore();
    if (hit > 0 && hit < .3) { const k = hit / .3; c.globalAlpha = 1 - k; star(c, ...edge, s * (.18 + .25 * k), 8, .2, '#ffe59a'); star(c, ...edge, s * (.08 + .14 * k), 8, .4, '#fff'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; disc(c, edge[0] + Math.cos(a) * s * k * .8, edge[1] + Math.sin(a) * s * k * .8, s * .04, '#bfe8ff'); } c.globalAlpha = 1; }
    const q = hit < 0 ? t / .3 : hit / .55, px = hit < 0 ? from[0] + (edge[0] - from[0]) * q : edge[0] + W * .75 * q, py = hit < 0 ? from[1] + (edge[1] - from[1]) * q * q : edge[1] - Math.sin(q * 2.4) * H * .2 + q * q * H * .12;
    if (q < 1) turned(c, px, py, t * 9, 1, () => e.cause === 'cannon' ? (disc(c, 0, 0, s * .17, '#39465f'), disc(c, -s * .05, -s * .06, s * .05, '#8796b5')) : drawIcon(c, e.cause || 'boom', 0, 0, s * .5));
    c.globalAlpha = clamp((dur - t) / .25) * clamp(hit * 8); label(c, T('Parato!'), x, y + s * .78, W, '#bfe8ff', .075);
  } },
  swap: { dur: 1.7, vibrate: [60, 80, 60], draw(c, W, H, t, dur, e) {
    c.globalAlpha = fade(t, dur); veil(c, W, H, 'rgba(30,18,80,.55)');
    const k = clamp((t - .3) / .85), q = k * k * (3 - 2 * k), s = W * .26, y = H * .45;
    [[e.me, 0, '#4db8ff'], [e.other, 1, '#ffc93c']].forEach(([p, side, color]) => {
      const dir = side ? -1 : 1, at = v => [W / 2 - dir * W * .27 * Math.cos(v * Math.PI), y - dir * H * .15 * Math.sin(v * Math.PI)], [x, yy] = at(q);
      c.strokeStyle = color; c.lineWidth = W * .035; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...at(Math.max(0, q - .35) + (q - Math.max(0, q - .35)) * i / 12)); c.stroke();
      if (p) { drawAnimal(c, p.animal, x, yy, s * (1 + .15 * Math.sin(q * Math.PI)), p.color); label(c, side ? p.name : T('Tu'), x, yy + s * .8, W * .55, '#fff', .1); }
    });
    drawIcon(c, 'swap', W / 2, y, W * .13);
    label(c, T('Scambio di posto!'), W / 2, H * .77, W, '#fff', .09);
  } },
  tornado: { dur: 1.9, vibrate: [60, 30, 80, 30, 120, 30, 80], move: (t, dur) => { const k = Math.sin(clamp(t / dur) * Math.PI); return `rotate(${Math.sin(t * 6) * 9 * k}deg) translate(${Math.sin(t * 9) * 16 * k}px, ${-10 * k}px) scale(${1 - .12 * k})`; }, draw(c, W, H, t, dur) {
    c.globalAlpha = fade(t, dur, .15, .3); veil(c, W, H, 'rgba(60,80,120,.45)');
    const mid = W * (-.35 + 1.7 * t / dur);
    for (let i = 0; i < 24; i++) { const k = i / 23, x = mid + Math.sin(t * 5 - k * 3) * W * .07, y = H * (.95 - k * .85), r = W * (.05 + .4 * k ** 1.4); c.strokeStyle = ['#e6eef8', '#a9bdd6', '#c5d3e6'][i % 3]; c.lineWidth = H * .03; c.globalAlpha = .75 * fade(t, dur, .15, .3); c.beginPath(); c.ellipse(x, y, r, r * .22, 0, t * 11 + i, t * 11 + i + 4.6); c.stroke(); }
    c.globalAlpha = fade(t, dur, .15, .3);
    for (let i = 0; i < 16; i++) { const k = rnd(i), a = t * (7 + k * 4) + i, r = W * (.15 + .45 * k); turned(c, mid + Math.cos(a) * r, H * (.9 - k * .75) + Math.sin(a) * r * .3, a * 2, W / 390, () => { c.fillStyle = ['#4fd08a', '#c98a4b', '#ffc93c'][i % 3]; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, TAU); c.fill(); }); }
  } },
  // la mano guantata prende l'oggetto e scappa
  robbed: { dur: 1.9, vibrate: [30, 200, 120], draw(c, W, H, t, dur, e) {
    const reach = clamp(t / .5), pull = clamp((t - .75) / .55) ** 2, x = W * (1.25 - .7 * (1 - (1 - reach) ** 3) + .9 * pull), y = H * .46, s = W * .27, u = W / 390;
    c.globalAlpha = fade(t, dur); veil(c, W, H, 'rgba(20,10,45,.6)'); c.globalAlpha = 1;
    const grabbed = t > .6; if (!grabbed) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3 * u; c.beginPath(); c.arc(W / 2, y, s * .72, 0, TAU); c.stroke(); }
    c.save(); c.translate(x, y);
    c.fillStyle = '#2a2140'; c.beginPath(); c.roundRect(58 * u, -42 * u, W, 84 * u, 20 * u); c.fill(); c.fillStyle = '#e8e2f5'; c.beginPath(); c.roundRect(46 * u, -48 * u, 34 * u, 96 * u, 12 * u); c.fill();
    c.fillStyle = '#6b52a8'; c.beginPath(); c.ellipse(18 * u, 0, 44 * u, 42 * u, 0, 0, TAU); c.fill(); c.restore();
    drawIcon(c, e.item, grabbed ? x - 22 * u : W / 2, y, s);
    const curl = grabbed ? 1 : 0; for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#8066c4' : '#7359b4'; c.lineWidth = 19 * u; c.lineCap = 'round'; c.beginPath(); const fy = y + (i - 1.5) * 21 * u; c.moveTo(x + 4 * u, fy); c.lineTo(x - (curl ? 40 : 58) * u, fy + (curl ? 0 : (i - 1.5) * 9) * u); c.stroke(); }
    if (pull) for (let i = 0; i < 6; i++) { c.strokeStyle = `rgba(255,255,255,${.6 * (1 - pull)})`; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(W * .1, y + (i - 2.5) * 26 * u); c.lineTo(W * (.1 + .4 * pull), y + (i - 2.5) * 26 * u); c.stroke(); }
    c.globalAlpha = fade(t, dur, .2, .3) * clamp((t - .6) * 5); label(c, T('Ti hanno derubato!'), W / 2, H * .68, W, '#ff8a7d', .09);
  } },
  loot: { dur: 1.9, vibrate: [40, 60, 40], draw(c, W, H, t, dur, e) {
    c.globalAlpha = fade(t, dur); veil(c, W, H, 'rgba(20,10,45,.6)');
    const u = W / 390, x = W / 2, y = H * .52, land = clamp((t - .15) / .5), full = e.item && land === 1 ? 1 + .16 * Math.exp(-(t - .65) * 7) * Math.cos((t - .65) * 26) : 1;
    if (e.item && land < 1) turned(c, x, H * .1 + (y - 80 * u - H * .1) * land * land, land * 3, 1 - .35 * land, () => drawIcon(c, e.item, 0, 0, W * .3));
    turned(c, x, y + 60 * u, 0, u, () => { c.scale(full, 2 - full); c.fillStyle = '#b98a52'; c.beginPath(); c.moveTo(-34, -88); c.bezierCurveTo(-120, -40, -118, 72, -60, 78); c.lineTo(60, 78); c.bezierCurveTo(118, 72, 120, -40, 34, -88); c.fill(); c.fillStyle = '#d6a96c'; c.beginPath(); c.ellipse(-34, 8, 26, 50, .3, 0, TAU); c.fill(); c.fillStyle = '#5a3a1a'; c.beginPath(); c.ellipse(0, -90, 40, 12, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a5a2c'; c.lineWidth = 9; c.beginPath(); c.moveTo(-36, -76); c.quadraticCurveTo(0, -62, 36, -76); c.stroke(); });
    if (e.item) { if (t > .7) { c.globalAlpha *= clamp((t - .7) * 6); drawIcon(c, e.item, x, y + 74 * u, W * .2); } }
    else { const a = t * 5, fx = x + Math.cos(a) * 60 * u + Math.sin(a * 2.3) * 18 * u, fy = y - 80 * u + Math.sin(a * 1.6) * 34 * u; for (const d of [-1, 1]) { c.fillStyle = 'rgba(230,240,255,.85)'; c.beginPath(); c.ellipse(fx + d * 8 * u, fy - 7 * u, 13 * u, 7 * u, d * (.5 + Math.sin(t * 60) * .4), 0, TAU); c.fill(); } disc(c, fx, fy, 10 * u, '#e6eeff'); disc(c, fx, fy, 7.5 * u, '#2b2b38'); }
    c.globalAlpha = fade(t, dur) * clamp((t - .5) * 5); label(c, T(e.item ? 'Nel sacco!' : 'Tasche vuote!'), x, H * .8, W, e.item ? '#ffc93c' : '#d8d0ec', .1);
  } },

  // ---------- caselle speciali
  treasure: { dur: 2.3, vibrate: [40, 160, 40, 160, 40, 160, 160], draw(c, W, H, t, dur, e) {
    const u = W / 390, x = W / 2, y = H * .6, dig = clamp(t / .75), out = t - .75, end = fade(t, dur, .15);
    c.globalAlpha = end; veil(c, W, H, 'rgba(60,35,15,.45)');
    c.fillStyle = '#e6c281'; c.beginPath(); c.ellipse(x, H * 1.02, W * .85, H * .42, 0, 0, TAU); c.fill(); c.fillStyle = '#8a5a2c'; c.beginPath(); c.ellipse(x, y + 40 * u, 120 * u * dig, 34 * u * dig, 0, 0, TAU); c.fill();
    if (out < 0) {
      const beat = t / .25 % 1, dip = Math.sin(beat * Math.PI);
      turned(c, x + 26 * u, y - 60 * u + dip * 62 * u, .35 - dip * .5, u, () => { c.fillStyle = '#9a6231'; c.beginPath(); c.roundRect(-8, -150, 16, 150, 6); c.fill(); c.beginPath(); c.roundRect(-28, -162, 56, 18, 9); c.fill(); c.fillStyle = '#8f9dac'; c.beginPath(); c.moveTo(-34, -8); c.lineTo(34, -8); c.lineTo(30, 40); c.quadraticCurveTo(0, 78, -30, 40); c.fill(); c.fillStyle = '#c3ced9'; c.fillRect(-22, -2, 10, 42); });
      for (let i = 0; i < 14; i++) { const a = -.5 - rnd(i) * 2.2, d = beat * 170 * u * (.5 + rnd(i + 5)); disc(c, x + Math.cos(a) * d, y + 20 * u + Math.sin(a) * d + beat * beat * 120 * u, 9 * u * (1 - beat), i % 2 ? '#f0d79c' : '#c9964e'); }
      return;
    }
    const p = pop(clamp(out / .35));
    if (e.crab) {
      const snap = Math.sin(t * 26) * 7 * u, close = clamp(out / .8);
      drawIcon(c, 'crab', x + snap, y - 10 * u * close, W * (.45 + .42 * close) * p);
      if (out > .75) { c.strokeStyle = '#fff'; c.lineWidth = 5 * u; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; c.beginPath(); c.moveTo(x + Math.cos(a) * 205 * u, y - 10 * u + Math.sin(a) * 165 * u); c.lineTo(x + Math.cos(a) * 235 * u, y - 10 * u + Math.sin(a) * 195 * u); c.stroke(); } }
      label(c, T('Ahi, un granchio!'), x, H * .26, W, '#fff', .1); label(c, `-${e.amount} HP`, x, H * .34, W, '#ff8a7d', .13);
    } else {
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .5; path(c, 'rgba(255,214,90,.3)', [x, y - 20 * u], [x + Math.cos(a) * H * .5 * p, y + Math.sin(a) * H * .5 * p], [x + Math.cos(a + .2) * H * .5 * p, y + Math.sin(a + .2) * H * .5 * p]); }
      chest(c, x, y + 10 * u, u * p, clamp((out - .15) / .3)); gold(c, x, y - 25 * u, u, out - .25);
      label(c, T('Un tesoro!'), x, H * .26, W, '#fff', .12); label(c, '+' + plural(e.amount), x, H * .34, W, '#ffc93c', .12);
    }
  } },
  door: { dur: 1.7, vibrate: [40, 60, 40, 60, 40, 60, 120], move: (t, dur) => { const k = clamp(t / (dur * .7)), q = 1 - (1 - k) ** 2; return `perspective(900px) rotateY(${q * 720}deg)`; }, draw(c, W, H, t, dur, e) {
    c.globalAlpha = fade(t, dur, .12); veil(c, W, H, 'rgba(50,24,10,.5)');
    const k = clamp(t / (dur * .7)), spin = (1 - (1 - k) ** 2) * TAU * 2, wide = Math.cos(spin), u = W / 390, x = W / 2, y = H * .45;
    c.fillStyle = '#3b1f0d'; c.beginPath(); c.roundRect(x - 118 * u, y - 190 * u, 236 * u, 380 * u, 26 * u); c.fill();
    c.save(); c.translate(x, y); c.scale(Math.max(.04, Math.abs(wide)), 1); c.fillStyle = wide > 0 ? '#c07a3c' : '#a5622c'; c.beginPath(); c.roundRect(-100 * u, -174 * u, 200 * u, 348 * u, 16 * u); c.fill(); c.strokeStyle = '#7a441c'; c.lineWidth = 7 * u; for (const yy of [-150, 14]) { c.beginPath(); c.roundRect(-76 * u, yy * u, 152 * u, 136 * u, 10 * u); c.stroke(); } disc(c, 80 * u * Math.sign(wide || 1), 4 * u, 11 * u, '#ffc93c'); c.restore();
    c.fillStyle = '#e7d3a3'; c.fillRect(x - 5 * u, y - 190 * u, 10 * u, 380 * u);
    const p = pop(clamp((t - dur * .5) / .3)); if (p) { turned(c, x, y, 0, p * u, () => { if (e.back) c.scale(-1, 1); path(c, '#14082e', [-86, -30], [10, -30], [10, -68], [96, 0], [10, 68], [10, 30], [-86, 30]); path(c, e.back ? '#ff8a7d' : '#7be8a8', [-74, -19], [21, -19], [21, -44], [78, 0], [21, 44], [21, 19], [-74, 19]); }); label(c, e.back ? T('Torni indietro!') : T('Vai avanti!'), x, H * .78, W, '#fff', .11); }
  } },
  gate: gateScene(N('Strada chiusa!'), N('Fino al tuo prossimo turno'), '#7be8a8'),
  barred: gateScene(N('Non si passa!'), N('Prendi l\'altra strada'), '#ff8a7d'),
  slide: { dur: e => slid(e) + 1.25, wait: 0, vibrate: e => [Math.max(20, slid(e) * 1000), 60, 200], shake: 0, move: (t, dur, e) => { const q = t - slid(e); return q < 0 ? `skewX(-5deg) translateX(${Math.sin(t * 50) * 3}px)` : e.hit ? `translateX(${Math.exp(-q * 6) * Math.cos(q * 30) * 26}px)` : ''; }, draw(c, W, H, t, dur, e) {
    const go = slid(e), q = t - go, u = W / 390; c.globalAlpha = fade(t, dur, .1);
    const g = c.createLinearGradient(0, 0, W, 0); for (const [at, a] of [[0, .85], [.3, 0], [.7, 0], [1, .85]]) g.addColorStop(at, `rgba(190,238,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (q < 0) { for (let i = 0; i < 26; i++) { const k = (t * (2 + rnd(i)) + rnd(i + 8)) % 1, x = W * (1.3 - 1.8 * k), y = H * rnd(i + 3); c.strokeStyle = i % 3 ? 'rgba(255,255,255,.85)' : 'rgba(122,214,239,.9)'; c.lineWidth = (3 + 5 * rnd(i)) * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + W * .3, y); c.stroke(); } drawAnimalLean(c, e.me, W / 2, H * .45, W * .3, .3); return; }
    const hit = Math.exp(-q * 6), sign = { chest: 'coins', trap: 'trap' }[e.hit];
    if (e.hit === 'bank') { for (let i = 0; i < 34; i++) { const a = i * 2.4, d = W * .75 * (1 - (1 - clamp(q / .5)) ** 2) * (.3 + rnd(i + 6)); disc(c, W / 2 + Math.cos(a) * d, H * .47 + Math.sin(a) * d + q * q * H * .12, W * (.03 + .05 * rnd(i + 2)), i % 3 ? '#fff' : '#d5f1fc'); } }
    else if (e.hit) star(c, W / 2 + W * .16, H * .45, W * .36 * pop(clamp(q / .2)), 11, .2, e.hit === 'player' ? '#ffc93c' : '#fff');
    drawAnimalLean(c, e.me, W / 2, H * .45, W * .3 * (1 - .25 * hit), hit * Math.cos(q * 25) * .4);
    if (e.hit === 'player') for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; star(c, W / 2 + Math.cos(a) * W * .2, H * .33 + Math.sin(a) * W * .05, W * .03, 5, a, '#ffe59a'); }
    if (e.hit === 'chest') chest(c, W * .78, H * .5, u * .5, 0); else if (sign) drawIcon(c, sign, W * .78, H * .5, W * .2);
    label(c, T(TRIP[e.hit] || N('Che scivolata!')), W / 2, H * .7, W, '#fff', .11);
  } },
  crater: { dur: 2, shake: 1.1, vibrate: [200, 40, 200, 40, 300], draw(c, W, H, t, dur) {
    const end = fade(t, dur, .15); c.globalAlpha = end; veil(c, W, H, 'rgba(70,12,4,.5)');
    const g = c.createLinearGradient(0, H, 0, H * .35); g.addColorStop(0, 'rgba(255,106,31,.8)'); g.addColorStop(1, 'rgba(255,106,31,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    path(c, '#5a2a20', [-W * .1, H], [W * .33, H * .7], [W * .67, H * .7], [W * 1.1, H]); c.fillStyle = '#ff6a1f'; c.beginPath(); c.ellipse(W / 2, H * .7, W * .17, H * .02, 0, 0, TAU); c.fill(); path(c, '#ff8a2a', [W * .42, H * .7], [W * .58, H * .7], [W * .56, H * .88], [W * .5, H * .82], [W * .46, H * .93]);
    for (let i = 0; i < 40; i++) { const q = (t - rnd(i) * .9) / 1.05; if (q <= 0 || q >= 1) continue; const x = W / 2 + (rnd(i + 5) - .5) * W * 1.7 * q, y = H * .7 - Math.sin(q * 2.7) * H * (.4 + .35 * rnd(i + 9)), r = W * (.018 + .04 * rnd(i + 2)); disc(c, x, y, r * 1.6, 'rgba(255,120,30,.35)'); disc(c, x, y, r, i % 3 ? '#3b1a16' : '#ffb03a'); disc(c, x - r * .2, y - r * .2, r * .5, '#ff6a1f'); }
    label(c, T('Hai svegliato il vulcano!'), W / 2, H * .27, W, '#ffe59a', .1);
  } },
  lava: { dur: 2, shake: .4, vibrate: [120, 60, 120, 60, 200], draw(c, W, H, t, dur, e) {
    const k = Math.sin(clamp(t / dur) * Math.PI) ** .7, top = H * (1.03 - .6 * k); c.globalAlpha = clamp((dur - t) / .2);
    veil(c, W, H, `rgba(255,70,20,${.28 * k})`);
    for (const [off, color] of [[-W * .06, '#8f1d0c'], [0, '#ff5a1f'], [W * .1, '#ffa02a']]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 24; i++) c.lineTo(W * i / 24, top + off + Math.sin(i * .7 + t * 4 + off) * W * .035); c.lineTo(W, H); c.fill(); }
    for (let i = 0; i < 12; i++) { const q = (t * .9 + rnd(i)) % 1, y = top + W * .16 + H * .5 * rnd(i + 3) * (1 - q); if (y < H) disc(c, W * rnd(i + 7), y, W * .045 * Math.sin(q * Math.PI), '#ffd75a'); }
    const p = pop(clamp((t - .4) / .3)); if (p) turned(c, W / 2, H * .3, 0, p, () => { label(c, T('Scotta!'), 0, 0, W, '#fff', .15); label(c, `-${e.amount} HP`, 0, W * .16, W, '#ffd75a', .13); });
  } },
  blackhole: { dur: 2.1, vibrate: [40, 30, 60, 30, 90, 30, 150, 300, 60], move: (t, dur, e) => { if (!e.other) return ''; const k = t < 1.05 ? 1 - clamp(t / .95) ** 2 : clamp((t - 1.2) / .5); return `rotate(${(1 - k) * (t < 1.05 ? 420 : -160)}deg) scale(${Math.max(.02, k)})`; }, draw(c, W, H, t, dur, e) {
    const pull = clamp(t / .5), end = clamp((dur - t) / .4), away = e.other ? clamp((t - 1.05) / .35) : 0, x = W / 2, y = H * .45; c.globalAlpha = Math.min(pull, end); veil(c, W, H, 'rgba(10,4,34,.9)');
    for (let i = 0; i < 40; i++) { const k = (t * .8 + rnd(i)) % 1, a = rnd(i + 5) * TAU + k * 5, d = W * .95 * (1 - k); disc(c, x + Math.cos(a) * d, y + Math.sin(a) * d, W * .009 * (1.3 - k), '#fff'); }
    const size = pop(pull) * (1 - away); if (size) { for (let i = 0; i < 9; i++) { c.strokeStyle = ['#f04fd0', '#7b68ee', '#8fe9ff'][i % 3]; c.lineWidth = W * .028; c.beginPath(); c.ellipse(x, y, W * (.13 + i * .037) * size, W * (.13 + i * .037) * size * .75, .3, t * (8 - i * .5) + i, t * (8 - i * .5) + i + 3.6); c.stroke(); } disc(c, x, y, W * .12 * size, '#05010f'); }
    if (!e.other) { drawAnimalLean(c, e.me, x, H * .72, W * .22, Math.sin(t * 7) * .15); return label(c, T('Stavolta ti lascia stare!'), x, H * .2, W, '#e9c8ff', .09); }
    if (t < 1.05) { const k = clamp(t / 1), a = k * 9; drawAnimalLean(c, e.me, x + Math.cos(a) * W * .38 * (1 - k), y + Math.sin(a) * W * .38 * (1 - k), W * .24 * (1 - k * .9), a); }
    else { const p = pop(clamp((t - 1.15) / .35)); drawAnimalLean(c, e.me, x - W * .17, y, W * .27 * p, 0); drawAnimalLean(c, e.other, x + W * .17, y, W * .27 * p, 0); if (p) label(c, T('Sei da {0}!', e.other.name), x, H * .66, W, '#fff', .1); }
  } },

  // ---------- il momento più importante
  trophy: { dur: 2.7, vibrate: [60, 60, 60, 60, 60, 60, 300], draw(c, W, H, t, dur) {
    const u = W / 390, x = W / 2, y = H * .7, open = clamp((t - .35) / .3), up = pop(clamp((t - .6) / .55)); c.globalAlpha = fade(t, dur, .2, .4); veil(c, W, H, 'rgba(40,18,95,.82)');
    if (open) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * .35, R = H * .85 * open; path(c, i % 2 ? 'rgba(255,214,90,.28)' : 'rgba(255,240,190,.16)', [x, H * .42], [x + Math.cos(a) * R, H * .42 + Math.sin(a) * R], [x + Math.cos(a + .26) * R, H * .42 + Math.sin(a + .26) * R]); }
    chest(c, x + (t < .35 ? Math.sin(t * 60) * 5 * u : 0), y, u * 1.15 * pop(clamp(t / .25)), open); if (open) gold(c, x, y - 35 * u, u, t - .4);
    if (up) turned(c, x, y - 60 * u - (y - 60 * u - H * .42) * up, Math.sin(t * 5) * .07, Math.max(.01, up), () => drawIcon(c, 'trophy', 0, 0, W * .48));
    if (t > .7) confetti(c, W, H, (t - .7) * 1.2, 70);
    const p = pop(clamp((t - .9) / .35)); if (p) turned(c, x, H * .17, -.04, p, () => label(c, T('Trofeo!'), 0, 0, W, '#ffc93c', .2));
  } },

  // ---------- effetti piccoli: si vede sempre tutto il resto
  coins: { small: true, dur: .85, vibrate: [25], draw(c, W, H, t, dur, e) {
    const [x, y] = e.spot || [W / 2, H * .15], n = Math.min(6, Math.abs(e.amount)), gain = e.amount > 0;
    for (let i = 0; i < n; i++) { const k = clamp((t - i * .05) / .55); if (k <= 0 || k >= 1) continue; const q = gain ? k * k : 1 - (1 - k) ** 2, far = [W * (.2 + .6 * rnd(i + 2)), H * (gain ? .62 : .75)], a = gain ? far : [x, y], b = gain ? [x, y] : far; c.globalAlpha = Math.min(1, k * 6, (1 - k) * 5); coin(c, a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(k * Math.PI) * H * .05, W * .032, t * 10 + i); }
  } },
  damage: { small: true, dur: .8, vibrate: [90], draw: (c, W, H, t, dur) => rim(c, W, H, '255,60,60', Math.sin(clamp(t / dur) * Math.PI)) },
  heal: { small: true, dur: .85, vibrate: [30, 50, 30], draw: (c, W, H, t, dur) => rim(c, W, H, '79,220,138', Math.sin(clamp(t / dur) * Math.PI)) },
};

function rim(c, W, H, color, k) {
  const d = W * .16;
  for (const [x, y, w, h, x1, y1] of [[0, 0, W, d, 0, d], [0, H - d, W, d, 0, H - d], [0, 0, d, H, d, 0], [W - d, 0, d, H, W - d, 0]]) { const g = c.createLinearGradient(y1 && !y && !x1 ? 0 : x ? W : 0, y ? H : 0, x1, y1); g.addColorStop(0, `rgba(${color},${.75 * k})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(x, y, w, h); }
}
function drawAnimalLean(c, p, x, y, s, a) { if (p && s > 1) turned(c, x, y, a, 1, () => drawAnimal(c, p.animal, 0, 0, s, p.color)); }
// forziere largo 180: `open` da 0 a 1
function chest(c, x, y, s, open) {
  turned(c, x, y, 0, s, () => {
    c.fillStyle = '#4a260e'; c.beginPath(); c.roundRect(-92, -38, 184, 40, 8); c.fill();
    if (open) { c.fillStyle = `rgba(255,224,120,${open})`; c.beginPath(); c.ellipse(0, -30, 82, 22 * open, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(0, -30 - open * 34); c.scale(1, 1 - open * .45); c.fillStyle = '#a5622c'; c.beginPath(); c.moveTo(-94, 0); c.lineTo(-94, -24); c.quadraticCurveTo(-94, -66, -50, -66); c.lineTo(50, -66); c.quadraticCurveTo(94, -66, 94, -24); c.lineTo(94, 0); c.fill(); c.fillStyle = '#ffc93c'; for (const a of [-70, 50]) c.fillRect(a, -66, 20, 66); c.restore();
    c.fillStyle = '#c07a3c'; c.beginPath(); c.roundRect(-94, -26, 188, 92, 12); c.fill(); c.fillStyle = '#ffc93c'; c.fillRect(-94, -26, 188, 14); for (const a of [-70, 50]) c.fillRect(a, -26, 20, 92); c.beginPath(); c.roundRect(-20, -20, 40, 44, 9); c.fill(); disc(c, 0, -2, 7, '#4a260e'); c.fillRect(-3, -2, 6, 16);
  });
}
function gold(c, x, y, u, t) { for (let i = 0; i < 16; i++) { const q = t - i * .035; if (q <= 0 || q > 1.1) continue; const a = -Math.PI / 2 + (rnd(i) - .5) * 1.7, v = (330 + 190 * rnd(i + 4)) * u; coin(c, x + Math.cos(a) * v * q, y + Math.sin(a) * v * q + 480 * u * q * q, 13 * u, t * 9 + i); } }
