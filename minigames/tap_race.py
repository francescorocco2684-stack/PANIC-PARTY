import config
from minigames.base import Minigame, TapLimiter, group_by, ms
from msg import Msg


class TapRace(Minigame):
    id = "tap_race"
    name = "Gara di tap"
    summary = "Tocca il pulsante più veloce che puoi: il tuo animaletto corre!"
    rules = ("Tocca il pulsante sul telefono a raffica.",
             "Ogni tocco è un passo del tuo animaletto.",
             Msg("Vince chi arriva primo a {0} passi, o chi è più avanti allo scadere.", config.TAP_GOAL))

    def start(self, now):
        self.end = now + config.TAP_DURATION
        self.taps = {p: 0 for p in self.pids}
        self.finished = {}
        self.limiter = TapLimiter()
        self.until = 0.0            # fine della festa al traguardo

    def handle(self, pid, data, now):
        if data.get("a") != "tap" or pid in self.finished or self.until or now > self.end:
            return
        if not self.limiter.allow(pid, now):
            return
        self.acted.add(pid)
        self.taps[pid] += 1
        if self.taps[pid] >= config.TAP_GOAL:
            self.finished[pid] = now

    def tick(self, now):
        if self.until:
            self.done = now >= self.until
            return
        waiting = [p for p in self.waiting_for(self.pids) if p not in self.finished]
        if now >= self.end or (self.finished and not waiting):
            self.until = now + config.TAP_SHOW

    def ranking(self):
        return group_by(self.pids, lambda p: (-self.finished.get(p, float("inf")), self.taps[p]))

    def score_text(self, pid):
        return Msg("{0} tocchi", self.taps.get(pid, 0))

    def _shared(self):
        return {"deadline": 0 if self.until else ms(self.end), "length": ms(config.TAP_DURATION), "goal": config.TAP_GOAL,
                "over": bool(self.until), "best": self.ranking()[0] if self.until and self.pids else []}

    def tv_state(self):
        return {**self._shared(), "pids": self.pids, "taps": {p: self.taps[p] for p in self.pids}}

    def phone_state(self, pid):
        return {**self._shared(), "taps": self.taps.get(pid, 0)}
