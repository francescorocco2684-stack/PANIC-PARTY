// La schermata unica delle impostazioni, uguale su PC e telefono dell'host.
import { h, fill, keyed } from './dom.js';
import { icon } from './icons.js';
import { volumeSliders } from './commands.js';
import { SQUARES, thumbnail, themed } from './board.js';

export function summary(settings, catalog) {
  const active = catalog.minigames.filter(m => settings.minigames.includes(m.id) && !(settings.noMotion && m.motion));
  const map = catalog.maps.find(m => m.id === settings.map), theme = catalog.themes.find(t => t.id === settings.theme);
  return [
    `${theme.name} · mappa ${map.name.toLowerCase()}, ${map.size} caselle`,
    settings.mode === 'rounds' ? `${settings.target} round: vince chi ha più trofei` : `Vince chi arriva a ${settings.target} trofei`,
    `${active.length} minigiochi su ${catalog.minigames.length}${settings.noMotion ? ' · senza movimento' : ''}`,
    `${settings.maxHp} HP · ${settings.startCoins} monete · ${settings.chests === 1 ? '1 forziere' : `${settings.chests} forzieri`} da ${settings.chestCost}`,
    `${settings.turnTimeout} s per turno · ${settings.items.length} oggetti su ${catalog.items.length} · ${!Object.values(settings.volumes).some(Boolean) ? 'senza suoni' : settings.volumes.music ? 'musica e suoni' : 'senza musica'}`,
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

  function update({ settings: s, catalog: c }) {
    sliders.update(s.volumes);
    changed([{ ...s, volumes: 0 }], () => {
      const theme = c.themes.find(t => t.id === s.theme);
      const numbers = [['maxHp', 'HP'], ['startCoins', 'Monete iniziali'], ['chests', 'Forzieri'], ['chestCost', 'Costo del forziere'], ['turnTimeout', 'Secondi per turno']];
      fill(body,
        h('h1', null, 'Impostazioni partita'),
        group('Ambientazione', c.themes.map(t => chip(s.theme === t.id, [h('i', { style: `flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${SQUARES[t.square][0]}` }, icon('sq_' + t.square, 34)), t.name], () => patch({ theme: t.id }), { 'data-theme-id': t.id })),
          h('p', { style: 'width:100%;text-align:left' }, ...[theme, theme.extra].filter(Boolean).flatMap((x, i) => [i ? h('br') : null, `${x.label}: ${x.special[0].toLowerCase()}${x.special.slice(1)}`]))),
        group('Mappa', c.maps.map(m => chip(s.map === m.id, [thumbnail(themed(m, theme), 96, 64), h('span', null, m.name, h('small', null, `${m.size} caselle`))], () => patch({ map: m.id }), { 'data-map': m.id, cls: ' mapchip' }))),
        group('A turni (round)', c.rounds.map(v => chip(s.mode === 'rounds' && s.target === v, v, () => patch({ mode: 'rounds', target: v }), { 'data-mode': 'rounds', 'data-target': v }))),
        group('A trofei', c.trophies.map(v => chip(s.mode === 'trophies' && s.target === v, v, () => patch({ mode: 'trophies', target: v }), { 'data-mode': 'trophies', 'data-target': v }))),
        group('Minigiochi',
          chip(s.noMotion, (s.noMotion ? '✔ ' : '') + 'Escludi giochi di movimento', () => patch({ noMotion: !s.noMotion })),
          c.minigames.map(m => chip(s.minigames.includes(m.id) && !(s.noMotion && m.motion), m.name + (m.min > 2 ? ` (${m.min}+)` : ''),
            () => patch({ minigames: toggle(s.minigames, m.id) }), { disabled: s.noMotion && m.motion }))),
        ...numbers.map(([key, title]) => group(title, c[key].map(v => chip(s[key] === v, v, () => patch({ [key]: v }))))),
        group('Oggetti attivi', c.items.map(i => chip(s.items.includes(i.id), [icon(i.id, 26), i.name], () => patch({ items: toggle(s.items, i.id) })))),
        h('section', null, h('h2', null, 'Volumi della TV'), sliders.el));
    });
  }
  return { el, update, close: () => el.remove(), get open() { return el.isConnected; } };
}
