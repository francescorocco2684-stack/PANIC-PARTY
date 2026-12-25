// Le scommesse: solo sul telefono di chi guarda un duello. La TV e gli sfidanti vedono il duello vero.
import { createBets } from '../newgames.js';
import { pixelStage, cast, calmNow } from '../mg/pixel.js';

export function betScreen(api) {
  let s = null, n = null, from = 0;
  const end = d => d.countdown || d.deadline + 3000;
  const view = pixelStage(document.body, createBets, t => {
    const d = s?.duel, me = s?.players.find(p => p.id === s.you); if (!d?.bet || !me) return null;
    const [on, coins] = d.bet, side = on === null ? null : d.pids.indexOf(on), over = d.stage === 'done';
    // le monete cambiano davvero solo a duello chiuso: qui si vede già il conto finale
    const won = over && on !== null && d.winner !== null ? on === d.winner ? coins : -coins : 0;
    return { t, calm: calmNow, stage: d.stage === 'ready' ? 'bet' : over ? 'pay' : 'duel', left: Math.max(0, Math.min(1, (end(d) - api.now()) / Math.max(1, end(d) - from))), duel: d.pids.map(id => cast(s.players.find(p => p.id === id))), win: over && d.winner !== null ? d.pids.indexOf(d.winner) : null, bet: { side, coins }, purse: me.coins + won, player: cast(me) };
  });
  view.el.addEventListener('pointerdown', e => {
    e.preventDefault(); const d = s?.duel, v = d?.stage === 'ready' ? view.pick(e) : null, me = s?.players.find(p => p.id === s.you);
    if (v && me.coins >= v.coins) { api.vibrate(25); api.send({ t: 'bet', on: d.pids[v.side], coins: v.coins }); }
  });
  return {
    update(state) {
      const before = s?.duel; s = state;
      if (s.duel.n !== n) { n = s.duel.n; from = api.now(); api.vibrate([60, 50, 60]); }
      else if (s.duel.stage === 'done' && before.stage !== 'done' && s.duel.bet?.[0]) api.vibrate(s.duel.winner === s.duel.bet[0] ? [60, 40, 160] : 200);
    },
    destroy: view.destroy,
  };
}
