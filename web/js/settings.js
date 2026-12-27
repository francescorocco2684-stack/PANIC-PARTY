// La schermata unica delle impostazioni, uguale su PC e telefono dell'host.
import { h, fill, keyed } from './dom.js';
import { icon } from './icons.js';
import { volumeSliders } from './commands.js';
import { SQUARES, thumbnail, themed } from './board.js';

const needs = (m, players) => m.min > Math.max(players, 2);      // troppo pochi, adesso, per questo gioco

export function summary(settings, catalog, players) {
  const active = catalog.minigames.filter(m => settings.minigames.includes(m.id) && !(settings.noMotion && m.motion));
  const games = `${active.length} minigiochi su ${catalog.minigames.length}${settings.noMotion ? ' · senza movimento' : ''}`;
  const sound = !Object.values(settings.volumes).some(Boolean) ? 'senza suoni' : settings.volumes.music ? 'musica e suoni' : 'senza musica';
  if (settings.mode === 'solo') return [`Solo minigiochi · ${settings.target ? `${settings.target} sfide` : `uno per tipo (${active.filter(m => m.min <= players).length})`}`, 'Niente tabellone: si vince a punti', games, sound];
  const map = catalog.maps.find(m => m.id === settings.map), theme = catalog.themes.find(t => t.id === settings.theme);
  return [
    `${theme.name} · mappa ${map.name.toLowerCase()}, ${map.size} caselle`,
    settings.mode === 'rounds' ? `${settings.target} round: vince chi ha più trofei` : `Vince chi arriva a ${settings.target} ${settings.target === 1 ? 'trofeo' : 'trofei'}`,
    games,
    `${settings.maxHp} HP · ${settings.startCoins} monete · ${settings.chests === 1 ? '1 forziere' : `${settings.chests} forzieri`} da ${settings.chestCost}`,
    `${settings.turnTimeout} s per turno · ${settings.items.length} oggetti su ${catalog.items.length} · ${sound}`,
  ];
}

export function settingsPanel(send, onClose) {
  const body = h('div', { class: 'settings' });
  const el = h('div', { class: 'overlay' }, h('div', { class: 'sheet' }, body,
    h('button', { class: 'good big', onclick: () => { el.remove(); onClose?.(); } }, 'Fatto')));
  const changed = keyed(), sliders = volumeSliders(v => send({ t: 'host', a: 'volumes', set: v }));
  const patch = set => send({ t: 'settings', set });
  const chip = (on, label, onclick, extra = {}) => h('button', { class: 'small' + (on ? ' primary' : '') + (extra.cls || ''), onclick, 'aria-pressed': String(on), ...extra, cls: null }, label);
  const group = (title, ...content) => h('section', null, h('h2', null, title), h('div', { class: 'chips' }, content));
  const toggle = (list, id) => list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  const last = { rounds: 10, trophies: 3, solo: 5 };        // l'ultimo numero di ogni modalità
  // − numero +: toccare uno dei tre rende attiva quella modalità
  function stepper(s, mode, title, list) {
    const on = s.mode === mode, value = last[mode];
    const set = v => { last[mode] = v; patch({ mode, target: v }); };
    const step = (d, label) => h('button', { class: 'small', 'data-mode': mode, 'data-step': d, 'aria-label': `${title}: ${label}`, disabled: !list.includes(value + d), onclick: () => set(last[mode] + d) }, d < 0 ? '−' : '+');
    return group(title + (on ? ' · scelta' : ''), step(-1, 'uno in meno'),
      chip(on, String(value), () => set(last[mode]), { 'data-mode': mode, 'data-target': value, style: 'min-width:4em;justify-content:center' }),
      step(1, 'uno in più'));
  }

  function update({ settings: s, catalog: c, players: { length: n } }) {
    sliders.update(s.volumes);
    last[s.mode] = s.target;
    changed([{ ...s, volumes: 0 }, n], () => {
      const theme = c.themes.find(t => t.id === s.theme);
      const numbers = [['maxHp', 'HP'], ['startCoins', 'Monete iniziali'], ['chests', 'Forzieri'], ['chestCost', 'Costo del forziere'], ['turnTimeout', 'Secondi per turno']];
      const solo = s.mode === 'solo';
      const board = () => [
        group('Ambientazione', c.themes.map(t => chip(s.theme === t.id, [h('i', { style: `flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${SQUARES[t.square][0]}` }, icon('sq_' + t.square, 34)), t.name], () => patch({ theme: t.id }), { 'data-theme-id': t.id })),
          h('p', { style: 'width:100%;text-align:left' }, ...[theme, theme.extra].filter(Boolean).flatMap((x, i) => [i ? h('br') : null, `${x.label}: ${x.special[0].toLowerCase()}${x.special.slice(1)}`]))),
        group('Mappa', c.maps.map(m => chip(s.map === m.id, [thumbnail(themed(m, theme), 96, 64), h('span', null, m.name, h('small', null, `${m.size} caselle`))], () => patch({ map: m.id }), { 'data-map': m.id, cls: ' mapchip' }))),
        stepper(s, 'rounds', 'A turni (round)', c.rounds),
        stepper(s, 'trophies', 'A trofei', c.trophies)];
      fill(body,
        h('h1', null, 'Impostazioni partita'),
        group('Modalità',
          chip(!solo, 'Tabellone', () => solo && patch({ mode: 'rounds', target: last.rounds }), { 'data-kind': 'board' }),
          chip(solo, 'Solo minigiochi', () => patch({ mode: 'solo', target: last.solo }), { 'data-kind': 'solo' })),
        ...(solo ? [group('Quanti minigiochi', [...c.solo, 0].map(v => chip(s.target === v, v || `Uno per tipo (${c.minigames.filter(m => s.minigames.includes(m.id) && !(s.noMotion && m.motion) && m.min <= n).length})`, () => patch({ mode: 'solo', target: v }), { 'data-mode': 'solo', 'data-target': v })))] : board()),
        group('Minigiochi',
          chip(s.noMotion, (s.noMotion ? '✔ ' : '') + 'Escludi giochi di movimento', () => patch({ noMotion: !s.noMotion })),
          chip(false, 'Tutti', () => patch({ minigames: c.minigames.map(m => m.id) }), { 'data-games': 'all' }),
          chip(false, 'Nessuno', () => patch({ minigames: [] }), { 'data-games': 'none' }),
          c.minigames.map(m => chip(s.minigames.includes(m.id) && !(s.noMotion && m.motion), m.name + (needs(m, n) ? ` · servono ${m.min}` : m.min > 2 ? ` (${m.min}+)` : ''),
            () => patch({ minigames: toggle(s.minigames, m.id) }), { disabled: s.noMotion && m.motion, cls: needs(m, n) ? ' locked' : '' }))),
        ...(solo ? [] : [...numbers.map(([key, title]) => group(title, c[key].map(v => chip(s[key] === v, v, () => patch({ [key]: v }))))),
          group('Oggetti attivi', c.items.map(i => chip(s.items.includes(i.id), [icon(i.id, 26), i.name], () => patch({ items: toggle(s.items, i.id) }))))]),
        h('section', null, h('h2', null, 'Volumi della TV'), sliders.el));
    });
  }
  return { el, update, close: () => el.remove(), get open() { return el.isConnected; } };
}
