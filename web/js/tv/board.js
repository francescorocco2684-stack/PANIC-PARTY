// La partita in TV: tabellone animato a sinistra, pannello dei giocatori a destra.
import { h, clear, fill, keyed, set, FONT } from '../dom.js';
import { avatar, drawAnimal } from '../animals.js';
import { drawBoard, drawChest, drawTrap, fitBoard, segments } from '../board.js';
import { icon, drawIcon, iconsReady } from '../icons.js';
import { ground, freeSpot } from '../scenery.js';
import { drawGameOver } from '../gameover.js';
import { duelStage } from './duel.js';
import { sfx } from './sound.js';

const SIDE = 468;           // pannello dei giocatori a destra

export default function boardScreen(root, api) {
  let W = 0, H = 0;
  let state = null, data = null, view = null, raf = 0, step = null, last = 0;
  const queue = [], floats = [], disp = new Map();
  let die = null, chestShown = null, spot = [0, 0], ball = null, bomb = null, noise = 0;
  const time = h('b');
  const background = h('canvas');
  const canvas = h('canvas', { style: 'position:absolute;left:0;top:0' });
  const c = canvas.getContext('2d');
  const side = h('div', { class: 'side' }), banner = h('div', { class: 'banner' }), log = h('div', { class: 'log' });
  const layer = h('div', { class: 'layer' }, background, canvas, side, banner, log);
  const over = h('canvas', { class: 'gameover hidden' }), overC = over.getContext('2d');
  root.append(layer);
  const duel = duelStage(root, api);
  root.append(over);
  const rows = keyed(), title = keyed();

  function prepare() {
    data = api.data();
    if (!data || view) return;
    const stage = document.getElementById('stage');
    W = stage.offsetWidth - SIDE; H = stage.offsetHeight;
    for (const el of [background, canvas]) { el.width = W; el.height = H; }
    canvas.width = W + SIDE;            // le esplosioni sul bordo destro continuano sotto il pannello
    view = fitBoard(data.board, 16, 144, W - 32, H - 156, true);
    spot = freeSpot(view.points, W, H);
    paintGround();
    Promise.all([iconsReady, document.fonts.load('600 20px Fredoka').catch(() => {})]).then(() => { if (view) paintGround(); });
  }

  function paintGround() {
    const b = background.getContext('2d');
    b.clearRect(0, 0, W, H);
    ground(b, W, H, segments(data.board, view), view.r, spot, data.theme);
    drawBoard(b, data.board, view, data.theme);
  }

  const turnTime = () => state?.turn?.deadline ? Math.max(0, Math.ceil((state.turn.deadline - api.now()) / 1000)) + ' s' : null;
  const player = id => state.players.find(p => p.id === id);
  const name = id => player(id)?.name || '?';
  const at = square => view.points[square];

  function say(text, sign) {
    log.append(h('div', null, sign && icon(sign, 44), text));
    while (log.children.length > 2) log.firstChild.remove();
    const el = log.lastChild;
    setTimeout(() => { el.remove(); if (!log.children.length) log.classList.remove('high'); }, 7000);
  }
  function float(pid, text, color, sign) {
    const d = disp.get(pid);
    if (d) floats.push({ x: d.x, y: d.y - view.r * 1.6, text, color, sign, t: 0 });
  }
  function big(sign, text = '', color = '#ffc93c') { floats.push({ x: W / 2, y: H / 2, text, color, sign, t: 0, big: true }); }

  // il punto appena sopra la pedina, dove si tiene la bomba
  function held(pid) { const d = disp.get(pid); return d?.px === undefined ? null : { x: d.px, y: d.py - view.r * 1.7 }; }

  // Ogni evento diventa un passo di animazione lungo quanto previsto dal server.
  function animate(e) {
    const item = e.item && data.items[e.item];
    const T = 1.2;
    switch (e.k) {
      case 'move': {
        const d = disp.get(e.pid);
        let hop = -1;
        return { dur: (e.path.length - 1) * data.stepTime + .2, run(t) {
          if (!d) return;
          const f = Math.min(e.path.length - 1, t / data.stepTime), i = Math.min(e.path.length - 2, Math.floor(f)), k = f - i;
          const a = at(e.path[i]), b = at(e.path[i + 1]);
          d.x = a[0] + (b[0] - a[0]) * k; d.y = a[1] + (b[1] - a[1]) * k - Math.sin(Math.min(1, k) * Math.PI) * view.r * .9;
          d.square = e.path[Math.round(f)];
          if (i !== hop) { hop = i; sfx.step(); }
        } };
      }
      case 'dice': die = { values: e.values, bonus: e.bonus, back: e.backward, t: 0 }; sfx.dice();
        return { dur: data.dieTime };
      case 'turn': sfx.turn(); return { dur: .2 };
      case 'item': say(`${name(e.pid)} usa ${item.name}${e.target ? ' contro ' + name(e.target) : ''}`, e.item); sfx.item();
        // la bomba compare in mano a chi la lancia, pronta a partire
        if (e.item === 'bomb') log.classList.toggle('high', held(e.pid)?.y > H * .6);      // la scritta non copre il lancio
        if (e.item === 'bomb') return { dur: T, run(t) { const p = held(e.pid); if (p) bomb = { ...p, size: Math.min(1, t * 3) * (1 + .06 * Math.sin(t * 22)), turn: Math.sin(t * 9) * .15, trail: [] }; } };
        big(e.item);
        return { dur: T };
      case 'teleport': {
        const moves = Object.entries(e.moves).map(([id, sq]) => [disp.get(+id), sq]).filter(m => m[0]);
        const from = moves.map(([d]) => [d.x, d.y]);
        if (e.tornado) big('tornado');
        sfx.whoosh();
        return { dur: T, run(t) {
          const k = Math.min(1, t / T);
          moves.forEach(([d, sq], i) => {
            const to = at(sq);
            d.x = from[i][0] + (to[0] - from[i][0]) * k; d.y = from[i][1] + (to[1] - from[i][1]) * k - Math.sin(k * Math.PI) * 180; d.square = sq;
          });
        } };
      }
      case 'damage': float(e.pid, `-${e.amount} HP`, '#ff8a7d'); sfx.hurt(); return { dur: 0 };
      case 'heal': float(e.pid, `+${e.amount} HP`, '#7be8a8'); sfx.heal(); return { dur: 0 };
      case 'coins': float(e.pid, `${e.amount >= 0 ? '+' : ''}${e.amount}`, '#ffc93c', 'coins'); sfx.coin(); return { dur: 0 };
      case 'trap': say(`${name(e.pid)} finisce in una trappola!`, 'trap'); sfx.hurt(); return { dur: T };
      case 'trap_placed': return { dur: 0 };
      case 'blocked': say(`Lo scudo di ${name(e.pid)} para il colpo!`, 'shield'); float(e.pid, '', '#fff', 'shield'); sfx.item(); return { dur: T };
      case 'bomb': {
        const from = held(e.pid), a = disp.get(e.target), to = a && [a.px, a.py], fly = data.bombTime * .66;
        if (!from || !to) { bomb = null; return { dur: data.bombTime }; }
        // parabola: più alta se il bersaglio è lontano, senza uscire dallo schermo
        const far = Math.hypot(to[0] - from.x, to[1] - from.y), trail = [];
        const high = Math.max(70, Math.min(170 + far * .3, (from.y + to[1]) / 2 - 60));
        let landed = false;
        sfx.whoosh();
        return { dur: data.bombTime, run(t) {
          const k = Math.min(1, t / fly), arc = 4 * k * (1 - k);
          if (k < 1) {
            const x = from.x + (to[0] - from.x) * k, ground = from.y + (to[1] - from.y) * k;
            trail.push([x, ground - arc * high]); if (trail.length > 26) trail.shift();
            bomb = { x, y: ground - arc * high, size: 1 + arc * .45, turn: k * 7 * Math.sign(to[0] - from.x || 1), trail, ground: ground + view.r * 1.3, arc };
          } else if (!landed) {
            landed = true; bomb = null;
            if (!e.blocked) { sfx.boom(); floats.push({ x: to[0], y: to[1], text: '', color: '#fff', sign: 'boom', t: 0, big: true, blast: true }); }
          }
        } };
      }
      case 'death': {
        const p = player(e.pid), stage = document.getElementById('stage'), dur = data.gameOverTime;
        if (!p) return { dur: 0 };
        over.width = stage.offsetWidth; over.height = stage.offsetHeight; over.classList.remove('hidden'); sfx.gameover(data.theme);
        return { dur, run(t) {
          drawGameOver(overC, over.width, over.height, t, { p, theme: data.theme, lost: e.lost, cause: e.cause, dur });
          if (t < dur) return;
          over.classList.add('hidden');
          const d = disp.get(e.pid); if (d) { [d.x, d.y] = at(e.to); d.square = e.to; }
          say(`${name(e.pid)} torna alla partenza e perde ${e.lost} monete`, 'curse');
        } };
      }
      case 'plant': say(`${name(e.pid)} trova una pianta magica`, 'sq_plant'); float(e.pid, '', '#fff', 'sq_plant'); sfx.heal(); return { dur: 0 };
      case 'cannon_choice': say(`${name(e.pid)} sale sul cannone`, 'sq_cannon'); sfx.item(); return { dur: 0 };
      case 'cannon': {
        const a = disp.get(e.pid), b = disp.get(e.target);
        say(`${name(e.pid)} spara a ${name(e.target)}!`, 'sq_cannon'); sfx.boom();
        if (!a || !b) return { dur: T };
        const from = [a.x, a.y], to = [b.x, b.y], fly = T * .75;
        return { dur: T, run(t) {
          const k = Math.min(1, t / fly);
          if (k < 1) ball = { x: from[0] + (to[0] - from[0]) * k, y: from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 220, k };
          else if (ball) { ball = null; sfx.boom(); floats.push({ x: to[0], y: to[1], text: '', color: '#fff', sign: 'boom', t: 0, big: true }); }
        } };
      }
      case 'glitch': {
        const d = disp.get(e.pid);
        say(`Glitch! ${name(e.pid)} finisce chissà dove`, 'sq_glitch'); sfx.glitch(); layer.classList.add('glitching');
        return { dur: T, run(t) {
          noise = t < T ? 1 : 0;
          if (d && t > T * .5 && d.square !== e.to) { [d.x, d.y] = at(e.to); d.square = e.to; }
          if (t >= T) layer.classList.remove('glitching');
        } };
      }
      case 'frozen': say(`${name(e.pid)} è congelato e salta il turno`, 'ice'); sfx.item(); return { dur: T };
      case 'trophy': say(`${name(e.pid)} apre il forziere e vince un trofeo!`, 'trophy'); big('trophy', `${name(e.pid)}!`); sfx.fanfare(); return { dur: T };
      case 'chest': chestShown = e.square; return { dur: T };
      case 'found': say(`${name(e.pid)} trova un oggetto`, 'sq_item'); float(e.pid, '', '#fff', 'sq_item'); sfx.item(); return { dur: T };
      case 'event': {
        const texts = { rain: 'Pioggia di monete', lightning: 'Fulmine', party: 'Festa: monete per tutti', hole: 'Tasche bucate', picnic: 'Picnic rigenerante' };
        say(`${texts[e.type]} (${name(e.pid)})`, e.type); big(e.type); e.value > 0 ? sfx.heal() : sfx.hurt();
        return { dur: T };
      }
      case 'duel': say(`${name(e.pid)} sfida ${name(e.target)}!`, 'sq_duel'); sfx.turn(); return { dur: 0 };
      case 'duel_won': say(`Vince ${name(e.pid)}: ruba ${e.coins} monete`, 'sq_duel'); sfx.fanfare(); return { dur: T };
      case 'duel_draw': say('Duello pari: nessuno ruba niente', 'sq_duel'); return { dur: T };
      case 'round': say(`Round ${e.n}`); return { dur: 0 };
      default: return { dur: 0 };
    }
  }

  function sync() {
    for (const p of state.players) {
      let d = disp.get(p.id);
      if (!d) disp.set(p.id, d = { x: 0, y: 0, square: -1 });
      if (!queue.length && !step) { const [x, y] = at(p.pos); d.x = x; d.y = y; d.square = p.pos; }
    }
    if (!queue.length && !step) chestShown = state.chest;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - (last || now)) / 1000) * api.speed();
    last = now;
    if (!view || !state) return;
    if (!step && queue.length) { step = animate(queue.shift()); step.t = 0; }
    let budget = dt;
    while (step) {
      step.t += budget; step.run?.(step.t);
      if (step.t < step.dur) break;
      budget = 0; step = null;
      if (queue.length) { step = animate(queue.shift()); step.t = 0; } else sync();
    }
    draw(now / 1000, dt);
  }

  function draw(t, dt) {
    const r = view.r;
    c.clearRect(0, 0, canvas.width, H);
    for (const sq of state.traps) drawTrap(c, at(sq)[0], at(sq)[1], r * 1.2);
    const now = turnTime(); if (now !== null) set(time, now);
    if (chestShown !== null) {
      const [x, y] = at(chestShown);
      c.fillStyle = 'rgba(255,201,60,.35)'; c.strokeStyle = '#ffc93c'; c.lineWidth = r * .16; c.beginPath(); c.arc(x, y, r * (1.35 + .1 * Math.sin(t * 4)), 0, 7); c.fill(); c.stroke();
      drawChest(c, x, y - r * .25, r * 1.55);
    }
    const turn = state.turn;
    if (turn && !queue.length && !step && turn.step === 'choice') {
      c.lineWidth = 10; c.strokeStyle = '#fff'; c.fillStyle = 'rgba(255,255,255,.35)';
      for (const sq of turn.choices) { c.beginPath(); c.arc(at(sq)[0], at(sq)[1], r * (1.3 + .15 * Math.sin(t * 6)), 0, 7); c.fill(); c.stroke(); }
    }
    // pedine: chi condivide la casella si sposta di lato; quella di turno sopra
    const groups = new Map();
    for (const p of state.players) {
      const d = disp.get(p.id);
      if (!d) continue;
      if (!groups.has(d.square)) groups.set(d.square, []);
      groups.get(d.square).push(p);
    }
    const current = turn?.pid ?? null;
    const list = [...state.players].sort((a, b) => (a.id === current) - (b.id === current) || disp.get(a.id)?.y - disp.get(b.id)?.y);
    for (const p of list) {
      const d = disp.get(p.id);
      if (!d) continue;
      const group = groups.get(d.square), i = group.indexOf(p), n = group.length;
      const spread = n > 1 ? r * (n > 4 ? .85 : .7) : 0, a = i / n * Math.PI * 2 - Math.PI / 2;
      const size = r * (n > 4 ? 1.2 : n > 1 ? 1.4 : 1.65) * (p.id === current ? 1.15 : 1);
      const mine = p.id === current;
      const x = d.x + Math.cos(a) * spread, y = d.y + Math.sin(a) * spread - size * .78, lift = mine ? Math.abs(Math.sin(t * 4)) * r * .3 : 0, ring = mine ? '#ffc93c' : '#fff';
      d.px = x; d.py = y;
      c.globalAlpha = p.ghost ? .45 : p.connected ? 1 : .6;
      // segnaposto: ombra a terra, punta e faccia
      if (mine) { c.strokeStyle = ring; c.lineWidth = r * .18; c.beginPath(); c.arc(d.x, d.y, r * 1.3, 0, 7); c.stroke(); }
      c.fillStyle = 'rgba(11,47,42,.4)'; c.beginPath(); c.ellipse(x, y + size * .82, size * .4, size * .14, 0, 0, 7); c.fill();
      c.fillStyle = ring; c.beginPath(); c.moveTo(x - size * .3, y - lift + size * .48); c.lineTo(x + size * .3, y - lift + size * .48); c.lineTo(x, y - lift + size * .84); c.closePath(); c.fill();
      drawAnimal(c, p.animal, x, y - lift, size, p.color, ring);
      c.globalAlpha = 1;
      [p.frozen && 'ice', p.curse && 'curse', p.shield && 'shield', p.ghost && 'ghost'].filter(Boolean).forEach((sign, k) => drawIcon(c, sign, x + size * .55, y - lift - size * .4 + k * size * .5, size * .6));
    }
    if (ball) {
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(ball.x, ball.y, r * .75, 0, 7); c.fill();
      c.fillStyle = '#1d2433'; c.beginPath(); c.arc(ball.x, ball.y, r * .55, 0, 7); c.fill();
      c.fillStyle = '#7d8aa5'; c.beginPath(); c.arc(ball.x - r * .18, ball.y - r * .18, r * .15, 0, 7); c.fill();
    }
    if (bomb) drawBomb(t);
    if (noise) for (let i = 0; i < 16; i++) { c.fillStyle = ['#5ff2ff', '#f04fd0', '#fff', '#ffc93c'][i % 4]; c.globalAlpha = .75; c.fillRect(Math.random() * W, Math.random() * H, 60 + Math.random() * 420, 6 + Math.random() * 26); c.globalAlpha = 1; }
    if (die) drawDie(dt);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.t += dt;
      const life = f.big ? 1.3 : 1.7;
      if (f.t > life) { floats.splice(i, 1); continue; }
      c.globalAlpha = Math.min(1, (life - f.t) * 2);
      const size = f.big ? 110 * Math.min(1, .5 + f.t * 2) : 46;
      c.font = `600 ${size}px ${FONT}`;
      c.lineWidth = size * .18; c.strokeStyle = '#0b2f2a'; c.fillStyle = f.color;
      const y = f.y - (f.big ? 0 : f.t * 70);
      if (f.blast) {
        // esplosione sulla pedina: lampo, onda d'urto e scintille
        const k = f.t / life, wave = r * (1.5 + 6 * (1 - (1 - k) ** 2));
        c.strokeStyle = '#ffc93c'; c.lineWidth = r * .7 * (1 - k); c.beginPath(); c.arc(f.x, f.y, wave, 0, 7); c.stroke();
        for (let n = 0; n < 12; n++) { const a = n * .524 + .2, d = wave * (n % 2 ? .75 : 1.05); c.fillStyle = n % 3 ? '#ff6b5e' : '#ffc93c'; c.beginPath(); c.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, r * .3 * (1 - k), 0, 7); c.fill(); }
        drawIcon(c, 'boom', f.x, f.y, r * 6 * Math.min(1, .35 + f.t * 5) * (1 - k * .25));
      } else if (f.big) {
        if (f.sign) { c.fillStyle = 'rgba(6,30,26,.85)'; c.beginPath(); c.arc(f.x, y, size * 1.5, 0, 7); c.fill(); drawIcon(c, f.sign, f.x, y, size * 2.1); }
        c.fillStyle = f.color;
        if (f.text) { c.strokeText(f.text, f.x, y + size * 2.1); c.fillText(f.text, f.x, y + size * 2.1); }
      } else {
        const width = f.text ? c.measureText(f.text).width : 0, sign = f.sign ? size * 1.1 : 0, x = f.x - sign / 2;
        if (f.text) { c.strokeText(f.text, x, y); c.fillText(f.text, x, y); }
        if (f.sign) drawIcon(c, f.sign, x + width / 2 + sign / 2 + 4, y, size * 1.1);
      }
      c.globalAlpha = 1;
    }
  }

  function drawBomb(t) {
    const r = view.r, b = bomb;
    if (b.arc !== undefined) { c.fillStyle = 'rgba(6,30,26,.35)'; c.beginPath(); c.ellipse(b.x, b.ground, r * (.75 - b.arc * .3), r * (.26 - b.arc * .1), 0, 0, 7); c.fill(); }
    b.trail.forEach(([x, y], i) => { const k = i / b.trail.length; c.fillStyle = `rgba(255,255,255,${k * .5})`; c.beginPath(); c.arc(x, y, r * (.12 + .3 * k), 0, 7); c.fill(); });
    const size = r * 2.3 * b.size;
    c.save(); c.translate(b.x, b.y); c.rotate(b.turn); drawIcon(c, 'bomb', 0, 0, size);
    // scintilla in cima alla miccia
    c.translate(size * .375, -size * .345); c.fillStyle = Math.sin(t * 40) > 0 ? '#ffc93c' : '#ff6b5e';
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628 + t * 9, d = size * (i % 2 ? .07 : .19); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill();
    c.restore();
  }

  function drawDie(dt) {
    die.t += dt;
    if (die.t > data.dieTime + .9) { die = null; return; }
    const rolling = die.t < .6, n = die.values.length, s = n > 1 ? 104 : 124, [cx, cy] = spot;
    const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    die.values.forEach((v, i) => {
      const value = rolling ? 1 + Math.floor((die.t * 18 + i * 3) % 6) : v;
      c.save(); c.translate(cx + (i - (n - 1) / 2) * (s + 14), cy); c.rotate(rolling ? die.t * 9 : 0);
      c.fillStyle = '#c9b58b'; c.beginPath(); c.roundRect(-s / 2, -s / 2 + 10, s, s, s * .25); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * .25); c.fill();
      c.fillStyle = '#0b2f2a';
      for (const [px, py] of P[value]) { c.beginPath(); c.arc(px * s * .25, py * s * .25, s * .095, 0, 7); c.fill(); }
      c.restore();
    });
    if (!rolling && (die.bonus || die.back)) {
      c.font = `600 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = '#0b2f2a'; c.fillStyle = '#ffc93c';
      const text = [die.bonus && `+${die.bonus} razzo`, die.back && 'all\'indietro!'].filter(Boolean).join(' · ');
      c.strokeText(text, cx, cy + s * .85); c.fillText(text, cx, cy + s * .85);
    }
  }

  function panel() {
    const s = state, turn = s.turn;
    const head = s.mode === 'rounds' ? [`Round ${s.round}`, h('span', null, `di ${s.target}`)] : [`Round ${s.round}`, h('span', null, `si vince a ${s.target}`), icon('trophy', 34)];
    fill(side, h('div', { class: 'roundbox' }, head), ...s.players.map(p => h('div', {
      class: 'prow' + (turn?.pid === p.id ? ' turn' : '') + (p.connected ? '' : ' off'),
    }, avatar(p.animal, p.color, 58), h('div', { class: 'info' },
      h('div', { class: 'name' }, p.name),
      h('div', { class: 'life' }, h('i', null, h('b', { class: p.hp <= data.maxHp / 2 ? 'low' : '', style: `width:${p.hp / data.maxHp * 100}%` })), p.connected ? `${p.hp}/${data.maxHp}` : 'scollegato')),
      h('div', { class: 'num' }, icon('coins', 28), p.coins), h('div', { class: 'num t' }, icon('trophy', 28), p.trophies))));
  }

  raf = requestAnimationFrame(frame);
  return {
    update(s) {
      state = s;
      prepare();
      if (!view) return;
      sync();
      rows([s.players, s.round, s.turn?.pid], panel);
      const turn = s.turn;
      title([turn?.pid, turn?.step, s.phase], () => {
        clear(banner);
        const p = turn && turn.pid !== null && player(turn.pid);
        if (!p) return;
        const what = { action: 'tocca a te!', choice: 'scegli la strada', duel: 'scegli chi sfidare', dueling: 'duello!', plant: 'scegli dalla pianta', cannon: 'scegli il bersaglio', discard: 'scarta un oggetto' }[turn.step];
        banner.append(h('div', null, avatar(p.animal, p.color, 54), `${p.name}: ${what}`), h('div', { class: 'time' }, h('span', null, 'Tempo'), time));
        time.parentNode.classList.toggle('hidden', turnTime() === null);
      });
      banner.classList.toggle('hidden', duel.update(s));
    },
    events: list => { if (view) queue.push(...list.filter(e => e.k !== 'private')); },
    resize() { if (view) { view = null; prepare(); sync(); } },
    destroy() { cancelAnimationFrame(raf); duel.destroy(); },
  };
}
