import config
from game.players import ANIMALS, COLORS
from minigames.base import Minigame, group_by, ms
from msg import Msg


class Intruder(Minigame):
    id = "intruder"
    name = "Trova l'intruso"
    summary = "Guarda la TV: uno balla in modo diverso. Toccalo sul telefono."
    rules = ("Venti animali ballano in TV: uno solo balla in modo diverso.",
             "Toccatelo sul telefono, nella stessa posizione.",
             "3 punti al primo, 2 al secondo, 1 agli altri. Chi sbaglia aspetta 2 secondi.")

    def start(self, now):
        self.points = {p: 0 for p in self.pids}
        self.round = 0
        self._next(now)

    def _next(self, now):
        self.round += 1
        self.stage, self.since, self.until = "seek", now, now + config.INTRUDER_TIME
        self.crowd = [{"animal": self.rng.choice(ANIMALS), "color": self.rng.choice(COLORS)}
                      for _ in range(config.INTRUDER_CROWD)]
        self.odd = self.rng.randrange(config.INTRUDER_CROWD)
        self.found = []             # in ordine di arrivo
        self.picked, self.stop = {}, {}

    def handle(self, pid, data, now):
        i = data.get("i")
        if data.get("a") != "pick" or self.stage != "seek" or pid in self.found or type(i) is not int \
                or data.get("r") != self.round or not 0 <= i < len(self.crowd) or now < self.stop.get(pid, 0):
            return
        self.acted.add(pid)
        self.picked[pid] = i
        if i == self.odd:
            self.points[pid] += max(1, 3 - len(self.found))
            self.found.append(pid)
            self.tick(now)
        else:
            self.stop[pid] = now + config.INTRUDER_STOP

    def tick(self, now):
        if self.done:
            return
        if self.stage == "seek":
            waiting = self.waiting_for(self.pids)
            if now >= self.until or (waiting and all(p in self.found for p in waiting)):
                self.stage, self.until = "show", now + config.INTRUDER_SHOW
        elif now >= self.until:
            if self.round >= config.INTRUDER_ROUNDS:
                self.done = True
            else:
                self._next(now)

    def remove_player(self, pid, now):
        super().remove_player(pid, now)
        self.found = [p for p in self.found if p != pid]

    def ranking(self):
        return group_by(self.pids, lambda p: self.points[p])

    def score_text(self, pid):
        n = self.points[pid]
        return Msg("{0} punto" if n == 1 else "{0} punti", n)

    def _common(self):
        show = self.stage == "show"
        return {"round": self.round, "rounds": config.INTRUDER_ROUNDS, "shown": show, "crowd": self.crowd,
                "since": ms(self.since), "deadline": 0 if show else ms(self.until), "length": config.INTRUDER_TIME * 1000}

    def tv_state(self):
        return {**self._common(), "pids": self.pids, "odd": self.odd, "points": self.points, "found": self.found,
                "stop": {p: ms(t) for p, t in self.stop.items()}}

    def phone_state(self, pid):
        found = pid in self.found
        return {**self._common(), "odd": self.odd if found or self.stage == "show" else None, "found": found,
                "points": self.points.get(pid, 0), "picked": self.picked.get(pid), "stop": ms(self.stop.get(pid, 0))}
