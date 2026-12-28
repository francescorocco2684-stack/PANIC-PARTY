import config
from minigames.data.forbidden import CARDS
from minigames.turns import Guessing
from msg import Msg


class Forbidden(Guessing):
    id = "forbidden"
    name = "Parola proibita"
    summary = "Spiegate a voce una parola senza dire quelle vietate: gli altri la scrivono."
    rules = ("A turno si spiega a voce una parola, senza dire le quattro vietate né la parola o sue parti.",
             "Il giocatore successivo fa da arbitro: se scappa una parola vietata, la segna.",
             "Gli altri scrivono la risposta: prima indovini, più punti prendi.",
             Msg("Ogni infrazione toglie {0} punti a chi spiega.", config.FORBIDDEN_FOUL))
    play_stage = "talk"
    warn_lang = True
    pool = tuple(c[0] for c in CARDS)
    reveal_time = config.FORBIDDEN_REVEAL
    turn_max = config.FORBIDDEN_TIME + config.FORBIDDEN_REVEAL
    referee = None

    def start(self, now):
        self.cards = self.rng.sample(CARDS, len(CARDS))
        super().start(now)

    def _referee(self):
        """Il primo dopo chi spiega, fra i presenti: così ognuno arbitra una volta sola."""
        start = self.order.index(self.actor)
        others = [p for p in self.order[start + 1:] + self.order[:start] if p in self.present()]
        return others[0] if len(others) > 1 else None       # almeno uno deve poter indovinare

    def begin(self, now):
        super().begin(now)
        self.word, self.banned = self.cards.pop()
        self.referee = self._referee()
        self.fouls, self.fouled = 0, -1.0
        self.go("talk", now, config.FORBIDDEN_TIME)

    def bystanders(self):
        return (self.actor, self.referee)

    def handle(self, pid, data, now):
        if data.get("a") == "guess":
            self.guess(pid, data, now)
        elif data.get("a") == "foul" and pid == self.referee and self.stage == "talk" and now - self.fouled >= 1:
            self.fouls, self.fouled = self.fouls + 1, now          # un secondo di pausa: niente doppi tocchi
            self.acted.add(pid)

    def penalty(self):
        return config.FORBIDDEN_FOUL * self.fouls

    def remove_player(self, pid, now):
        if pid in self.order:
            self.order.remove(pid)
        if pid == self.referee:
            self.referee = None
        super().remove_player(pid, now)

    def _state(self):
        state = super()._state()
        shown = self.stage == "reveal"
        state.update(referee=self.referee, fouls=self.fouls, guessed=self.guessed,
                     word=self.word if shown else None, banned=list(self.banned) if shown else None)
        return state

    def tv_state(self):
        return self._state()

    def phone_state(self, pid):
        state = {**self._state(), **self.guess_state(pid)}
        if pid in (self.actor, self.referee):
            state["word"], state["banned"] = self.word, list(self.banned)
        return state
