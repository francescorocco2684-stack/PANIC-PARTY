// Sumo sul ghiaccio: il server muove tutti, qui si addolcisce il movimento fra un aggiornamento e l'altro.
import { T, ord } from '../i18n.js';
import { drawAnimal } from './kit.js';
import { fullScene, sounds, cl, wn, rr, el, poly, txt, fit, banner, YEL } from './scene.js';

const TURN = Math.PI * 2;
// D: { x, y, vx, vy, out (s dalla caduta, 0 se è su), hit }; P: i giocatori, nello stesso ordine
function arena(c, { t, D, P, ring, RINGS, ringTime, rim, breaks, safe = 0 }, cx, cy, sx, sy, size, me) {
  const edge = (i, r) => r * rim[(i % 18 + 18) % 18];
  const shape = (c, cx, cy, sx, sy, r, dy = 0) => { c.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i + .5) / 18 * TURN, q = edge(i, r); c.lineTo(cx + Math.cos(a) * q * sx, cy + Math.sin(a) * q * sy + dy); } c.closePath(); };
  const R = RINGS[ring], w = sx;
  for (let i = 0; i < 26; i++) { const a = wn(i) * 6.28, r = 1.05 + wn(i + 40) * .75; c.globalAlpha = .28 + .2 * Math.sin(t * 1.3 + i); rr(c, cx + Math.cos(a) * r * sx + Math.sin(t * .6 + i) * 6, cy + Math.sin(a) * r * sy, w * .1, w * .012, 3, '#9fdcf5'); } c.globalAlpha = 1;
  for (const b of breaks) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = (b.r + b.to) / 2 + b.t * .16; c.save(); c.globalAlpha = cl(1.5 - b.t); c.translate(cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r * sy + b.t * b.t * 9); c.rotate(Math.sin(i * 7) * b.t * .3); const q = w * .15; poly(c, '#6db7da', [[-q, 4], [-q * .4, -q * .32 + 6], [q * .8, -q * .22 + 6], [q, q * .3 + 6], [-q * .3, q * .4 + 6]]); poly(c, '#dff6ff', [[-q, 0], [-q * .4, -q * .32], [q * .8, -q * .22], [q, q * .3], [-q * .3, q * .4]]); c.restore(); }
  const T = sy * .11; shape(c, cx, cy, sx * 1.03, sy * 1.03, R, T * 1.5); c.fillStyle = 'rgba(8,38,66,.45)'; c.fill(); shape(c, cx, cy, sx, sy, R, T); c.fillStyle = '#4c9cc4'; c.fill(); shape(c, cx, cy, sx, sy, R, T * .5); c.fillStyle = '#7cc3e2'; c.fill(); shape(c, cx, cy, sx, sy, R); c.fillStyle = '#e4f7ff'; c.fill(); c.save(); c.clip();
  shape(c, cx, cy, sx, sy, R * .9); c.fillStyle = '#f5fcff'; c.fill(); c.lineWidth = w * .008; c.strokeStyle = '#bfe4f4'; for (let i = 0; i < 9; i++) { const a = wn(i + 9) * 6.28, r = wn(i + 20) * .8, x = cx + Math.cos(a) * r * sx, y = cy + Math.sin(a) * r * sy; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .07, y - w * .02, x + w * .15, y + w * .015); c.stroke(); }
  const nx = RINGS[ring + 1], warn = ringTime * (ring + 1) - t; if (nx && warn < 2.6 && t > 0) { c.strokeStyle = `rgba(40,120,165,${.4 + .4 * Math.sin(t * 12)})`; c.lineWidth = w * .016; shape(c, cx, cy, sx, sy, nx); c.stroke(); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * 6.283; c.beginPath(); c.moveTo(cx + Math.cos(a) * nx * sx, cy + Math.sin(a) * nx * sy); c.lineTo(cx + Math.cos(a + .06) * R * sx, cy + Math.sin(a + .06) * R * sy); c.stroke(); } } c.restore();
  [...D.keys()].sort((a, b) => D[a].y - D[b].y).forEach(i => { const d = D[i], x = cx + d.x * sx, y = cy + d.y * sy, k = d.out; if (k > 1.1) return; if (k) { for (let q = 0; q < 2; q++) { c.strokeStyle = `rgba(255,255,255,${cl(1 - k)})`; c.lineWidth = w * .012; c.beginPath(); c.ellipse(x, y, size * (.4 + k * (.8 + q * .5)), size * (.2 + k * (.4 + q * .25)), 0, 0, 7); c.stroke(); } if (k < .5) { c.save(); c.beginPath(); c.rect(x - size, y - size * 2, size * 2, size * 2.05); c.clip(); drawAnimal(c, P[i].animal, x, y - size * .4 + k * size * 3, size, P[i].color); c.restore(); } for (let q = 0; q < 8; q++) { const a = -q / 7 * 3.14; el(c, x + Math.cos(a) * size * k * 1.4, y + Math.sin(a) * size * k * 1.9 + k * k * size * 1.8, size * .08, size * .08, '#dff6ff'); } return; }
    el(c, x, y + size * .06, size * .42, size * .19, 'rgba(38,96,130,.35)'); const s = Math.hypot(d.vx, d.vy); c.save(); c.translate(x, y - size * .38 - (d.hit ? Math.sin(d.hit * 12) * size * .12 : 0)); c.rotate(cl(d.vx * .4, -.3, .3)); c.scale(1 + s * .05, 1 - s * .04); drawAnimal(c, P[i].animal, 0, 0, size, P[i].color, i === me ? YEL : '#fff'); c.restore(); });
}
// il cordolo dei primi secondi: lampeggia quando sta per sparire
function kerb(c, { t, rim, safe }, cx, cy, sx, sy, w) {
  if (t >= safe || safe - t < 1 && Math.sin(t * 25) > 0) return;
  c.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i + .5) / 18 * TURN, q = rim[i % 18] * .985; c.lineTo(cx + Math.cos(a) * q * sx, cy + Math.sin(a) * q * sy); }
  c.closePath(); c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([w * 2.4, w * 2.4]); c.strokeStyle = '#e6394a'; c.stroke(); c.setLineDash([]);
}
function water(c, { ox, oy }, W, H, a, b) { const G = c.createLinearGradient(0, -oy, 0, H + oy); G.addColorStop(0, a); G.addColorStop(1, b); c.fillStyle = G; c.fillRect(-ox - 1, -oy - 1, W + ox * 2 + 2, H + oy * 2 + 2); }

// tiene posizioni e cadute al passo con il server
function follow(api, play = () => {}) {
  let d = null, players = null, D = [], ring = 0, breaks = [];
  return {
    get d() { return d; }, get D() { return D; },
    update(data, people) {
      const before = d; d = data; players = people;
      if (before && String(before.pids) !== String(d.pids)) D = [];
      d.pids.forEach((id, i) => {
        const [x, y, vx, vy] = d.p[id], q = D[i] ||= { x, y, vx, vy, out: 0, hit: 0 };
        if (Math.hypot(vx - q.vx, vy - q.vy) > .3 && !d.out[id]) { q.hit = .25; play('bump'); }
        if (d.out[id] && before && !before.out[id]) play('splash');
        q.vx = vx; q.vy = vy;
      });
      if (d.ring > ring) { if (before) { breaks.push({ r: d.rings[ring], to: d.rings[d.ring], t: 0 }); play('crack'); } ring = d.ring; }
    },
    scene(dt) {
      const now = api.now(), ahead = d.over ? 0 : cl((now - d.at) / 1000, 0, .15), k = Math.min(1, dt * 20);
      d.pids.forEach((id, i) => {
        const [x, y, vx, vy] = d.p[id], q = D[i]; q.hit = Math.max(0, q.hit - dt); q.out = d.out[id] ? Math.max(.01, (now - d.out[id]) / 1000) : 0;
        q.x += (x + vx * ahead - q.x) * k; q.y += (y + vy * ahead - q.y) * k;
      });
      breaks.forEach(b => { b.t += dt; }); breaks = breaks.filter(b => b.t < 1.6);
      return { t: (now - d.begin) / 1000, D, P: d.pids.map(id => players.get(id) || { animal: 'gatto', color: '#888', name: '' }), ring: d.ring, RINGS: d.rings, ringTime: d.ringTime, rim: d.rim, breaks, safe: d.safe };
    },
  };
}
const DEMO = [['gatto', '#e6394a'], ['rana', '#2fb344'], ['pinguino', '#1d8fe1'], ['volpe', '#ff7a2d']].map(([animal, color]) => ({ animal, color }));

export default {
  demo(c, t) {
    c.save(); c.beginPath(); c.rect(0, 0, 900, 420); c.clip(); c.fillStyle = '#1b6a94'; c.fillRect(0, 0, 900, 420);
    const k = t % 5, push = Math.max(0, k - 1.4), hit = push > .5, D = [[-.45 + Math.min(push, .5) * 1.5, .1], [.42 + (hit ? (push - .5) * 1.1 : 0), .1], [-.2, -.5], [.1, .6]].map(([x, y], i) => ({ x, y, vx: i || k < 1.4 ? 0 : 1, vy: 0, out: i === 1 && x > 1 ? (x - 1) / 1.1 : 0, hit: hit && push < .7 && i < 2 ? .2 : 0 }));
    if (D[1].out) D[1].x = 1.02;
    arena(c, { t: 0, D, P: DEMO, ring: 0, RINGS: [1], ringTime: 99, rim: Array(18).fill(1), breaks: [] }, 450, 195, 370, 165, 80, 0); c.restore();
  },
  tv(root, api) {
    const world = follow(api, sounds());
    const view = fullScene(root, 960, 540, (c, v, dt) => {
      if (!world.d) return;
      const s = world.scene(dt), d = world.d, n = s.P.length, up = s.D.filter(q => !q.out).length, w = n > 6 ? 54 : 142;
      water(c, v, 960, 540, '#1b6a94', '#0d3a5e'); arena(c, s, 480, 252, 380, 196, d.size * 350); kerb(c, s, 480, 252, 380, 196, 11);
      if (!d.over) { rr(c, 370, 8, 220, 46, 23, 'rgba(13,58,94,.75)'); txt(c, s.t < 0 ? T('Pronti…') : T('Restano in {0}', up), 480, 32, 28); }
      s.P.forEach((p, i) => { const x = 480 + (i - (n - 1) / 2) * (w + 8) - w / 2; c.globalAlpha = s.D[i].out ? .35 : 1; rr(c, x, 476, w, 40, 20, '#35208a'); drawAnimal(c, p.animal, x + (n > 6 ? 27 : 21), 496, 30, p.color); if (n <= 6) fit(c, p.name, x + 42, 497, 17, w - 52, '#fff', 600, 'left'); c.globalAlpha = 1; });
      if (d.over) { const i = d.pids.findIndex(id => !d.out[id]); if (i >= 0) banner(c, 480, s.D[i].y < 0 ? 385 : 130, 46, T('Vince {0}!', s.P[i].name)); }
    });
    return { update: (d, { players }) => world.update(d, players), destroy: view.destroy };
  },
  phone(root, api) {
    const world = follow(api);
    let you = null, dir = [0, 0], sent = '', at = 0, held = false, told = false;
    const flush = () => { const s = dir.map(q => +q.toFixed(2)); if (String(s) === sent) return; sent = String(s); at = performance.now(); api.send({ a: 'dir', x: s[0], y: s[1] }); };
    const view = fullScene(root, 270, 500, (c, v, dt) => {
      const d = world.d;
      if (!d) return;
      if (performance.now() - at > 40) flush();
      const s = world.scene(dt), i = d.pids.indexOf(you), me = s.P[i];
      water(c, v, 270, 500, '#175a83', '#0f4166'); arena(c, s, 135, 126, 120, 94, d.size * 145, i); kerb(c, s, 135, 126, 120, 94, 5);
      if (!me) return;
      if (s.D[i].out) { txt(c, T('In acqua!'), 135, 330, 36); txt(c, T('Arrivi {0}', ord(1 + d.pids.filter(id => !d.out[id] || d.out[id] > d.out[you]).length)), 135, 370, 21, '#bfe6f1'); return; }
      if (d.over) { txt(c, T('Hai vinto!'), 135, 350, 40, YEL); return; }
      el(c, 135, 366, 96, 96, '#0b3a5a'); c.lineWidth = 3; c.strokeStyle = '#2b7aa5'; c.stroke();
      const x = 135 + dir[0] * 60, y = 366 + dir[1] * 60; el(c, x, y + 5, 36, 36, '#c28a10'); el(c, x, y, 36, 36, YEL); drawAnimal(c, me.animal, x, y, 42, me.color, null);
      txt(c, T('Trascina per spingere'), 135, 485, 17, '#d3effb', 500);
    });
    const aim = e => { const [x, y] = view.point(e), a = (x - 135) / 70, b = (y - 366) / 70, m = Math.max(1, Math.hypot(a, b)); dir = [a / m, b / m]; };
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); held = true; try { view.el.setPointerCapture(e.pointerId); } catch { /* non serve */ } aim(e); flush(); });
    view.el.addEventListener('pointermove', e => { if (held) aim(e); });
    for (const k of ['pointerup', 'pointercancel']) view.el.addEventListener(k, () => { held = false; dir = [0, 0]; flush(); });
    return {
      update(d, ctx) { you = ctx.you; const q = world.D[d.pids.indexOf(you)], hit = q?.hit; world.update(d, ctx.players); if (q && !hit && q.hit) api.vibrate(40); if (d.out[you] && !told) { told = true; api.vibrate([120, 60, 200]); } },
      destroy: view.destroy,
    };
  },
};
