"""Le frasi che il server compone: in italiano sono stringhe normali, in più ricordano
il modello e i valori, così ogni telefono le traduce nella sua lingua (web/js/frasi.js)."""


class Msg(str):
    def __new__(cls, template, *args):
        self = super().__new__(cls, template.format(*args))
        self.template, self.args = template, args
        return self


def wire(x):
    """Come viaggia verso le pagine: [modello, valori] per le frasi composte, altrimenti la stringa com'è."""
    if not isinstance(x, Msg):
        return x
    return [x.template, [wire(a) for a in x.args]]
