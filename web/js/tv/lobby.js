import { h, fill, keyed, GAME_NAME } from '../dom.js';
import { avatar } from '../animals.js';
import { icon } from '../icons.js';
import { thumbnail } from '../board.js';
import { hills, tree, lights } from '../scenery.js';
import { settingsPanel, summary } from '../settings.js';

export default function lobby(root, api) {
  const changed = keyed();
  const scene = h('canvas', { class: 'scene' });
  const head = h('div', { class: 'hallhead' }), seats = h('div', { class: 'players' }), maps = h('div', { class: 'maps' });
  const controls = h('div', { class: 'controls' }), error = h('div', { class: 'error' });
  const url = h('div', { class: 'url' });
  const panel = settingsPanel(api.send);
  let latest = null;
  root.append(scene, h('div', { class: 'layer lobby' },
    h('div', { class: 'joinbox' }, h('h1', null, GAME_NAME.split(' ').map(word => h('span', null, word))),
      h('img', { src: '/qr.svg', alt: 'QR' }), h('div', null, h('h2', null, 'Inquadra per entrare'), url)),
    h('div', { class: 'hall' }, head, seats, maps, controls, error)));

  function paint() {
    const stage = document.getElementById('stage'), W = scene.width = stage.offsetWidth, H = scene.height = stage.offsetHeight;
    const c = scene.getContext('2d');
    hills(c, W, H);
    for (const [x, y, s] of [[.03, .95, 1.6], [.33, .96, 1.3], [.98, .96, 1.5], [.34, .3, 1.1], [.985, .1, 1]]) tree(c, x * W, y * H, s);
    lights(c, W, 5, 34);
  }
  paint();

  function draw(s) {
    url.textContent = s.url.replace(/^http:\/\/|\/$/g, '');
    const n = s.players.length;
    fill(head, h('h2', null, n === 0 ? 'Chi gioca?' : n < 10 ? 'Chi manca?' : 'Ci siamo tutti'), h('span', null, `${n} giocator${n === 1 ? 'e' : 'i'} su 10`));
    const list = s.players.map(p => h('div', { class: 'seat' + (p.connected ? '' : ' off') },
      avatar(p.animal, p.color, 122), h('span', null, p.name), p.id === s.hostPid ? icon('crown', 40) : null,
      s.host ? h('button', { 'aria-label': `Togli ${p.name}`, onclick: () => api.send({ t: 'host', a: 'remove', pid: p.id }) }, '✕') : null));
    while (list.length < 10) list.push(h('div', { class: 'seat empty' }, 'libero'));
    fill(seats, ...list);
    fill(maps, s.catalog.maps.map(m => h('button', {
      class: m.id === s.settings.map ? 'on' : '', disabled: !s.host, 'aria-pressed': String(m.id === s.settings.map), 'data-map': m.id,
      onclick: () => api.send({ t: 'settings', set: { map: m.id } }),
    }, thumbnail(m.squares, 206, 138), h('span', null, m.name, h('small', null, `${m.size} caselle`)))));
    const lines = h('div', { class: 'summary' }, summary(s.settings, s.catalog).slice(1).map(l => h('div', null, l)));
    if (!s.host) return fill(controls, lines, h('p', null, 'La partita si avvia dal PC o dal primo telefono entrato.'));
    fill(controls, lines,
      h('button', { class: 'secondary', onclick: () => { panel.update(latest); document.body.append(panel.el); } }, 'Impostazioni'),
      h('button', { class: 'primary', disabled: !s.canStart, onclick: () => api.send({ t: 'start' }) }, 'Inizia!'));
  }

  return {
    update: s => {
      latest = s;
      if (panel.open) panel.update(s);
      changed([s.players, s.settings, s.host, s.hostPid, s.url], () => draw(s));
    },
    error: m => { error.textContent = m; setTimeout(() => { error.textContent = ''; }, 3000); },
    resize: paint,
    destroy() { panel.close(); },
  };
}
