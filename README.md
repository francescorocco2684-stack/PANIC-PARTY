# Party Panic

Gioco da tavolo a turni con 26 minigiochi, da 2 a 10 persone (un minigioco a fine round e, da 5 in su, anche a metà). Un PC fa da server e mostra il
tabellone (sulla TV tramite Chromecast); ognuno gioca dal browser del proprio telefono, senza
installare nulla. Funziona in rete locale, anche senza internet.

## Cosa serve

- un PC con **Python 3.11 o più recente** e Google Chrome;
- PC e telefoni collegati alla **stessa rete Wi-Fi**;
- per la TV: un Chromecast (o una TV con Google Cast), oppure un cavo HDMI.

## Avvio su Windows

1. Installa Python da [python.org](https://www.python.org/downloads/) spuntando **"Add python.exe to PATH"**.
2. Fai doppio clic su `avvia.bat`. Per giocare con 3 bot: `avvia-con-bot.bat`. La prima volta crea l'ambiente e scarica le librerie (serve internet solo qui).
3. Si apre la pagina TV. Lascia aperta la finestra nera: è il server (Ctrl+C per chiudere).

Su Linux o macOS: `./avvia.sh`. A mano: `pip install -r requirements.txt` e poi `python run.py`.

| Opzione | A cosa serve |
|---|---|
| `--https` | HTTPS con certificato locale: serve per lo scuotimento (Scuoti la bottiglia) |
| `--ip 192.168.1.20` | Forza l'indirizzo, se quello mostrato è sbagliato (VPN, più schede di rete) |
| `--port 8080` | Cambia porta (predefinita 8000) |
| `--no-browser` | Non apre la pagina TV |

Con `avvia.bat` le opzioni si passano dal Prompt dei comandi: `avvia.bat --https`.

## Firewall di Windows

Al primo avvio Windows chiede se Python può comunicare in rete: spunta **Reti private** e consenti.
Se i telefoni non riescono ad aprire la pagina:

- controlla che la Wi-Fi di casa sia segnata come **rete privata** (Impostazioni → Rete e Internet → Wi-Fi → proprietà);
- in *Sicurezza di Windows → Firewall → Consenti app attraverso il firewall* abilita `python.exe` sulle reti private;
- oppure, da PowerShell come amministratore:
  `New-NetFirewallRule -DisplayName "Party Panic" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow -Profile Private`;
- evita la rete "ospiti" del router: di solito isola i dispositivi fra loro.

## Mandare il tabellone sulla TV

1. Apri la pagina TV in Chrome sul PC (`http://127.0.0.1:8000/tv`).
2. Menu ⋮ → **Trasmetti, salva e condividi → Trasmetti…** (oppure *Trasmetti…*), scegli il Chromecast e la sorgente **scheda**.
3. Metti la pagina a schermo intero (F11) e premi il pulsante dell'audio per attivare i suoni.

Mentre il gioco è aperto il PC non va in sospensione, e i telefoni tengono acceso lo schermo dopo il primo tocco
(su iPhone può mettere in pausa la musica del telefono).

La TV può essere in ritardo di circa un secondo: per questo i segnali a tempo compaiono anche sui telefoni.

## Giocare

Sui telefoni si inquadra il QR (o si scrive l'indirizzo mostrato), si scelgono nome, animaletto e colore.
L'host (il PC, o il primo telefono entrato) apre le impostazioni, sceglie «Tabellone» o «Solo minigiochi» (5, 10 o 15 sfide a punti) e avvia. Col tabellone si regolano: durata (da 1 a 30 round o da 1 a 15 trofei), minigiochi attivi,
giochi di movimento, HP e monete iniziali, uno o due forzieri e il loro costo, tempo per turno, oggetti, e i tre volumi (musica, effetti, altri suoni).
Mappa e ambientazione (Giardino, Deserto, Pixel, Pirati, Castello, Ghiacciaio, Vulcano, Spazio) si scelgono anche dalla sala d'attesa: ogni ambientazione ha la sua
casella speciale, la sua musica e la sua schermata Game Over.

Durante la partita l'host ha il pulsante **Comandi** (TV **sul PC**) o l'ingranaggio (telefono): volumi, salto del turno,
espulsione e ritorno alla schermata iniziale per una nuova partita, sempre con conferma. Sul telefono di tutti la **i** apre la legenda delle caselle. Chi perde la connessione o
ricarica la pagina resta in partita, in pausa, e il gioco va avanti; rientra da solo con lo stesso personaggio. Chi arriva a partita iniziata aspetta la successiva.

## Sensori del telefono (HTTPS)

I browser danno accesso all'accelerometro solo in HTTPS. Senza, si gioca comunque:
in Scuoti la bottiglia basta sfregare veloce lo schermo. Il Labirinto usa solo il joystick a schermo.

1. Avvia con `--https` (`avvia.bat --https`).
2. Al primo accesso il telefono avvisa che il certificato non è riconosciuto (è generato sul tuo PC):
   *Avanzate → Procedi* (Chrome) o *Mostra dettagli → visita il sito* (Safari).
3. Su iPhone tocca **Attiva il sensore** quando compare e consenti.

Se su iPhone la pagina si apre ma resta scollegata, Safari sta rifiutando il certificato per la connessione
in tempo reale: avvia senza `--https` e usa i comandi a tocco.

## Modificare il gioco

- **Nome del gioco**: `GAME_NAME` in `config.py`.
- **Bilanciamento e tempi**: tutto in `config.py`.
- **Lingue**: le scritte stanno in `web/js/i18n.js`, una voce con tutte e cinque le lingue (le controlla
  `tests/test_i18n.py`). Le altre scritte usano `T('frase italiana')`, tradotta in `web/js/frasi.js`; il server manda le frasi
  composte come modello e valori (`msg.py`). È tutto tradotto: ogni telefono sceglie la sua lingua, la TV quella scelta dall'host.
  `node tools/scritte_fisse.mjs` elenca le scritte ancora fisse.
- **Tabellone**: si sceglie in Impostazioni → Mappa. Ogni file in `maps/` (caselle con `id`, posizione, `type`,
  `next`; `special` elenca le caselle che diventano quella dell'ambientazione, `extra` la seconda, che per ora ha solo il castello) compare da solo nel menu; `MAP` in
  `config.py` è quella predefinita.
- **Ambientazioni**: `game/themes.py`; disegni in `web/js/scenery.js`, `worlds.js`, `gameover.js` e `gameovers.js`; musiche in `web/audio/`.
- **Duelli**: classi in `minigames/duels.py`, grafica in `web/js/mg/duel_*.js`.
- **Aspetto**: colori in cima a `web/css/common.css` (giardino e, per i minigiochi, viola); icone in `web/js/icons.js`;
  alberi, tendoni e lucine in `web/js/scenery.js`; carattere Fredoka (licenza libera OFL) in `web/fonts/`.
- **Nuovo minigioco**: una classe che estende `minigames/base.py`, registrata in `minigames/__init__.py`,
  e la grafica in `web/js/mg/<id>.js` (`demo`, `tv`, `phone`). Il motore non va toccato.
- **Domande, parole, stime, cose da mimare, frasi ed emozioni, parole proibite, personaggi**: in `minigames/data/`. L'italiano sta in `*_it.py`; il file con lo stesso nome senza `_it` ha le
  altre quattro lingue, voce per voce: chi aggiunge o cambia una voce italiana aggiorna anche quello (i test lo dicono).

## Struttura

```
game/       regole del gioco, senza rete (casualità iniettabile)
minigames/  logica dei 26 minigiochi, dei 9 duelli e dati
server/     FastAPI, WebSocket, lobby, svolgimento della partita
web/        pagine TV e telefono (HTML, CSS, moduli ES, Canvas)
tools/      bot di prova e verifica nel browser
tests/      test pytest
```

## Prove

```
pip install -r requirements-dev.txt
pytest
python tools/bots.py                         # 10 bot, partite intere in entrambe le modalità
node tools/browser_check.js --out /tmp/shot  # serve Playwright; salva gli screenshot
```

Le scelte fatte dove il piano non diceva nulla sono in `DECISIONI.md`.
