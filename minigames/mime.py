import config
from minigames.data.mime import CATEGORIES
from minigames.turns import Guessing


class Mime(Guessing):
    id = "mime"
    name = "Il mimo"
    summary = "Mimate a turno senza parlare: gli altri scrivono che cosa state facendo."
    rules = ("A turno ognuno mima una volta. La parola la vede solo chi mima.",
             "Tutti vedono la categoria. Chi mima può cambiare parola una volta: niente parole né suoni!",
             "Gli altri scrivono la risposta: prima indovini, più punti prendi.",
             "Chi mima guadagna in proporzione a quanti indovinano.")
    play_stage = "mime"
    pool = tuple(w for c in CATEGORIES for w in c[3])
    reveal_time = config.MIME_REVEAL

    def start(self, now):
        count = len(self.pids)
        self.time = next((s for limit, s in config.MIME_TIMES if count <= limit), config.MIME_TIMES[-1][1])
        self.turn_max = 2 * config.MIME_READ + self.time + config.MIME_REVEAL
        self.categories = list(range(len(CATEGORIES)))
        self.rng.shuffle(self.categories)
        super().start(now)

    def _draw_word(self):
        pool = [w for w in CATEGORIES[self.category][3] if w not in self.used]
        self.word = self.rng.choice(pool or CATEGORIES[self.category][3])
        self.used.add(self.word)

    def begin(self, now):
        super().begin(now)
        self.category = self.categories[(self.turn - 1) % len(self.categories)]
        self.changed = False
        self._draw_word()
        self.go("read", now, config.MIME_READ)

    def handle(self, pid, data, now):
        if data.get("a") == "guess":
            self.guess(pid, data, now)
        elif data.get("a") == "change" and pid == self.actor and self.stage == "read" and not self.changed:
            self.changed = True
            self.acted.add(pid)
            self._draw_word()
            self.go("read", now, config.MIME_READ)

    def play(self, now):
        if self.stage == "mime":
            super().play(now)
        elif now >= self.until:
            self.go("mime", now, self.time)

    def _state(self):
        state = super()._state()
        state["category"] = CATEGORIES[self.category][:3]
        state["word"] = self.word if self.stage == "reveal" else None
        state["guessed"] = self.guessed
        return state

    def tv_state(self):
        return self._state()

    def phone_state(self, pid):
        state = {**self._state(), **self.guess_state(pid)}
        if pid == self.actor:
            state["word"], state["changed"] = self.word, self.changed
        return state
