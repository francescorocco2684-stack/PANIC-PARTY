// Contrattacco del drago: la scena in pixel sta in ../dragon.js, qui la si collega alla partita.
import { h } from '../dom.js';
import { T } from '../i18n.js';
import { createDragon } from '../dragon.js';
import { calm, sounds, cl } from './scene.js';

const RAISE = .18;          // s: quanto ci mette lo scudo a salire
// `me`: sul telefono si vede solo il proprio eroe. `shieldAt(now)` dice se lo scudo è alzato
function stage(root, api, shieldAt, play = () => {}) {
  const canvas = h('canvas'), el = h('div', { class: 'western' }, canvas), seen = new Map();
  root.append(el);
  let scene = null, shape = '', d = null, players = null, raf = 0, shield = 0, last = performance.now(), overAt = 0, wasUp = false, thud = 0;
  const hero = id => { const p = players.get(id), q = seen.get(id); return { animal: p?.animal || 'gatto', color: p?.color || '#888', name: p?.name || '', dmg: q.dmg, hp: q.hp, hit: (last - q.hit) / 1000, burn: (last - q.burn) / 1000 }; };
  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000), w = el.clientWidth, t = el.clientHeight; last = now;
    if (!w || !t || !d) return;
    const size = t > w ? [180, cl(Math.round(180 * t / w), 300, 420)] : [cl(Math.round(270 * w / t), 400, 700), 270];
    if (String(size) !== shape) { shape = String(size); scene = createDragon(canvas, ...size); }
    const up = !d.over && shieldAt(d, api.now()); if (up && !wasUp) play('clang'); wasUp = up;
    shield = cl(shield + (up ? dt : -dt) / RAISE);
    const ids = [...seen.keys()];
    scene.draw({ t: now / 1000, calm, shield, heroes: ids.map(hero), me: 0, maxHp: d.maxHp, left: d.deadline ? cl((d.deadline - api.now()) / d.length) : 0, over: d.over ? (now - overAt) / 1000 : null, best: ids.flatMap((id, i) => d.best.includes(id) ? [i] : []) });
  };
  raf = requestAnimationFrame(frame);
  return {
    el, up: () => wasUp,
    pick(e) { const b = canvas.getBoundingClientRect(); return scene?.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); },
    strike(id) { const q = seen.get(id); if (q) q.hit = performance.now(); },
    // rows: [[pid, danni, cuori]]
    update(data, people, rows) {
      const now = performance.now(), first = !d;
      if (data.over && !d?.over) { overAt = now; play('fall'); setTimeout(() => play('fanfare'), 500); }
      d = data; players = people;
      for (const id of seen.keys()) if (!rows.some(r => r[0] === id)) seen.delete(id);
      for (const [id, dmg, hp] of rows) {
        const q = seen.get(id) || { dmg, hp, hit: -9999, burn: -9999 };
        if (dmg > q.dmg) { q.hit = now; if (now - thud > 110) { thud = now; play('thud'); } }
        if (hp < q.hp && !first) { q.burn = now; play('dash'); }
        q.dmg = dmg; q.hp = hp; seen.set(id, q);
      }
    },
    destroy() { cancelAnimationFrame(raf); el.remove(); },
  };
}
const SAMPLE = [['gatto', '#e6394a'], ['volpe', '#19b5b0'], ['rana', '#2fb344'], ['pinguino', '#1d8fe1']].map(([animal, color], i) => ({ animal, color, get name() { return T(['Tu', 'Ada', 'Leo', 'Bea'][i]); }, hp: 5 }));
let sample = null;

export default {
  demo(c, t) {
    if (!sample) { const canvas = document.createElement('canvas'); sample = { canvas, scene: createDragon(canvas, 480, 270) }; }
    const k = t % 5, up = k > 2.6, burn = k - 3.4;
    sample.scene.draw({ t, calm: true, shield: up ? cl((k - 2.6) / RAISE) : 0, maxHp: 5, left: 1 - k / 9, over: null, best: [], me: 0, heroes: SAMPLE.map((p, i) => ({ ...p, dmg: up ? 13 + i : Math.floor(k * 5) + i, hp: i === 1 && burn > 0 ? 4 : 5, hit: up ? 9 : (t * 5 + i * .3) % 1 / 5, burn: i === 1 && burn > 0 ? burn : 9 })) });
    c.imageSmoothingEnabled = false; c.drawImage(sample.canvas, 0, 0, 480, 270, 77, 0, 746, 420);
  },
  tv(root, api) {
    const view = stage(root, api, d => d.shield, sounds());
    return { update: (d, { players }) => view.update(d, players, d.pids.map(id => [id, d.damage[id], d.hp[id]])), destroy: view.destroy };
  },
  phone(root, api) {
    let d = null, you = null, hp = null, up = false;
    // lo scudo si calcola sull'orologio del server, senza attendere messaggi
    const view = stage(root, api, (q, now) => q.shields.some(([a, b]) => now >= a && now < b));
    const timer = setInterval(() => { if (view.up() !== up) { up = view.up(); if (up) api.vibrate(150); } }, 30);
    view.el.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!d || d.over || d.hp <= 0 || !view.pick(e)) return;
      api.send({ a: 'tap' });
      if (!view.up()) { api.vibrate(8); view.strike(you); }
    });
    return {
      update(data, ctx) { d = data; you = ctx.you; if (hp !== null && d.hp < hp) api.vibrate([200, 60, 120]); hp = d.hp; view.update(d, ctx.players, [[you, d.damage, d.hp]]); },
      destroy() { clearInterval(timer); view.destroy(); },
    };
  },
};
