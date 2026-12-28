import math

import config
from minigames.base import Minigame, group_by, ms
from msg import Msg

STEP = 1 / 60


class Sumo(Minigame):
    """Si scivola su una lastra di raggio 1 che si rompe un anello alla volta."""
    id = "sumo"
    name = "Sumo sul ghiaccio"
    summary = "Trascina il dito per scivolare e spingi gli altri in acqua."
    rules = ("Trascina il dito sul telefono: il tuo animaletto scivola da quella parte.",
             "Spingi gli altri giù dal ghiaccio. Nei primi 4 secondi il cordolo rosso ti tiene su.",
             "Il ghiaccio si spacca a pezzi: vince l'ultimo che resta su.")

    def start(self, now):
        self.begin = self.last = now + config.SUMO_INTRO
        self.rim = [round(1 + self.rng.uniform(-0.025, 0.025), 3) for _ in range(18)]
        self.ring, self.until = 0, 0.0
        self.out = {}                   # pid -> istante della caduta
        turn = self.rng.uniform(0, math.tau)
        order = self.rng.sample(self.pids, len(self.pids))
        self.pos, self.vel, self.push = {}, {}, {}
        many = len(order) > 5
        self.size = config.SUMO_SIZE_MANY if many else config.SUMO_SIZE
        for i, pid in enumerate(order):
            angle = turn + math.tau * i / len(order)
            far = 0.45 if not many else (0.6, 0.3)[i % 2]       # in tanti si parte su due cerchi
            self.pos[pid] = [math.cos(angle) * far, math.sin(angle) * far]
            self.vel[pid], self.push[pid] = [0.0, 0.0], (0.0, 0.0)

    def alive(self):
        return [p for p in self.pids if p not in self.out]

    def edge(self, x, y):
        return config.SUMO_RINGS[self.ring] * self.rim[int(math.atan2(y, x) % math.tau / math.tau * 18) % 18]

    def handle(self, pid, data, now):
        x, y = data.get("x"), data.get("y")
        if data.get("a") != "dir" or pid in self.out or any(type(v) not in (int, float) or not -2 <= v <= 2 for v in (x, y)):
            return
        self.acted.add(pid)
        size = max(1.0, math.hypot(x, y))
        self.push[pid] = (x / size, y / size)

    def set_connected(self, pid, connected, now):
        super().set_connected(pid, connected, now)
        if not connected and hasattr(self, "push"):
            self.push[pid] = (0.0, 0.0)

    def _move(self, when):
        alive = self.alive()
        while self.ring < len(config.SUMO_RINGS) - 1 and when - self.begin >= config.SUMO_RING_TIME * (self.ring + 1):
            self.ring += 1
        for pid in alive:
            p, v, a = self.pos[pid], self.vel[pid], self.push[pid]
            for i in (0, 1):
                v[i] += (a[i] * config.SUMO_ACCEL - v[i] * config.SUMO_FRICTION) * STEP
                p[i] += v[i] * STEP
        for i, one in enumerate(alive):
            for two in alive[:i]:
                a, b, va, vb = self.pos[one], self.pos[two], self.vel[one], self.vel[two]
                dx, dy = a[0] - b[0], a[1] - b[1]
                dist = math.hypot(dx, dy)
                if dist >= self.size:
                    continue
                nx, ny = (dx / dist, dy / dist) if dist > 1e-6 else (1.0, 0.0)
                gap = (self.size - dist) / 2
                speed = (va[0] - vb[0]) * nx + (va[1] - vb[1]) * ny
                kick = -speed * config.SUMO_BOUNCE + 0.16 if speed < 0 else 0.0
                for k, n in ((0, nx), (1, ny)):
                    a[k] += n * gap
                    b[k] -= n * gap
                    va[k] += n * kick
                    vb[k] -= n * kick
        if when - self.begin < config.SUMO_SAFE:
            for pid in alive:
                p, v = self.pos[pid], self.vel[pid]
                far, limit = math.hypot(*p), self.edge(*p) - self.size / 2
                if far > limit:
                    nx, ny = p[0] / far, p[1] / far
                    out = max(0.0, v[0] * nx + v[1] * ny)
                    p[:] = [nx * limit, ny * limit]
                    v[:] = [v[0] - nx * out * 1.6, v[1] - ny * out * 1.6]
            return
        # se cadono tutti insieme si salva chi è meno fuori
        falling = sorted((p for p in alive if math.hypot(*self.pos[p]) > self.edge(*self.pos[p]) + 0.02),
                         key=lambda p: -math.hypot(*self.pos[p]))
        for pid in falling[:len(alive) - 1]:
            self.out[pid] = when

    def tick(self, now):
        if self.done:
            return
        if self.until:
            if now >= self.until:
                self.done = True
            return
        self.last = max(self.last, now - 1)     # dopo una pausa del PC non si recupera tutto
        while now - self.last >= STEP and len(self.alive()) > 1:
            self.last += STEP
            self._move(self.last)
        if now - self.begin >= config.SUMO_TIME:
            best = min(self.alive(), key=lambda p: math.hypot(*self.pos[p]))
            for pid in self.alive():
                if pid != best:
                    self.out[pid] = now
        if len(self.alive()) <= 1:
            self.until = now + config.SUMO_SHOW

    def ranking(self):
        return group_by(self.pids, lambda p: self.out.get(p, math.inf))

    def score_text(self, pid):
        return Msg("in acqua dopo {0} s", max(1, round(self.out[pid] - self.begin))) if pid in self.out else "ancora sul ghiaccio"

    def tv_state(self):
        return {"pids": self.pids, "begin": ms(self.begin), "deadline": 0 if self.until else ms(self.begin + config.SUMO_TIME),
                "at": ms(self.last), "ring": self.ring, "rings": config.SUMO_RINGS, "ringTime": config.SUMO_RING_TIME, "rim": self.rim, "safe": config.SUMO_SAFE, "size": self.size,
                "p": {p: [round(v, 3) for v in (*self.pos[p], *self.vel[p])] for p in self.pids},
                "out": {p: ms(t) for p, t in self.out.items() if p in self.pids}, "over": bool(self.until)}

    def phone_state(self, pid):
        return self.tv_state()
