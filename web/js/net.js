// Connessione WebSocket con riconnessione automatica e orologio del server.
import { getLang, setContentLang } from './i18n.js';

export function connect({ role, onState, onMessage, onStatus }) {
  let ws = null, retry = 0, speed = 1, offset = null, best = Infinity, timer = null, heard = 0, wait = null;
  const store = {
    get: () => { try { return localStorage.getItem('party-token'); } catch { return null; } },
    set: v => { try { v ? localStorage.setItem('party-token', v) : localStorage.removeItem('party-token'); } catch { /* navigazione privata */ } },
  };

  function send(msg) {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
  }
  const ping = () => send({ t: 'ping', c: performance.now() });

  function open() {
    clearTimeout(wait);
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    const mine = ws;
    ws.onopen = () => {
      if (mine !== ws) return mine.close();
      heard = performance.now(); retry = 0; best = Infinity;
      send({ t: 'hello', role, token: role === 'phone' ? store.get() : null, lang: getLang() });
      ping(); setTimeout(ping, 500); setTimeout(ping, 1500);
      clearInterval(timer); timer = setInterval(() => { best += 2; if (!document.hidden && performance.now() - heard > 9000) again(); else ping(); }, 2000);
      onStatus?.(true);
    };
    ws.onmessage = ev => {
      if (mine !== ws) return;
      heard = performance.now();
      const msg = JSON.parse(ev.data);
      if (msg.t === 'pong') {
        const now = performance.now(), rtt = now - msg.c;
        speed = msg.speed || 1;
        if (rtt <= best) { best = rtt; offset = msg.s + (rtt / 2) * speed - now * speed; }
      } else if (msg.t === 'welcome') store.set(msg.token);
      else if (msg.t === 'kicked') { store.set(null); onMessage?.(msg); }
      else if (msg.t === 'state') { setContentLang(msg.lang); onState(msg); }
      else onMessage?.(msg);
    };
    ws.onclose = () => {
      if (mine !== ws) return;
      clearInterval(timer);
      onStatus?.(false);
      wait = setTimeout(open, Math.min(3000, 300 * ++retry));
    };
  }
  // una linea muta (telefono appena sbloccato, Wi-Fi cambiato) si butta e se ne apre subito un'altra
  function again() { const old = ws; clearInterval(timer); onStatus?.(false); open(); old.close(); }
  open();
  // al ritorno in primo piano il telefono si ricollega subito
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (ws.readyState > 1) { retry = 0; return open(); }
    if (ws.readyState !== 1) return;
    const line = ws, asked = performance.now();
    ping(); setTimeout(() => { if (line === ws && heard < asked && !document.hidden) again(); }, 1500);
  });
  return {
    send,
    now: () => offset === null ? 0 : performance.now() * speed + offset,   // ms del server
    speed: () => speed,
  };
}
