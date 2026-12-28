import { h, fill, keyed, set, GAME_NAME } from '../dom.js';
import { avatar, ANIMAL_NAMES } from '../animals.js';
import { icon } from '../icons.js';
import { hills, lights, plantOf } from '../scenery.js';
import { settingsPanel, summary } from '../settings.js';
import { confirmSheet } from '../commands.js';
import { tr, T, errorText } from '../i18n.js';

export default function lobby(root, api) {
  let state, animal = null, color = null, editing = false, failed = null;
  const changed = keyed();
  const name = h('input', { id: 'nome', maxlength: 12, autocomplete: 'off', enterkeyhint: 'done' });
  const animals = h('div', { class: 'grid' }), colors = h('div', { class: 'grid' });
  const error = h('div', { class: 'error' });
  const join = h('button', { class: 'primary big', onclick: submit });
  const nameLabel = h('label', { for: 'nome' }), animalTitle = h('h2'), colorTitle = h('h2');
  const scene = h('canvas', { class: 'scene' }), face = h('div', { class: 'face' });
  const words = GAME_NAME.split(' '), logo = () => h('h1', null, words.slice(0, -1).join(' ') + ' ', h('span', null, words.at(-1)));
  const form = h('div', { class: 'screen scroll join' }, logo(), face, nameLabel, name,
    animalTitle, animals, colorTitle, colors, h('div', { class: 'footer' }, error, join));
  const waiting = h('div', { class: 'screen scroll waiting' });
  const corner = api.langButton(), formCorner = api.langButton();
  if (formCorner) form.prepend(formCorner);
  root.append(scene, form, waiting);
  // sfondo: colline, due alberi e le lucine
  scene.width = innerWidth; scene.height = innerHeight;
  const c = scene.getContext('2d');
  let painted = null;
  function paint(theme) {
    if (theme === painted) return;
    painted = theme; c.clearRect(0, 0, innerWidth, innerHeight);
    hills(c, innerWidth, innerHeight, theme); plantOf(c, theme, innerWidth * .1, 190, .9); plantOf(c, theme, innerWidth * .9, 200, 1.05); lights(c, innerWidth, 2, 18);
  }
  const panel = settingsPanel(api.send);

  function submit() {
    error.textContent = ''; failed = null;
    editing = false;
    api.send({ t: 'join', name: name.value, animal, color });
  }

  function drawChoices() {
    const taken = state.players.filter(p => p.id !== state.you);
    const usedA = new Set(taken.map(p => p.animal)), usedC = new Set(taken.map(p => p.color));
    if (!animal || usedA.has(animal)) animal = state.animals.find(a => !usedA.has(a));
    if (!color || usedC.has(color)) color = state.colors.find(c => !usedC.has(c));
    fill(face, avatar(animal, color, 128));
    fill(animals, ...state.animals.map(a => h('button', {
      class: 'pick' + (a === animal ? ' on' : ''), disabled: usedA.has(a), 'aria-label': T(ANIMAL_NAMES[a]),
      onclick: () => { animal = a; drawChoices(); },
    }, avatar(a, null, 50))));
    fill(colors, ...state.colors.map((c, i) => h('button', {
      class: 'swatch' + (c === color ? ' on' : ''), style: `background:${c}`, disabled: usedC.has(c),
      'aria-label': tr('colorN', i + 1), onclick: () => { color = c; drawChoices(); },
    })));
  }

  function drawWaiting() {
    const me = state.players.find(p => p.id === state.you);
    const lines = h('div', { class: 'card' }, summary(state.settings, state.catalog, state.players.length).map(l => h('p', null, l)));
    const settings = state.host ? [
      lines,
      h('div', { class: 'footer' },
      h('button', { class: 'secondary big', onclick: () => { panel.update(state); document.body.append(panel.el); } }, tr('settings')),
      h('button', { class: 'primary big', disabled: !!state.startBlock, onclick: () => api.send({ t: 'start' }) },
        state.startBlock ? tr(state.startBlock[0], state.startBlock[1]) : tr('start'))),
    ] : [lines, h('p', { class: 'muted' }, tr('waitHost'))];

    fill(waiting, corner,
      h('div', { class: 'grow', style: 'flex:none' }, avatar(me.animal, me.color, 110), h('h1', null, me.name)),
      h('button', { class: 'small', style: 'align-self:center', onclick: () => { editing = true; name.value = me.name; animal = me.animal; color = me.color; update(state); } }, tr('change')),
      h('div', { class: 'list card' }, state.players.map(p => h('div', { class: 'person' + (p.connected ? '' : ' off') },
        avatar(p.animal, p.color, 34), h('span', { class: 'name' }, p.name),
        p.id === state.hostPid ? icon('crown', 28) : null,
        state.host && p.id !== state.you ? h('button', { class: 'small', onclick: () => confirmSheet(tr('removeAsk', p.name), tr('removeDetail'), tr('removeYes'), () => api.send({ t: 'host', a: 'remove', pid: p.id })) }, tr('remove')) : null))),
      ...settings);
  }

  function update(s) {
    state = s;
    paint(s.settings.theme);
    if (failed) error.textContent = errorText(failed);      // anche l'errore già visibile cambia lingua
    const joined = s.you !== null && !editing;
    form.classList.toggle('hidden', joined);
    waiting.classList.toggle('hidden', !joined);
    join.textContent = tr(s.you !== null ? 'save' : 'join');
    name.placeholder = tr('namePlaceholder');
    set(nameLabel, tr('yourName')); set(animalTitle, tr('animal')); set(colorTitle, tr('color'));
    if (panel.open) s.host ? panel.update(s) : panel.close();
    if (joined) changed([s.players, summary(s.settings, s.catalog, s.players.length), s.startBlock, s.host, s.you], drawWaiting);
    else changed([s.players, s.you, 'form'], drawChoices);
  }

  return { update, error: (m, msg) => { failed = msg; error.textContent = m; if (state.you !== null) api.toast(m); }, destroy() { panel.close(); } };
}
