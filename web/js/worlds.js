// Le ambientazioni aggiunte dopo: pirati, castello stregato, ghiacciaio, vulcano e spazio.
// Ogni mondo ha lo sfondo (`back`), l'elemento tipico (`plant`), le decorazioni e i sassi.
const SHADOW = 'rgba(8,16,30,.3)', TAU = Math.PI * 2;
const oval = (c, x, y, rx, ry, color, rot = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.closePath(); c.fill(); };
const rect = (c, color, x, y, w, h, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const at = (c, x, y, s, fn) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); };
const stroke = (c, color, width, d) => { c.strokeStyle = color; c.lineWidth = width; c.stroke(new Path2D(d)); };
const blobs = (c, w, h, color) => {
  const list = h > w ? [[.1, .2, .8, .12], [.95, .47, .7, .13], [.15, .78, .8, .14]] : [[.17, .28, .22, .2], [.68, .36, .25, .18], [.35, .82, .26, .2], [.88, .8, .18, .2]];
  for (const [x, y, rx, ry] of list) oval(c, x * w, y * h, rx * w, ry * h, color);
};
const dots = (n, w, h) => Array.from({ length: n }, (_, i) => [(i + 1) * 397.3 % w, (i + 3) * (i + 1) * 131.7 % h, i]);

// ------------------------------------------------------------------ pirati
const palmTop = c => {
  stroke(c, '#8a5a2c', 9, 'M0 24Q5 0 12 -22');
  for (const d of ['M12 -24Q-8 -44 -28 -20', 'M12 -24Q0 -56 -14 -46', 'M12 -24Q18 -58 30 -50', 'M12 -24Q34 -46 46 -18', 'M12 -24Q30 -26 36 0']) stroke(c, '#3fae6a', 9, d);
  oval(c, 7, -20, 5, 5, '#7a4a24'); oval(c, 16, -18, 5, 5, '#7a4a24');
};
const palmIsle = (c, x, y, s) => at(c, x, y, s, () => { oval(c, 2, 28, 42, 17, '#0e5568'); oval(c, 0, 24, 38, 15, '#f0d79c'); palmTop(c); });
export const ship = (c, x, y, r) => at(c, x, y, r / 60, () => {
  oval(c, 0, 40, 60, 12, '#0e5568');
  stroke(c, '#6b3c1d', 5, 'M-18 14V-50M20 14V-40');
  poly(c, '#fbf3de', [-44, -40], [6, -44], [2, -4], [-40, -2]); poly(c, '#fbf3de', [6, -32], [42, -34], [40, 2], [8, 0]);
  rect(c, '#1d2433', -17, -62, 24, 15, 2); oval(c, -5, -56, 4, 4, '#fff'); rect(c, '#fff', -7, -53, 4, 3);
  poly(c, '#a5602c', [-54, 10], [54, 10], [40, 38], [-38, 38]); rect(c, '#d9914c', -56, 8, 112, 7, 3);
  for (const a of [-26, 0, 26]) oval(c, a, 25, 5, 5, '#5b2c17');
});
const treasureIsle = (c, x, y, r) => at(c, x, y, r / 50, () => {
  oval(c, 3, 8, 50, 32, '#0e5568'); oval(c, 0, 0, 48, 30, '#f0d79c'); oval(c, -14, -8, 20, 8, '#f9e8bd');
  c.setLineDash([6, 8]); stroke(c, '#b5803f', 4, 'M-34 4Q-18 18 -4 6T14 2'); c.setLineDash([]); stroke(c, '#d8343f', 8, 'M16 -8L32 8M32 -8L16 8');
});
export const fin = (c, x, y, r) => at(c, x, y, r / 30, () => { oval(c, 0, 14, 30, 7, '#8fd3e6'); poly(c, '#5d7288', [-16, 13], [4, -22], [14, 13]); oval(c, 0, 16, 22, 4, '#126c86'); });
const barrel = (c, x, y, r) => at(c, x, y, r / 30, () => { oval(c, 3, 22, 26, 8, '#0e5568'); rect(c, '#b4682f', -20, -24, 40, 46, 12); rect(c, '#6b3c1d', -22, -14, 44, 6, 2); rect(c, '#6b3c1d', -22, 6, 44, 6, 2); });

// ------------------------------------------------------------------ castello
const deadTree = (c, x, y, s) => at(c, x, y, s, () => {
  oval(c, 4, 34, 26, 8, SHADOW); stroke(c, '#241b36', 11, 'M0 32Q-4 8 2 -10'); stroke(c, '#241b36', 7, 'M1 6Q-18 -2 -22 -22M2 -8Q16 -16 18 -36M1 -4Q-6 -22 -4 -42M12 -22L30 -26M-16 -8L-32 -10');
});
export const tower = (c, x, y, r) => at(c, x, y, r / 66, () => {
  oval(c, 4, 56, 62, 14, SHADOW);
  for (const [a, w, top] of [[-44, 26, -8], [18, 26, -8], [-19, 38, -30]]) {
    rect(c, w > 30 ? '#8d86a6' : '#776f93', a, top, w, 64 - top - 6, 3); poly(c, w > 30 ? '#8f3f6b' : '#7a345c', [a - 6, top], [a + w / 2, top - 38], [a + w + 6, top]);
    oval(c, a + w / 2, top + 18, 5, 8, '#ffc93c');
  }
  rect(c, '#3a2a20', -9, 30, 18, 28, [9, 9, 0, 0]); stroke(c, '#ff6b5e', 4, 'M0 -68V-82L12 -77L0 -72');
});
export const grave = (c, x, y, r) => at(c, x, y, r / 34, () => { oval(c, 3, 27, 30, 8, SHADOW); rect(c, '#a59fba', -19, -28, 38, 56, [19, 19, 3, 3]); stroke(c, '#5e5775', 5, 'M0 -16V6M-8 -8H8'); oval(c, -20, 27, 9, 5, '#5a7a52'); oval(c, 17, 27, 11, 5, '#5a7a52'); });
const pumpkin = (c, x, y, r) => at(c, x, y, r / 32, () => {
  oval(c, 3, 22, 30, 8, SHADOW); oval(c, -13, 2, 15, 20, '#e07b22'); oval(c, 13, 2, 15, 20, '#e07b22'); oval(c, 0, 2, 14, 22, '#ff9a3d'); stroke(c, '#5a7a52', 6, 'M0 -20Q2 -30 9 -30');
  poly(c, '#3d1c10', [-14, -2], [-7, -11], [-3, -2]); poly(c, '#3d1c10', [14, -2], [7, -11], [3, -2]); stroke(c, '#3d1c10', 5, 'M-13 9Q0 19 13 9');
});
export const bat = (c, x, y, r) => at(c, x, y, r / 30, () => { c.fillStyle = '#1c1430'; c.fill(new Path2D('M0 8Q-6 0 -12 5Q-18 -2 -30 4Q-26 -14 -8 -8L-5 -14L-2 -9H2L5 -14L8 -8Q26 -14 30 4Q18 -2 12 5Q6 0 0 8Z')); oval(c, -3, -4, 1.6, 1.6, '#ffc93c'); oval(c, 3, -4, 1.6, 1.6, '#ffc93c'); });
const cauldron = (c, x, y, r) => at(c, x, y, r / 36, () => { oval(c, 3, 28, 32, 8, SHADOW); oval(c, 0, 8, 29, 23, '#2a2438'); oval(c, 0, -10, 27, 9, '#443b5c'); oval(c, 0, -10, 22, 6, '#7be85a'); oval(c, -8, -20, 5, 5, '#7be85a'); oval(c, 8, -28, 4, 4, '#a9f58d'); oval(c, 2, -38, 3, 3, '#a9f58d'); });

// ------------------------------------------------------------------ ghiacciaio
export const pine = (c, x, y, s) => at(c, x, y, s, () => {
  oval(c, 3, 36, 26, 7, SHADOW); rect(c, '#6b4a34', -5, 22, 10, 15, 2);
  for (const [top, w, b] of [[-2, 27, 28], [-22, 21, 6], [-40, 15, -14]]) { poly(c, '#1f6d64', [0, top - 4], [w, b], [-w, b]); poly(c, '#f2fbff', [0, top - 4], [w * .52, top + (b - top) * .45], [w * .2, top + (b - top) * .34], [0, top + (b - top) * .55], [-w * .24, top + (b - top) * .34], [-w * .52, top + (b - top) * .45]); }
});
const igloo = (c, x, y, r) => at(c, x, y, r / 56, () => {
  oval(c, 4, 32, 62, 13, SHADOW); c.fillStyle = '#eaf8ff'; c.beginPath(); c.arc(0, 32, 50, Math.PI, 0); c.fill();
  stroke(c, '#a5d6ea', 3.5, 'M-46 14H46M-35 -4H35M-15 32V14M20 32V14M-28 14V-4M2 14V-4M28 14V-4M-10 -4V-17M14 -4V-16'); rect(c, '#cfeefb', -20, 2, 34, 32, [17, 17, 0, 0]); rect(c, '#1d4b68', -13, 9, 20, 25, [10, 10, 0, 0]);
});
const iceLake = (c, x, y, r) => { oval(c, x + 3, y + r * .1, r * 1.04, r * .66, '#2a668a'); oval(c, x, y, r, r * .62, '#a9e4f7'); oval(c, x - r * .25, y - r * .14, r * .45, r * .16, '#dff6ff'); at(c, x, y, r / 60, () => stroke(c, '#6fc0de', 3, 'M10 -6L26 8L20 22M26 8L44 4M-30 12L-14 20')); };
const snowman = (c, x, y, r) => at(c, x, y, r / 40, () => {
  oval(c, 3, 32, 26, 7, SHADOW); oval(c, 0, 14, 22, 20, '#f2fbff'); oval(c, 0, -13, 15, 14, '#fff'); oval(c, -5, -16, 2, 2, '#1d2433'); oval(c, 5, -16, 2, 2, '#1d2433'); poly(c, '#ff9a3d', [0, -12], [15, -8], [0, -7]);
  rect(c, '#d8343f', -14, -3, 28, 7, 3); rect(c, '#1d2433', -12, -38, 24, 13, 2); rect(c, '#1d2433', -18, -27, 36, 5, 2);
});
const iceberg = (c, x, y, r) => at(c, x, y, r / 46, () => { oval(c, 2, 26, 46, 10, SHADOW); poly(c, '#cdeffc', [-42, 26], [-26, -10], [-10, -2], [4, -38], [22, -8], [42, 26]); poly(c, '#8fd2ec', [4, -38], [22, -8], [42, 26], [8, 26]); poly(c, '#fff', [4, -38], [12, -24], [2, -18], [-4, -20]); });

// ------------------------------------------------------------------ vulcano
const burnt = (c, x, y, s) => at(c, x, y, s, () => { oval(c, 3, 30, 24, 7, SHADOW); stroke(c, '#150a0a', 10, 'M0 30L2 -8'); stroke(c, '#150a0a', 6, 'M1 8L-16 -10M2 -4L16 -24M2 -8L-4 -32'); oval(c, -16, -12, 3, 3, '#ff8a2a'); oval(c, 16, -26, 3, 3, '#ffc93c'); oval(c, -4, -34, 3, 3, '#ff8a2a'); oval(c, 0, 30, 12, 4, '#7a2415'); });
export const volcano = (c, x, y, r) => at(c, x, y, r / 66, () => {
  oval(c, 4, 48, 72, 14, SHADOW); oval(c, -12, -58, 15, 11, 'rgba(180,160,160,.35)'); oval(c, 10, -70, 19, 13, 'rgba(180,160,160,.28)');
  poly(c, '#6a3a32', [-66, 50], [-20, -36], [20, -36], [66, 50]); poly(c, '#7d483d', [-66, 50], [-20, -36], [0, -36], [-14, 50]);
  c.fillStyle = '#ff6a1f'; c.fill(new Path2D('M-20 -36H20Q18 -10 26 6Q18 14 12 0Q8 22 4 34Q-6 36 -6 8Q-10 -4 -16 8Q-24 6 -20 -36Z')); oval(c, 0, -36, 20, 6, '#ffc93c');
});
export const lavaPool = (c, x, y, r) => { oval(c, x + 2, y + r * .1, r * 1.06, r * .66, '#1c0b0b'); oval(c, x, y, r, r * .6, '#ff5a1f'); oval(c, x - r * .2, y - r * .1, r * .55, r * .24, '#ff9a2a'); oval(c, x + r * .4, y + r * .16, r * .22, r * .1, '#ffc93c'); oval(c, x - r * .5, y + r * .2, r * .13, r * .07, '#ffc93c'); };
const basalt = (c, x, y, r) => at(c, x, y, r / 36, () => { oval(c, 3, 26, 36, 8, SHADOW); for (const [a, t, w] of [[-30, 2, 16], [-15, -18, 17], [1, -30, 17], [17, -8, 16]]) { rect(c, '#2a1717', a, t, w, 26 - t, 2); poly(c, '#59393a', [a, t], [a + w / 2, t - 6], [a + w, t], [a + w / 2, t + 6]); } });

// ------------------------------------------------------------------ spazio
export const planet = (c, x, y, r, a = '#ff9a3d', b = '#d96a2a', ring = true) => at(c, x, y, r / 50, () => {
  if (ring) { c.strokeStyle = '#ffe0a8'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 50, 13, -.35, Math.PI, TAU); c.stroke(); }
  oval(c, 0, 0, 30, 30, b); c.save(); c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.clip(); oval(c, -7, -6, 30, 27, a); c.globalAlpha = .45; oval(c, -4, -12, 30, 4, '#fff'); oval(c, 0, 9, 32, 3.5, b); c.restore();
  if (ring) { c.beginPath(); c.ellipse(0, 0, 50, 13, -.35, 0, Math.PI); c.stroke(); }
});
export const asteroid = (c, x, y, s) => at(c, x, y, s, () => { poly(c, '#7c7694', [-26, 2], [-18, -20], [4, -26], [24, -12], [26, 10], [8, 25], [-15, 21]); poly(c, '#9a94b3', [-26, 2], [-18, -20], [4, -26], [10, -10], [-8, 4]); oval(c, -4, -9, 6, 5, '#5f5978'); oval(c, 10, 8, 7, 6, '#5f5978'); oval(c, -11, 10, 4, 3, '#5f5978'); });
const ufo = (c, x, y, r) => at(c, x, y, r / 40, () => { poly(c, 'rgba(160,255,190,.22)', [-14, 8], [14, 8], [28, 46], [-28, 46]); c.fillStyle = '#8fe9ff'; c.beginPath(); c.arc(0, -4, 17, Math.PI, 0); c.fill(); oval(c, 0, 2, 38, 12, '#a9b4c9'); oval(c, 0, -1, 30, 7, '#d5dde9'); for (const a of [-24, -8, 8, 24]) oval(c, a, 6, 3.5, 3.5, '#ffc93c'); });
const moon = (c, x, y, r) => at(c, x, y, r / 40, () => { oval(c, 0, 0, 34, 34, '#cfd5e6'); oval(c, -10, -10, 9, 8, '#a8b0c8'); oval(c, 13, 6, 7, 6, '#a8b0c8'); oval(c, -8, 15, 6, 5, '#a8b0c8'); oval(c, 9, -17, 4, 4, '#a8b0c8'); });
const satellite = (c, x, y, r) => at(c, x, y, r / 36, () => { c.rotate(-.4); rect(c, '#3f7de0', -40, -10, 26, 20, 2); rect(c, '#3f7de0', 14, -10, 26, 20, 2); stroke(c, '#9fc3ff', 2, 'M-27 -10V10M27 -10V10M-40 0H-14M14 0H40'); rect(c, '#d5dde9', -14, -13, 28, 26, 5); stroke(c, '#d5dde9', 4, 'M0 -13V-24'); oval(c, 0, -26, 5, 5, '#ff6b5e'); });
export function stars(c, w, h, n = 110) {
  for (const [x, y, i] of dots(n, w, h)) oval(c, x, y, i % 9 ? 1.6 + i % 3 * .7 : 4, i % 9 ? 1.6 + i % 3 * .7 : 4, ['#fff', '#bcd0ff', '#ffe5b0'][i % 3]);
}

export const WORLDS = {
  pirates: {
    back(c, w, h) { blobs(c, w, h, '#1a7f9b'); for (const [x, y, i] of dots(46, w, h)) at(c, x, y, .8 + i % 3 * .25, () => stroke(c, 'rgba(190,236,248,.35)', 4, 'M-20 0Q-10 -9 0 0T20 0')); },
    plant: palmIsle,
    stone: (c, x, y, r) => { oval(c, x + 2, y + r * .4, r, r * .3, '#0e5568'); oval(c, x - r * .25, y, r * .6, r * .45, '#7d8b99'); oval(c, x + r * .4, y + r * .15, r * .4, r * .3, '#95a4b3'); },
    decor: [[82, ship], [66, treasureIsle], [58, ship], [46, treasureIsle], [30, fin], [30, barrel], [26, fin]],
  },
  castle: {
    back(c, w, h) { blobs(c, w, h, '#463d62'); for (const [x, y, i] of dots(30, w, h)) oval(c, x, y, 70 + i % 4 * 30, 11, 'rgba(170,160,205,.07)'); },
    plant: deadTree, stone: grave,
    decor: [[82, tower], [58, tower], [44, cauldron], [40, pumpkin], [36, pumpkin], [36, bat], [30, bat]],
  },
  glacier: {
    back(c, w, h) { blobs(c, w, h, '#4b91b9'); for (const [x, y, i] of dots(120, w, h)) oval(c, x, y, 2 + i % 3, 2 + i % 3, 'rgba(255,255,255,.55)'); },
    plant: pine,
    stone: (c, x, y, r) => { oval(c, x + 2, y + r * .4, r, r * .28, SHADOW); oval(c, x, y + r * .1, r * .9, r * .45, '#e4f5fd'); oval(c, x - r * .25, y - r * .05, r * .4, r * .2, '#fff'); },
    decor: [[76, igloo], [76, iceLake], [56, iceberg], [46, snowman], [54, iceLake], [44, iceberg]],
  },
  volcano: {
    back(c, w, h) { blobs(c, w, h, '#4d2521'); for (const [x, y, i] of dots(26, w, h)) at(c, x, y, .8 + i % 3 * .3, () => { c.rotate(i); stroke(c, 'rgba(255,106,31,.38)', 4, 'M-34 0L-14 8L-2 -6L16 4L34 -4M-2 -6L4 -22'); }); },
    plant: burnt, stone: basalt,
    decor: [[92, volcano], [66, lavaPool], [60, volcano], [48, lavaPool], [42, basalt], [40, lavaPool]],
  },
  space: {
    back(c, w, h) { blobs(c, w, h, 'rgba(70,58,160,.28)'); stars(c, w, h); },
    plant: asteroid, stone: (c, x, y, r) => asteroid(c, x, y, r / 44),
    decor: [[74, (c, x, y, r) => planet(c, x, y, r)], [58, moon], [52, ufo], [54, (c, x, y, r) => planet(c, x, y, r * 1.2, '#4fd0c8', '#23808f', false)], [44, satellite], [46, (c, x, y, r) => planet(c, x, y, r, '#ff7fb5', '#b53f86')]],
  },
};
