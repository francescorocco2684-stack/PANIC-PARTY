# Metodo

- Una sessione analizza, consiglia e verifica (Opus). Un'altra, visibile nella barra laterale, scrive il codice e i test
  (Sonnet) seguendo la skill `ponytail`: la modifica più piccola che risolve davvero.
- Il codice va sul ramo di lavoro. Nella versione principale entra dopo la verifica, e solo se è stato chiesto.
- Un minigioco nuovo passa da un'anteprima giocabile e da un ok a quella precisa anteprima.
- Il resoconto di chi scrive il codice si controlla: si rilanciano i test e si ripete la prova che mostrava l'errore.
- Chi finisce un lavoro aggiorna [[Stato]].
- **Ogni 10 richieste si rileggono le note**: [[Inizio]], [[Stato]] e quelle che servono in quel momento. Un promemoria
  automatico conta i messaggi (`.claude/hooks/rileggi_note.py`), separatamente per ogni conversazione.

Le sessioni nel cloud non vedono il PC di casa: il gioco lì si aggiorna e si avvia a mano.
