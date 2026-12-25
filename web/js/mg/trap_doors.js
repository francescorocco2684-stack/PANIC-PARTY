// Porte trappola nei sotterranei: la scena sta in ../pixelgames.js.
import { createDoors } from '../pixelgames.js';
import { pixelStage, pixelDemo, sec, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

const TIME = 7000, opening = age => cl((age - .7) / .6);
const left = (d, api) => d.deadline ? cl((d.deadline - api.now()) / TIME) : 0;
// quando si aprono: comincia la scena, e il risultato si scopre dopo 1,4 s
function opener(on) { let key = '', at = 0, timer = 0; return { age: () => sec() - at, see(d) { const k = d.stage + d.round; if (k === key) return; key = k; if (d.stage === 'reveal') { at = sec(); on('open'); clearTimeout(timer); timer = setTimeout(() => on('result'), 1400); } }, stop: () => clearTimeout(timer) }; }

export default {
  demo: pixelDemo(createDoors, t => { const k = t % 6, shown = k > 2.2; return { doors: 3, traps: [1], open: shown ? opening(k - 2.2) : 0, round: 1, shown, age: k - 2.2, left: 1 - k / 6, players: SAMPLE.map((p, i) => ({ ...p, pick: k > .5 + i * .3 ? [0, 1, 2, 0][i] : null, gone: false })) }; }),
  tv(root, api) {
    const play = sounds(); let d = null, players = null;
    const time = opener(k => { if (k === 'open') play('clang'); else if (d?.justFell.length) { play('boom'); play('fall'); } else play('ding'); });
    const view = pixelStage(root, createDoors, t => { if (!d) return null; const shown = d.stage === 'reveal', age = shown ? time.age() : 0; return { t, calm: calmNow, doors: d.doors, traps: d.traps, shown, age, open: shown ? opening(age) : 0, round: d.round, left: left(d, api), players: d.pids.map(id => ({ ...cast(players.get(id)), gone: !d.alive.includes(id) && !d.justFell.includes(id), pick: shown ? d.picks[id] ?? null : d.picked.includes(id) ? 0 : null })) }; });
    return { update(data, ctx) { if (d && data.stage === 'choose' && data.picked.length > d.picked.length) play('confirm'); d = data; players = ctx.players; time.see(d); }, destroy() { time.stop(); view.destroy(); } };
  },
  phone(root, api) {
    let d = null, me = null, fell = 0;
    const time = opener(k => { if (k === 'result' && d) api.vibrate(d.isOut ? [250, 80, 250] : 50); });
    const view = pixelStage(root, createDoors, t => { if (!d) return null; const shown = d.stage === 'reveal', age = shown ? time.age() : 0; return { t, calm: calmNow, doors: d.doors, traps: d.traps, shown, age, open: shown ? opening(age) : 0, round: d.round, left: left(d, api), me: 0, players: [{ ...cast(me), pick: d.mine ?? null, gone: d.isOut && fell !== d.round }] }; });
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); const door = d && d.stage === 'choose' && !d.isOut ? view.pick(e) : null; if (door !== null) { api.vibrate(15); api.send({ a: 'pick', door }); } });
    return { update(data, ctx) { if (data.isOut && d && !d.isOut) fell = data.round; d = data; me = ctx.players.get(ctx.you); time.see(d); }, destroy() { time.stop(); view.destroy(); } };
  },
};
