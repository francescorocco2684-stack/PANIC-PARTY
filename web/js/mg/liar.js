import { T, points } from '../i18n.js';
import { h, set, fill, keyed } from '../dom.js';
import { INK, timerBar, chip, label, box, finger } from './kit.js';

export default {
  demo(c, t) {
    label(c, T('Quanti cuori ha un polpo?'), 450, 50, 40);
    const k = t % 6;
    [T('uno solo'), T('tre'), T('sette'), T('due')].forEach((text, i) => {
      const y = 100 + i * 75;
      box(c, 250, y, 400, 62, k > 4 && i === 1 ? '#4fd08a' : '#fff');
      if (k > 1 + i * .25) label(c, text, 450, y + 33, 34, INK);
    });
    finger(c, 640, 215, k > 3 && k < 3.6);
  },
  tv(root) {
    const head = h('h2'), question = h('div', { class: 'panel question' }), answers = h('div', { class: 'answers' }), chips = h('div', { class: 'chips' });
    root.append(head, question, answers, chips);
    return {
      update(d, { players }) {
        const names = ids => ids.map(id => players.get(id)?.name).filter(Boolean).join(', ');
        const titles = { write: T('Inventate una bugia!'), vote: T('Qual è quella vera?'), reveal: T('Ecco la verità') };
        set(head, `${T('Domanda {0} di {1}', d.q + 1, d.total)} · ${titles[d.stage]}`);
        set(question, d.text);
        fill(answers, (d.options || []).map(o => h('div', { class: 'panel answer' + (d.stage === 'reveal' ? (o.true ? ' right' : '') : ''), style: 'flex-direction:column;justify-content:center;min-height:100px;padding:14px' },
          h('span', null, o.text),
          d.stage === 'reveal' ? h('small', null, [o.true ? T('VERA') : T('bugia di {0}', names(o.by)), o.voters.length ? ' · ' + T('votata da {0}', names(o.voters)) : ''].join('')) : null)));
        fill(chips, d.pids.map(id => {
          const p = players.get(id);
          if (!p) return null;
          const ok = d.stage !== 'reveal' && d.answered.includes(id);
          return chip(p, d.stage === 'reveal' ? `${p.name} ${d.points[id]}` : p.name + (ok ? ' ✔' : ''), ok ? 'done' : '', 44);
        }));
      },
      destroy() {},
    };
  },
  phone(root, api) {
    const bar = timerBar(api), question = h('p', { class: 'card', style: 'font-size:19px;font-weight:bold' }), body = h('div', { class: 'screen scroll' });
    root.append(bar.el, question, body);
    const changed = keyed();
    let warned = 0, form = null;
    return {
      update(d) {
        if (d.deadline) bar.set(d.deadline);
        bar.el.style.visibility = d.deadline ? 'visible' : 'hidden';
        set(question, d.text);
        if (d.rejected > warned && form) form.error.textContent = T("Quella è la risposta vera! Inventane un'altra.");
        warned = d.rejected;
        changed([d.q, d.stage, d.mine, d.vote], () => {
          form = null;
          if (d.stage === 'write') {
            if (d.mine) return fill(body, h('h2', null, T('La tua bugia:')), h('div', { class: 'huge' }, d.mine), h('p', null, T('Aspetta gli altri…')));
            const input = h('input', { maxlength: 40, placeholder: T('Una risposta falsa…'), autocomplete: 'off', enterkeyhint: 'send' });
            const error = h('div', { class: 'error' });
            const submit = e => { e.preventDefault(); if (input.value.trim()) { error.textContent = ''; api.send({ a: 'lie', text: input.value }); } };
            form = { error };
            return fill(body, h('form', { class: 'list', onsubmit: submit }, input, error, h('button', { class: 'primary big', type: 'submit' }, T('Invia la bugia'))));
          }
          const reveal = d.stage === 'reveal';
          fill(body, h('h2', null, reveal ? points(d.points, '{0} punti') : d.vote === null ? T('Vota la risposta vera') : T('Voto registrato')),
            h('div', { class: 'opts' }, d.options.map((o, i) => h('button', {
              class: reveal && o.true ? 'good' : d.vote === i ? 'accent' : '', disabled: o.own || reveal || d.vote !== null,
              onclick: () => api.send({ a: 'vote', i }),
            }, o.text + (o.own ? ' ' + T('(la tua)') : '')))));
        });
      },
      destroy: () => bar.stop(),
    };
  },
};
