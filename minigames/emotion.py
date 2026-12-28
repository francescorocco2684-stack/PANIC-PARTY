import config
from minigames.data.emotions import FAMILIES, PHRASES
from minigames.turns import Turns


class Emotion(Turns):
    id = "emotion"
    name = "Dillo con emozione"
    summary = "Recitate a turno la stessa frase: gli altri indovinano con quale emozione."
    rules = ("A turno tutti recitano la frase scritta in TV.",
             "Solo chi recita vede l'emozione segreta: la si capisce da voce e faccia.",
             "Gli altri scelgono fra sei emozioni: una sola scelta, non si cambia.",
             "Più persone ti capiscono, più punti prendi.")
    warn_lang = True
    turn_max = config.EMOTION_TIME + config.EMOTION_REVEAL

    def start(self, now):
        self.phrases = []
        super().start(now)

    def begin(self, now):
        if not self.phrases:
            self.phrases = self.rng.sample(PHRASES, len(PHRASES))
        self.phrase = self.phrases.pop()
        # una per famiglia: le sei scelte non si somigliano mai troppo
        self.options = [self.rng.choice(f) for f in self.rng.sample(FAMILIES, config.EMOTION_OPTIONS)]
        self.answer = self.rng.randrange(len(self.options))
        self.picks = {}
        self.go("act", now, config.EMOTION_TIME)

    def handle(self, pid, data, now):
        i = data.get("i")
        if data.get("a") == "pick" and self.stage == "act" and pid != self.actor and pid not in self.picks \
                and type(i) is int and 0 <= i < len(self.options):
            self.picks[pid] = i
            self.acted.add(pid)
            if i == self.answer:
                self.acted.add(self.actor)
            self.tick(now)

    def voters(self):
        here = self.present()
        return [p for p in self.pids if p != self.actor and (p in here or p in self.picks)]

    def play(self, now):
        voters = self.voters()
        if now >= self.until or voters and all(p in self.picks for p in voters):
            self.reveal(now)

    def reveal(self, now):
        voters = self.voters()
        right = [p for p in voters if self.picks.get(p) == self.answer]
        for pid in right:
            self.give(pid, 100)
        self.give(self.actor, round(100 * len(right) / len(voters)) if voters else 0)
        self.go("reveal", now, config.EMOTION_REVEAL)

    def remove_player(self, pid, now):
        self.picks.pop(pid, None)
        super().remove_player(pid, now)

    def _state(self):
        state = super()._state()
        state.update(phrase=self.phrase, options=self.options, picked=list(self.picks),
                     emotion=self.options[self.answer] if self.stage == "reveal" else None)
        return state

    def tv_state(self):
        return self._state()

    def phone_state(self, pid):
        state = self._state()
        state["mine"] = self.picks.get(pid)
        if pid == self.actor:
            state["emotion"] = self.options[self.answer]
        return state
