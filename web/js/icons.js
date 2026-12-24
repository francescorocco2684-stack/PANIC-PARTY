// Icone disegnate per il gioco: uguali su TV e telefoni, a differenza delle emoji.
// Ogni disegno sta in un riquadro 64x64 centrato in (0,0).
const INK = '#0b2f2a', Y = '#ffc93c', R = '#ff6b5e', B = '#4db8ff', G = '#4fd08a', V = '#9d7bff', W = '#ffffff';
const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, color) => `<path d="${d}" fill="${color}"/>`;
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const HEART = 'M0 25C-42 -2 -26 -28 -12 -25C-5 -23 0 -16 0 -11C0 -16 5 -23 12 -25C26 -28 42 -2 0 25Z';
const STAR = 'M0 -30L8 -13L25 -21L18 -4L31 6L14 11L17 28L0 18L-17 28L-14 11L-31 6L-18 -4L-25 -21L-8 -13Z';
const CLOUD = 'M-18 6A12 12 0 0 1 -16 -18A15 15 0 0 1 12 -22A14 14 0 0 1 18 6Z';
const SWORDS = line('M-22 -22L16 16M22 -22L-16 16', W, 8) + line('M7 24L24 7M-7 24L-24 7', '#7a3a05', 7);
const GIFT = `<rect x="-23" y="-6" width="46" height="30" rx="6" fill="${W}"/><rect x="-27" y="-15" width="54" height="13" rx="5" fill="${W}"/>` + line('M0 -15V24M0 -15C-9 -31 -24 -26 -17 -16M0 -15C9 -31 24 -26 17 -16', '#6e4fd6', 6);
const die = (x, y, s, pips, face = W) => `<g transform="translate(${x} ${y})"><rect x="${-s / 2}" y="${-s / 2 + 3}" width="${s}" height="${s}" rx="${s * .24}" fill="#c9b58b"/><rect x="${-s / 2}" y="${-s / 2 - 1}" width="${s}" height="${s}" rx="${s * .24}" fill="${face}"/>${pips.map(([a, b]) => dot(a * s * .25, b * s * .25 - 1, s * .1, INK)).join('')}</g>`;

const ART = {
  coins: dot(0, 0, 27, '#ffe59a') + dot(0, 0, 19, '#e9a81e') + `<rect x="-4" y="-11" width="8" height="22" rx="4" fill="#fff3cc"/>`,
  trophy: shape('M-17 -25H17V-8A17 17 0 0 1 -17 -8Z', Y) + line('M-17 -20H-26Q-26 -3 -13 0M17 -20H26Q26 -3 13 0', Y, 5) + shape('M-5 6H5V15H15V25H-15V15H-5Z', '#e9a81e'),
  heart: shape(HEART, R),
  crown: shape('M-26 18L-29 -14L-13 -2L0 -24L13 -2L29 -14L26 18Z', Y) + dot(0, 8, 5, R) + dot(-14, 9, 4, W) + dot(14, 9, 4, W),
  flag: line('M-18 -26V28', '#e7d3a3', 6) + shape('M-15 -26H24L14 -12L24 2H-15Z', W) + shape('M-15 -26H-2V-12H-15ZM-2 -12H14L19 -5V2H-2Z', INK),
  boom: shape(STAR, R) + `<g transform="scale(.6)">${shape(STAR, Y)}</g>` + dot(0, 0, 6, W),
  arrow: line('M-22 0H20M2 -19L21 0L2 19', INK, 10),
  hand: shape('M-8 -26A6 6 0 0 1 4 -26V-6L20 -1Q26 1 25 8L22 26Q21 30 16 30H-6Q-10 30 -12 27L-24 10Q-26 4 -20 3Q-16 2 -8 10Z', W) + line('M4 -4V8M13 0V9', '#c9b58b', 3),
  phone: `<rect x="-17" y="-29" width="34" height="58" rx="8" fill="${INK}"/><rect x="-13" y="-22" width="26" height="42" rx="3" fill="${B}"/>`,
  pencil: '<g transform="rotate(45)">' + `<rect x="-8" y="-28" width="16" height="40" fill="${Y}"/><rect x="-8" y="-32" width="16" height="9" rx="3" fill="${R}"/>` + shape('M-8 12H8L0 29Z', '#f5dcb0') + shape('M-3.5 21H3.5L0 29Z', INK) + '</g>',
  sparkle: shape('M0 -28Q4 -4 28 0Q4 4 0 28Q-4 4 -28 0Q-4 -4 0 -28Z', Y) + dot(20, -20, 5, W) + dot(-20, 19, 4, W),
  splash: shape('M0 -28Q13 -8 13 2A13 13 0 0 1 -13 2Q-13 -8 0 -28Z', B) + dot(-23, 10, 6, B) + dot(23, 10, 6, B) + dot(0, 26, 5, B),
  bow: shape('M0 0L-28 -20Q-32 0 -28 20ZM0 0L28 -20Q32 0 28 20Z', R) + dot(0, 0, 9, '#d8343f'),
  offline: dot(0, 0, 26, '#d8343f') + line('M-11 -11L11 11M11 -11L-11 11', W, 7),
  die: die(0, 0, 54, [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]),
  // caselle
  sq_coins: dot(0, 0, 25, '#ffe59a') + dot(0, 0, 17, '#e9a81e') + `<rect x="-4" y="-10" width="8" height="20" rx="4" fill="#fff3cc"/>`,
  sq_damage: shape(STAR, W) + dot(0, 0, 8, '#d9473b'),
  sq_item: GIFT,
  sq_heal: shape(HEART, W),
  sq_event: line('M-13 -12C-13 -31 15 -31 15 -12C15 0 0 -2 0 9', W, 10) + dot(0, 24, 6.5, W),
  sq_duel: SWORDS,
  sq_plant: shape('M-14 8H14L10 29H-10Z', '#b4562f') + `<rect x="-17" y="4" width="34" height="8" rx="4" fill="#d9734a"/>` + line('M0 5V-12', '#23895a', 5) + shape('M0 -6Q-22 -4 -24 -22Q-4 -24 0 -6ZM0 -10Q20 -10 23 -29Q2 -28 0 -10Z', '#23895a') + dot(0, -17, 7, '#ff5fa2') + dot(0, -17, 3, Y),
  sq_cannon: '<g transform="rotate(-28)">' + `<rect x="-22" y="-13" width="46" height="21" rx="9" fill="${W}"/><rect x="18" y="-16" width="9" height="27" rx="4" fill="${Y}"/>` + '</g>' + dot(-6, 15, 12, '#c98a4b') + dot(-6, 15, 4.5, '#7a3a05'),
  sq_glitch: `<rect x="-22" y="-20" width="30" height="9" fill="${W}"/><rect x="-10" y="-8" width="34" height="9" fill="#5ff2ff"/><rect x="-26" y="4" width="32" height="9" fill="${Y}"/><rect x="-6" y="16" width="26" height="9" fill="${W}"/><rect x="14" y="-22" width="8" height="8" fill="#5ff2ff"/><rect x="12" y="5" width="9" height="8" fill="${W}"/>`,
  sq_empty: dot(0, 0, 22, '#fbf3de') + dot(0, 0, 14, '#e7d3a3'),
  sq_treasure: line('M-25 3L-5 23M-5 3L-25 23', '#d8343f', 9) + line('M4 6L20 -20M13 -25L27 -16', '#8a5a2c', 6) + shape('M-4 2L9 10L2 24Q-9 24 -10 13Z', '#7d8b99'),
  sq_door: `<rect x="-17" y="-27" width="34" height="52" rx="6" fill="#ffe0a8"/><rect x="-11" y="-21" width="22" height="46" rx="4" fill="#643717"/>` + dot(6, 3, 3, Y) + line('M-28 14Q-26 28 -8 29M28 14Q26 28 8 29', W, 5) + line('M-14 23L-7 29L-13 32M14 23L7 29L13 32', W, 4),
  sq_gate: shape('M-27 27V-8Q-27 -31 0 -31Q27 -31 27 -8V27Z', '#f3effc') + line('M-22 24V-8Q-22 -26 0 -26Q22 -26 22 -8V24', '#4a4263', 8) + line('M-11 -20V20M0 -22V20M11 -20V20M-20 -6H20M-20 9H20', '#4a4263', 4.5) + shape('M-14.500 18H-7.500L-11 28ZM-3.500 18H3.500L0 28ZM7.500 18H14.500L11 28Z', '#4a4263'),
  sq_slide: shape('M-22 -24H-6V-4L16 4Q24 7 24 16H-22Z', '#3b7ea6') + line('M-22 -14H-8', W, 4) + line('M-26 25H22Q29 25 29 18M-14 17V24M13 17V24', '#1d4b68', 5),
  sq_crater: shape('M-29 26L-11 -9H11L29 26Z', '#b06a58') + shape('M-11 -9H11Q12 6 6 4Q3 17 -2 9Q-9 11 -11 -9Z', '#ff6a1f') + dot(-9, -20, 5, '#ff6a1f') + dot(4, -26, 5.5, Y) + dot(16, -17, 4, '#ff6a1f'),
  sq_blackhole: line('M-27 5A27 14 -20 0 1 25 -9M27 -4A27 14 -20 0 1 -24 10', '#ff9be8', 5) + line('M-17 -11A20 20 0 0 1 17 -11M17 11A20 20 0 0 1 -17 11', '#8fe9ff', 4) + dot(0, 0, 12, '#05031a'),
  crab: line('M-16 -4L-26 -14M16 -4L26 -14M-15 10L-26 15M15 10L26 15M-11 15L-19 25M11 15L19 25', '#d8343f', 5) + shape('M-26 -10A9 9 0 1 1 -17 -21L-23 -19ZM26 -10A9 9 0 1 0 17 -21L23 -19Z', R) + `<ellipse cx="0" cy="5" rx="18" ry="13" fill="${R}"/>` + dot(-6, -9, 5, W) + dot(6, -9, 5, W) + dot(-6, -9, 2.4, INK) + dot(6, -9, 2.4, INK) + line('M-6 9Q0 13 6 9', INK, 3),
  flame: shape('M0 -30Q20 -8 18 8A18 18 0 0 1 -18 8Q-18 -4 -8 -10Q-7 -2 -2 -2Q4 -12 0 -30Z', '#ff6a1f') + shape('M1 -4Q10 6 8 13A8 8 0 0 1 -8 13Q-7 6 1 -4Z', Y),
  gear: Array.from({ length: 8 }, (_, i) => `<rect x="-6" y="-29" width="12" height="14" rx="3" fill="${W}" transform="rotate(${i * 45})"/>`).join('') + `<circle r="15" fill="none" stroke="${W}" stroke-width="11"/>`,
  info: dot(0, -19, 6, W) + line('M-7 -4H1V20M-9 21H11', W, 9),
  note: line('M-10 17V-20L18 -26V11', W, 6) + dot(-17, 18, 8, W) + dot(11, 12, 8, W),
  bell: shape('M-20 14Q-15 8 -15 -6A15 15 0 0 1 15 -6Q15 8 20 14Z', W) + dot(0, 21, 5, W) + dot(0, -23, 4, W),
  // sasso, carta, forbici
  rock: shape('M-26 10L-20 -12L-4 -24L14 -20L27 -2L22 18L-4 25Z', '#a9b4c0') + shape('M-20 -12L-4 -24L14 -20L2 -8Z', '#d5dde6') + shape('M2 -8L14 -20L27 -2L22 18Z', '#8693a3'),
  paper: shape('M-19 -28H9L20 -17V28H-19Z', W) + shape('M9 -28V-17H20Z', '#c5d3e6') + line('M-10 -8H11M-10 3H11M-10 14H4', '#9bb0c9', 4),
  scissors: line('M-14 -26L9 9M14 -26L-9 9', '#e3eaf3', 8) + `<circle cx="-13" cy="18" r="9" fill="none" stroke="${R}" stroke-width="6"/><circle cx="13" cy="18" r="9" fill="none" stroke="${R}" stroke-width="6"/>` + dot(0, -4, 3, INK),
  sq_start: line('M-12 -24V26', '#8c7440', 6) + shape('M-9 -24H24L15 -11L24 2H-9Z', R),
  // oggetti
  trap: `<ellipse cx="0" cy="14" rx="28" ry="11" fill="#6b7a90"/>` + [-20, -10, 0, 10, 20].map(x => shape(`M${x - 7} 13L${x} -16L${x + 7} 13Z`, '#e3eaf3')).join('') + `<ellipse cx="0" cy="14" rx="9" ry="4" fill="${R}"/>`,
  ice: shape('M-22 -14L2 -26L24 -13V15L0 27L-22 15Z', '#9be3f5') + shape('M-22 -14L0 -2V27L-22 15Z', '#58c7e8') + shape('M0 -2L24 -13V15L0 27Z', '#7ad6ef') + line('M-14 -1V9', W, 4),
  magnet: line('M-17 -22V2A17 17 0 0 0 17 2V-22', R, 14) + line('M-17 -22V-17M17 -22V-17', W, 14),
  rocket: shape('M0 -30Q17 -13 12 15H-12Q-17 -13 0 -30Z', W) + shape('M-12 -1L-23 18L-11 15ZM12 -1L23 18L11 15Z', R) + dot(0, -8, 6, B) + shape('M-7 17H7L0 31Z', Y),
  swap: line('M-20 -10H18M7 -21L19 -10L7 1', B, 7) + line('M20 13H-18M-7 2L-19 13L-7 24', Y, 7),
  chest_teleport: line('M0 0A6 6 0 0 1 12 0A13 13 0 0 1 -14 1A20 20 0 0 1 25 -2A26 26 0 0 1 -20 18', V, 7),
  double_die: die(-10, -9, 31, [[-1, -1], [0, 0], [1, 1]]) + die(11, 11, 31, [[-1, -1], [1, -1], [-1, 1], [1, 1]], '#ffe59a'),
  shield: shape('M0 -28L24 -20V0Q22 20 0 29Q-22 20 -24 0V-20Z', B) + shape('M0 -28V29Q-22 20 -24 0V-20Z', '#86d0ff') + line('M-9 0L-2 8L11 -8', W, 6),
  potion: shape('M-8 -20H8V-7L21 14Q24 27 11 27H-11Q-24 27 -21 14L-8 -7Z', '#dff6ec') + shape('M-14 5H14L19 15Q21 24 11 24H-11Q-21 24 -19 15Z', G) + `<rect x="-11" y="-27" width="22" height="9" rx="4" fill="#c98a4b"/>` + dot(-5, 15, 3, W) + dot(5, 11, 2.5, W),
  bomb: dot(-2, 7, 21, '#39465f') + dot(-9, 0, 5, '#8796b5') + line('M10 -11Q14 -23 22 -21', '#e7d3a3', 5) + dot(24, -22, 6, Y),
  ghost: shape('M-21 27V-4A21 21 0 0 1 21 -4V27L14 20L7 27L0 20L-7 27L-14 20Z', '#f5f0ff') + dot(-8, -5, 4, INK) + dot(8, -5, 4, INK) + dot(0, 6, 4, INK),
  thief: `<ellipse cx="0" cy="3" rx="25" ry="23" fill="#a9b4c0"/>` + shape('M-24 -8L-22 -27L-8 -17ZM24 -8L22 -27L8 -17Z', '#a9b4c0') + shape('M-24 -4Q0 -12 24 -4Q21 11 8 7Q0 3 -8 7Q-21 11 -24 -4Z', INK) + dot(-11, 0, 4, W) + dot(11, 0, 4, W) + dot(0, 14, 4, INK),
  tornado: line('M-24 -22H24', '#c5d3e6', 9) + line('M-17 -9H20', '#a9bdd6', 9) + line('M-11 4H12', '#c5d3e6', 8) + line('M-3 16H9', '#a9bdd6', 7) + line('M2 27H4', '#c5d3e6', 6),
  rigged_die: die(0, 0, 46, [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]], Y),
  curse: `<ellipse cx="0" cy="-5" rx="24" ry="22" fill="#fbf3de"/><rect x="-13" y="10" width="26" height="16" rx="5" fill="#fbf3de"/>` + dot(-9, -4, 6.5, '#6445c7') + dot(9, -4, 6.5, '#6445c7') + shape('M0 4L4 11H-4Z', INK) + line('M-4 19V25M4 19V25', INK, 3),
  // eventi
  rain: shape(CLOUD, W) + dot(-13, 19, 6, Y) + dot(3, 25, 6, Y) + dot(17, 17, 6, Y),
  lightning: shape('M6 -30L-18 4H-2L-8 30L19 -7H3Z', Y),
  party: shape('M-26 26L-9 -14L14 9Z', V) + shape('M-20 12L-15 0L0 15L-12 20Z', Y) + dot(8, -20, 4.5, R) + dot(22, -8, 4, G) + dot(21, -25, 4, B) + line('M4 -4Q14 -8 12 -18', Y, 4),
  hole: `<ellipse cx="0" cy="6" rx="28" ry="15" fill="#c9b58b"/><ellipse cx="0" cy="8" rx="23" ry="11" fill="${INK}"/>` + dot(-6, -17, 6, Y) + dot(9, -9, 6, Y),
  picnic: line('M-18 -4A18 18 0 0 1 18 -4', '#c98a4b', 6) + shape('M-27 -5H27L21 25H-21Z', '#d9853f') + shape('M-27 -5H27L25 5H-25Z', R) + line('M-9 9V20M9 9V20', '#b4682f', 5),
};

const svg = (name, size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-32 -32 64 64" aria-hidden="true">${ART[name]}</svg>`;
export const hasIcon = name => name in ART;

// icona per il DOM
export function icon(name, size = 28) {
  const box = document.createElement('template');
  box.innerHTML = svg(name, size);          // solo disegni scritti qui sopra
  box.content.firstChild.setAttribute('class', 'icon');
  return box.content.firstChild;
}

// icone per il canvas: immagini preparate una volta sola
const images = {};
export const iconsReady = Promise.all(Object.keys(ART).map(name => new Promise(done => {
  const img = images[name] = new Image();
  img.onload = img.onerror = done;
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(name, 256));
})));
export function drawIcon(c, name, x, y, size) {
  const img = images[name];
  if (img?.complete && img.naturalWidth) c.drawImage(img, x - size / 2, y - size / 2, size, size);
}
