// Elenca le scritte italiane ancora fisse in web/js (fuori da T() e N()): node tools/scritte_fisse.mjs
// Le frasi del server le controlla tests/test_i18n.py; i contenuti (parole, domande) sono della tappa 4.
import fs from 'fs';

const root = new URL('../web/js/', import.meta.url);
const { FRASI } = await import(new URL('frasi.js', root));
const lit = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
// scritte: una parola con l'iniziale maiuscola, tutta maiuscola, o due parole di seguito
const words = /(^|[^\w.#-])([A-ZÀ-Ú][a-zà-ù’']+|[A-ZÀ-Ú]{3,})|[a-zà-ù’']{2,} [a-zà-ù’']{2,}/;
const code = /rgba|^#|px\b|[a-z-]+:|^[a-z0-9_ .-]*$|^M[\d ]|monospace|sans-serif|^\.|querySelector|^[A-F0-9]+$|^(Enter|Escape|Arrow\w+|CANVAS|INPUT|Fredoka)$/;

// toglie commenti e argomenti di T() e N()
function bare(src) {
  src = src.replace(/(^|[\s;{}(),])\/\/.*$/gm, '$1').replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '', last = 0;
  for (const m of src.matchAll(/(?<![\w.])[TN]\(/g)) {
    if (m.index < last) continue;
    let depth = 1, q = null, j = m.index + m[0].length;
    for (; j < src.length && depth; j++) { const c = src[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; } else if ('\'"`'.includes(c)) q = c; else if (c === '(') depth++; else if (c === ')') depth--; }
    out += src.slice(last, m.index); last = j;
  }
  return out + src.slice(last);
}

let total = 0;
for (const file of fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.js') && !['i18n.js', 'frasi.js'].includes(f)).sort()) {
  const src = fs.readFileSync(new URL(file, root), 'utf8');
  if (/from '\.\.?\/western\.js'/.test(src) && /\bTC?\(c,/.test(src)) continue;        // qui T è il testo in pixel: tutta la scena è della tappa 3
  const found = new Set();
  for (const m of bare(src.replace(/^import .*$/gm, '')).matchAll(lit)) {
    const s = (m[1] ?? m[2] ?? m[3]).replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '…').trim();
    if (!(s in FRASI) && words.test(s) && !code.test(s)) found.add(s);
  }
  if (found.size) console.log(`\n${file}\n  ` + [...found].join('\n  '));
  total += found.size;
}
console.log(`\nTotale: ${total}. Scene in pixel (tappa 3): western.js, fencing.js, pixelgames.js, newgames.js, dragon.js.`);
