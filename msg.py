"""Le frasi e i contenuti nelle varie lingue.

`Msg` è una frase composta dal server: in italiano è una stringa normale, in più ricorda il modello
e i valori, così ogni telefono la traduce (web/js/frasi.js). `Tr` è un contenuto dei giochi (una
domanda, una parola): vale come la stringa italiana e porta con sé le altre lingue; a ogni schermo
arriva solo la sua (`pick`).
"""
import config


class Msg(str):
    def __new__(cls, template, *args):
        self = super().__new__(cls, template.format(*args))
        self.template, self.args = template, args
        return self


class Tr(str):
    def __new__(cls, *values):          # nell'ordine di config.LANGS
        self = super().__new__(cls, values[0])
        self.values = values
        return self


class ByLang(list):
    """Come `Tr`, per un valore che è un elenco (i trattini delle lettere)."""

    def __init__(self, values):
        super().__init__(values[0])
        self.values = values


def lang_index(lang):
    return config.LANGS.index(lang) if lang in config.LANGS else 0


def version(x, lang):
    """`x` nella lingua `lang`; se non ha versioni, com'è."""
    return x.values[lang_index(lang)] if isinstance(x, (Tr, ByLang)) else x


def pick(x, lang):
    """Una vista intera nella sola lingua `lang`."""
    if isinstance(x, (Tr, ByLang)):
        return version(x, lang)
    if isinstance(x, dict):
        return {k: pick(v, lang) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [pick(v, lang) for v in x]
    return x


def wire(x):
    """Come viaggia verso le pagine: [modello, valori] per le frasi composte, altrimenti la stringa com'è."""
    if not isinstance(x, Msg):
        return x
    return [x.template, [wire(a) for a in x.args]]
