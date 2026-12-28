// Gli effetti sul telefono di chi li subisce (il ghiaccio sta in frost.js): esplosione, sabbiata,
// tagliola, monete che scappano, pozione (gli altri in scenes.js); più nebbia della maledizione e colori spenti del fantasma.
import { h, FONT } from '../dom.js';
import { icon } from '../icons.js';
import { coin, jaws } from '../effects.js';
import { SCENES as MORE, clamp, rnd, disc, star } from './scenes.js';
import { T } from '../i18n.js';

const TAU = Math.PI * 2;

// ognuno: durata, ritardo (il momento in cui colpisce in TV), vibrazione, disegno all'istante t
const SCENES = { ...MORE,
  boom: { dur: 1.7, vibrate: [300, 60, 200, 60, 120], shake: .8, draw(c, W, H, t, dur) {
    const grow = 1 - (1 - clamp(t / .22)) ** 3, out = clamp((t - 1.15) / (dur - 1.15)), R = Math.min(W, H) * .62 * grow * (1 + out * .25);
    c.globalAlpha = 1 - out;
    c.fillStyle = `rgba(255,120,60,${.55 * (1 - clamp(t / 1.2))})`; c.fillRect(0, 0, W, H);
    star(c, W / 2, H / 2, R * 1.18, 13, .1, '#d8343f'); star(c, W / 2, H / 2, R * .98, 12, .32, '#ff9a3d'); star(c, W / 2, H / 2, R * .76, 11, .2, '#ffe59a');
    c.save(); c.translate(W / 2, H / 2); c.rotate(-.1 + Math.sin(t * 40) * .02 * (1 - out)); const s = W * .27 * grow; c.font = `700 ${s}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = s * .16; c.strokeStyle = '#2a0a08'; c.fillStyle = '#fff'; c.strokeText('BOOM!', 0, 0); c.fillText('BOOM!', 0, 0); c.restore();
    for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, d = Math.max(W, H) * .75 * clamp(t / 1.1) * (.4 + rnd(i + 9)); disc(c, W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d, W * .025 * (1 - clamp(t / 1.3)), i % 2 ? '#39465f' : '#ffc93c'); }
    if (t < .09) { c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); }
  } },
  sand: { dur: 2.1, vibrate: [250, 50, 150], shake: .5, draw(c, W, H, t, dur) {
    const out = clamp((t - 1.2) / (dur - 1.2));
    c.fillStyle = `rgba(233,180,100,${.85 * (1 - clamp(t / 1.9))})`; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) { const a = rnd(i) * TAU, k = 1 - (1 - clamp(t / 1.1)) ** 2, d = Math.hypot(W, H) * .6 * k * (.15 + rnd(i + 40)); c.globalAlpha = 1 - out; disc(c, W / 2 + Math.cos(a) * d, H * .55 + Math.sin(a) * d + t * t * H * .06, W * (.008 + .022 * rnd(i + 7)), ['#f3d9a4', '#d9a35a', '#b97a35', '#fbe9c0'][i % 4]); }
    // la sabbia che scivola giù dallo schermo
    c.globalAlpha = 1; for (let i = 0; i < 14; i++) { const x = (i + .5) / 14 * W, top = H * (.62 + .2 * rnd(i) + out * .5); c.fillStyle = i % 2 ? '#e0ab63' : '#d59a4e'; c.beginPath(); c.ellipse(x, top + H * .5, W * .09, H * .5, 0, 0, TAU); c.fill(); }
  } },
  trap: { dur: 1.7, vibrate: [30, 200, 350], shake: .35, wait: .22, draw(c, W, H, t, dur) {
    const shut = t < .22 ? 0 : clamp((t - .22) / .1) ** 2, bounce = t > .32 ? Math.max(0, .1 * Math.exp(-(t - .32) * 9) * Math.cos((t - .32) * 40)) : 0, open = clamp((t - 1.15) / (dur - 1.15)) ** 2;
    c.fillStyle = `rgba(216,52,63,${.4 * shut * (1 - open)})`; c.fillRect(0, 0, W, H);
    jaws(c, W / 2, H / 2, W * 1.02, H * 1.25, clamp(shut - bounce - open));
  } },
  magnet: { dur: 1.7, vibrate: [40, 40, 40, 40, 40], draw(c, W, H, t, dur, e) {
    const n = Math.max(0, Math.min(5, e.amount));
    c.fillStyle = `rgba(216,52,63,${.22 * Math.sin(clamp(t / dur) * Math.PI)})`; c.fillRect(0, 0, W, H);
    for (let i = 0; i < n * 3; i++) { const k = clamp((t - (i % n) * .1 - (i / n | 0) * .06) / .95), e2 = k * k, x0 = W * (.18 + .64 * rnd(i + 2)), y0 = H * (.35 + .5 * rnd(i + 7)); if (k > 0 && k < 1) { c.globalAlpha = Math.min(1, k * 8); coin(c, x0 + (W * .5 - x0) * e2, y0 + (-H * .1 - y0) * e2, W * (i < n ? .075 : .045) * (1 - e2 * .35), t * 9 + i); } }
    c.globalAlpha = Math.min(1, t * 6, (dur - t) * 4); c.font = `700 ${W * .17}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = W * .03; c.strokeStyle = '#2a0a08'; c.fillStyle = '#ffc93c'; const text = n ? '-' + T(e.amount === 1 ? '{0} moneta' : '{0} monete', e.amount) : T('Tasche vuote!'); c.font = `700 ${W * .115}px ${FONT}`; c.strokeText(text, W / 2, H * .5); c.fillText(text, W / 2, H * .5);
  } },
  potion: { dur: 2, vibrate: [40, 60, 40], draw(c, W, H, t, dur) {
    c.globalAlpha = Math.min(1, (dur - t) * 3); const g = c.createLinearGradient(0, H, 0, H * .3); g.addColorStop(0, 'rgba(79,208,138,.75)'); g.addColorStop(1, 'rgba(79,208,138,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) { const k = clamp((t - rnd(i) * .8) / 1.15), x = W * rnd(i + 5) + Math.sin(t * 5 + i) * W * .02, y = H * (1.05 - k * 1.1), r = W * (.015 + .035 * rnd(i + 3)); if (k <= 0 || k >= 1) continue; disc(c, x, y, r, 'rgba(141,240,184,.55)'); c.strokeStyle = '#dff6ec'; c.lineWidth = r * .16; c.stroke(); disc(c, x - r * .35, y - r * .35, r * .22, '#fff'); }
    const p = clamp(t / .35), s = W * .2 * p * (1 + .12 * Math.max(0, Math.sin(t * 9))) , y = H * (.52 - .12 * clamp(t / dur));
    c.fillStyle = '#ff6b5e'; c.save(); c.translate(W / 2, y); c.scale(s / 26, s / 26); c.fill(new Path2D('M0 25C-42 -2 -26 -28 -12 -25C-5 -23 0 -16 0 -11C0 -16 5 -23 12 -25C26 -28 42 -2 0 25Z')); disc(c, -13, -13, 4, '#ffc2bb'); c.restore();
  } },
};

export function createEffects({ later, speed, vibrate, app }) {
  let moving = null;        // l'effetto che sta scuotendo o girando la schermata: solo l'ultimo
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const centre = sel => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r?.width ? [r.left + r.width / 2, r.top + r.height / 2, r.width] : null; };
  // il contatore toccato dall'effetto fa un saltello o trema
  function nudge(name, kind) {
    const el = document.querySelector(`.me [data-stat="${name}"]`);
    if (!el || still.matches) return;
    el.animate(kind === 'shake' ? [-5, 5, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })) : [{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 420 / speed(), delay: (kind === 'hop' ? 380 : 0) / speed() });
  }
  function play(e) {
    const scene = SCENES[e.k], total = typeof scene.dur === 'function' ? scene.dur(e) : scene.dur;
    if (e.k === 'coins') { e.spot = centre('.me [data-stat="coins"]'); nudge('coins', e.amount > 0 ? 'hop' : 'shake'); }
    if (e.k === 'damage') nudge('heart', 'shake');
    if (e.k === 'heal') nudge('heart', 'hop');
    if (e.k === 'blocked') e.face = centre('.me .face');
    const k = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, el = h('canvas', { class: 'fx', 'data-fx': e.k }), c = el.getContext('2d');
    el.width = W * k; el.height = H * k; document.body.append(el);
    setTimeout(() => vibrate(typeof scene.vibrate === 'function' ? scene.vibrate(e) : scene.vibrate), (scene.wait || 0) * 1000 / speed());
    if (!scene.small) { moving = el; app.style.transform = ''; }
    const start = performance.now();
    const frame = () => {
      const t = (performance.now() - start) / 1000 * speed(), shake = still.matches ? 0 : (scene.shake || 0) - Math.max(0, t - (scene.wait || 0));
      if (t >= total) { if (moving === el) { moving = null; app.style.transform = ''; } return el.remove(); }
      if (moving === el) app.style.transform = scene.move ? (still.matches ? '' : scene.move(t, total, e)) : shake > 0 && t >= (scene.wait || 0) ? `translate(${(Math.random() - .5) * 26 * shake}px, ${(Math.random() - .5) * 26 * shake}px) rotate(${(Math.random() - .5) * 2.4 * shake}deg)` : '';
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); c.save(); scene.draw(c, W, H, t, total, e); c.restore();
      requestAnimationFrame(frame);
    };
    frame();
  }

  // la maledizione resta finché dura: più forte appena arriva, poi una cornice che pulsa
  let fog = null, waiting = 0;
  function curse(on, show, strong = false) {
    if (!on) { fog?.remove(); fog = null; return; }
    if (!fog) document.body.append(fog = h('div', { class: 'hex' }, h('i'), h('u'), Array.from({ length: 7 }, (_, i) => h('b', { style: `left:${[4, 84, 10, 78, 2, 88, 46][i]}%;top:${[16, 26, 48, 62, 78, 88, 92][i]}%;animation-delay:${-i * .7}s` }, icon('curse', 26 + i % 3 * 8)))));
    fog.classList.toggle('away', !show);
    if (strong) { fog.classList.remove('strong'); void fog.offsetWidth; fog.classList.add('strong'); }
  }
  let state = { curse: false, show: false }, guard = 0;

  return {
    handles: kind => kind === 'cursed' || (kind in SCENES && !(kind in MORE)),
    // le scene nuove non coprono mai un minigioco o un duello
    show(kind, e) { later(e.at, () => { if (state.show) play({ ...e, k: kind }); }); },
    // la bollicina attorno alla faccina resta finché il colpo non arriva davvero
    parry(e) { guard++; app.classList.add('shielded'); later(e.at, () => { guard--; if (!guard) app.classList.remove('shielded'); if (state.show) play(e); }); },
    hit(e) {
      if (e.k === 'trap' && e.blocked) return;
      if (e.k === 'cursed') { waiting++; later(e.at, () => { waiting--; vibrate([120, 80, 120, 80, 120]); curse(true, true, true); }); return; }
      later(e.at, () => play(e));
    },
    // `show` = non sta giocando a un minigioco o a un duello, dove i colori servono
    update(me, show) {
      state = { curse: !!me?.curse, show };
      if (!waiting) curse(state.curse, show);
      app.classList.toggle('faded', !!me?.ghost && show);
      if (!guard) app.classList.toggle('shielded', !!me?.shield);
      // ghiaccio e maledizione insieme: comanda il ghiaccio, la nebbia resta sotto e aspetta
      document.body.classList.toggle('iced', !!me?.frozen);
    },
  };
}
