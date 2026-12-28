// Il pulsante delle lingue (A/文), in alto a destra: l'elenco ha ogni nome nella sua lingua.
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { LANGS, LANG_NAMES, getLang, saveLang, tr } from '../i18n.js';

export function langButton(onChange) {
  const button = h('button', { class: 'langbtn', onclick: open });
  button.append(icon('translate', 34));
  const label = () => document.querySelectorAll('.langbtn').forEach(b => b.setAttribute('aria-label', tr('language')));
  button.setAttribute('aria-label', tr('language'));
  label();
  function open() {
    const el = h('div', { class: 'overlay' }, h('div', { class: 'sheet' }, h('h1', null, tr('language')),
      LANGS.map(l => h('button', { class: 'big' + (l === getLang() ? ' accent' : ''), lang: l, 'data-lang': l, onclick: () => {
        el.remove();
        saveLang(l); label(); onChange();      // le schermate si ridisegnano senza perdere quello che si scrive
      } }, LANG_NAMES[l])),
      h('button', { class: 'big', onclick: () => el.remove() }, tr('close'))));
    document.body.append(el);
  }
  return { el: h('div', { class: 'langbar' }, button) };
}
