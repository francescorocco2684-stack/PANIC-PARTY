import config
from minigames.base import Minigame, group_by, ms
from msg import Msg


class Lonely(Minigame):
    id = "lonely"
    name = "Il numero solitario"
    summary = "Scegli in segreto un numero da 1 a 10: vince il più alto che nessun altro ha scelto."
    rules = ("Scegliete in segreto un numero da 1 a 10.",
             "I numeri scelti da più persone sono eliminati: vince il più alto rimasto da solo.",
             Msg("{0} manche: 3 punti al primo, 2 al secondo, 1 al terzo.", config.LONELY_ROUNDS))
    min_players = 3

    def start(self, now):
        self.points = {p: 0 for p in self.pids}
        self.round = 0
        self._next(now)

    def _next(self, now):
        self.round += 1
        self.picks, self.best = {}, []
        self.stage, self.until = "pick", now + config.LONELY_TIME

    def handle(self, pid, data, now):
        value = data.get("v")
        if self.stage == "pick" and data.get("a") == "pick" and pid not in self.picks and type(value) is int and 1 <= value <= 10:
            self.acted.add(pid)
            self.picks[pid] = value
            self.tick(now)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "pick":
            waiting = self.waiting_for(self.pids)
            if now >= self.until or (waiting and all(p in self.picks for p in waiting)):
                values = list(self.picks.values())
                alone = [p for p, v in self.picks.items() if values.count(v) == 1]
                self.best = sorted(alone, key=lambda p: -self.picks[p])[:3]
                for i, pid in enumerate(self.best):
                    self.points[pid] += 3 - i
                self.stage, self.until, self.shown = "show", now + config.LONELY_REVEAL, now
        elif now >= self.until:
            if self.round >= config.LONELY_ROUNDS:
                self.done = True
            else:
                self._next(now)

    def remove_player(self, pid, now):
        super().remove_player(pid, now)
        self.picks.pop(pid, None)
        self.best = [p for p in self.best if p != pid]

    def ranking(self):
        return group_by(self.pids, lambda p: self.points[p])

    def score_text(self, pid):
        n = self.points[pid]
        return Msg("{0} punto" if n == 1 else "{0} punti", n)

    def tv_state(self):
        show = self.stage == "show"
        return {"pids": self.pids, "stage": self.stage, "round": self.round, "rounds": config.LONELY_ROUNDS,
                "deadline": 0 if show else ms(self.until), "picked": sorted(self.picks), "picks": self.picks if show else {},
                "best": self.best, "at": ms(self.shown) if show else 0,
                # i punti nuovi si vedono solo dopo aver scoperto i numeri
                "points": self.points if show else {}}

    def phone_state(self, pid):
        return {**self.tv_state(), "mine": self.picks.get(pid)}
