// Partita intera in Chromium: una TV 1920x1080 e alcuni telefoni emulati.
//   node tools/browser_check.js [--out cartella] [--speed 3] [--minigames a,b] [--phones 3]
//   [--lang de]  (tutti in quella lingua)   [--langs it,de,fr] (una per telefono, a giro)   [--tv en]
// Salva uno screenshot per ogni schermata nuova, e fallisce su errori in console
// o richieste verso l'esterno. PYTHON indica l'interprete da usare.
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));
const out = args.out || path.join(__dirname, '..', 'screenshots');
const speed = +(args.speed || 3), count = +(args.phones || 3);
const port = +(args.port || 8771);
const NAMES = ['Marta', 'Luca', 'Giulia', 'Chiara', 'Anna', 'Pietro', 'Sofia', 'Marco', 'Elisa', 'Davide'];
fs.mkdirSync(out, { recursive: true });

const problems = [];
const shots = new Set();
async function shot(page, name) {
  if (shots.has(name)) return;
  shots.add(name);
  await page.screenshot({ path: path.join(out, name + '.png') });
}
function watch(page, who) {
  page.on('console', m => { if (m.type() === 'error') problems.push(`${who}: ${m.text()}`); });
  page.on('pageerror', e => problems.push(`${who}: ${e.stack || e}`));
  page.on('request', r => { const u = new URL(r.url()); if (!['127.0.0.1', ''].includes(u.hostname) && u.protocol !== 'data:') problems.push('richiesta esterna: ' + r.url()); });
}
const state = page => page.evaluate(() => window.partyState || null).catch(() => null);
const visible = async (page, sel) => (await page.locator(sel).count()) > 0 && page.locator(sel).first().isVisible();
async function tap(page, sel) {
  const el = page.locator(translated(page, sel)).first();
  try { if (await el.count() && await el.isVisible() && await el.isEnabled()) { await el.click({ timeout: 500, force: true }); return true; } } catch { /* sparito nel frattempo */ }
  return false;
}

const { playMinigame } = require('./browser_inputs');

async function drive(page, index, s, memory) {
  if (s.phase === 'prelobby') {
    await shot(page, `phone-prelobby-${s.mg.id}`);
    if (index === 0 && memory.seen !== s.mg.id) return;       // lascia vedere la pre-lobby
    await tap(page, has('Pronto'));
  } else if (s.phase === 'minigame' && s.data) {
    await playMinigame(page, s, { tap, shot, index, memory });
  } else if (s.phase === 'turn') {
    if (s.duel && s.duel.pids.includes(s.you)) {
      await shot(page, s.duel.done ? 'phone-duel-end' : 'phone-duel');
      if (s.duel.green) await page.locator('.pad').first().dispatchEvent('pointerdown').catch(() => {});
      return;
    }
    if (s.me?.mustDiscard) { await shot(page, 'phone-discard'); await tap(page, '#app .person'); return; }
    if (s.turn.pid !== s.you) { await shot(page, 'phone-waiting'); if (s.me?.inventory.length) await shot(page, 'phone-waiting-items'); return; }
    if (s.turn.busy) return;
    if (s.turn.step === 'action') {
      await shot(page, 'phone-turn');
      if (s.me.inventory.length && !s.turn.itemUsed && Math.random() < .7) {
        if (!await tap(page, has('Usa oggetto'))) return;
        await shot(page, 'phone-item-list');
        await page.locator('.sheet .item').first().click({ timeout: 500 }).catch(() => {});
        const title = await page.locator('.sheet h1').first().textContent({ timeout: 500 }).catch(() => '');
        const kind = await page.evaluate(() => document.querySelector('.sheet canvas.fit') ? 'square' : document.querySelector('.sheet .person') ? 'player' : document.querySelector('.sheet .values') ? 'value' : 'plain');
        await page.waitForTimeout(100);
        await shot(page, 'phone-item-' + kind);
        if (kind === 'square') {
          const b = await page.locator('.sheet canvas.fit').boundingBox();
          for (let i = 0; i < 25 && b; i++) {
            await page.mouse.click(b.x + Math.random() * b.width, b.y + Math.random() * b.height);
            if (await tap(page, has('Piazza qui', '.sheet '))) return;
          }
        } else if (kind === 'player') await tap(page, '.sheet .person:not([disabled])');
        else if (kind === 'value') await tap(page, '.sheet .values button >> nth=5');
        else await tap(page, has('Usa', '.sheet '));
        await tap(page, has('Chiudi', '.sheet '));
        return title;
      }
      await tap(page, has('Lancia il dado'));
    } else if (s.turn.step === 'choice') { await shot(page, 'phone-choice'); await tap(page, '.arrows button'); }
    else if (s.turn.step === 'duel') { await shot(page, 'phone-duel-choose'); await tap(page, '#app .person'); }
  } else if (s.phase === 'results') {
    await shot(page, 'phone-results');
    if (s.me?.mustDiscard) { await shot(page, 'phone-discard'); await tap(page, '#app .person'); }
  } else if (s.phase === 'table') {
    await shot(page, 'phone-table');
    if (memory.table !== s.solo.k) { memory.table = s.solo.k; memory.since = Date.now(); }
    if (s.host && Date.now() - memory.since > 2500) await tap(page, '#app button.primary');     // la TV fa in tempo a mostrarla
  } else if (s.phase === 'end') await shot(page, 'phone-end');
}

// Lingue: ogni pagina ha la sua; nei selettori i pulsanti si scrivono in italiano e tap() li traduce.
const langs = (args.langs || args.lang || 'it').split(',');
const tvLang = args.tv || args.lang || 'it';
let word = it => it;
const translated = (page, sel) => sel.replace(/has-text\("((?:[^"\\]|\\.)*)"\)/g, (_, it) => `has-text(${JSON.stringify(word(JSON.parse(`"${it}"`), page.lang))})`);
const has = (it, before = '') => `${before}button:has-text(${JSON.stringify(it)})`;
async function useLanguages() {
  const { TEXTS, FRASI, LANGS } = await import('../web/js/i18n.js').then(async m => ({ ...m, ...(await import('../web/js/frasi.js')) }));
  word = (it, lang) => FRASI[it]?.[LANGS.indexOf(lang) - 1] || Object.values(TEXTS).find(v => v[0] === it)?.[LANGS.indexOf(lang)] || it;
}
const speak = (page, lang) => {
  page.lang = lang;
  if (args.langs || args.lang || args.tv) return page.addInitScript(l => { localStorage.setItem('party-lingue-prova', '1'); localStorage.setItem('party-lang', l); }, lang);
};

(async () => {
  await useLanguages();
  const server = spawn(process.env.PYTHON || 'python3', ['run.py', '--no-browser', '--ip', '127.0.0.1', '--port', String(port), '--speed', String(speed),
    ...(args.minigames ? ['--minigames', args.minigames] : [])], { cwd: path.join(__dirname, '..') });
  let log = '';
  server.stdout.on('data', d => { log += d; });
  server.stderr.on('data', d => { log += d; });
  const browser = await chromium.launch();
  try {
    await new Promise(r => setTimeout(r, 1500));
    const url = `http://127.0.0.1:${port}/`;
    const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    watch(tv, 'tv');
    await speak(tv, tvLang);
    await tv.goto(url + 'tv');
    const phones = [];
    for (let i = 0; i < count; i++) {
      const device = devices[['iPhone 13', 'Pixel 7', 'iPhone SE'][i % 3]];
      const lang = langs[i % langs.length];
      const context = await browser.newContext({ ...device, locale: lang });
      const page = await context.newPage();
      watch(page, 'tel' + i);
      await speak(page, lang);
      await page.goto(url);
      await page.waitForSelector('input');
      if (i === 0) await shot(page, 'phone-join');
      await page.fill('input', NAMES[i]);
      await page.click(translated(page, has('Entra in partita')));
      await page.waitForTimeout(300);
      phones.push(page);
    }
    await shot(tv, 'tv-lobby');
    await shot(phones[0], 'phone-lobby-host');
    await shot(phones[1], 'phone-lobby');
    await tap(phones[0], has('Impostazioni'));
    await shot(phones[0], 'phone-settings');
    await phones[0].locator('.settings').evaluate(el => { el.scrollTop = el.scrollHeight; });
    await shot(phones[0], 'phone-settings-bottom');
    await tap(phones[0], has('Fatto', '.sheet '));
    tv.lang = 'it';
    await tap(tv, has('Impostazioni'));       // la TV parte in italiano
    tv.lang = tvLang;
    await shot(tv, 'tv-settings');
    if (tvLang !== 'it') await tap(tv, `button[data-tv-lang="${tvLang}"]`);
    const mode = args.mode || 'trophies';
    if (mode === 'solo') {
      await tap(tv, 'button[data-kind="solo"]');
      await tv.waitForTimeout(200);
      await shot(tv, 'tv-settings-solo');
      await tap(tv, `button[data-mode="solo"][data-target="${args.target || 5}"]`);
    } else {
    await tap(tv, `button[data-mode="${mode}"][data-target]`);      // il numero: rende attiva la modalità
    const wanted = +(args.target || (mode === 'rounds' ? 10 : 1));
    for (let i = 0; i < 40; i++) {
      const value = +await tv.locator(`button[data-mode="${mode}"][data-target]`).getAttribute('data-target');
      if (value === wanted) break;
      await tap(tv, `button[data-mode="${mode}"][data-step="${value < wanted ? 1 : -1}"]`);
      await tv.waitForTimeout(100);
    }
    }
    await tap(tv, has('Fatto'));
    await tap(tv, has('Attiva audio'));
    await shot(tv, 'tv-lobby-ready');
    await tap(tv, has('Inizia!'));

    const memory = phones.map(() => ({}));
    const deadline = Date.now() + (+(args.timeout || 600)) * 1000;
    let reloaded = false, prelobbySince = 0, lastKey = '', turnsSeen = 0;
    while (true) {
      const s = await state(tv);
      if (s?.phase === 'turn') {
        const key = `${s.turn.n}`;
        if (key !== lastKey) { lastKey = key; turnsSeen++; }
        if (turnsSeen > 1) await shot(tv, 'tv-board');
        if (turnsSeen > 8) await shot(tv, 'tv-board-later');
        if (s.turn.step === 'choice') await shot(tv, 'tv-choice');
        if (s.duel) await shot(tv, s.duel.done ? 'tv-duel-end' : 'tv-duel');
        if (turnsSeen === 3 && !reloaded) { reloaded = true; await phones[1].reload(); await phones[1].waitForTimeout(500); await shot(phones[1], 'phone-reconnected'); }
      } else if (s?.phase === 'prelobby') {
        if (!prelobbySince) prelobbySince = Date.now();
        if (Date.now() - prelobbySince > 1200) { await shot(tv, `tv-prelobby-${s.mg.id}`); memory[0].seen = s.mg.id; }
        if (s.countdown) await shot(tv, 'tv-countdown');
      } else prelobbySince = 0;
      if (s?.phase === 'minigame') {
        const k = 'mg' + s.mg.n;
        memory.tv = memory.tv?.k === k ? memory.tv : { k, t: Date.now() };
        const age = (Date.now() - memory.tv.t) * speed / 1000;
        if (age > 5) await shot(tv, `tv-mg-${s.mg.id}`);
        if (s.data?.stage) await shot(tv, `tv-mg-${s.mg.id}-${s.data.stage}`);
        if (age > 17) await shot(tv, `tv-mg-${s.mg.id}-late`);
      }
      if (s?.phase === 'results') { await tv.waitForTimeout(100); await shot(tv, 'tv-results'); }
      if (s?.phase === 'table') { await tv.waitForTimeout(1300); await shot(tv, `tv-table-${s.solo.k}`); }
      if (s?.phase === 'end') { await tv.waitForTimeout(1500); await shot(tv, 'tv-end'); }
      for (let i = 0; i < phones.length; i++) {
        const ps = await state(phones[i]);
        if (ps) await drive(phones[i], i, ps, memory[i]).catch(e => problems.push(`guida tel${i}: ${e.message}`));
      }
      if (s?.phase === 'end') break;
      if (Date.now() > deadline) { problems.push(`tempo scaduto in ${s?.phase} round ${s?.round}`); break; }
      await tv.waitForTimeout(60);
    }
  } catch (e) { problems.push(String(e.stack || e)); for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: path.join(out, `errore-${i}.png`) }).catch(() => {}); }
  await browser.close();
  server.kill();
  if (/Traceback|Exception/.test(log)) problems.push('log del server:\n' + log.slice(-3000));
  console.log(`${shots.size} screenshot in ${out}`);
  console.log([...new Set(problems)].slice(0, 30).join('\n') || 'Nessun errore.');
  process.exit(problems.length ? 1 : 0);
})();
