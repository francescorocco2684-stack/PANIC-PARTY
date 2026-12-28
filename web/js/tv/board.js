// La partita in TV: tabellone animato a sinistra, pannello dei giocatori a destra.
import { h, clear, fill, keyed, set, FONT } from '../dom.js';
import { avatar, drawAnimal } from '../animals.js';
import { drawBoard, drawChest, drawGate, drawTrap, fitBoard, segments } from '../board.js';
import { icon, drawIcon, iconsReady } from '../icons.js';
import { ground, freeSpot } from '../scenery.js';
import { drawGameOver } from '../gameover.js';
import { bubble, coin, curseCloud, iceCube, lava, snare } from '../effects.js';
import { duelStage } from './duel.js';
import { revengeTv } from '../revenge.js';
import { sfx } from './sound.js';
import { T, N, trn, getLang } from '../i18n.js';

const SIDE = 468;           // pannello dei giocatori a destra

export default function boardScreen(root, api) {
  let W = 0, H = 0, lobs = [];
  let state = null, data = null, view = null, raf = 0, step = null, last = 0;
  const queue = [], floats = [], disp = new Map();
  let die = null, chestsShown = [], gate = null, drop = 1, hot = [], spot = [0, 0], ball = null, bomb = null, noise = 0;
  const props = [];           // disegni di passaggio: { dur, draw(t) }
  const prop = (dur, draw) => props.push({ dur, draw, t: 0 });
  const time = h('b'), stepsLeft = h('b'), stepsWord = h('span'), stepsBox = h('div', { class: 'steps hidden' }, stepsLeft, stepsWord);
  // quanti passi mancano: scala a ogni casella e resta fermo mentre si sceglie ai bivi
  let left = 0;
  function steps(n) { left = n; set(stepsLeft, n || ''); set(stepsWord, T(n === 1 ? 'passo' : 'passi')); stepsBox.classList.toggle('hidden', !n); }
  const background = h('canvas');
  const canvas = h('canvas', { style: 'position:absolute;left:0;top:0' });
  const c = canvas.getContext('2d');
  const side = h('div', { class: 'side' }), banner = h('div', { class: 'banner' }), log = h('div', { class: 'log' });
  const layer = h('div', { class: 'layer' }, background, canvas, side, banner, log);
  const over = h('canvas', { class: 'gameover hidden' }), overC = over.getContext('2d');
  root.append(layer);
  const duel = duelStage(root, api), revenge = revengeTv(root, api);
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
    const DUR = 1.2;
    switch (e.k) {
      case 'move': {
        const d = disp.get(e.pid);
        let hop = -1;
        // chi è maledetto torna indietro da una strada chiusa: il cancello si alza e ricade
        const cross = gate ? e.path.findIndex((sq, i) => sq === gate[1] && e.path[i + 1] === gate[0]) : -1;
        if (cross >= 0) say(T('Il cancello si alza per {0}', name(e.pid)), 'sq_gate');
        let shut = false;
        return { dur: (e.path.length - 1) * data.stepTime + .2, run(t) {
          if (cross >= 0) {
            const away = t / data.stepTime - cross - .5;
            drop = Math.max(0, Math.min(1, Math.abs(away) * 1.8 - .75));
            if (away > .8 && !shut) { shut = true; sfx.gate(); }
          }
          steps(e.left + e.path.length - 1 - Math.min(e.path.length - 1, Math.floor(t / data.stepTime + .02)));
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
      case 'turn': { steps(0); const d = disp.get(e.pid); if (d) d.fx.ghost = false; sfx.turn(); return { dur: .2 }; }
      case 'item': say(T(e.target ? '{0} usa {1} contro {2}' : '{0} usa {1}', name(e.pid), trn('item.' + e.item, item.name), e.target && name(e.target)), e.item); sfx.use(e.item);
        if (e.item === 'shield' || e.item === 'ghost') { const d = disp.get(e.pid); if (d) d.fx[e.item] = true; }
        // la bomba compare in mano a chi la lancia, pronta a partire
        if (e.item === 'bomb') log.classList.toggle('high', held(e.pid)?.y > H * .6);      // la scritta non copre il lancio
        if (e.item === 'bomb') return { dur: DUR, run(t) { const p = held(e.pid); if (p) bomb = { ...p, size: Math.min(1, t * 3) * (1 + .06 * Math.sin(t * 22)), turn: Math.sin(t * 9) * .15, trail: [] }; } };
        big(e.item);
        return { dur: DUR };
      case 'teleport': {
        const moves = Object.entries(e.moves).map(([id, sq]) => [disp.get(+id), sq]).filter(m => m[0]);
        const from = moves.map(([d]) => [d.x, d.y]);
        if (e.tornado) big('tornado');
        sfx.whoosh();
        return { dur: DUR, run(t) {
          const k = Math.min(1, t / DUR);
          moves.forEach(([d, sq], i) => {
            const to = at(sq);
            d.x = from[i][0] + (to[0] - from[i][0]) * k; d.y = from[i][1] + (to[1] - from[i][1]) * k - Math.sin(k * Math.PI) * 180; d.square = sq;
          });
        } };
      }
      case 'damage': float(e.pid, `-${e.amount} HP`, '#ff8a7d'); sfx.hurt(); return { dur: 0 };
      case 'heal': float(e.pid, `+${e.amount} HP`, '#7be8a8'); sfx.heal(); return { dur: 0 };
      case 'coins': if (e.cause === 'revenge') say(T(e.amount === 1 ? '{0} si riprende {1} moneta' : '{0} si riprende {1} monete', name(e.pid), e.amount), 'coins'); float(e.pid, `${e.amount >= 0 ? '+' : ''}${e.amount}`, '#ffc93c', 'coins'); sfx.coin(); return { dur: 0 };
      case 'trap': {
        const [x, y] = at(e.square);
        say(T('{0} finisce in una trappola!', name(e.pid)), 'trap'); sfx.snap();
        prop(DUR + .3, t => { c.globalAlpha = Math.min(1, (DUR + .3 - t) * 4); snare(c, x, y - view.r * .4, view.r * 1.25, t < .12 ? 0 : Math.min(1, (t - .12) / .09) - (t > .21 ? .12 * Math.exp(-(t - .21) * 9) * Math.abs(Math.cos(t * 30)) : 0)); c.globalAlpha = 1; });
        return { dur: DUR };
      }
      case 'freeze': { const d = disp.get(e.pid); if (d) d.fx.frozen = true; return { dur: 0 }; }
      case 'cursed': { const d = disp.get(e.pid); if (d) d.fx.curse = true; return { dur: 0 }; }
      case 'magnet': {
        const a = disp.get(e.pid), b = disp.get(e.to), n = Math.max(1, e.amount) * 2;
        if (!a || !b || !e.amount) { say(T('{0} non ha monete', name(e.pid)), 'magnet'); return { dur: DUR }; }
        const from = [a.px, a.py], to = [b.px, b.py];
        sfx.magnet();
        prop(DUR, t => { for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (t - i * .045) / .75)), q = k * k * (3 - 2 * k); if (k > 0 && k < 1) coin(c, from[0] + (to[0] - from[0]) * q + Math.sin(i * 2.4) * view.r * 1.4 * Math.sin(k * Math.PI), from[1] + (to[1] - from[1]) * q - Math.sin(k * Math.PI) * (90 + i % 3 * 30), view.r * .4, t * 9 + i); } });
        return { dur: DUR };
      }
      case 'gate': gate = e.road; drop = 0; say(T('{0} chiude una strada!', name(e.pid)), 'sq_gate'); sfx.gate();
        return { dur: DUR, run(t) { const k = Math.min(1, t / .5); drop = t >= DUR ? 1 : k < 1 ? k * k : 1 - .09 * Math.abs(Math.sin((t - .5) * 14)) * Math.exp(-(t - .5) * 7); } };
      case 'gate_off': gate = null; return { dur: 0 };
      case 'barred': say(T('Strada chiusa: {0} deve passare dall\'altra', name(e.pid)), 'sq_gate'); sfx.bump();
        return { dur: DUR, run(t) { drop = t >= DUR ? 1 : 1 - .06 * Math.abs(Math.sin(t * 24)) * Math.exp(-t * 5); } };
      case 'skipped': say(T('{0} salta il turno', name(e.pid)), 'gear'); return { dur: DUR };
      case 'treasure': {
        const d = disp.get(e.pid), x = d?.x ?? 0, y = d?.y ?? 0, sign = e.crab ? 'crab' : 'coins';
        say(T(e.crab ? '{0} scava e trova… un granchio!' : '{0} trova un tesoro sepolto!', name(e.pid)), 'sq_treasure'); sfx.dig(); setTimeout(() => e.crab ? sfx.hurt() : sfx.fanfare(), 600 / api.speed());
        prop(DUR + .5, t => {
          if (t < .6) for (let i = 0; i < 12; i++) { const k = (t * 2.6 + i / 12) % 1, a = -.5 - (i % 6) * .42; c.fillStyle = i % 2 ? '#f0d79c' : '#c9964e'; c.beginPath(); c.arc(x + Math.cos(a) * k * view.r * 2.6, y + Math.sin(a) * k * view.r * 2.2 + k * k * view.r * 2, view.r * .18 * (1 - k * .6), 0, 7); c.fill(); }
          else { const k = Math.min(1, (t - .6) / .25); c.globalAlpha = Math.min(1, (DUR + .5 - t) * 4); drawIcon(c, sign, x + (e.crab ? Math.sin(t * 30) * 5 : 0), y - view.r * (1.6 + 1.9 * k), view.r * 2.6 * k); c.globalAlpha = 1; }
        });
        return { dur: DUR };
      }
      case 'door': {
        const d = disp.get(e.pid), from = d && [d.x, d.y], to = at(e.to);
        say(T(e.back ? 'La porta gira: {0} finisce indietro' : 'La porta gira: {0} finisce più avanti', name(e.pid)), 'sq_door'); sfx.door();
        return { dur: DUR, run(t) {
          if (!d) return;
          // gira su sé stesso, sparisce e ricompare altrove
          const k = Math.min(1, t / DUR), half = k < .5;
          d.wide = k >= 1 ? 1 : Math.cos(k * Math.PI * 6) * (half ? 1 - k * 1.6 : (k - .5) * 1.6 + .2);
          [d.x, d.y] = half ? from : to; if (!half) d.square = e.to;
        } };
      }
      case 'slide': {
        const d = disp.get(e.pid), n = e.path.length - 1, go = n * data.slideTime;
        say(T({ player: N('{0} scivola e sbatte contro qualcuno!'), bank: N('{0} scivola e finisce nella neve!'), chest: N('{0} scivola fino al forziere!'), trap: N('{0} scivola dritto in una trappola!') }[e.hit] || N('{0} scivola!'), name(e.pid)), 'sq_slide'); sfx.slide();
        let bumped = false;
        return { dur: go + .7, run(t) {
          if (!d) return;
          const f = Math.min(n, t / data.slideTime), i = Math.min(Math.max(0, n - 1), Math.floor(f)), k = f - i, a = at(e.path[i]), b = at(e.path[Math.min(n, i + 1)]);
          d.x = a[0] + (b[0] - a[0]) * k; d.y = a[1] + (b[1] - a[1]) * k; d.square = e.path[Math.round(f)]; d.lean = t < go ? .35 : .35 * Math.exp(-(t - go) * 6) * Math.cos((t - go) * 22);
          if (t < go) prop(.5, q => { c.fillStyle = `rgba(255,255,255,${.7 * (1 - q * 2)})`; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + view.r * .3, view.r * (.2 + q * .6), 0, 7); c.fill(); });
          else if (!bumped) { bumped = true; if (e.hit) sfx.bump(); const x = d.x, y = d.y; prop(.6, q => { for (let j = 0; j < 9; j++) { const w = j * .7, m = view.r * (.8 + q * 3.4); c.fillStyle = `rgba(255,255,255,${1 - q / .6})`; c.beginPath(); c.arc(x + Math.cos(w) * m, y - view.r * .6 + Math.sin(w) * m, view.r * .24, 0, 7); c.fill(); } }); }
          if (t >= go + .7) d.lean = 0;
        } };
      }
      case 'eruption': {
        const from = e.pid && disp.get(e.pid) ? [disp.get(e.pid).x, disp.get(e.pid).y] : [W / 2, H + 60], targets = e.squares;
        say(e.pid ? T('{0} sveglia il vulcano: attenti alla lava!', name(e.pid)) : T('Il vulcano erutta: attenti alla lava!'), 'sq_crater'); sfx.erupt(); layer.classList.add('quake'); setTimeout(() => layer.classList.remove('quake'), 1000 / api.speed());
        return { dur: DUR, run(t) {
          if (t >= DUR) { hot = targets; return; }
          const k = Math.min(1, t / (DUR * .85)), done = targets.filter((_, i) => k > .55 + i / targets.length * .4);
          hot = done; lobs = targets.filter(s => !done.includes(s)).map((s, i) => { const [x, y] = at(s), q = Math.min(1, k / (.55 + targets.indexOf(s) / targets.length * .4)); return [from[0] + (x - from[0]) * q, from[1] + (y - from[1]) * q - Math.sin(q * Math.PI) * (260 + i % 3 * 60), q]; });
        } };
      }
      case 'lava_off': hot = []; say(T('La lava si raffredda'), 'sq_crater'); return { dur: 0 };
      case 'blackhole': {
        const d = disp.get(e.pid), from = d && [d.x, d.y], to = at(e.to);
        say(e.target ? T('Il buco nero porta {0} da {1}', name(e.pid), name(e.target)) : T('Il buco nero lascia stare {0}', name(e.pid)), 'sq_blackhole'); sfx.hole();
        if (!d || !e.target) return { dur: DUR };
        const swirl = (p, power, t) => { for (let i = 0; i < 6; i++) { c.strokeStyle = ['#f04fd0', '#7b68ee', '#8fe9ff'][i % 3]; c.lineWidth = view.r * .22; c.globalAlpha = power * (.95 - i * .12); c.beginPath(); c.ellipse(p[0], p[1], view.r * (.5 + i * .5) * power, view.r * (.35 + i * .34) * power, 0, t * (9 - i) + i, t * (9 - i) + i + 4); c.stroke(); } c.globalAlpha = 1; };
        prop(DUR, t => { const k = t / DUR; if (k < .55) swirl(from, Math.min(1, k * 5, (.55 - k) * 8), t); if (k > .4) swirl(to, Math.min(1, (k - .4) * 6, (1 - k) * 6), -t); });
        return { dur: DUR, run(t) {
          const k = Math.min(1, t / DUR), half = k < .5;
          d.wide = d.tall = k >= 1 ? 1 : half ? 1 - k * 2 : k * 2 - 1; d.lean = k >= 1 ? 0 : (half ? k : k - 1) * 12;
          [d.x, d.y] = half ? from : to; if (!half) d.square = e.to;
        } };
      }
      case 'trap_placed': return { dur: 0 };
      case 'blocked': say(T('Lo scudo di {0} para il colpo!', name(e.pid)), 'shield'); sfx.crack(); {
        const d = disp.get(e.pid);
        if (d) { d.fx.shield = false; prop(DUR, t => bubble(c, d.px, d.py, d.size, t, Math.max(.05, t / DUR))); }
      } return { dur: DUR };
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
      case 'death': { steps(0);
        const p = player(e.pid), stage = document.getElementById('stage'), dur = data.gameOverTime;
        if (!p) return { dur: 0 };
        over.width = stage.offsetWidth; over.height = stage.offsetHeight; over.classList.remove('hidden'); sfx.gameover(data.theme);
        return { dur, run(t) {
          drawGameOver(overC, over.width, over.height, t, { p, theme: data.theme, lost: e.lost, cause: e.cause, dur });
          if (t < dur) return;
          over.classList.add('hidden');
          const d = disp.get(e.pid); if (d) { [d.x, d.y] = at(e.to); d.square = e.to; }
          say(T('{0} torna alla partenza e perde {1} monete', name(e.pid), e.lost), 'curse');
        } };
      }
      case 'plant': say(T('{0} trova una pianta magica', name(e.pid)), 'sq_plant'); float(e.pid, '', '#fff', 'sq_plant'); sfx.heal(); return { dur: 0 };
      case 'cannon_choice': say(T('{0} sale sul cannone', name(e.pid)), 'sq_cannon'); sfx.item(); return { dur: 0 };
      case 'cannon': {
        const a = disp.get(e.pid), b = disp.get(e.target);
        say(T('{0} spara a {1}!', name(e.pid), name(e.target)), 'sq_cannon'); sfx.boom();
        if (!a || !b) return { dur: DUR };
        const from = [a.x, a.y], to = [b.x, b.y], fly = DUR * .75;
        return { dur: DUR, run(t) {
          const k = Math.min(1, t / fly);
          if (k < 1) ball = { x: from[0] + (to[0] - from[0]) * k, y: from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 220, k };
          else if (ball) { ball = null; sfx.boom(); floats.push({ x: to[0], y: to[1], text: '', color: '#fff', sign: 'boom', t: 0, big: true, blast: true }); }
        } };
      }
      case 'glitch': {
        const d = disp.get(e.pid);
        say(T('Glitch! {0} finisce chissà dove', name(e.pid)), 'sq_glitch'); sfx.glitch(); layer.classList.add('glitching');
        return { dur: DUR, run(t) {
          noise = t < DUR ? 1 : 0;
          if (d && t > DUR * .5 && d.square !== e.to) { [d.x, d.y] = at(e.to); d.square = e.to; }
          if (t >= DUR) layer.classList.remove('glitching');
        } };
      }
      case 'frozen': say(T('{0} è congelato e salta il turno', name(e.pid)), 'ice'); sfx.ice(); {
        const d = disp.get(e.pid), x = d?.px, y = d?.py, s = d?.size;
        return { dur: DUR, run(t) {
          if (!d || t < DUR * .7 || !d.fx.frozen) return;
          d.fx.frozen = false; sfx.crack();       // il cubo va in pezzi
          prop(.7, q => { for (let i = 0; i < 12; i++) { const a = i * .524, m = s * (.4 + q * 1.5); c.save(); c.globalAlpha = 1 - q / .7; c.translate(x + Math.cos(a) * m, y + Math.sin(a) * m + q * q * s * 1.6); c.rotate(a + q * 6); c.fillStyle = i % 2 ? '#dff7ff' : '#7ad6ef'; c.fillRect(-s * .09, -s * .09, s * .18, s * .18); c.restore(); } });
        } };
      }
      case 'trophy': say(T('{0} apre il forziere e vince un trofeo!', name(e.pid)), 'trophy'); big('trophy', `${name(e.pid)}!`); sfx.fanfare(); return { dur: DUR };
      case 'chest': chestsShown = e.squares; return { dur: DUR };
      case 'found': say(T('{0} trova un oggetto', name(e.pid)), 'sq_item'); float(e.pid, '', '#fff', 'sq_item'); sfx.item(); return { dur: DUR };
      case 'event': {
        const texts = { rain: N('Pioggia di monete'), lightning: N('Fulmine'), party: N('Festa: monete per tutti'), hole: N('Tasche bucate'), picnic: N('Picnic rigenerante') };
        say(`${T(texts[e.type])} (${name(e.pid)})`, e.type); big(e.type); e.value > 0 ? sfx.heal() : sfx.hurt();
        return { dur: DUR };
      }
      case 'duel': say(T('{0} sfida {1}!', name(e.pid), name(e.target)), 'sq_duel'); sfx.turn(); return { dur: 0 };
      case 'duel_won': say(T('Vince {0}: ruba {1} monete', name(e.pid), e.coins), 'sq_duel'); sfx.fanfare(); return { dur: DUR };
      case 'duel_draw': say(T('Duello pari: nessuno ruba niente'), 'sq_duel'); return { dur: DUR };
      case 'round': say(T('Round {0}', e.n)); return { dur: 0 };
      default: return { dur: 0 };
    }
  }

  function sync() {
    for (const p of state.players) {
      let d = disp.get(p.id);
      if (!d) disp.set(p.id, d = { x: 0, y: 0, square: -1, fx: {} });
      if (!queue.length && !step) { const [x, y] = at(p.pos); d.x = x; d.y = y; d.square = p.pos; d.wide = d.tall = 1; d.lean = 0; d.fx = { frozen: p.frozen, curse: !!p.curse, shield: p.shield, ghost: p.ghost }; }
    }
    if (!queue.length && !step) { chestsShown = state.chests; gate = state.gate; drop = 1; hot = state.lava; lobs = []; }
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
    hot.forEach(sq => lava(c, ...at(sq), r, t, sq));
    for (const sq of state.traps) drawTrap(c, at(sq)[0], at(sq)[1], r * 1.2);
    const now = turnTime(); if (now !== null) set(time, now);
    for (const sq of chestsShown) {
      const [x, y] = at(sq);
      c.fillStyle = 'rgba(255,201,60,.35)'; c.strokeStyle = '#ffc93c'; c.lineWidth = r * .16; c.beginPath(); c.arc(x, y, r * (1.35 + .1 * Math.sin(t * 4)), 0, 7); c.fill(); c.stroke();
      drawChest(c, x, y - r * .25, r * 1.55);
    }
    if (gate) drawGate(c, view, gate, drop);
    const turn = state.turn;
    if (turn && !queue.length && !step && ['choice', 'gate'].includes(turn.step)) {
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
      d.px = x; d.py = y; d.size = size;
      const fx = d.fx;
      c.globalAlpha = fx.ghost ? .45 : p.connected ? 1 : .6;
      // segnaposto: ombra a terra, punta e faccia
      if (mine) { c.strokeStyle = ring; c.lineWidth = r * .18; c.beginPath(); c.arc(d.x, d.y, r * 1.3, 0, 7); c.stroke(); }
      c.fillStyle = 'rgba(11,47,42,.4)'; c.beginPath(); c.ellipse(x, y + size * .82, size * .4, size * .14, 0, 0, 7); c.fill();
      c.fillStyle = ring; c.beginPath(); c.moveTo(x - size * .3, y - lift + size * .48); c.lineTo(x + size * .3, y - lift + size * .48); c.lineTo(x, y - lift + size * .84); c.closePath(); c.fill();
      if (d.wide === 1 && !d.lean) drawAnimal(c, p.animal, x, y - lift, size, p.color, ring);
      else { c.save(); c.translate(x, y - lift); c.rotate(d.lean || 0); c.scale(d.wide || .01, d.tall || .01); drawAnimal(c, p.animal, 0, 0, size, p.color, ring); c.restore(); }
      c.globalAlpha = 1;
      if (fx.frozen) iceCube(c, x, y - lift, size);
      if (fx.shield) bubble(c, x, y - lift, size, t);
      if (fx.curse) curseCloud(c, x, y - lift - size * .78, size, t);
      if (fx.ghost) drawIcon(c, 'ghost', x + size * .55, y - lift - size * .4, size * .6);
    }
    if (ball) {
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(ball.x, ball.y, r * .75, 0, 7); c.fill();
      c.fillStyle = '#1d2433'; c.beginPath(); c.arc(ball.x, ball.y, r * .55, 0, 7); c.fill();
      c.fillStyle = '#7d8aa5'; c.beginPath(); c.arc(ball.x - r * .18, ball.y - r * .18, r * .15, 0, 7); c.fill();
    }
    if (bomb) drawBomb(t);
    for (const [x, y, q] of lobs) { c.fillStyle = 'rgba(255,201,60,.45)'; c.beginPath(); c.arc(x, y, r * .8, 0, 7); c.fill(); c.fillStyle = q % .2 < .1 ? '#ff6a1f' : '#ff8a2a'; c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); }
    for (let i = props.length - 1; i >= 0; i--) { const p = props[i]; p.t += dt; if (p.t >= p.dur) props.splice(i, 1); else p.draw(p.t); }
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
      const text = [die.bonus && T('+{0} razzo', die.bonus), die.back && T('all\'indietro!')].filter(Boolean).join(' · ');
      c.strokeText(text, cx, cy + s * .85); c.fillText(text, cx, cy + s * .85);
    }
  }

  function panel() {
    const s = state, turn = s.turn;
    const head = s.mode === 'rounds' ? [T('Round {0}', s.round), h('span', null, T('di {0}', s.target))] : [T('Round {0}', s.round), h('span', null, T('si vince a {0}', s.target)), icon('trophy', 34)];
    fill(side, h('div', { class: 'roundbox' }, head), ...s.players.map(p => h('div', {
      class: 'prow' + (turn?.pid === p.id ? ' turn' : '') + (p.connected ? '' : ' off'),
    }, avatar(p.animal, p.color, 58), h('div', { class: 'info' },
      h('div', { class: 'name' }, p.name),
      h('div', { class: 'life' }, h('i', null, h('b', { class: p.hp <= data.maxHp / 2 ? 'low' : '', style: `width:${p.hp / data.maxHp * 100}%` })), `${p.hp}/${data.maxHp}${p.connected ? '' : ' · ' + T('in pausa')}`)),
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
      title([turn?.pid, turn?.step, s.phase, getLang()], () => {
        steps(left);
        clear(banner);
        const p = turn && turn.pid !== null && player(turn.pid);
        if (!p) return;
        const what = T({ action: N('tocca a te!'), choice: N('scegli la strada'), gate: N('scegli la strada da chiudere'), duel: N('scegli chi sfidare'), dueling: N('duello!'), plant: N('scegli dalla pianta'), cannon: N('scegli il bersaglio'), discard: N('scarta un oggetto') }[turn.step]);
        banner.append(h('div', null, avatar(p.animal, p.color, 54), `${p.name}: ${what}`), h('div', { class: 'right' }, stepsBox, h('div', { class: 'time' }, h('span', null, T('Tempo')), time)));
        time.parentNode.classList.toggle('hidden', turnTime() === null);
      });
      if (turn?.step === 'choice') { if (!queue.length && !step) steps(turn.steps); } else if (!turn) steps(0);
      banner.classList.toggle('hidden', [duel.update(s), revenge.update(s)].some(Boolean));
    },
    events: list => { if (view) queue.push(...list.filter(e => e.k !== 'private')); },
    resize() { if (view) { view = null; prepare(); sync(); } },
    destroy() { cancelAnimationFrame(raf); duel.destroy(); revenge.destroy(); },
  };
}
