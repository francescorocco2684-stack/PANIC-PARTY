import { connect } from '../net.js';
import { keepAwake } from '../awake.js';
import { h, clear } from '../dom.js';
import lobby from './lobby.js';
import game from './game.js';
import { drawGameOver } from '../gameover.js';
import { createFrost } from './frost.js';
import { createEffects } from './fx.js';
import { commandPanel } from '../commands.js';
import { prelobby, play, results, table, end } from './flow.js';
import { initPhoneLang, languagesOn, errorText, say, T, getLang } from '../i18n.js';
import { langButton } from './lang.js';

initPhoneLang();
const app = document.getElementById('app');
// la riga del pulsante è tutta sua: non copre i comandi di nessuna schermata
function relabel() {
  net.send({ t: 'lang', l: getLang() });      // il server manda i contenuti nella lingua nuova
  if (last) keeping(last);
}
function keeping(s) {
  const written = [...app.querySelectorAll('input')].map(i => i.value);      // ridisegnando non si perde quello che si sta scrivendo
  show(s);
  app.querySelectorAll('input').forEach((i, k) => { i.value ||= written[k] || ''; });
}
const newLangButton = () => langButton(relabel).el;
const langBar = newLangButton();
if (languagesOn()) { document.body.classList.add('langs'); document.body.insertBefore(langBar, app); }
const status = h('div', { class: 'status hidden' });
document.body.append(status);

let current = null, currentKey = null, toastEl = null, data = null, last = null;
const screens = { lobby, turn: game, prelobby, minigame: play, results, table, end };

const panel = commandPanel(m => net.send(m));
const api = {
  commands: () => panel.open(last),
  send: msg => net.send(msg),
  // in sala d'attesa l'angolo è libero: il pulsante sta sopra la schermata (e scorre con lei), senza togliere spazio
  langButton: () => { if (!languagesOn()) return null; const el = newLangButton(); el.classList.add('corner'); return el; },
  now: () => net.now(),
  speed: () => net.speed(),
  data: () => data,
  toast(text, ms = 2600) {
    toastEl?.remove();
    toastEl = h('div', { class: 'toast' }, text);
    document.body.append(toastEl);
    const el = toastEl;
    setTimeout(() => el.remove(), ms);
  },
  vibrate: pattern => { try { navigator.vibrate?.(pattern); } catch { /* non disponibile */ } },
};

const theme = s => s.solo || ['prelobby', 'minigame', 'results'].includes(s.phase) ? 'mg' : s.phase === 'lobby' ? s.settings.theme : data.theme;
function show(state) {
  last = state;
  if (state.phase !== 'lobby' && !data) return;     // aspetta la mappa
  const key = state.solo ? 'solo-' + state.phase : state.phase;     // cambiando modalità si ridisegna
  if (key !== currentKey) {
    current?.destroy();
    clear(app);
    currentKey = key;
    current = screens[state.phase](app, api);
  }
  langBar.classList.toggle('hidden', state.phase === 'lobby');
  document.body.dataset.theme = theme(state);
  current.update(state);
  const me = state.players.find(p => p.id === state.you);
  const board = state.phase === 'turn' && !state.duel?.pids.includes(state.you) && !state.duel?.bet && !(state.you in (state.revenge?.lost || {}));
  frost.update(!!me?.frozen, board);
  fx.update(me, board);
  if (panel.isOpen) state.host && !['lobby', 'end'].includes(state.phase) ? panel.update(state) : panel.close();
}

// ---- quello che capita a chi ha in mano questo telefono, nello stesso momento in cui passa in TV
const later = (at, fn) => setTimeout(fn, Math.max(0, at - net.now()) / net.speed());
function gameOver(e) {
  const p = last?.players.find(x => x.id === e.pid);
  if (!p) return;
  const el = h('canvas', { class: 'gameover' }), k = Math.min(2, devicePixelRatio || 1), c = el.getContext('2d');
  el.width = innerWidth * k; el.height = innerHeight * k; el.style.width = innerWidth + 'px'; el.style.height = innerHeight + 'px';
  document.body.append(el);
  api.vibrate([200, 80, 200, 80, 400]);
  const start = performance.now(), dur = data.gameOverTime;
  const frame = () => {
    const t = (performance.now() - start) / 1000 * net.speed();
    if (t >= dur) return el.remove();
    drawGameOver(c, el.width, el.height, t, { p, theme: data.theme, lost: e.lost, cause: e.cause, dur });
    requestAnimationFrame(frame);
  };
  frame();
}
const player = id => last?.players.find(p => p.id === id);
// le cose da mostrare su questo telefono, anche quando le ha causate un altro: [scena, dettagli]
function scene(e) {
  const you = last?.you, me = player(you), mine = e.pid === you;
  if (!me) return null;
  if (e.k === 'private') return e.fx ? [e.fx, {}] : null;
  if (e.k === 'event') return mine || e.type === 'party' ? [e.type, {}] : null;
  if (e.k === 'teleport') {
    if (!(you in e.moves)) return null;
    return e.tornado ? ['tornado', {}] : ['swap', { me, other: player(+Object.keys(e.moves).find(id => +id !== you)) }];
  }
  if (!mine) return null;
  if (e.k === 'blackhole') return ['blackhole', { me, other: player(e.target) }];
  if (e.k === 'slide') return ['slide', { me, slideTime: data.slideTime }];
  if (e.k === 'eruption') return ['crater', {}];
  if (e.k === 'damage') return e.cause === 'lava' ? ['lava', {}] : e.cause === 'square' ? ['damage', {}] : null;
  // monete e cure hanno la loro scena solo quando non fanno già parte di una più grande
  if (e.k === 'coins' || e.k === 'heal') return e.cause && e.amount ? [e.k, {}] : null;
  return ['treasure', 'door', 'trophy', 'gate', 'barred'].includes(e.k) ? [e.k, {}] : null;
}
function glitch() { app.classList.add('glitching'); api.vibrate([40, 40, 40, 40, 40]); setTimeout(() => app.classList.remove('glitching'), 1200); }
const frost = createFrost({ later, speed: () => net.speed(), vibrate: api.vibrate });
const fx = createEffects({ later, speed: () => net.speed(), vibrate: api.vibrate, app });

const net = connect({
  role: 'phone',
  onStatus: ok => { status.textContent = T('Connessione persa, riprovo…'); status.classList.toggle('hidden', ok); },
  onState: s => { window.partyState = s; last && s.lang !== last.lang ? keeping(s) : show(s); },
  onMessage: msg => {
    if (msg.t === 'static') { data = msg; if (last) show(last); }
    else if (msg.t === 'events') for (const e of msg.list) {
      const extra = scene(e);
      if (extra) fx.show(extra[0], { ...e, ...extra[1] });
      if (e.k === 'private') e.fx ? later(e.at, () => api.toast(say(e.text), 4000)) : api.toast(say(e.text), 4000);
      else if (extra) continue;
      else if (e.pid === last?.you && e.k === 'blocked') fx.parry(e);
      else if (e.pid === last?.you && e.k === 'death') later(e.at, () => gameOver(e));
      else if (e.pid === last?.you && e.k === 'glitch') later(e.at, glitch);
      else if (e.pid === last?.you && e.k === 'freeze') frost.hit(e.at);
      else if (e.pid === last?.you && e.k === 'frozen') frost.skip(e.at);
      else if (e.pid === last?.you && fx.handles(e.k)) fx.hit(e);
    }
    else if (msg.t === 'error') { const text = errorText(msg); current?.error ? current.error(text, msg) : api.toast(text); }
    else if (msg.t === 'kicked') api.toast(T('Sei stato tolto dalla partita.'));
    else current?.message?.(msg);
  },
});

keepAwake();
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
