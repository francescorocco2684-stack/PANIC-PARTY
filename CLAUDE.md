# Party Panic: contesto per una nuova sessione

Gioco da salotto per 2-10 persone: un PC Windows fa da server e mostra il tabellone in Chrome (sulla TV con il
Chromecast), ognuno gioca dal browser del telefono sulla Wi-Fi di casa. Situazione al 27 dicembre 2026: il gioco è
completo e giocabile, con 26 minigiochi, 9 duelli, 2 mappe e 8 ambientazioni. Da 5 giocatori il minigioco arriva
anche a metà round. C'è anche la modalità «Solo minigiochi», senza tabellone, a punti.

## Cosa leggere

1. Questo file.
2. `DECISIONI.md`: regole e scelte in vigore. Se contraddice il piano, vale `DECISIONI.md`.
3. `README.md`: avvio, struttura, dove si modifica ogni cosa.
4. `note/Inizio.md` e `note/Stato.md`: la memoria del progetto (lavori in corso, richieste, idee, errori capiti).
   Si aggiorna `note/Stato.md` alla fine di ogni lavoro. **Le note si rileggono ogni 10 richieste** (lo ricorda
   `.claude/hooks/rileggi_note.py`).
5. `PIANO.md` e `IDEE.md`: solo storia. Il piano è superato in più punti (parla di 13 minigiochi).

## Come lavorare con chi ha commissionato il gioco

- Rispondere in italiano semplice e breve: non è una persona tecnica.
- **Ogni novità passa prima da un'anteprima giocabile e da un ok esplicito**, poi entra nel gioco. Correzioni di
  errori e di chiarezza possono entrare subito.
- Nelle anteprime mostrare affiancati il tabellone in TV, il telefono di chi agisce e quello di chi subisce.
- Alla fine dire che cosa è stato provato e che cosa no: telefoni veri, Chromecast, vibrazione e suoni si provano solo a mano.
- Avviare o chiudere il gioco solo su richiesta. Commit in locale; push solo se richiesto.
- Questa repo è pubblica: niente dati personali, password o chiavi.

## Regole da non rompere

- **La TV è in ritardo** (Chromecast): tutto ciò che va a tempo si vede e si giudica sul telefono, con l'orologio del
  server (`api.now()`). Mai chiedere di reagire a qualcosa che si vede solo in TV.
- Il server decide tutto e controlla ogni messaggio. I segreti (parole, scelte, offerte) vanno solo al telefono giusto,
  mai nello stato mandato alla TV.
- Il gioco funziona in HTTP semplice e senza internet: niente CDN, niente giroscopio, sempre un'alternativa a tocco.
- Un duello non finisce pari se si è giocato: in parità si va a oltranza.
- **Regola base:** chi esce dalla pagina resta in partita, passivo, e il gioco va avanti (mai un pari o un annullamento per questo); rientra da solo con lo stato intatto. Solo "Togli" dell'host rimuove qualcuno.
- Tutto deve starci con 10 giocatori e nomi di 12 lettere. In TV l'angolo in basso a destra resta libero per i comandi.
- Le scommesse si fanno solo sui telefoni di chi guarda; la TV mostra solo il duello.
- Il nome è **Party Panic** (`GAME_NAME` in `config.py`); numeri e tempi stanno in `config.py`.

## Tecnica

- Python 3.11+ con FastAPI e WebSocket; pagine in moduli ES e Canvas, senza compilazione né framework.
- `game/engine.py` contiene le regole del tabellone, `server/match.py` lo svolgimento, `server/room.py` le connessioni;
  «Solo minigiochi» sta in `game/solo.py` e `server/solo.py`.
- Un minigioco è una classe in `minigames/` più `web/js/mg/<id>.js` con `demo`, `tv` e `phone`. I bot lo giocano da `tools/bot_inputs.py`.
- I giochi a turni (mimo, emozione, parola proibita) partono da `minigames/turns.py` e `web/js/mg/turns.js`; «Chi sono?» ha i suoi turni. La «Fuga a ostacoli» ripete le mosse in `minigames/escape.py` e `web/js/escape.js`: si cambiano insieme.
- Le scene in pixel stanno in `web/js/newgames.js`, `pixelgames.js`, `western.js`, `fencing.js` e `dragon.js`; `web/js/mg/pixel.js` le collega al gioco.
- La porta predefinita è 8000.

## Prima di consegnare

```
.venv\Scripts\python.exe -X utf8 -m pytest -q
.venv\Scripts\python.exe -X utf8 tools\bots.py --players 6
```

- L'ambiente `.venv` lo crea `avvia.bat` al primo avvio; per i test serve anche `requirements-dev.txt`.
- I bot giocano partite intere e si scollegano apposta: servono alcuni minuti. Con pochi round l'esito è "FALLITO"
  soltanto perché non sono usciti tutti i minigiochi.
- Guardare anche le pagine vere, TV a 1920x1080 e telefono a 390x780, con 2 e con 10 giocatori.
- `avvia-con-bot.bat` apre una partita con 3 bot che entrano dopo la prima persona.

## In sospeso

- **Nuovo impostore**, richiesto e non ancora iniziato. La versione nel gioco è quella vecchia (parola simile, nessuno
  sa di essere l'impostore). Richiesta: l'impostore non riceve nessuna parola; gli altri vedono la stessa; ognuno a
  turno scrive una parola che appare in TV, impostore compreso; finito il giro si vota se accusare o fare un altro
  giro, al massimo tre. Proposte ancora da confermare: l'impostore non parte mai per primo, 20 secondi a testa, con
  la scelta in parità si fa un altro giro, al terzo si vota per forza, un solo voto finale, punti invariati (2 e 3).
  Serve prima l'anteprima.
- **Salvataggio della partita** se il server si chiude: proposto, non deciso.
- **App Android, registrazione Google Cast, icona dell'app, server online**: rimandati.

## Già scartato, non riproporre

La bilancia, il boss, braccio di ferro (sostituito dal duello di magia), tiro alla fune a ritmo, ladro di torte,
rapina, battaglia navale lampo, ruota dell'ultimo round, prezzo giusto, negozio, inclinazione del telefono.
