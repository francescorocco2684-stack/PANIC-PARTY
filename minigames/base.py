"""Interfaccia comune dei minigiochi.

Un minigioco non conosce né la rete né il motore: riceve l'elenco dei
giocatori, un generatore casuale, gli input e il tempo (in secondi).
"""
import config


def ms(seconds):
    return int(seconds * 1000)


class TapLimiter:
    """Limite anti-autoclick: un secchiello di gettoni per giocatore."""

    def __init__(self, rate=config.MAX_TAPS_PER_SEC, burst=config.TAP_BURST):
        self.rate, self.burst = rate, burst
        self.state = {}

    def allow(self, pid, now, cost=1.0):
        tokens, last = self.state.get(pid, (self.burst, now))
        tokens = min(self.burst, tokens + (now - last) * self.rate)
        ok = tokens >= cost
        self.state[pid] = (tokens - cost if ok else tokens, now)
        return ok


def group_by(pids, key):
    """Classifica a gruppi di pari merito: `key` più alta = posizione migliore."""
    groups = {}
    for pid in pids:
        groups.setdefault(key(pid), []).append(pid)
    return [groups[k] for k in sorted(groups, reverse=True)]


class Minigame:
    id = ""
    name = ""
    summary = ""          # una frase per il telefono
    rules = ()            # righe mostrate in TV
    min_players = 2
    motion = False        # si inclina o si scuote il telefono
    one_lang = False      # si gioca solo se tutti i telefoni hanno la stessa lingua
    warn_lang = False     # con lingue diverse si avvisa soltanto
    lang_of = staticmethod(lambda pid: "it")       # la lingua di chi gioca: la mette la partita
    bots = frozenset()      # giocatori finti (tools/compagni.py)
    hard_limit = config.MINIGAME_HARD_LIMIT     # secondi: i giochi a turni se ne danno uno più lungo

    def __init__(self, pids, rng):
        self.pids = list(pids)
        self.rng = rng
        self.done = False
        self.connected = set(self.pids)
        self.acted = set()      # chi ha partecipato davvero

    # --- da ridefinire ------------------------------------------------------
    def start(self, now):
        """Prepara il gioco; `now` è l'istante di partenza."""

    def handle(self, pid, data, now):
        """Input già controllato: `pid` è in gioco e `data` è un dizionario."""

    def tick(self, now):
        """Avanza il tempo."""

    def tv_state(self):
        return {}

    def phone_state(self, pid):
        return {}

    def ranking(self):
        """Gruppi di pari merito, dal migliore, fra tutti i giocatori."""
        return [list(self.pids)]

    def score_text(self, pid):
        return ""

    # --- comune --------------------------------------------------------------
    def on_input(self, pid, data, now):
        if not self.done and pid in self.pids and isinstance(data, dict):
            self.handle(pid, data, now)

    def inactive(self):
        """Chi non ha fatto nulla non riceve premi."""
        return set(self.pids) - self.acted

    def result(self):
        out = self.inactive()
        groups = [[p for p in g if p not in out] for g in self.ranking()]
        return [g for g in groups if g]

    def drain_tv(self):
        """Messaggi incrementali per la TV (per i dati troppo grandi per lo stato)."""
        return []

    def tv_snapshot(self):
        """Gli stessi dati per intero, per una TV che si collega a metà."""
        return []

    def force_end(self, now):
        self.done = True

    def set_connected(self, pid, connected, now):
        if pid in self.pids:        # chi guarda non c'entra: nei duelli ci sono solo in due
            (self.connected.add if connected else self.connected.discard)(pid)

    def remove_player(self, pid, now):
        if pid in self.pids:
            self.pids.remove(pid)
        self.connected.discard(pid)
        self.acted.discard(pid)
        if len(self.pids) < 2:
            self.done = True

    def waiting_for(self, pids):
        """Quelli fra `pids` da cui ha senso aspettare una risposta."""
        # se non c'è nessuno si aspettano tutti: decidono i tempi e non si chiude niente in anticipo
        return [p for p in pids if p in (self.connected or self.pids)]
