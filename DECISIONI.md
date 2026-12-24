# Decisioni prese durante la costruzione

Scelte fatte dove `PIANO.md` non diceva nulla, o dove due indicazioni si scontravano.

## Turni e oggetti
- La trappola scatta anche passandoci sopra, non solo fermandosi (`TRAP_ON_PASS`).
- Lo scudo ferma la trappola, ogni oggetto ostile (schizzo della bomba compreso) e il Tornado.
  Non protegge chi lancia la bomba dal proprio schizzo.
- Il fantasma non è bersagliabile e ignora schizzi, Tornado e trappole fino al suo turno successivo.
- La maledizione si consuma solo nei turni in cui ci si muove davvero all'indietro.
- Il ladro non può far superare il limite di 3 oggetti; con l'inventario pieno si sceglie cosa scartare.
- HP iniziali uguali agli HP massimi.

## Duello (casella)
- Cinque giochi per due, estratti a caso (Pong, Riflessi, Sasso carta forbici, Memoria a turni, Tiro alla fune); non fanno
  parte dei minigiochi normali. Il Fantasma non si può sfidare.
- Si parte quando entrambi premono "Pronto", o dopo 25 secondi. Se qualcuno resta scollegato 6 secondi è pari.
- Pong: ai 3 punti o dopo 60 secondi (si finisce lo scambio in corso). Il campo si vede sui telefoni; la pallina viaggia
  come "ultimo rimbalzo", così ogni schermo la muove da sé.

## Ambientazioni e caselle speciali
- 2 caselle speciali sulla mappa da 50 e 3 su quella da 75, ricavate da caselle vuote (che restano la maggioranza).
- Pianta: 3 oggetti fra Pozione, Trappola, Calamita, Dado doppio e Scudo; l'offerta la vede solo chi sceglie.
- Cannone: 8 HP e 3 monete, che spariscono. Scudo e Fantasma proteggono.
- Glitch: mai sul forziere né su un altro glitch; la casella d'arrivo non ha effetto.
- Game Over di 3,4 secondi, in TV e solo sul telefono di chi è stato eliminato.
- Nei minigiochi e nei duelli la musica resta, ma più bassa.

## Premi
- Pari merito con classifica "olimpica" (1, 1, 3): chi è a pari posto riceve lo stesso premio.
- Chi non gioca affatto non prende premi; in Riflessi nemmeno chi anticipa.
- "Il Tornado non va al 1°": con 2-4 giocatori c'è un solo premiato, quindi il Tornado si ottiene solo
  dalle caselle Oggetto.

## Partita e connessioni
- Le impostazioni restano in memoria finché il server è acceso.
- Non si entra a partita iniziata.
- I comandi "salta" e "rimuovi" dalla TV valgono solo dal PC stesso (indirizzo locale), così nessuno in rete
  può fingersi la TV.
- In pre-lobby, dopo 90 secondi si parte anche se qualcuno non ha premuto "Pronto".

## Minigiochi
- Patata bollente: con la miccia di 10-20 secondi e una bomba per ogni eliminazione, con molti giocatori si
  superano i 90 secondi. Vale l'indicazione più recente; c'è comunque un limite di 240 secondi.
- Disegna e indovina: dura quanto i turni di disegno (fino a circa 6 minuti con 10 giocatori).
  Con risposta "quasi giusta" l'avviso va solo a chi l'ha scritta, non in TV.
- Labirinto (prima "Pallina inclinabile"): i bit delle pareti, il labirinto e la fisica sono calcolati dal server; il telefono manda solo
  la direzione del joystick. L'inclinazione è stata tolta perché richiede HTTPS: non conta più fra i giochi di
  movimento. Il labirinto è 14x18 (prima 7x9, troppo
  facile): il percorso medio è oltre 3 volte più lungo e mai sotto le 90 caselle, quindi il tempo massimo passa da 60 a 120 secondi.
- Scuoti la bottiglia: c'è un tetto alla velocità di riempimento, per non premiare chi manda messaggi finti.
- A occhio e croce: punteggio sull'errore in percentuale, con un massimo per domanda; chi non risponde prende il
  massimo. Per questo niente anni fra le domande: sbagliare di un secolo peserebbe pochissimo.
- Bugiardo: 2 domande; bugie identiche vengono unite; non si può scrivere la risposta vera né votare la propria.
- Le domande del quiz (109), le parole, le stime e le curiosità sono scritte a mano: conviene rileggerle.

## Tabellone
- La mappa "Classica" ha un anello esterno di 34 caselle e tre scorciatoie interne con più danni.
- "Grande" (75 caselle, `maps/large.json`): anello esterno di 42 e 33 caselle interne con 8 bivi; stesse
  proporzioni fra i tipi di casella (vuote in maggioranza). La mappa si sceglie nelle impostazioni.

## Aspetto
- Il giardino è di sera (verde scuro, meno abbagliante in TV); i minigiochi hanno lo sfondo viola.
- Niente contorni neri; icone disegnate per il gioco al posto delle emoji (restano solo nelle domande di stima).
- La mappa si sceglie anche dalla sala d'attesa, con le miniature. Sul telefono gli oggetti si usano dal riquadro in basso.
