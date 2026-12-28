import { connect } from '../net.js';
import { keepAwake } from '../awake.js';
import { h, clear } from '../dom.js';
import { icon } from '../icons.js';
import lobby from './lobby.js';
import board from './board.js';
import { prelobby, play, results, table, end } from './flow.js';
import { commandPanel } from '../commands.js';
import { unlock, setVolumes, music } from './sound.js';
import { setLang, tr } from '../i18n.js';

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
const screens = { lobby, turn: board, prelobby, minigame: play, results, table, end };
const api = { send: m => net.send(m), now: () => net.now(), speed: () => net.speed(), data: () => data };

const theme = s => s.solo || ['prelobby', 'minigame', 'results'].includes(s.phase) ? 'mg' : s.phase === 'lobby' ? s.settings.theme : data.theme;
const TRACKS = { garden: 'giardino', desert: 'deserto', pixel: 'pixel', pirates: 'pirati', castle: 'castello', glacier: 'ghiacciaio', volcano: 'vulcano', space: 'spazio' };
const panel = commandPanel(m => net.send(m));
// una musica per la sala d'attesa e una per ambientazione; nei minigiochi e nei duelli resta in sottofondo
// (tranne che nell'orchestra: lì suonano i telefoni)
function soundtrack(s) {
  setVolumes(s.volumes);
  music(s.volumes.music ? (s.phase === 'lobby' ? 'lobby' : TRACKS[data.theme]) : null, s.phase === 'minigame' && s.mg.id === 'orchestra' ? 0 : theme(s) === 'mg' || s.duel || s.revenge ? .4 : 1);
}
function show(s) {
  state = s;
  if (s.settings) setLang(s.settings.tvLang);      // la TV ha la sua lingua, scelta dall'host
  sound.textContent = tr('sound');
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
  if (panel.isOpen) playing ? panel.update(s) : panel.close();
  if (String(playing) === barKey) return;
  barKey = String(playing);
  clear(hostbar);
  if (playing) hostbar.append(h('button', { onclick: () => panel.open(state) }, icon('gear', 26), 'Comandi'));
}

keepAwake();                                    // il PC resta sveglio da run.py; questo vale per la scheda della TV
const net = connect({
  role: 'tv',
  onState: s => { window.partyState = s; show(s); },
  onMessage: msg => {
    if (msg.t === 'static') { data = msg; if (state) show(state); }
    else if (msg.t === 'error') current?.error?.(msg.k ? tr(msg.k, msg.n).replace(/\.?$/, '.') : msg.m);
    else if (msg.t === 'events') current?.events?.(msg.list);
    else current?.message?.(msg);
  },
});
