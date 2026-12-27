// Il telefono durante i turni: le proprie statistiche, l'inventario segreto e le azioni.
import { h, clear, fill, keyed } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { SQUARES, drawBoard, drawChest, drawGate, drawTrap, fitBoard } from '../board.js';
import { lava } from '../effects.js';
import { timerBar } from '../mg/kit.js';
import { duelScreen } from './duel.js';
import { betScreen } from './bets.js';
import { ring } from './ring.js';
import { revengePhone } from '../revenge.js';

// la legenda: cosa fa ogni casella di questo tabellone
function legend(data) {
  const el = h('div', { class: 'overlay', onclick: e => { if (e.target === el) el.remove(); } }, h('div', { class: 'sheet scroll legend' }, h('h1', null, 'Le caselle'),
    data.legend.map(s => { const [face, edge] = SQUARES[s.type] || SQUARES.empty; return h('div', { class: 'square' }, h('i', { style: `background:${face};box-shadow:0 4px 0 ${edge}` }, s.type === 'empty' ? null : icon('sq_' + s.type, 34)), h('div', null, h('b', null, s.name), h('p', null, s.desc))); }),
    h('button', { class: 'good big', onclick: () => el.remove() }, 'Ho capito')));
  document.body.append(el);
}

export function header(state, data, api) {
  const me = state.players.find(p => p.id === state.you);
  if (!me) return null;
  const gear = state.host ? h('button', { 'aria-label': 'Comandi dell\'host', onclick: api.commands }, icon('gear', 26)) : null;
  if (state.solo) return h('div', { class: 'me' }, h('span', { class: 'face' }, avatar(me.animal, me.color, 54)), h('div', { class: 'name' }, me.name), h('div', { class: 'tools' }, gear));
  const status = [me.frozen && 'ice', me.curse && 'curse', me.shield && 'shield', me.ghost && 'ghost'].filter(Boolean);
  return h('div', { class: 'me' }, h('span', { class: 'face' }, avatar(me.animal, me.color, 54)), h('div', { class: 'name' }, me.name, status.map(s => icon(s, 28))),
    h('div', { class: 'tools' }, gear, h('button', { 'aria-label': 'Cosa fanno le caselle', onclick: () => legend(data) }, icon('info', 26))),
    h('div', { class: 'stats' }, h('span', { class: 'stat', 'data-stat': 'heart' }, icon('heart', 24), `${me.hp}/${data.maxHp}`), h('span', { class: 'stat', 'data-stat': 'coins' }, icon('coins', 24), me.coins), h('span', { class: 'stat' }, icon('trophy', 24), me.trophies)));
}

export function playerButtons(state, data, ids, onPick, disabledIf = () => false) {
  return h('div', { class: 'list' }, state.players.filter(p => ids.includes(p.id)).map(p => h('button', {
    class: 'person', disabled: disabledIf(p), onclick: () => onPick(p.id),
  }, avatar(p.animal, p.color, 36), h('span', { class: 'name' }, p.name), p.ghost ? icon('ghost', 26) : null,
    h('span', { class: 'stats' }, icon('heart', 18), `${p.hp}/${data.maxHp}`, icon('coins', 18), p.coins))));
}

export function itemGrid(data, inventory, onPick) {
  return h('div', { class: 'items' }, [0, 1, 2].map(i => {
    const id = inventory[i];
    if (!id) return h('div', { class: 'item empty' });
    const info = data.items[id];
    return h('button', { class: 'item', onclick: () => onPick(id, i) }, icon(id, 50), info.name);
  }));
}

export function discardPanel(data, inventory, send) {
  return [h('h2', null, 'Inventario pieno'), h('p', null, 'Tocca l\'oggetto da buttare via.'),
    h('div', { class: 'list' }, inventory.map((id, i) => h('button', { class: 'person', onclick: () => send({ t: 'act', a: 'discard', index: i }) },
      icon(id, 38), h('span', { class: 'name' }, data.items[id].name + (i === inventory.length - 1 ? ' (nuovo)' : '')))))];
}

export default function game(root, api) {
  let state, overlay = null, turnKey = null, duelUi = null, betUi = null, revengeUi = null, rung = null, called = null;
  const changed = keyed();
  const bar = timerBar(api);
  const top = h('div'), body = h('div', { class: 'screen scroll' });
  const screen = h('div', { class: 'screen' }, top, bar.el, body);
  root.append(screen);

  const close = () => { overlay?.remove(); overlay = null; };
  function sheet(...content) {
    close();
    overlay = h('div', { class: 'overlay', onclick: e => { if (e.target === overlay) close(); } },
      h('div', { class: 'sheet scroll' }, content, h('button', { class: 'small', onclick: close }, 'Chiudi')));
    document.body.append(overlay);
  }
  const act = msg => { close(); api.send({ t: 'act', ...msg }); };

  function itemSheet(id, usable) {
    const data = api.data(), info = data.items[id];
    const me = state.players.find(p => p.id === state.you);
    const head = [h('div', { class: 'bigicon' }, icon(id, 92)), h('h1', null, info.name), h('p', null, info.desc)];
    if (!usable) return sheet(head);
    const use = extra => act({ a: 'use', item: id, ...extra });
    if (info.target === 'player') {
      sheet(head, h('h2', null, 'Contro chi?'), playerButtons(state, data, state.players.map(p => p.id).filter(i => i !== me.id), target => use({ target }), p => p.ghost));
    } else if (info.target === 'value') {
      sheet(head, h('div', { class: 'values' }, [1, 2, 3, 4, 5, 6].map(value => h('button', { class: 'big accent', onclick: () => use({ value }) }, value))));
    } else if (info.target === 'square') {
      sheet(head, squarePicker(square => use({ square })));
    } else sheet(head, h('button', { class: 'good big', onclick: () => use({}) }, 'Usa'));
  }

  // mini-mappa per scegliere dove mettere la trappola, o quale strada chiudere (`only`)
  function squarePicker(onPick, only = null) {
    const data = api.data(), board = data.board;
    const W = 720, H = 540;
    const canvas = h('canvas', { width: W, height: H, class: 'fit', style: 'width:100%' });
    const c = canvas.getContext('2d'), view = fitBoard(board, 4, 4, W - 8, H - 8);
    let picked = null;
    const free = s => only ? only.includes(s) : s !== 0 && !state.chests.includes(s) && !state.traps.includes(s) && !state.lava.includes(s);
    const ok = h('button', { class: 'good big', disabled: true, onclick: () => onPick(picked) }, only ? 'Tocca una strada' : 'Tocca una casella');
    function draw() {
      c.clearRect(0, 0, W, H); drawBoard(c, board, view, data.theme);
      for (const s of state.lava) lava(c, ...view.points[s], view.r, 1, s);
      for (const s of state.traps) drawTrap(c, ...view.points[s], view.r * 1.3);
      for (const s of state.chests) drawChest(c, ...view.points[s], view.r * 1.8);
      for (const p of state.players) {
        const [x, y] = view.points[p.pos];
        c.fillStyle = p.color; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x + (p.id % 3 - 1) * 6, y - 4, view.r * .6, 0, 7); c.fill(); c.stroke();
      }
      if (state.gate) drawGate(c, view, state.gate);
      if (only) {
        for (const s of only) if (s !== picked) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(...view.points[s], view.r * 1.25, 0, 7); c.stroke(); }
        if (picked !== null) drawGate(c, view, [board.find(s => s.next.length > 1 && s.next.includes(picked)).id, picked]);
      }
      if (picked !== null) { c.strokeStyle = '#ffc93c'; c.lineWidth = 9; c.beginPath(); c.arc(...view.points[picked], view.r * 1.5, 0, 7); c.stroke(); }
    }
    canvas.addEventListener('pointerdown', e => {
      const box = canvas.getBoundingClientRect();
      const x = (e.clientX - box.left) * W / box.width, y = (e.clientY - box.top) * H / box.height;
      let best = null, dist = view.r * 2.5;
      view.points.forEach(([px, py], i) => { const d = Math.hypot(px - x, py - y); if (d < dist && free(i)) { dist = d; best = i; } });
      if (best === null) return;
      picked = best; ok.disabled = false; ok.textContent = only ? 'Chiudi questa' : 'Piazza qui'; draw();
    });
    draw();
    return h('div', { class: 'list' }, canvas, ok);
  }

  function arrow(from, to) {
    const b = api.data().board;
    const angle = Math.atan2(b[to].y - b[from].y, b[to].x - b[from].x);
    return h('span', { style: `display:inline-block;transform:rotate(${angle}rad)` }, icon('arrow', 78));
  }

  function render() {
    const data = api.data(), { turn, me } = state;
    fill(top, header(state, data, api) || '');
    clear(body);
    if (!me) return body.append(h('div', { class: 'grow' }, h('h2', null, 'Partita in corso'), h('p', null, 'Potrai giocare alla prossima.')));
    const mine = turn.pid === state.you;
    const current = state.players.find(p => p.id === turn.pid);
    const inventory = (usable, title = 'I tuoi oggetti') => [h('div', { class: 'tray' }, h('h2', null, title), itemGrid(data, me.inventory, id => itemSheet(id, usable)))];
    if (me.mustDiscard) return body.append(...discardPanel(data, me.inventory, api.send));
    if (mine && turn.busy && !state.revenge) body.append(h('div', { class: 'grow' }, h('h2', null, 'Guarda la TV…')), ...inventory(false));
    else if (mine && turn.step === 'action') {
      const usable = !turn.itemUsed;
      body.append(h('h1', null, 'Tocca a te!'), h('div', { class: 'grow' },
        h('button', { class: 'accent roll', onclick: () => act({ a: 'roll' }) }, icon('die', 128), 'Lancia il dado')),
        ...inventory(usable, !me.inventory.length ? 'Nessun oggetto per ora' : usable ? 'Vuoi usare un oggetto prima?' : 'Oggetto già usato'));
    } else if (mine && turn.step === 'choice') {
      const from = current.pos;
      body.append(h('h1', null, 'Da che parte?'), h('p', null, turn.steps === 1 ? 'Ti resta 1 passo' : `Ti restano ${turn.steps} passi`), h('div', { class: 'grow' }, h('div', { class: 'arrows' },
        turn.choices.map(square => h('button', { class: 'accent', 'data-square': square, onclick: () => act({ a: 'choose', square }) }, arrow(from, square)))),
        h('p', { class: 'muted' }, 'Sulla TV le due strade lampeggiano.')));
    } else if (mine && turn.step === 'duel') {
      body.append(h('h1', null, 'Chi sfidi?'), h('p', null, 'Il vincitore ruba 5 monete allo sconfitto.'), playerButtons(state, data, turn.choices, target => act({ a: 'duel', target })));
    } else if (mine && turn.step === 'plant') {
      body.append(h('h1', null, 'La pianta magica'), h('p', null, 'Raccogli un oggetto: gli altri non vedono quale.'), h('div', { class: 'list' }, (turn.offers || []).map(id => h('button', { class: 'person', 'data-item': id, onclick: () => act({ a: 'plant', item: id }) },
        icon(id, 54), h('span', { style: 'flex:1' }, h('b', null, data.items[id].name), h('p', { style: 'text-align:left;font-weight:500;font-size:15px' }, data.items[id].desc))))));
    } else if (mine && turn.step === 'cannon') {
      body.append(h('div', { style: 'text-align:center' }, icon('sq_cannon', 84)), h('h1', null, 'A chi spari?'), h('p', null, 'Il colpo toglie 8 HP e 3 monete. Lo scudo lo para.'), playerButtons(state, data, turn.choices, target => act({ a: 'cannon', target })));
    } else if (mine && turn.step === 'gate') {
      body.append(h('h1', null, 'Quale strada chiudi?'), h('p', null, 'Resta chiusa fino al tuo prossimo turno.'), squarePicker(square => act({ a: 'gate', square }), turn.choices));
    } else {
      body.append(h('div', { class: 'grow' }, current && avatar(current.animal, current.color, 130),
        h('h2', null, current ? (state.revenge ? 'Una rivincita: guarda la TV!' : state.duel ? 'Duello in corso: guarda la TV!' : mine ? 'Il tuo turno' : `Turno di ${current.name}`) : 'Un attimo…')), ...inventory(false));
    }
  }

  // la rivincita, solo sul telefono di chi è appena finito a 0 HP
  function revenge() {
    if (!(state.you in (state.revenge?.lost || {}))) { revengeUi?.destroy(); revengeUi = null; return; }
    if (!revengeUi) { close(); revengeUi = revengePhone(api); }
    revengeUi.update(state);
  }

  // chi guarda un duello e ha qualche moneta può puntare
  function bets() {
    if (!state.duel?.bet) { betUi?.destroy(); betUi = null; return; }
    if (!betUi) { close(); betUi = betScreen(api); }
    betUi.update(state);
  }

  function duel() {
    const d = state.duel;
    const me = d && d.pids.includes(state.you);
    if (!me) { duelUi?.destroy(); duelUi = null; screen.classList.remove('hidden'); return false; }
    if (!duelUi) { close(); duelUi = duelScreen(api); screen.classList.add('hidden'); }
    duelUi.update(state);
    return true;
  }

  return {
    update(s) {
      state = s;
      bar.set(s.turn.deadline);
      bar.el.style.visibility = s.turn.pid === s.you && !s.turn.busy && !s.duel ? 'visible' : 'hidden';
      const key = `${s.turn.n}/${s.turn.step}`;
      if (key !== turnKey) {
        turnKey = key; close();
        if (s.turn.pid === s.you) api.vibrate([80, 60, 80]);
      }
      // suona una volta sola, quando si può davvero giocare (non mentre la TV mostra ancora altro)
      if (s.turn.pid === s.you && s.turn.step === 'action' && !s.turn.busy && !s.duel && rung !== s.turn.n) { rung = s.turn.n; ring('turn'); }
      if (s.duel?.stage === 'ready' && s.duel.pids.includes(s.you) && s.turn.pid !== s.you && called !== s.duel.n) { called = s.duel.n; ring('duel'); api.vibrate([100, 60, 100, 60, 250]); }
      revenge(); bets();
      if (duel()) return;
      changed([s.players, s.turn.pid, s.turn.step, s.turn.busy, s.turn.itemUsed, s.turn.choices, s.me, s.host, s.chests, s.traps, s.lava, s.gate, !!s.duel, !!s.revenge], render);
    },
    destroy() { close(); bar.stop(); duelUi?.destroy(); betUi?.destroy(); revengeUi?.destroy(); },
  };
}
