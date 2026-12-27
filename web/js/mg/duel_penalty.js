// Duello ai rigori: scelta segreta, tiro e parata; la scena sta in ../newgames.js.
import { createPenalty } from '../newgames.js';
import { pixelStage, pixelDemo, cast, SAMPLE, calmNow } from './pixel.js';
import { sounds, cl } from './scene.js';

const RESULT = .95;       // s: la palla è arrivata in porta
function scene(d, players, api, t) {
  const age = Math.max(0, api.now() - d.since) / 1000, shot = d.stage === 'shot', who = d.pids[d.shooter];
  // il punto si accende solo quando la palla arriva
  const marks = d.pids.map(id => shot && id === who && age < RESULT ? d.marks[id].slice(0, -1) : d.marks[id]);
  return { t, calm: calmNow, extra: d.extra, stage: d.stage, age, left: d.deadline ? cl((d.deadline - api.now()) / d.length) : 0, shooter: d.shooter, shoot: d.picks[who], save: d.picks[d.pids[1 - d.shooter]], picked: d.pids.map(id => d.chosen.includes(id)), marks, win: d.winner === null ? null : d.pids.indexOf(d.winner), players: d.pids.map(id => cast(players.get(id))) };
}
// i due momenti di ogni tiro: il calcio e l'esito
function moments(kick, end) { let key = '', timers = []; const stop = () => timers.forEach(clearTimeout); return { stop, see(d, api) { const k = d.stage === 'shot' ? String(d.since) : ''; if (k === key) return; key = k; if (!k) return; stop(); const wait = s => Math.max(0, d.since + s * 1000 - api.now()); timers = [setTimeout(kick, wait(.5)), setTimeout(() => end(d.picks[d.pids[0]] !== d.picks[d.pids[1]], d), wait(RESULT))]; } }; }

export default {
  demo: pixelDemo(createPenalty, t => { const k = t % 5, n = Math.floor(t / 5) % 2, shot = k > 2; return { stage: shot ? 'shot' : 'pick', age: shot ? k - 2 : k, left: 1 - k / 6, shooter: n, shoot: n ? 0 : 2, save: n ? 0 : 1, picked: [k > .7, k > 1.4], marks: [[1], n ? [0] : []], win: null, players: SAMPLE.slice(0, 2) }; }),
  tv(root, api) {
    const play = sounds(), time = moments(() => play('bump'), goal => play(goal ? 'fanfare' : 'thud')); let d = null, players = null;
    const view = pixelStage(root, createPenalty, t => d && scene(d, players, api, t));
    return { update(data, ctx) { if (d && data.stage === 'pick' && data.chosen.length > d.chosen.length) play('confirm'); d = data; players = ctx.players; time.see(d, api); }, destroy() { time.stop(); view.destroy(); } };
  },
  phone(root, api) {
    let d = null, players = null, you = null;
    const time = moments(() => {}, (goal, s) => api.vibrate(goal === (s.pids[s.shooter] === you) ? [60, 40, 160] : 250));
    const view = pixelStage(root, createPenalty, t => d && ({ ...scene(d, players, api, t), me: d.pids.indexOf(you), mine: d.stage === 'pick' ? d.mine : null }));
    view.el.addEventListener('pointerdown', e => { e.preventDefault(); const v = d?.stage === 'pick' && d.mine === null ? view.pick(e) : null; if (v !== null) { api.vibrate(20); api.send({ v }); } });
    return { update(data, ctx) { d = { ...data, mine: data.mine ?? null }; players = ctx.players; you = ctx.you; time.see(d, api); }, destroy() { time.stop(); view.destroy(); } };
  },
};
