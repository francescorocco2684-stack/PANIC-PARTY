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

- Ogni tiro di dado è scritto nella finestra del server (giocatore, animale, dadi, bonus, oggetto), per poterlo
  ricontrollare. Il dado non conosce l'animale.

## Duello (casella)
- Nove giochi per due, estratti a caso (Pong, Scherma, Memoria a turni, Tiro alla fune, Western,
  Mini air hockey, Sequenza di colori, Rigori, Duello di magia); non fanno
  parte dei minigiochi normali. Il Fantasma non si può sfidare.
- Si parte quando entrambi premono "Pronto", o dopo 25 secondi. Per parità e scollegamenti vedi "Duelli senza pari".
- Pong: ai 3 punti o dopo 60 secondi (si finisce lo scambio in corso). Il campo si vede sui telefoni; la pallina viaggia
  come "ultimo rimbalzo", così ogni schermo la muove da sé.
- Western (scena in pixel, `web/js/western.js`; ha preso il posto anche del vecchio duello Riflessi): parole finte prima di "FUOCO!"; chi spara prima regala il punto; si vince a 2. Conta il momento in cui il
  segnale è comparso su quel telefono, non la velocità della rete.
- Mini air hockey: ai 3 gol o dopo 60 secondi; in parità gol d'oro. Si gioca guardando il telefono.

## Ambientazioni e caselle speciali
- 2 caselle speciali sulla mappa da 50 e 3 su quella da 75, ricavate da caselle vuote (che restano la maggioranza).
- Pianta: 3 oggetti fra Pozione, Trappola, Calamita, Dado doppio e Scudo; l'offerta la vede solo chi sceglie.
- Cannone: 8 HP e 3 monete, che spariscono. Scudo e Fantasma proteggono.
- Glitch: mai sul forziere né su un altro glitch; la casella d'arrivo non ha effetto.
- Pirati, forziere sepolto: 65% 7 monete, altrimenti un granchio toglie 4 HP.
- Castello, porta girevole: 2-4 caselle avanti o indietro; la casella d'arrivo non ha effetto.
- Ghiacciaio, lastra scivolosa: si scivola fino a un giocatore, un bivio, il forziere o una trappola (che scatta).
- Vulcano: ogni 3 round, o quando qualcuno finisce su un cratere, la lava copre il 12% delle caselle per un giro di turni:
  6 HP a chi ci si ferma.
- Spazio, buco nero: porta sulla casella di un altro giocatore a caso.
- Game Over di 3,4 secondi, in TV e solo sul telefono di chi è stato eliminato.
- Nei minigiochi e nei duelli la musica resta, ma più bassa.

## Minigioco a metà round
- Da 5 giocatori (`MID_MINIGAME_MIN`) il minigioco arriva anche dopo ceil(n/2) turni, oltre che a fine round:
  5 → dopo il 3° e il 5°, 6 → 3° e 6°, 7 → 4° e 7°, 8 → 4° e 8°, 9 → 5° e 9°, 10 → 5° e 10°. Premi pieni in entrambi.
- Quello di metà non fa avanzare il round: si riprende dal giocatore successivo. La partita finisce solo dopo
  il minigioco finale. Lava e cancello contano i turni, quindi non cambiano.
- I turni saltati (ghiaccio, host) contano come turni.
- Mai due minigiochi di fila: quello di metà non parte se dopo non può giocare nessuno; se dopo di esso nessuno
  completa un turno (giocatori tolti o turni saltati), vale anche da finale e si passa al round successivo.

## Durata della partita
- Nelle impostazioni si sceglie con − e + un numero qualsiasi: da 1 a 30 round, oppure da 1 a 15 trofei
  (predefiniti 10 e 3). Toccare una delle due file rende attiva quella modalità.

## Solo minigiochi (seconda modalità, approvata con l'anteprima)

- Nelle impostazioni si sceglie «Tabellone» o «Solo minigiochi». Nella seconda non ci sono mappa, turni, dadi, duelli,
  oggetti, HP, monete né forzieri: solo 5, 10 o 15 minigiochi fra quelli attivi, senza ripetizioni finché è possibile.
- «Uno per tipo»: invece di 5, 10 o 15, una volta ciascuno di quelli scelti e giocabili con le persone presenti, in ordine casuale. Nel gruppo «Minigiochi» ci sono «Tutti» e «Nessuno»; con zero scelti non si parte e il pulsante dice perché. Quelli che vogliono più persone si vedono ma sono segnati.
- I compagni finti (`avvia-con-bot.bat`) nei giochi a turni durano al massimo 15 secondi quando tocca a loro; indovinano a caso, da quello che hanno sul telefono, quindi ci prendono di rado, e in «Chi sono?» non possono rispondere alle domande.
- Punti 10, 7, 5, 3, 2, poi 1; a pari merito gli stessi punti; chi non partecipa prende 0.
- Dopo ogni minigioco: punti per 5 secondi, poi la classifica generale con chi sale e chi scende. Va avanti l'host
  («Prossimo minigioco»); se non preme nessuno si va avanti dopo 60 secondi.
- Alla fine il podio; in parità al primo posto si vince insieme. Se restano meno di 2 giocatori la partita finisce.
- Chi si scollega resta in classifica e rientra con i suoi punti.

## Premi
- Pari merito con classifica "olimpica" (1, 1, 3): chi è a pari posto riceve lo stesso premio.
- Chi non gioca affatto non prende premi; in Riflessi nemmeno chi anticipa.
- "Il Tornado non va al 1°": con 2-4 giocatori c'è un solo premiato, quindi il Tornado si ottiene solo
  dalle caselle Oggetto.

## Partita e connessioni
- Le impostazioni restano in memoria finché il server è acceso.
- Non si entra a partita iniziata.
- Musica, effetti e altri suoni (passi, dadi, turni) hanno volumi separati; 70 è il livello pensato per il gioco.
- Far saltare il turno: se tocca a quel giocatore finisce subito, altrimenti salta il prossimo (si può annullare).
- "Torna alla schermata iniziale" chiude la partita in corso senza vincitori; giocatori e impostazioni restano.
- I comandi "salta" e "rimuovi" dalla TV valgono solo dal PC stesso (indirizzo locale), così nessuno in rete
  può fingersi la TV.
- In pre-lobby, dopo 90 secondi si parte anche se qualcuno non ha premuto "Pronto".

## Minigiochi
- Patata bollente: con la miccia di 10-20 secondi e una bomba per ogni eliminazione, con molti giocatori si
  superano i 90 secondi. Vale l'indicazione più recente; c'è comunque un limite di 240 secondi.
- Giochi a turni, tempo massimo circa (finiscono prima se tutti hanno risposto): mimo 8 minuti in 5, 12 in 10; emozione 3 e 6; parola proibita 5 e mezzo e 11; «Chi sono?» 14 e 14, sempre sotto i 15 (in pratica meno, perché chi indovina esce dai turni).
- Disegna e indovina: dura quanto i turni di disegno (fino a circa 6 minuti con 10 giocatori).
  Con risposta "quasi giusta" l'avviso va solo a chi l'ha scritta, non in TV.
- Labirinto (prima "Pallina inclinabile"): i bit delle pareti, il labirinto e la fisica sono calcolati dal server; il telefono manda solo
  la direzione del joystick. Per non sembrare in ritardo, il telefono anticipa il movimento della propria pallina (al
  massimo 0,2 secondi) con la stessa fisica del server (`web/js/mg/ball.js`): posizione e arrivo li decide il server.
  La pallina è più pronta e scivola meno di una casella. L'inclinazione è stata tolta perché richiede HTTPS: non conta più fra i giochi di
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

## Sumo, torre, numero solitario, foto di gruppo, scherma, rivincita
- Sumo: nei primi 4 secondi un cordolo non fa cadere nessuno (in 10 il primo cadeva dopo 2 secondi). Il ghiaccio perde un anello ogni 7 secondi; dopo 50 vince chi è più vicino al centro.
- La torre: conta l'istante in cui il dito ha toccato (al massimo 0,6 s prima), non quando arriva il messaggio.
- Numero solitario da 3 giocatori in su, foto di gruppo da 4. Un numero o un voto scelto non si cambia.
- Foto: a pari voti sono tutti al centro. Le domande stanno in `minigames/data/photo_it.py`: scherzose, mai cattive.
- Scherma: chi non sceglie prende la stoccata; se non sceglie nessuno la stoccata è nulla. Si vince a 3.
- Rivincita: a 0 HP si perde metà delle monete; con 26 tocchi in 5 secondi se ne recupera metà (cioè se ne perde un quarto).
  Alla partenza si torna comunque. Con meno di 2 monete perse non si gioca. Se cadono in più, giocano insieme. Il resto
  della partita aspetta, e quello che è successo dopo si vede alla fine.

## Richiami dal telefono
- Il telefono suona quando si può davvero giocare il proprio turno (non mentre la TV mostra ancora altro) e quando si viene sfidati a duello.
- Nessun suono per i minigiochi. I browser permettono i suoni solo dopo il primo tocco sulla pagina.

## Drago, tiro alla fune, porte trappola, patata bollente, gara di tap in pixel
- Le regole non sono cambiate. Prima della classifica c'è una breve scena finale: in quei secondi i tocchi non contano più.
- Drago: la corona va a chi ha fatto più danni. Tiro alla fune: chi perde cade in mare; in parità non cade nessuno.
- Porte trappola: chi viene preso resta in scena da fantasma.

## Orchestra, impostore, stella, intruso, rigori, magia, scommesse

- Scene in `web/js/newgames.js`, regole in `minigames/`. Tutto ciò che va a tempo si vede e si giudica sul telefono, con l'orologio del server: la TV via Chromecast è in ritardo.
- Orchestra: la melodia (Inno alla gioia) esce dal telefono, sempre piano, e forte quando si prende la nota. In TV la musica di sottofondo tace. Toccare la colonna sbagliata fa perdere la nota: così non conviene toccare tutto.
- Impostore: da 3 giocatori. Nessuno sa di avere la parola diversa; non si può scrivere la propria parola. 2 punti a chi lo trova, 3 all'impostore se non è il più votato da solo.
- Stella: l'istante in cui la strega si gira arriva in anticipo ai telefoni, che la girano tutti insieme; mezzo secondo di tolleranza.
- Intruso: il ballo si vede solo in TV, uguale per tutti; sul telefono ci sono le facce ferme.
- Rigori: chi non sceglie va a caso; dopo 3 tiri a testa in parità si va a oltranza.
- Magia: la barra è solo sul telefono. Ha preso il posto del braccio di ferro, scartato per le braccia.
- Scommesse: solo sul telefono di chi guarda e ha almeno una moneta; 1 o 2 monete, finché il duello non parte. Con gli sfidanti già pronti si aspetta fino a 8 secondi, o meno se hanno puntato tutti. Pari = puntata restituita. La TV mostra solo il duello.

## Lingue (approvate con l'anteprima, in costruzione)

Cinque lingue: italiano (predefinita), inglese, portoghese del Brasile, francese, tedesco. Ogni telefono ha la sua,
scelta dal pulsante A/文 e ricordata; la prima volta segue quella del telefono. La TV ha la sua, scelta dall'host
nelle impostazioni. Niente bandiere.

La lingua della TV la decide solo l'host e si cambia anche a partita iniziata, dal menu Comandi (dal suo telefono o dal
PC). È l'unica impostazione aperta a partita in corso; cambia subito la TV, senza far ripartire niente, e non tocca le
lingue dei telefoni.

In sala d'attesa il pulsante sta sopra la schermata; altrove ha una riga sua in alto. Nelle scene a tutto schermo
(drago, sumo, torre, porte, intruso, impostore, duelli) è coperto e non si può toccare: così non si preme per sbaglio.

Nelle scene in pixel le scritte hanno accenti e punteggiatura delle cinque lingue (anche nei nomi); una scritta troppo
larga si rimpicciolisce e va a capo, mai tagliata. Nel western la parola vera è quella delle regole (FUOCO!, FIRE!,
FOGO!, FEU !, FEUER!) e le trappole le somigliano in ogni lingua; la strega dice la parola delle regole (STELLA!, STOP!,
ESTÁTUA!, SOLEIL !, STOPP!). Il server manda sempre l'italiano: traduce la scena.

Contenuti dei giochi: stessa voce nella stessa posizione in tutte le lingue, adattata dove serve; a ogni telefono e alla
TV arriva solo la sua. Le risposte scritte valgono in qualsiasi lingua, ma una parola che nella lingua di chi scrive è
un'altra parola del gioco è sbagliata. Bugiardo e L'impostore escono solo se i telefoni hanno tutti la stessa lingua (i
compagni finti non contano), e restano in quella fino alla fine, anche in TV. Parola proibita, Chi sono? e Dillo con
emozione avvisano soltanto. In Chi sono? i personaggi famosi quasi solo in Italia escono se giocano tutti in italiano.

## Avvio

- Due icone sul Desktop: "Party Panic" (`avvia.bat`) e "Party Panic con 3 bot" (`avvia-con-bot.bat`). Aperto da lì il gioco non dipende da altri programmi: aperto dall'app Claude si era chiuso con un aggiornamento dell'app.
- Le impostazioni non si ricordano: ogni avvio riparte da quelle normali, con tutti i minigiochi. Un secondo avvio riporta alla partita già aperta.

## Duelli senza pari

- In parità si va a oltranza in tutti e nove i duelli (rigori, supplementari brevi, gol d'oro con la porta che si allarga, racchette che si accorciano). Il pari resta solo se nessuno dei due gioca.
- Scollegarsi non dà il pari. Alla schermata "Pronto" chi è scollegato vale come pronto (le puntate hanno il loro tempo); in gioco semplicemente non fa mosse e, se rientra, riprende. Il risultato lo decide il gioco e il vincitore ruba le monete. Ai rigori chi manca tira a caso, quindi può anche vincere. Se ha giocato uno solo e il gioco finirebbe pari, vince lui.
- Il telefono riapre da solo una linea muta (niente risposta per 9 secondi, o subito al ritorno in primo piano).
- In alto a destra sul tabellone, e sul telefono ai bivi, si legge quanti passi restano.
- **Regola base: chi esce dalla pagina resta in partita, passivo, e il gioco va avanti.** Niente si blocca, si annulla o toglie il giocatore; solo "Togli" dell'host lo rimuove. In TV e sui telefoni è "in pausa" (in lobby resta com'è). Se in un minigioco non è collegato nessuno, non si chiude in anticipo: decidono i tempi.
- Se si scollega chi è di turno si aspettano 15 secondi (prima 4), poi il gioco muove per lui; mai oltre il tempo normale del turno.

## Schermo sempre acceso

- Nessuno viene mai scollegato perché non tocca: il server non ha limiti di inattività (i telefoni mandano solo il `ping`).
- Telefoni: `web/js/awake.js`. Con HTTPS usa `wakeLock`; in HTTP (il caso normale) un video minuscolo, muto di
  contenuto ma con traccia audio, parte al primo tocco e riparte al ritorno nella pagina. Su iPhone può mettere in
  pausa la musica ascoltata dallo stesso telefono. Se un telefono si blocca lo stesso, chi gioca resta in partita.
- PC Windows: mentre il server è aperto non va in sospensione e non spegne lo schermo (`run.py`), senza cambiare le
  impostazioni di Windows. La pagina TV chiede anche lei di restare accesa.

## Fuga a ostacoli (approvata con l'anteprima, in pixel)
- Tre corsie, anguria gigante alle spalle. Solo il dito: sinistra, destra, su (salto), giù (capriola). Staccionata si salta, lenzuolo si passa con la capriola, siepe alta si scansa; c'è sempre una via.
- Una vita sola; si va sempre più veloci. Vince l'ultimo che corre; chi urta la stessa riga è pari. Sicurezza: dopo 180 secondi chi corre ancora vince a pari merito.
- Il server crea il percorso e giudica; il gesto vale con l'ora in cui il dito si è mosso (fino a mezzo secondo di rete). Si gioca guardando il telefono.

## Minigiochi a turni (approvati con le anteprime)
- A ognuno tocca un turno, in ordine casuale. Chi manca quando è il suo turno viene saltato; chi esce a turno iniziato si aspetta 10 secondi, poi il turno si chiude. Ogni gioco a turni ha il proprio limite di sicurezza, abbastanza lungo per tutti.
- **Il mimo**: la parola la vede solo chi mima, gli altri la categoria; 5 secondi per leggere e un cambio di parola; 120/90/60 secondi fino a 4/7/10 giocatori; chi indovina prende 100, 90, 80, 70, 60, poi 50; chi mima 100 × la parte che ha indovinato. Da 3 giocatori.
- **Parola proibita**: chi spiega a voce non dice le 4 parole vietate né la parola o sue parti; 60 secondi. Il giocatore dopo di lui fa da arbitro (con 3 resta un solo indovino; se non restano almeno un indovino e un arbitro, si gioca senza arbitro): ogni infrazione toglie 20 punti a chi spiega, mai sotto zero nel turno. Chi indovina prende 100, 90, 80, 70, 60, poi 50. Da 3 giocatori.
- **Chi sono?**: ognuno ha un personaggio diverso, che vede negli altri ma non in sé (né lui né la TV lo ricevono finché non ha finito). Al proprio turno «Ho fatto la domanda» o «So chi sono!», 28 secondi; se il tempo scade mentre si scrive, il turno passa e il tentativo resta. Un solo tentativo; una risposta quasi giusta si riscrive. Classifica: chi indovina in meno giri (stesso giro = pari), poi chi non ha tentato, poi chi ha sbagliato. Al massimo 6 giri fino a 5 giocatori, 4 fino a 7, 3 fino a 10. Premi come negli altri minigiochi. Da 3 giocatori.
- **Dillo con emozione**: stessa frase qualunque per tutti, emozione segreta solo a chi recita; una sola scelta fra 6 emozioni mai simili; 30 secondi; 100 a chi indovina, a chi recita 100 × la parte che ha indovinato. Da 3 giocatori.
