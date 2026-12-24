// Effetti sintetizzati al momento e musiche di sottofondo (web/audio/).
let ctx = null;
const running = () => { if (ctx?.state === 'running') apply(); };
export function unlock() {
  try {
    if (!ctx) { ctx = new AudioContext(); ctx.onstatechange = running; }
    ctx.resume();
  } catch { /* niente audio */ }
  return ctx?.state === 'running';
}
let enabled = true;
export const setEnabled = on => { enabled = on; };
export const ready = () => enabled && ctx?.state === 'running';

// ---- musica: il giro si ripete senza pause, perché inizio e fine combaciano
const VOLUME = .32, tracks = new Map();
let wanted = null, level = 1, playing = null;
export function music(name, volume = 1) {
  if (name === wanted && volume === level) return;
  wanted = name; level = volume; apply();
}
async function load(name) {
  if (!tracks.has(name)) tracks.set(name, fetch(`/static/audio/${name}.ogg`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)));
  return tracks.get(name);
}
async function apply() {
  if (ctx?.state !== 'running') return;               // parte dopo il primo clic
  if (playing?.name === wanted) { playing?.gain.gain.setTargetAtTime(VOLUME * level, ctx.currentTime, .25); return; }
  if (playing) {
    const old = playing; playing = null;
    old.gain.gain.setTargetAtTime(0, ctx.currentTime, .2); old.source.stop(ctx.currentTime + 1.2);
    tracks.delete(old.name);                          // libera la memoria: resta nella cache del browser
  }
  const name = wanted;
  if (!name) return;
  let buffer;
  try { buffer = await load(name); } catch { tracks.delete(name); return; }   // senza musica si gioca lo stesso
  if (name !== wanted || playing) return;
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer; source.loop = true;
  gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.setTargetAtTime(VOLUME * level, ctx.currentTime, .25);
  source.connect(gain).connect(ctx.destination); source.start();
  playing = { name, source, gain };
}

function tone(freq, dur, { type = 'square', vol = .06, at = 0, to = null } = {}) {
  if (!ready()) return;
  const t = ctx.currentTime + at, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}
const tune = (notes, len, opts) => notes.forEach((f, i) => tone(f, len * 1.3, { ...opts, at: i * len }));

export const sfx = {
  step: () => tone(520, .07, { type: 'triangle' }),
  dice: () => tune([300, 420, 360, 500, 440, 620], .08),
  turn: () => tune([523, 784], .12, { type: 'triangle', vol: .1 }),
  item: () => tone(300, .3, { type: 'sawtooth', to: 900 }),
  whoosh: () => tone(900, .5, { type: 'sine', to: 150, vol: .12 }),
  hurt: () => tone(220, .35, { type: 'sawtooth', to: 70 }),
  heal: () => tune([523, 659, 784], .09, { type: 'sine', vol: .12 }),
  coin: () => tune([988, 1319], .08),
  boom: () => { tone(160, .6, { type: 'sawtooth', to: 30, vol: .2 }); tone(90, .7, { to: 25, vol: .15 }); },
  lose: () => tune([392, 330, 262, 196], .18, { type: 'triangle', vol: .12 }),
  glitch: () => tune([1200, 180, 900, 90, 1600, 240, 700, 60], .07, { type: 'square', vol: .07 }),
  gameover: theme => {
    if (theme === 'pixel') tune([659, 622, 587, 554, 523, 392, 262, 131], .16, { vol: .08 });
    else if (theme === 'desert') { tone(130, 2.4, { type: 'sawtooth', to: 45, vol: .09 }); tune([440, 415, 330, 311, 220], .3, { type: 'triangle', vol: .13 }); }
    else { tone(900, .6, { type: 'sine', to: 120, vol: .14 }); [392, 349, 311, 262].forEach((f, i) => tone(f, .5, { type: 'triangle', vol: .13, at: .7 + i * .3 })); }
  },
  fanfare: () => tune([523, 659, 784, 1047, 784, 1047], .13, { vol: .08 }),
  tick: () => tone(880, .1, { type: 'sine', vol: .12 }),
  go: () => tone(1320, .35, { type: 'sine', vol: .15 }),
};
