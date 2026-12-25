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
// tre volumi separati, da 0 a 100: 70 è quello pensato per il gioco
const volumes = { music: 70, effects: 70, other: 70 };
export function setVolumes(v) {
  if (!v || Object.keys(volumes).every(k => volumes[k] === v[k])) return;
  Object.assign(volumes, v); apply();
}
const loud = kind => volumes[kind] / 70;

// ---- musica: il giro si ripete senza pause, perché inizio e fine combaciano
const VOLUME = .32, tracks = new Map();
// questi file contengono il giro completo più l'inizio della ripresa, sfumato: si ripete da 4 s a 4 s + un giro
const LOOPS = { pirati: 68.571429, castello: 73.846154, ghiacciaio: 76.8, vulcano: 60.952381, spazio: 69.818182 };
let wanted = null, level = 1, playing = null;
export function music(name, volume = 1) {
  if (name === wanted && volume === level) return;
  wanted = name; level = volume; apply();
}
async function load(name) {
  if (!tracks.has(name)) tracks.set(name, fetch(`/static/audio/${name}.${LOOPS[name] ? 'mp3' : 'ogg'}`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)));
  return tracks.get(name);
}
async function apply() {
  if (ctx?.state !== 'running') return;               // parte dopo il primo clic
  if (playing?.name === wanted) { playing?.gain.gain.setTargetAtTime(VOLUME * level * loud('music'), ctx.currentTime, .25); return; }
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
  if (LOOPS[name]) { source.loopStart = 4; source.loopEnd = 4 + LOOPS[name]; }
  gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.setTargetAtTime(VOLUME * level * loud('music'), ctx.currentTime, .25);
  source.connect(gain).connect(ctx.destination); source.start();
  playing = { name, source, gain };
}

function tone(freq, dur, { type = 'square', vol = .06, at = 0, to = null, kind = 'effects' } = {}) {
  vol *= loud(kind);
  if (ctx?.state !== 'running' || !vol) return;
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
// fruscii e botti: rumore bianco filtrato che scivola da una frequenza all'altra
let white = null;
function noise(dur, { from = 2000, to = from, vol = .2, at = 0, q = 1, type = 'bandpass', kind = 'effects' } = {}) {
  vol *= loud(kind);
  if (ctx?.state !== 'running' || !vol) return;
  if (!white) { white = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = white.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + at, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = white; source.loop = true; filter.type = type; filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t); filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t); gain.gain.exponentialRampToValueAtTime(.001, t + dur);
  source.connect(filter).connect(gain).connect(ctx.destination); source.start(t); source.stop(t + dur);
}
const tune = (notes, len, opts) => notes.forEach((f, i) => tone(f, len * 1.3, { ...opts, at: i * len }));

export const sfx = {
  step: () => tone(520, .07, { type: 'triangle', kind: 'other' }),
  dice: () => tune([300, 420, 360, 500, 440, 620], .08),
  turn: () => tune([523, 784], .12, { type: 'triangle', vol: .1, kind: 'other' }),
  item: () => tone(300, .3, { type: 'sawtooth', to: 900 }),
  whoosh: () => tone(900, .5, { type: 'sine', to: 150, vol: .12 }),
  hurt: () => tone(220, .35, { type: 'sawtooth', to: 70 }),
  heal: () => tune([523, 659, 784], .09, { type: 'sine', vol: .12 }),
  coin: () => tune([988, 1319], .08),
  boom: () => { tone(160, .6, { type: 'sawtooth', to: 30, vol: .2 }); tone(90, .7, { to: 25, vol: .15 }); noise(.8, { from: 1400, to: 90, vol: .4, type: 'lowpass' }); },
  // oggetti: ognuno ha il suo verso
  use: item => (USES[item] || sfx.item)(),
  ice: () => { tune([2093, 1760, 2349, 1568], .07, { type: 'sine', vol: .09 }); noise(.5, { from: 6000, to: 3000, vol: .1, q: 3 }); },
  crack: () => { for (const at of [0, .05, .13, .2]) noise(.09, { from: 5200, to: 2600, vol: .25, at, q: 2 }); tune([1568, 2093, 1319], .06, { type: 'triangle', vol: .06 }); },
  snap: () => { noise(.05, { from: 3200, vol: .15, at: .02 }); noise(.16, { from: 2400, to: 500, vol: .5, at: .13 }); tone(140, .25, { type: 'square', to: 60, vol: .14, at: .13 }); },
  magnet: () => { tone(110, 1, { type: 'sawtooth', to: 220, vol: .05 }); for (let i = 0; i < 6; i++) tone(988 + i * 90, .1, { vol: .05, at: .15 + i * .11 }); },
  // caselle delle ambientazioni
  dig: () => { for (const at of [0, .2, .4]) noise(.15, { from: 900, to: 2600, vol: .25, at, q: .8 }); },
  door: () => { for (let i = 0; i < 5; i++) noise(.12, { from: 500 + i * 60, to: 1100, vol: .22, at: i * .14 }); tone(150, .35, { type: 'sawtooth', to: 70, vol: .07, at: .75 }); },
  gate: () => { for (let i = 0; i < 7; i++) noise(.05, { from: 1800, to: 900, vol: .16, at: i * .06, q: 3 }); noise(.35, { from: 900, to: 120, vol: .5, at: .45 }); tone(95, .6, { type: 'square', to: 48, vol: .16, at: .45 }); tone(620, .5, { type: 'triangle', to: 580, vol: .06, at: .46 }); },
  slide: () => { noise(1, { from: 3400, to: 1200, vol: .12, q: 2 }); tone(700, .9, { type: 'sine', to: 1500, vol: .05 }); },
  // sumo, torre, numero solitario, foto, scherma
  splash: () => { noise(.5, { from: 2200, to: 260, vol: .4, type: 'lowpass' }); tone(300, .25, { type: 'triangle', to: 90, vol: .12 }); },
  thud: () => { noise(.14, { from: 500, to: 90, vol: .35, type: 'lowpass' }); tone(120, .12, { type: 'triangle', to: 60, vol: .15 }); },
  ding: () => { tone(784, .25, { type: 'triangle', vol: .12 }); tone(1175, .25, { type: 'triangle', vol: .07, at: .05 }); },
  fall: () => tone(520, .7, { type: 'triangle', to: 70, vol: .12 }),
  buzz: () => tone(150, .3, { to: 110, vol: .07 }),
  shutter: () => { noise(.05, { from: 7000, to: 2500, vol: .35 }); noise(.07, { from: 5000, to: 1500, vol: .3, at: .1 }); },
  dash: () => noise(.25, { from: 700, to: 3500, vol: .2 }),
  clang: () => { for (const f of [1870, 2630, 3420]) tone(f, .45, { to: f * .98, vol: .05 }); },
  // duello western
  stare: () => { tone(294, .5, { type: 'triangle', vol: .09 }); tone(440, .8, { type: 'triangle', to: 415, vol: .09, at: .22 }); },
  plank: () => { noise(.12, { from: 900, to: 200, vol: .35, type: 'lowpass' }); tone(150, .16, { to: 70, vol: .1, at: .09 }); },
  gun: () => { noise(.5, { from: 5000, to: 120, vol: .6, type: 'lowpass' }); tone(190, .35, { type: 'sawtooth', to: 35, vol: .2 }); noise(.5, { from: 1400, to: 500, vol: .08, at: .22 }); noise(.25, { from: 500, to: 80, vol: .4, at: .5, type: 'lowpass' }); tone(90, .2, { type: 'sine', to: 45, vol: .18, at: .5 }); },
  click: () => tone(1900, .05, { to: 900, vol: .12 }),
  bump: () => { tone(180, .22, { type: 'triangle', to: 70, vol: .25 }); noise(.18, { from: 700, to: 200, vol: .25 }); },
  erupt: () => { tone(60, 1.2, { type: 'sawtooth', to: 38, vol: .2 }); noise(1.2, { from: 250, to: 900, vol: .45, type: 'lowpass' }); for (const at of [.5, .7, .85, 1]) noise(.2, { from: 700, to: 200, vol: .2, at }); },
  hole: () => { tone(880, .6, { type: 'sine', to: 55, vol: .14 }); tone(55, .6, { type: 'sine', to: 880, vol: .12, at: .6 }); noise(1.1, { from: 300, to: 1800, vol: .07, q: 4 }); },
  // fuori dal tabellone
  join: () => tune([659, 988], .08, { type: 'triangle', vol: .1, kind: 'other' }),
  confirm: () => tone(784, .1, { type: 'triangle', vol: .09, kind: 'other' }),
  lose: () => tune([392, 330, 262, 196], .18, { type: 'triangle', vol: .12 }),
  glitch: () => tune([1200, 180, 900, 90, 1600, 240, 700, 60], .07, { type: 'square', vol: .07 }),
  gameover: theme => {
    if (theme === 'pixel') tune([659, 622, 587, 554, 523, 392, 262, 131], .16, { vol: .08 });
    else if (theme === 'desert') { tone(130, 2.4, { type: 'sawtooth', to: 45, vol: .09 }); tune([440, 415, 330, 311, 220], .3, { type: 'triangle', vol: .13 }); }
    else if (theme === 'pirates') { tune([392, 370, 349, 330, 294], .26, { type: 'triangle', vol: .13 }); noise(.8, { from: 2600, to: 400, vol: .4, at: 1.1 }); }
    else if (theme === 'castle') { tune([330, 311, 294, 311, 247], .34, { type: 'sine', vol: .14 }); tone(500, 1.6, { type: 'sine', to: 900, vol: .05, at: .9 }); }
    else if (theme === 'glacier') { noise(2.6, { from: 700, to: 1700, vol: .14, q: 3 }); tune([988, 880, 740, 587, 494], .24, { type: 'sine', vol: .11 }); sfx.crack(); }
    else if (theme === 'volcano') { sfx.erupt(); tune([220, 208, 165, 147, 110], .3, { type: 'sawtooth', vol: .07 }); }
    else if (theme === 'space') { tone(700, 2.6, { type: 'sine', to: 45, vol: .14 }); tune([740, 622, 523, 440, 370], .36, { type: 'sine', vol: .07 }); }
    else { tone(900, .6, { type: 'sine', to: 120, vol: .14 }); [392, 349, 311, 262].forEach((f, i) => tone(f, .5, { type: 'triangle', vol: .13, at: .7 + i * .3 })); }
  },
  fanfare: () => tune([523, 659, 784, 1047, 784, 1047], .13, { vol: .08 }),
  tick: () => tone(880, .1, { type: 'sine', vol: .12, kind: 'other' }),
  go: () => tone(1320, .35, { type: 'sine', vol: .15, kind: 'other' }),
};
const USES = {
  ice: sfx.ice, bomb: () => { noise(1, { from: 5000, to: 7000, vol: .06, q: 3 }); tone(300, .2, { type: 'triangle', vol: .1 }); },
  trap: () => { noise(.08, { from: 2000, vol: .25 }); noise(.08, { from: 2600, vol: .25, at: .16 }); },
  magnet: () => tone(110, .6, { type: 'sawtooth', to: 260, vol: .08 }),
  rocket: () => { noise(1, { from: 400, to: 3000, vol: .3 }); tone(120, 1, { type: 'sawtooth', to: 700, vol: .07 }); },
  swap: () => { tone(400, .4, { type: 'sine', to: 900, vol: .1 }); tone(900, .4, { type: 'sine', to: 400, vol: .1, at: .2 }); },
  chest_teleport: () => tune([523, 740, 988, 1397], .1, { type: 'sine', vol: .1 }),
  double_die: () => { sfx.dice(); }, rigged_die: () => tune([440, 440, 880], .12, { type: 'triangle', vol: .1 }),
  shield: () => { tune([392, 587, 784], .1, { type: 'triangle', vol: .12 }); tone(1568, .7, { type: 'sine', vol: .05, at: .25 }); },
  potion: () => { for (let i = 0; i < 7; i++) tone(300 + (i * 97) % 260, .09, { type: 'sine', to: 700, vol: .1, at: i * .09 }); },
  ghost: () => { tone(440, .5, { type: 'sine', to: 620, vol: .1 }); tone(620, .6, { type: 'sine', to: 330, vol: .1, at: .45 }); },
  thief: () => tune([330, 311, 330, 247], .13, { type: 'triangle', vol: .12 }),
  tornado: () => noise(1.2, { from: 300, to: 2400, vol: .35, q: 2 }),
  curse: () => { tune([233, 220, 185, 165], .2, { type: 'sawtooth', vol: .07 }); tone(80, 1, { type: 'sine', to: 60, vol: .16 }); },
};
