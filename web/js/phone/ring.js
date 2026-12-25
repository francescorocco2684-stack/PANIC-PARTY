// I due richiami del telefono: "tocca a te" e "ti hanno sfidato". I browser li permettono solo dopo il primo tocco.
let ctx = null;
function unlock() {
  try { ctx ||= new AudioContext(); if (ctx.state !== 'running') ctx.resume(); } catch { /* niente audio */ }
}
for (const k of ['pointerdown', 'touchend', 'click']) document.addEventListener(k, unlock, { capture: true, passive: true });

function note(f, at, dur, type, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
}
const TUNES = {
  turn: () => [784, 988, 1319].forEach((f, i) => { note(f, i * .13, i === 2 ? .7 : .3, 'triangle', .5); note(f * 2, i * .13, .2, 'sine', .15); }),       // campanello che sale
  duel: () => [[440, 0, .14], [440, .18, .14], [440, .36, .14], [659, .54, .6]].forEach(([f, at, dur]) => note(f, at, dur, 'square', .28)),              // squillo di tromba
};
export function ring(name) { if (ctx?.state === 'running') TUNES[name](); }
// L'orchestra: la melodia di fondo (piano) e la nota presa in tempo (forte). `wait` = fra quanti secondi.
export function melody(f, dur, loud, wait = 0) {
  if (ctx?.state !== 'running') return;
  if (!loud) return note(f, wait, Math.max(.35, dur), 'sine', .05);
  note(f, wait, Math.max(.4, dur), 'triangle', .3); note(f * 2, wait, Math.max(.3, dur * .7), 'sine', .08);
}
// quanto passa fra il comando e il suono vero
export const delay = () => Math.min(.2, ctx?.outputLatency || ctx?.baseLatency || 0);
