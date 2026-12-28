"""I contenuti dei giochi. L'italiano sta nei file `*_it.py`; il file accanto senza `_it`
aggiunge inglese, portoghese del Brasile, francese e tedesco, ritrovando ogni voce dal suo
testo italiano: così l'ordine è sempre quello italiano."""


def lines(text):
    """Una voce per riga, «italiano|en|pt|fr|de» → {italiano: (en, pt, fr, de)}."""
    out = {}
    for row in text.strip().split("\n"):
        key, *others = row.split("|")
        assert len(others) == 4 and all(others) and key not in out, row
        out[key] = tuple(others)
    return out


def blocks(text):
    """Blocchi separati da righe vuote: la chiave italiana, poi una riga per en, pt, fr, de."""
    out = {}
    for block in text.strip().split("\n\n"):
        key, *rows = block.split("\n")
        assert len(rows) == 4 and key not in out, key
        out[key] = tuple(tuple(r.split("|")) for r in rows)
    return out
