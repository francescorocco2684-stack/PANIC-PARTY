"""Confronto tollerante fra risposte scritte a mano: accenti, articoli, refusi."""
import unicodedata
from functools import lru_cache

import config
from minigames.data.synonyms import SYNONYMS
from msg import version

ARTICLES = {"it": ("il", "lo", "la", "i", "gli", "le", "un", "uno", "una"),
            "en": ("a", "an", "the"), "pt": ("o", "a", "os", "as", "um", "uma", "uns", "umas"),
            "fr": ("le", "la", "les", "l", "un", "une", "des", "du"),
            "de": ("der", "die", "das", "den", "dem", "ein", "eine", "einen", "einem", "einer")}


def clean(raw, limit):
    """Testo di un giocatore: senza caratteri di controllo e troncato."""
    if not isinstance(raw, str):
        return ""
    text = "".join(c for c in raw[:limit * 3] if unicodedata.category(c)[0] != "C")
    return " ".join(text.split())[:limit].strip()


def normalize(text, lang="it"):
    text = unicodedata.normalize("NFD", text.casefold().replace("’", "'").replace("œ", "oe"))
    text = "".join(c for c in text if not unicodedata.combining(c))
    if lang == "it":
        text = text.replace("l'", "il ").replace("un'", "un ")
    words = "".join(c if c.isalnum() else " " for c in text).split()
    if len(words) > 1 and words[0] in ARTICLES[lang]:
        words = words[1:]
    return "".join(words)


def distance(a, b):
    """Errori di battitura: aggiunte, mancanze, sostituzioni e lettere invertite."""
    rows = [list(range(len(b) + 1))]
    for i in range(1, len(a) + 1):
        row = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            row[j] = min(rows[i - 1][j] + 1, row[j - 1] + 1,
                         rows[i - 1][j - 1] + (a[i - 1] != b[j - 1]))
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                row[j] = min(row[j], rows[i - 2][j - 2] + 1)
        rows.append(row)
    return rows[-1][-1]


def tolerance(word):
    return 0 if len(word) < 5 else 1 if len(word) < 9 else 2


def matches(guess, answer, lang="it"):
    g, a = normalize(guess, lang), normalize(answer, lang)
    if not g:
        return False
    if g == a:
        return True
    if any(c.isdigit() for c in a):      # i numeri devono essere esatti
        return False
    return distance(g, a) <= tolerance(a)


def close(guess, answer, lang="it"):
    g, a = normalize(guess, lang), normalize(answer, lang)
    return bool(g) and not matches(guess, answer, lang) and distance(g, a) <= tolerance(a) + 1


@lru_cache(maxsize=None)
def _spelled(pool, lang):
    """Le parole del gioco come si confrontano, in una lingua: si calcolano una volta sola."""
    return frozenset(normalize(version(w, lang), lang) for w in pool)


def _also(word, lang):
    """La parola e i suoi sinonimi."""
    more = SYNONYMS[lang].get(word)
    return (word, *more.split("|")) if more else (word,)


def judge(text, answer, lang, pool):
    """'si', 'quasi' o 'no' per la parola `answer` (una `Tr`) scritta da chi gioca in `lang`.

    Vale in qualsiasi lingua, anche con un sinonimo. Prima conta la parola esatta nella lingua di chi scrive; un'altra parola del
    gioco (`pool`) scritta giusta è sbagliata, anche se somiglia; solo dopo si guardano refusi e altre lingue.
    """
    mine, said = version(answer, lang), normalize(text, lang)
    if said and said in {normalize(w, lang) for w in _also(mine, lang)}:
        return "si"
    if said in _spelled(pool, lang):
        return "no"
    if any(matches(text, w, other) for other in (lang, *config.LANGS) for w in _also(version(answer, other), other)):
        return "si"
    return "quasi" if close(text, mine, lang) else "no"
