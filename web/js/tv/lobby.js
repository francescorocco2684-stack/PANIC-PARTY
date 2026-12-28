import { h, fill, keyed, set, GAME_NAME } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { SQUARES, thumbnail, themed } from '../board.js';
import { hills, plantOf, lights } from '../scenery.js';
import { settingsPanel, summary } from '../settings.js';
import { confirmSheet } from '../commands.js';
import { sfx } from './sound.js';
import { tr, trn } from '../i18n.js';

export default function lobby(root, api) {
  const changed = keyed();
  const scene = h('canvas', { class: 'scene' });
  const head = h('div', { class: 'hallhead' }), seats = h('div', { class: 'players' }), maps = h('div', { class: 'maps' }), themes = h('div', { class: 'themes' });
  const controls = h('div', { class: 'controls' }), error = h('div', { class: 'error' });
  const url = h('div', { class: 'url' }), scanTitle = h('h2');
  const panel = settingsPanel(api.send);
  let latest = null;
  root.append(scene, h('div', { class: 'layer lobby' },
    h('div', { class: 'joinbox' }, h('h1', null, GAME_NAME.split(' ').map(word => h('span', null, word))),
      h('img', { src: '/qr.svg', alt: 'QR' }), h('div', null, scanTitle, url)),
    h('div', { class: 'hall' }, head, seats, maps, themes, controls, error)));

  function paint() {
    const stage = document.getElementById('stage'), W = scene.width = stage.offsetWidth, H = scene.height = stage.offsetHeight;
    const c = scene.getContext('2d'), theme = latest?.settings.theme || 'garden';
    hills(c, W, H, theme);
    for (const [x, y, s] of [[.03, .95, 1.6], [.33, .96, 1.3], [.98, .96, 1.5], [.34, .3, 1.1], [.985, .1, 1]]) plantOf(c, theme, x * W, y * H, s);
    lights(c, W, 5, 34);
  }
  paint();

  let painted = 'garden';
  function draw(s) {
    if (s.settings.theme !== painted) { painted = s.settings.theme; paint(); }
    set(scanTitle, tr('scan'));
    url.textContent = s.url.replace(/^http:\/\/|\/$/g, '');
    const n = s.players.length;
    fill(head, h('h2', null, tr(n === 0 ? 'whoPlays' : n < 10 ? 'whoMissing' : 'allHere')), h('span', null, tr(n === 1 ? 'count1' : 'count', n)));
    const list = s.players.map(p => h('div', { class: 'seat' + (p.connected ? '' : ' off') },
      avatar(p.animal, p.color, 122), h('span', null, p.name), p.id === s.hostPid ? icon('crown', 40) : null,
      s.host ? h('button', { 'aria-label': tr('removeName', p.name), onclick: () => confirmSheet(tr('removeAsk', p.name), tr('removeDetail'), tr('removeYes'), () => api.send({ t: 'host', a: 'remove', pid: p.id })) }, '✕') : null));
    while (list.length < 10) list.push(h('div', { class: 'seat empty' }, tr('free')));
    fill(seats, ...list);
    const theme = s.catalog.themes.find(t => t.id === s.settings.theme);
    fill(maps, s.catalog.maps.map(m => h('button', {
      class: m.id === s.settings.map ? 'on' : '', disabled: !s.host, 'aria-pressed': String(m.id === s.settings.map), 'data-map': m.id,
      onclick: () => api.send({ t: 'settings', set: { map: m.id } }),
    }, thumbnail(themed(m, theme), 206, 138), h('span', null, trn('map.' + m.id, m.name), h('small', null, tr('squares', m.size))))));
    fill(themes, s.catalog.themes.map(t => h('button', {
      class: t.id === theme.id ? 'on' : '', disabled: !s.host, 'aria-pressed': String(t.id === theme.id), 'data-theme-id': t.id,
      onclick: () => api.send({ t: 'settings', set: { theme: t.id } }),
    }, h('i', { style: `background:${SQUARES[t.square][0]}` }, icon('sq_' + t.square, 38)), trn('theme.' + t.id, t.name))));
    const solo = s.settings.mode === 'solo';
    maps.parentElement.classList.toggle('solo', solo);
    const lines = h('div', { class: 'summary' }, summary(s.settings, s.catalog, s.players.length).slice(solo ? 0 : 1).map(l => h('div', null, l)));
    if (!s.host) return fill(controls, lines, h('p', null, tr('hostStarts')));
    fill(controls, lines,
      h('button', { class: 'secondary', onclick: () => { panel.update(latest); document.body.append(panel.el); } }, tr('settings')),
      h('button', { class: 'primary', disabled: !!s.startBlock, onclick: () => api.send({ t: 'start' }) }, tr('go')),
      s.startBlock && s.players.length > 1 ? h('p', { class: 'why' }, tr(s.startBlock[0], s.startBlock[1])) : null);
  }

  return {
    update: s => {
      if (latest && s.players.length > latest.players.length) sfx.join();
      latest = s;
      if (panel.open) panel.update(s);
      changed([s.players, { ...s.settings, volumes: 0 }, s.startBlock, s.host, s.hostPid, s.url], () => draw(s));
    },
    error: m => { error.textContent = m; setTimeout(() => { error.textContent = ''; }, 3000); },
    resize: paint,
    destroy() { panel.close(); },
  };
}
