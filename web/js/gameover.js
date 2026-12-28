// La schermata Game Over, diversa per ogni ambientazione: uguale in TV e sul telefono di chi è stato ucciso.
import { drawAnimal } from './animals.js';
import { FONT } from './dom.js';
import { cactus, sprite, tree } from './scenery.js';
import { SCENES as MORE, INKS } from './gameovers.js';
import { T, N } from './i18n.js';

const CAUSES = { trap: N('Colpa di una trappola'), bomb: N('Colpa di una bomba'), cannon: N('Centrato da una cannonata'), event: N('Colpito da un fulmine'), lava: N('Un bagno nella lava'), crab: N('Colpa di un granchio'), square: N('Una casella di troppo') };
const ease = k => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
const rnd = i => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1;

function text(c, s, x, y, size, color, stroke, font = FONT, max = Infinity) {
  c.font = `700 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const w = c.measureText(s).width;
  if (w > max) { size *= max / w; c.font = `700 ${size}px ${font}`; }
  if (stroke) { c.lineWidth = size * .16; c.strokeStyle = stroke; c.strokeText(s, x, y); }
  c.fillStyle = color; c.fillText(s, x, y);
}

function flower(c, x, y, r, color, turn) {
  c.fillStyle = color;
  for (let i = 0; i < 5; i++) { const a = turn + i * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, 0, 7); c.fill(); }
  c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(x, y, r * .36, 0, 7); c.fill();
}

const SCENES = {
  // l'animaletto cade fra fiori e foglie
  garden(c, W, H, t, p, u) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b2f2a'); g.addColorStop(1, '#1f6b50'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const [x, y, k] of [[.06, .7, .42], [.17, .74, .3], [.94, .68, .46], [.83, .74, .3]]) tree(c, W * x, H * y, u * k);
    c.fillStyle = '#2e8b5e'; c.beginPath(); c.ellipse(W / 2, H * 1.02, W * .75, H * .3, 0, 0, 7); c.fill();
    const fall = ease(t / .7), size = u * 34, y = H * (-.2 + .82 * fall) - Math.abs(Math.sin(Math.min(1, Math.max(0, (t - .7) / .5)) * Math.PI)) * H * .05;
    c.save(); c.translate(W / 2, y); c.rotate(fall * Math.PI / 2 * 1.05); drawAnimal(c, p.animal, 0, 0, size, p.color); c.restore();
    for (let i = 0; i < 26; i++) {
      const pop = ease((t - .7 - rnd(i) * .5) / .4);
      if (pop > 0) flower(c, W / 2 + (rnd(i + 50) - .5) * Math.min(W * .95, u * 150), H * (.72 + rnd(i + 90) * .2), u * (4 + rnd(i + 7) * 4) * pop, ['#ff5fa2', '#fff', '#9d7bff', '#ff6b5e', '#4db8ff'][i % 5], t * .4 + i);
    }
    for (let i = 0; i < 22; i++) {
      const k = (t * .3 + rnd(i)) % 1;
      c.save(); c.translate((rnd(i + 20) + Math.sin(t * 2 + i) * .03) * W, k * H * 1.1 - 20); c.rotate(t * 2 + i); c.fillStyle = i % 2 ? '#7bbf5a' : '#d9a441'; c.beginPath(); c.ellipse(0, 0, u * 2.6, u * 1.2, 0, 0, 7); c.fill(); c.restore();
    }
  },
  // la tempesta di sabbia lo seppellisce
  desert(c, W, H, t, p, u) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a2413'); g.addColorStop(.6, '#c4703a'); g.addColorStop(1, '#e9a55a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(W * .78, H * .3, u * 13, 0, 7); c.fill();
    cactus(c, W * .12, H * .68, u * .34); cactus(c, W * .9, H * .7, u * .26);
    const size = u * 36, sink = ease((t - .5) / 1.6);
    c.save(); c.translate(W / 2 + Math.sin(t * 22) * u * .8 * (1 - sink), H * (.62 + .13 * sink)); c.rotate(-.12 + sink * .25); drawAnimal(c, p.animal, 0, 0, size, p.color); c.restore();
    c.fillStyle = '#d9914c'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .8);
    c.quadraticCurveTo(W * .25, H * (.8 - .02 * sink), W * .36, H * (.8 - .03 * sink)); c.quadraticCurveTo(W * .5, H * (.82 - .16 * sink), W * .66, H * (.8 - .02 * sink)); c.quadraticCurveTo(W * .85, H * .76, W, H * .82); c.lineTo(W, H); c.fill();
    c.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const k = (t * (.9 + rnd(i) * .9) + rnd(i + 30)) % 1.2, y = rnd(i + 60) * H + Math.sin(t * 3 + i) * u * 2;
      c.strokeStyle = `rgba(255,226,170,${.15 + rnd(i + 5) * .4})`; c.lineWidth = u * (.4 + rnd(i + 9) * .9); c.beginPath(); c.moveTo(k * W, y); c.lineTo(k * W - u * (8 + rnd(i) * 16), y + u); c.stroke();
    }
    c.fillStyle = `rgba(222,160,92,${.28 * Math.min(1, t)})`; c.fillRect(0, 0, W, H);
  },
  // sala giochi
  pixel(c, W, H, t, p, u) {
    c.fillStyle = '#07041c'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { c.fillStyle = ['#fff', '#5ff2ff', '#ff4fd8'][i % 3]; const s = Math.ceil(u * (i % 3 ? .5 : .9)); c.fillRect(rnd(i) * W, (rnd(i + 9) * H + t * u * 14 * (1 + i % 3)) % H, s, s); }
    const row = Math.floor(t * 3) % 2;
    for (let i = -2; i <= 2; i++) sprite(c, 'invader', W / 2 + i * u * 19 + (row ? u * 2 : -u * 2), H * .12, u * 12);
    // l'animaletto diventa quadrettoni e si sbriciola
    const n = Math.max(7, Math.round(40 - t * 14)), tiny = SCENES.tiny ||= document.createElement('canvas'), size = u * 36;
    tiny.width = tiny.height = n; const b = tiny.getContext('2d'); drawAnimal(b, p.animal, n / 2, n / 2, n * .78, p.color);
    c.imageSmoothingEnabled = false;
    const loose = Math.max(0, t - 1.1), cell = size / n, x0 = W / 2 - size / 2, y0 = H * .62 - size / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const go = Math.max(0, loose - rnd(i * 31 + j) * .8);
      c.globalAlpha = Math.max(0, 1 - go * 1.4);
      c.drawImage(tiny, i, j, 1, 1, x0 + i * cell + (i - n / 2) * go * u * 2, y0 + j * cell + go * go * H * .3, cell + 1, cell + 1);
    }
    c.globalAlpha = 1; c.imageSmoothingEnabled = true;
  },
};

// disegna l'istante `t` (secondi); info = { p: giocatore, theme, lost, cause, max }
export function drawGameOver(c, W, H, t, { p, theme, lost, cause, dur }) {
  const u = Math.min(W * 1.25, H) / 100, tall = H > W;
  c.save();
  (SCENES[theme] || MORE[theme] || SCENES.garden)(c, W, H, t, p, u);
  const pixel = theme === 'pixel', font = pixel ? '"Courier New", monospace' : FONT, y = H * (tall ? .27 : .3);
  const pop = pixel ? 1 : ease(t / .35), ink = theme === 'desert' ? '#3d1c10' : pixel ? '#96197f' : INKS[theme] || '#061e1a';
  if (!pixel || t < .3 || Math.floor(t * 4) % 4 !== 3) text(c, 'GAME OVER', W / 2, y, u * 17 * pop + 1, pixel ? '#5ff2ff' : '#ffc93c', ink, font, W * .92);
  const lines = [`${p.name} · ${T(CAUSES[cause] || N('Fuori combattimento'))}`, lost ? T(lost === 1 ? 'Perde {0} moneta e torna alla partenza' : 'Perde {0} monete e torna alla partenza', lost) : T('Torna alla partenza')];
  if (t > .5) { c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.roundRect(W * .5 - Math.min(W * .48, u * 62), H * .885 - u * 8.5, Math.min(W * .96, u * 124), u * 17, u * (pixel ? 0 : 5)); c.fill(); }
  if (t > .5) lines.forEach((s, i) => text(c, s, W / 2, H * .885 + (i - .5) * u * 6.6, u * 5, '#fff', null, font, Math.min(W * .9, u * 116)));
  if (pixel && Math.floor(t * 2.5) % 2) text(c, 'INSERT COIN', W / 2, y + u * 13, u * 6, '#ffc93c', null, font, W * .8);
  // entra e esce in dissolvenza
  const veil = Math.max(1 - t / .2, (t - dur + .25) / .25);
  if (veil > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(1, veil)})`; c.fillRect(0, 0, W, H); }
  c.restore();
}
