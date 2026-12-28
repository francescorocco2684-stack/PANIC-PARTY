import config
from minigames.base import Minigame, group_by, ms
from minigames.data.characters import CHARACTERS, ONLY_IT
from minigames.text import clean, close, matches, normalize
from msg import Msg

EVERY_NAME = tuple({n for c in CHARACTERS for n in c})


def judge(text, names, lang="it"):
    """'si', 'quasi' (si riscrive senza perdere il tentativo) oppure 'no'."""
    said = normalize(text, lang)
    if said in {normalize(n, lang) for n in names}:
        return "si"
    if said in {normalize(n, lang) for n in EVERY_NAME}:    # un altro personaggio, scritto giusto: è sbagliato
        return "no"
    if any(matches(text, n, lang) for n in names):
        return "si"
    return "quasi" if any(close(text, n, lang) for n in names) else "no"


class WhoAmI(Minigame):
    id = "who_am_i"
    name = "Chi sono?"
    summary = "Tutti sanno chi sei, tranne te: scoprilo facendo domande da sì o no."
    rules = ("Ognuno ha un personaggio: sul telefono vedi quelli degli altri, non il tuo.",
             "Al tuo turno fai a voce una domanda da sì o no; gli altri rispondono.",
             "Quando hai capito premi «So chi sono!»: hai un solo tentativo.",
             "Vince chi indovina in meno giri. Chi sbaglia finisce in fondo.")
    min_players = 3
    warn_lang = True

    def start(self, now):
        foreign = any(self.lang_of(p) != "it" for p in self.pids)
        pool = [c for c in CHARACTERS if not (foreign and c[0] in ONLY_IT)]
        self.cast = dict(zip(self.pids, self.rng.sample(pool, len(self.pids))))
        self.order = list(self.pids)
        self.rng.shuffle(self.order)
        self.rounds = next((r for limit, r in config.WHO_ROUNDS if len(self.pids) <= limit), config.WHO_ROUNDS[-1][1])
        self.hard_limit = self.rounds * len(self.pids) * config.WHO_TIME + 60
        self.found, self.wrong = {}, set()       # pid -> giro in cui ha indovinato
        self.index, self.round, self.actor = -1, 1, None
        self._next(now)

    def _out(self, pid):
        return pid in self.found or pid in self.wrong

    def _next(self, now):
        self.near, self.away = False, None
        here = self.connected or set(self.pids)
        while not all(self._out(p) for p in self.pids):
            self.index += 1
            if self.index >= len(self.order):
                self.index, self.round = 0, self.round + 1
                if self.round > self.rounds:
                    break
            pid = self.order[self.index]
            if not self._out(pid) and pid in here:
                self.actor, self.stage, self.until = pid, "ask", now + config.WHO_TIME
                return
        self.round = min(self.round, self.rounds)
        self.actor, self.stage, self.until = None, "reveal", now + config.WHO_REVEAL

    def handle(self, pid, data, now):
        if self.stage != "ask" or pid != self.actor:
            return
        if data.get("a") == "asked":
            self.acted.add(pid)
            self._next(now)
        elif data.get("a") == "know":
            text = clean(data.get("text"), 40)
            if not text:
                return
            self.acted.add(pid)
            verdict = judge(text, self.cast[pid], self.lang_of(pid))
            if verdict == "quasi":
                self.near = True
                return
            if verdict == "si":
                self.found[pid] = self.round
            else:
                self.wrong.add(pid)
            self._next(now)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "reveal":
            self.done = now >= self.until
            return
        if self.actor in (self.connected or self.pids):
            self.away = None
        elif self.away is None:
            self.away = now
        if now >= self.until or self.away is not None and now - self.away >= config.TURN_AWAY:
            self._next(now)

    def remove_player(self, pid, now):
        if pid not in self.pids:
            return
        i = self.order.index(pid)
        self.order.pop(i)
        if i <= self.index:
            self.index -= 1
        super().remove_player(pid, now)
        self.found.pop(pid, None)
        self.wrong.discard(pid)
        if pid == self.actor and not self.done:
            self._next(now)

    def ranking(self):
        return group_by(self.pids, lambda p: (2, -self.found[p]) if p in self.found else (0 if p in self.wrong else 1, 0))

    def score_text(self, pid):
        if pid in self.found:
            return Msg("indovinato al giro {0}", self.found[pid])
        return "ha sbagliato" if pid in self.wrong else "non ha tentato"

    def _state(self):
        return {"stage": self.stage, "actor": self.actor, "round": self.round, "rounds": self.rounds,
                "pids": self.pids, "deadline": ms(self.until) if self.stage == "ask" else 0,
                "found": self.found, "wrong": list(self.wrong),
                "places": self._places() if self.stage == "reveal" else None}

    def _places(self):
        places, rank = {}, 1
        for group in self.ranking():
            places.update(dict.fromkeys(group, rank))
            rank += len(group)
        return places

    def tv_state(self):
        state = self._state()
        if self.stage == "reveal":
            state["cast"] = {p: self.cast[p][0] for p in self.pids}
        return state

    def phone_state(self, pid):
        state = self._state()
        # il proprio personaggio non parte proprio, finché non si è finito
        state["cast"] = {p: self.cast[p][0] for p in self.pids
                         if p != pid or self._out(p) or self.stage == "reveal"}
        state["near"] = self.near and pid == self.actor
        return state
