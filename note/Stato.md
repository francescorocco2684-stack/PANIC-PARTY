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
2. **A metà**: tutte le altre scritte. Fatte: preparazione, premi, classifiche, fine partita, comandi (la frase
   italiana è la chiave, in `web/js/frasi.js`). Mancano: tabellone e turni, dentro i minigiochi e i duelli, e le frasi
   del server (regole, punteggi, eventi, errori). Servono anche gli ordinali per lingua (in francese
   «1re place», non «1e»), non solo i plurali.
3. Scene in pixel.
4. Contenuti dei giochi e risposte accettate.
5. Casi difficili (Bugiardo e L'impostore solo se i telefoni hanno la stessa lingua; per Parola proibita, Chi sono? e Dillo con
   emozione basta un avviso) e controllo pagina per pagina.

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
