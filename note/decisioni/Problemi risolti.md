# Problemi risolti

La causa, per non cercarla due volte. Le regole che ne sono nate sono in [[Richieste]].

## Duello pari "qualcuno si è scollegato"

Bastava uno **spettatore** che usciva e rientrava: il duello lo aggiungeva fra i propri collegati e, contandone tre
invece di due, credeva che mancasse uno sfidante. `set_connected` in `minigames/base.py` ora ignora chi non partecipa.

## Joystick del labirinto in ritardo

Non era lentezza del server né del disegno. Il comando partiva fino a 60 ms dopo, la pallina inseguiva l'ultima
posizione ricevuta e scivolava per 2 caselle. Ora il telefono anticipa il movimento con la stessa fisica del server.
Vale per ogni gioco con il joystick: comando subito, movimento anticipato, e decide il server.

## Telefoni che si scollegavano da fermi

Causa probabile, da confermare su telefoni veri: lo schermo si spegneva. `navigator.wakeLock` esiste solo in HTTPS e il
gioco gira in HTTP, quindi non faceva nulla. Ora c'è un piccolo video in ripetizione. Il segnale al server ogni 2
secondi esisteva già.

## Il coniglio che tira sempre 1

Nessun errore: il dado non conosce l'animaletto. In 1.500 partite simulate il coniglio ha fatto 1 al primo tiro 153
volte su 900 (attese 150). Ora ogni tiro è scritto nella finestra del server, per controllare se ricapita.
