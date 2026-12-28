// La schermata unica delle impostazioni, uguale su PC e telefono dell'host.
import { h, fill, keyed, set } from './dom.js';
import { icon } from './icons.js';
import { volumeSliders } from './commands.js';
import { LANGS, LANG_NAMES, languagesOn, tr, trn } from './i18n.js';
import { SQUARES, thumbnail, themed } from './board.js';

const needs = (m, players) => m.min > Math.max(players, 2);      // troppo pochi, adesso, per questo gioco

export function summary(settings, catalog, players) {
  const active = catalog.minigames.filter(m => settings.minigames.includes(m.id) && !(settings.noMotion && m.motion));
  const games = tr('gamesCount', active.length, catalog.minigames.length) + (settings.noMotion ? ` · ${tr('withoutMotion')}` : '');
  const sound = tr(!Object.values(settings.volumes).some(Boolean) ? 'quiet' : settings.volumes.music ? 'withMusic' : 'noMusic');
  if (settings.mode === 'solo') return [settings.target ? tr('soloSummary', settings.target) : tr('soloEach', active.filter(m => m.min <= players).length), tr('noBoard'), games, sound];
  const map = catalog.maps.find(m => m.id === settings.map), theme = catalog.themes.find(t => t.id === settings.theme);
  return [
    tr('themeMap', trn('theme.' + theme.id, theme.name), trn('map.' + map.id, map.name).toLowerCase(), map.size),
    settings.mode === 'rounds' ? tr('winRounds', settings.target) : settings.target === 1 ? tr('winTrophy') : tr('winTrophies', settings.target),
    games,
    tr(settings.chests === 1 ? 'economy1' : 'economy', settings.maxHp, settings.startCoins, settings.chestCost, settings.chests),
    tr('turnLine', settings.turnTimeout, settings.items.length, catalog.items.length, sound),
  ];
}

export function settingsPanel(send, onClose) {
  const body = h('div', { class: 'settings' });
  const doneButton = h('button', { class: 'good big', onclick: () => { el.remove(); onClose?.(); } });
  const el = h('div', { class: 'overlay' }, h('div', { class: 'sheet' }, body, doneButton));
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
    const step = d => h('button', { class: 'small', 'data-mode': mode, 'data-step': d, 'aria-label': tr(d < 0 ? 'oneLess' : 'oneMore', title), disabled: !list.includes(value + d), onclick: () => set(last[mode] + d) }, d < 0 ? '−' : '+');
    return group(title + (on ? ` · ${tr('chosen')}` : ''), step(-1),
      chip(on, String(value), () => set(last[mode]), { 'data-mode': mode, 'data-target': value, style: 'min-width:4em;justify-content:center' }),
      step(1));
  }

  function update({ settings: s, catalog: c, players: { length: n } }) {
    sliders.update(s.volumes);
    set(doneButton, tr('done'));
    last[s.mode] = s.target;
    changed([{ ...s, volumes: 0 }, n], () => {
      const theme = c.themes.find(t => t.id === s.theme);
      const numbers = ['maxHp', 'startCoins', 'chests', 'chestCost', 'turnTimeout'];
      const solo = s.mode === 'solo';
      const board = () => [
        group(tr('theme'), c.themes.map(t => chip(s.theme === t.id, [h('i', { style: `flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:${SQUARES[t.square][0]}` }, icon('sq_' + t.square, 34)), trn('theme.' + t.id, t.name)], () => patch({ theme: t.id }), { 'data-theme-id': t.id })),
          h('p', { style: 'width:100%;text-align:left' }, ...[theme, theme.extra].filter(Boolean).flatMap((x, i) => {
            const id = i ? x.square : theme.id, text = trn('special.' + id, x.special, ...(x.args || []));
            return [i ? h('br') : null, `${trn('label.' + id, x.label)}: ${text[0].toLowerCase()}${text.slice(1)}`];
          }))),
        group(tr('map'), c.maps.map(m => chip(s.map === m.id, [thumbnail(themed(m, theme), 96, 64), h('span', null, trn('map.' + m.id, m.name), h('small', null, tr('squares', m.size)))], () => patch({ map: m.id }), { 'data-map': m.id, cls: ' mapchip' }))),
        stepper(s, 'rounds', tr('byRounds'), c.rounds),
        stepper(s, 'trophies', tr('byTrophies'), c.trophies)];
      fill(body,
        h('h1', null, tr('matchSettings')),
        group(tr('mode'),
          chip(!solo, tr('board'), () => solo && patch({ mode: 'rounds', target: last.rounds }), { 'data-kind': 'board' }),
          chip(solo, tr('solo'), () => patch({ mode: 'solo', target: last.solo }), { 'data-kind': 'solo' })),
        languagesOn() && group(tr('tvLang'), LANGS.map(l => chip((s.tvLang || 'it') === l, LANG_NAMES[l], () => patch({ tvLang: l }), { 'data-tv-lang': l, lang: l }))),
        ...(solo ? [group(tr('howMany'), [...c.solo, 0].map(v => chip(s.target === v, v || tr('eachN', c.minigames.filter(m => s.minigames.includes(m.id) && !(s.noMotion && m.motion) && m.min <= n).length), () => patch({ mode: 'solo', target: v }), { 'data-mode': 'solo', 'data-target': v })))] : board()),
        group(tr('minigames'),
          chip(s.noMotion, (s.noMotion ? '✔ ' : '') + tr('noMotion'), () => patch({ noMotion: !s.noMotion })),
          chip(false, tr('all'), () => patch({ minigames: c.minigames.map(m => m.id) }), { 'data-games': 'all' }),
          chip(false, tr('none'), () => patch({ minigames: [] }), { 'data-games': 'none' }),
          c.minigames.map(m => chip(s.minigames.includes(m.id) && !(s.noMotion && m.motion), trn('mg.' + m.id, m.name) + (needs(m, n) ? ` · ${tr('needs', m.min)}` : m.min > 2 ? ` (${m.min}+)` : ''),
            () => patch({ minigames: toggle(s.minigames, m.id) }), { disabled: s.noMotion && m.motion, cls: needs(m, n) ? ' locked' : '' }))),
        ...(solo ? [] : [...numbers.map(key => group(tr(key), c[key].map(v => chip(s[key] === v, v, () => patch({ [key]: v }))))),
          group(tr('items'), c.items.map(i => chip(s.items.includes(i.id), [icon(i.id, 26), trn('item.' + i.id, i.name)], () => patch({ items: toggle(s.items, i.id) }))))]),
        h('section', null, h('h2', null, tr('tvVolumes')), sliders.el));
    });
  }
  return { el, update, close: () => el.remove(), get open() { return el.isConnected; } };
}
