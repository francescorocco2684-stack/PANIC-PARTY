# Stato

Aggiornato al 28 dicembre 2026. Vedi anche [[Richieste]] e [[Metodo]].

## Nella versione principale

Chi si scollega resta in partita, minigioco a metà round, durata da 1 a 30 round o da 1 a 15 trofei, labirinto più
pronto, schermi sempre accesi, registro dei tiri di dado, modalità "Solo minigiochi". Inoltre:

- I cinque minigiochi approvati: [[Il mimo]], [[Dillo con emozione]], [[Parola proibita]], [[Chi sono]], [[Fuga a ostacoli]].
- "Solo minigiochi": pulsanti "Tutti" e "Nessuno", opzione "Uno per tipo", segnati quelli che vogliono più persone.
- I compagni finti giocano anche i cinque nuovi.
- [[Chi sono]] accorciato: sotto i 15 minuti anche nel caso peggiore.

## In corso: le lingue (sul ramo, non ancora nella versione principale)

Anteprima approvata. Pulsante e lingua della TV restano nascosti fino alla tappa 4 finita (`READY` in `web/js/i18n.js`). Italiano, inglese, portoghese del Brasile, francese, tedesco. Il pulsante andrà nella versione
principale solo dopo la tappa 4.

1. **Fatta**: pulsante A/文, lingua di ogni telefono e della TV, nome, sala d'attesa e impostazioni.
2. **Fatta**: tutte le altre scritte, comprese le frasi del server (arrivano come modello e valori, `msg.py`).
   La frase italiana è la chiave, in `web/js/frasi.js`. Cambiando lingua a metà gioco restano testo scritto e disegno.
   La lingua della TV si cambia anche a partita iniziata, dal menu Comandi (solo l'host).
3. **Fatta**: scene in pixel (`western.js`, `fencing.js`, `pixelgames.js`, `newgames.js`, `dragon.js`, `escape.js`) e le
   parole che ci finiscono dentro. Il carattere in pixel ha accenti e punteggiatura; le scritte larghe si rimpiccioliscono
   e vanno a capo. In quelle scene la traduzione si chiama `str()` (`T` disegna). `node tools/scritte_fisse.mjs` elenca
   quello che resta fisso.
   Visto e non toccato, c'era già in italiano: sui telefoni bassi i punti dell'impostore si sovrappongono alle due
   parole; in TV i nomi di 12 lettere toccano i punteggi dell'intruso e si toccano fra loro sotto le porte.
4. **Fatta**: contenuti in cinque lingue (`minigames/data/`), risposte accettate, Bugiardo e L'impostore solo a lingua
   unica, avviso nei giochi a voce. Aspetta il controllo; `READY` si accende dopo.
5. Resta: controllo pagina per pagina con persone vere.

Da provare su telefoni veri: tastiere tedesca e francese. Traduzioni non rilette da madrelingua.

## Dopo

- Partita di prova, **quando lo dice chi ha commissionato il gioco**: "Solo minigiochi" con i cinque nuovi più il
  Labirinto. Servono almeno 3 persone.
- Scegliere le prossime idee dal vivo: vedi [[Idee in attesa]].
- Nuovo impostore e salvataggio della partita: vedi "In sospeso" in `CLAUDE.md`.

## Mai provato su apparecchi veri

- Schermo che resta acceso, con blocco automatico a 30 secondi, su iPhone e Android. Su iPhone può fermare la musica.
- Joystick del labirinto e gesti della Fuga a ostacoli.
- Chromecast, suoni, vibrazione, avvio e sospensione su Windows.
