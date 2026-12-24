import { connect } from '../net.js';
import { h, clear } from '../dom.js';
import lobby from './lobby.js';
import board from './board.js';
import { prelobby, play, results, end } from './flow.js';
import { unlock, setEnabled, music } from './sound.js';

const stage = document.getElementById('stage');
function fit() {
  // almeno 1920x1080, poi si allarga (o si allunga) fino a riempire la finestra
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.width = Math.ceil(innerWidth / k) + 'px';
  stage.style.height = Math.ceil(innerHeight / k) + 'px';
  stage.style.transform = `scale(${k}) translate(-50%, -50%)`;
}
addEventListener('resize', () => { fit(); current?.resize?.(); });

const view = h('div', { class: 'layer' }), hostbar = h('div', { class: 'hostbar' });
// il browser fa partire l'audio solo dopo un clic
const sound = h('button', { class: 'soundbtn', onclick: () => { if (unlock()) sound.remove(); else setTimeout(() => unlock() && sound.remove(), 200); } }, 'Attiva audio');
addEventListener('pointerdown', () => setTimeout(() => unlock() && sound.remove(), 100));
stage.append(view, hostbar, sound);

let current = null, currentKey = null, data = null, state = null, barKey = '';
fit();
const screens = { lobby, turn: board, prelobby, minigame: play, results, end };
const api = { send: m => net.send(m), now: () => net.now(), speed: () => net.speed(), data: () => data };

const theme = s => ['prelobby', 'minigame', 'results'].includes(s.phase) ? 'mg' : s.phase === 'lobby' ? s.settings.theme : data.theme;
const TRACKS = { garden: 'giardino', desert: 'deserto', pixel: 'pixel' };
// una musica per la sala d'attesa e una per ambientazione; nei minigiochi e nei duelli resta in sottofondo
function soundtrack(s) {
  const set = s.phase === 'lobby' ? s.settings : data;
  music(set.sound && set.music ? (s.phase === 'lobby' ? 'lobby' : TRACKS[data.theme]) : null, theme(s) === 'mg' || s.duel ? .4 : 1);
}
function show(s) {
  state = s;
  if (s.phase !== 'lobby' && !data) return;       // aspetta la mappa
  if (s.phase !== currentKey) {
    current?.destroy();
    clear(view);
    currentKey = s.phase;
    current = screens[s.phase](view, api);
  }
  document.body.dataset.theme = theme(s);
  current.update(s);
  soundtrack(s);
  const playing = s.host && !['lobby', 'end'].includes(s.phase);
  const key = JSON.stringify([playing, playing && s.players.map(p => [p.id, p.name])]);
  if (key === barKey) return;
  barKey = key;
  clear(hostbar);
  if (!playing) return;
  const who = h('select', { onchange: () => {
    const p = state.players.find(x => x.id === +who.value);
    if (p && confirm(`Togliere ${p.name} dalla partita?`)) net.send({ t: 'host', a: 'remove', pid: p.id });
    who.value = '';
  } }, h('option', { value: '' }, 'Togli giocatore…'), s.players.map(p => h('option', { value: p.id }, p.name)));
  hostbar.append(h('button', { onclick: () => net.send({ t: 'host', a: 'skip' }) }, 'Salta'), who);
}

const net = connect({
  role: 'tv',
  onState: s => { window.partyState = s; show(s); },
  onMessage: msg => {
    if (msg.t === 'static') { data = msg; setEnabled(msg.sound); if (state) show(state); }
    else if (msg.t === 'error') current?.error?.(msg.m);
    else if (msg.t === 'events') current?.events?.(msg.list);
    else current?.message?.(msg);
  },
});
