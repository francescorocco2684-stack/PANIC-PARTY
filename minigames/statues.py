import config
from minigames.base import Minigame, group_by, ms
from msg import Msg


class Statues(Minigame):
    id = "statues"
    name = "Un, due, tre, stella!"
    summary = "Tieni premuto per correre, togli il dito quando la strega si gira."
    rules = ("Tenete premuto il telefono per correre verso la strega.",
             "Quando dice STELLA! si gira: togliete subito il dito.",
             "Chi viene beccato torna indietro. Vince il primo che arriva.",
             "La strega si vede anche sul VOSTRO telefono: seguite quella.")

    def start(self, now):
        self.pos = {p: 0.0 for p in self.pids}
        self.hold = set()
        self.back = {}              # pid -> quando è stato beccato
        self.best = []
        self.end, self.last, self.over = now + config.STATUES_TIME, now, 0
        self._mode("count", now)

    def _mode(self, mode, now):
        self.mode, self.since = mode, now
        self.until = now + self.rng.uniform(*(config.STATUES_COUNT if mode == "count" else config.STATUES_LOOK))

    def handle(self, pid, data, now):
        if data.get("a") != "hold" or self.over:
            return
        if data.get("on") is True:
            self.acted.add(pid)
            self.hold.add(pid)
        else:
            self.hold.discard(pid)

    def set_connected(self, pid, connected, now):
        super().set_connected(pid, connected, now)
        if not connected and hasattr(self, "hold"):       # il match avvisa anche prima di start
            self.hold.discard(pid)

    def _running(self, pid, now):
        return pid in self.hold and not self.over and now >= self.back.get(pid, 0) + config.STATUES_STUN

    def tick(self, now):
        if self.done:
            return
        dt, self.last = min(0.5, max(0.0, now - self.last)), now
        if self.over:
            self.done = now >= self.over
            return
        for pid in self.pids:
            if not self._running(pid, now):
                continue
            if self.mode == "look" and now >= self.since + config.STATUES_GRACE:
                self.back[pid] = now
                self.pos[pid] = max(0.0, self.pos[pid] - config.STATUES_BACK)
            else:
                self.pos[pid] = min(1.0, self.pos[pid] + dt / config.STATUES_RUN)
        if any(self.pos[p] >= 1 for p in self.pids) or now >= self.end:
            self.best = self.ranking()[0] if self.pids else []
            self.over = now + config.STATUES_SHOW
        elif now >= self.until:
            self._mode("look" if self.mode == "count" else "count", now)

    def remove_player(self, pid, now):
        super().remove_player(pid, now)
        self.hold.discard(pid)
        if self.over and self.pids:
            self.best = [p for p in self.best if p != pid] or self.ranking()[0]

    def ranking(self):
        return group_by(self.pids, lambda p: round(self.pos[p], 4))

    def score_text(self, pid):
        return "arrivato" if self.pos[pid] >= 1 else Msg("{0}% di strada", int(self.pos[pid] * 100))

    def tv_state(self):
        # `until` arriva prima del tempo: ogni telefono gira la strega nell'istante esatto, senza aspettare la rete
        return {"pids": self.pids, "mode": self.mode, "since": ms(self.since), "until": ms(self.until),
                "deadline": ms(self.end), "length": config.STATUES_TIME * 1000, "over": bool(self.over), "best": self.best,
                "pos": {p: round(self.pos[p], 4) for p in self.pids},
                "run": [p for p in self.pids if self._running(p, self.last)],
                "back": {p: ms(t) for p, t in self.back.items()}}

    def phone_state(self, pid):
        return {**self.tv_state(), "pids": [pid], "pos": {pid: round(self.pos.get(pid, 0), 4)}}
