"""Ogni 10 richieste ricorda a Claude di rileggere le note del progetto (vedi note/decisioni/Metodo.md)."""
import json
import re
import sys
import tempfile
from pathlib import Path

OGNI = 10

session = re.sub(r"[^\w-]", "", str(json.load(sys.stdin).get("session_id", ""))) or "senza-nome"
counter = Path(tempfile.gettempdir()) / f"party-panic-richieste-{session}.txt"
try:
    count = int(counter.read_text()) + 1
except (OSError, ValueError):
    count = 1
counter.write_text(str(count % OGNI))
if count >= OGNI:
    print("Sono passate 10 richieste: prima di rispondere rileggi note/Inizio.md, note/Stato.md e le note "
          "che riguardano la richiesta. Se qualcosa non e' piu' vero, correggilo.")
