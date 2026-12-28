"""Fuga a ostacoli: il percorso è uguale per tutti e il server giudica gesti e urti.

`advance` e `act` sono ripetuti in web/js/escape.js, che li usa per mostrare
subito sul telefono quello che il server deciderà.
"""
import config
from minigames.base import Minigame, group_by, ms
from msg import Msg

LOW, HANG, TALL = "low", "hang", "tall"            # si salta, si passa con la capriola, si scansa


def course(rng):
    """Righe {t, lead, cells}: quando arrivano, quanto prima si vedono e cosa c'è nelle tre corsie."""
    rows = [(3.0, [None, LOW, None]), (4.8, [None, HANG, None]), (6.6, [None, TALL, None]),
            (8.4, [LOW] * 3), (10.2, [HANG] * 3)]       # chi è fermo esce qui
    safe, t = 1, 10.2
    while t < config.ESCAPE_LIMIT:
        d = min(1.0, (t - 10) / config.ESCAPE_RAMP)
        t += 1.6 - .82 * d
        safe = max(0, min(2, safe + rng.choice((-1, 0, 1))))      # la via buona si sposta di uno al massimo
        cells = [None, None, None]
        count = 3 if rng.random() < .2 + .5 * d else 2 if rng.random() < .5 else 1
        for lane in rng.sample(range(3), count):
            cells[lane] = rng.choice((LOW, HANG) if lane == safe else (LOW, HANG, TALL, TALL))
        rows.append((t, cells))
    return [{"i": i, "t": round(t, 3), "lead": round(2.7 - 1.35 * min(1.0, max(0.0, (t - 10) / config.ESCAPE_RAMP)), 3),
             "cells": cells} for i, (t, cells) in enumerate(rows)]


def act(p, action, t):
    air, rolling = t < p["jump"] + config.ESCAPE_JUMP, t < p["roll"] + config.ESCAPE_ROLL
    if action == "left":
        p["lane"] = max(0, p["lane"] - 1)
    elif action == "right":
        p["lane"] = min(2, p["lane"] + 1)
    elif action == "up":
        if not air:
            p.update(jump=t, roll=-9.0, queued=None)
        elif p["jump"] + config.ESCAPE_JUMP - t < config.ESCAPE_BUFFER:      # un attimo presto: si tiene buono
            p["queued"] = "up"
    elif action == "down":
        if not (rolling and not air):
            p.update(roll=t, jump=-9.0, queued=None)                        # in aria fa anche atterrare prima
        elif p["roll"] + config.ESCAPE_ROLL - t < config.ESCAPE_BUFFER:
            p["queued"] = "down"


def lands(p, t):
    """Esegue il gesto tenuto da parte, nell'istante esatto in cui finisce la mossa di prima."""
    if not p["queued"]:
        return
    end = p["jump"] + config.ESCAPE_JUMP if p["queued"] == "up" else p["roll"] + config.ESCAPE_ROLL
    if t >= end:
        action, p["queued"] = p["queued"], None
        act(p, action, end)


def passes(p, kind, t):
    return not kind or kind == LOW and p["jump"] <= t < p["jump"] + config.ESCAPE_JUMP \
        or kind == HANG and p["roll"] <= t < p["roll"] + config.ESCAPE_ROLL


def advance(p, rows, until):
    """Giudica le righe arrivate fino a `until` (secondi dal via)."""
    while p["out"] is None and p["next"] < len(rows) and rows[p["next"]]["t"] <= until:
        row = rows[p["next"]]
        lands(p, row["t"])
        if not passes(p, row["cells"][p["lane"]], row["t"]):
            p["out"] = row["t"]
        p["next"] += 1


def runner(lane=1):
    return {"lane": lane, "jump": -9.0, "roll": -9.0, "queued": None, "next": 0, "out": None, "last": 0.0}


class Escape(Minigame):
    id = "escape"
    name = "Fuga a ostacoli"
    summary = "Scappate dall'anguria gigante: striscia il dito per scansare, saltare e fare la capriola."
    rules = ("Striscia a sinistra o a destra per cambiare corsia, in su per saltare, in giù per la capriola.",
             "Staccionata: si salta. Lenzuolo: capriola. Siepe alta: si scansa.",
             "Un urto e sei fuori: vince l'ultimo che corre.",
             "Si gioca guardando il telefono, non la TV.")

    def start(self, now):
        self.begin = now + config.ESCAPE_INTRO
        self.rows = course(self.rng)
        self.runners = {p: runner(i % 3) for i, p in enumerate(self.pids)}
        self.clock, self.until = -config.ESCAPE_INTRO, 0.0

    def handle(self, pid, data, now):
        """`t`: quando il dito si è mosso, secondo l'orologio del server."""
        p, action, t = self.runners[pid], data.get("a"), data.get("t")
        if action not in ("left", "right", "up", "down") or self.until or p["out"] is not None \
                or type(t) not in (int, float) or t != t or now < self.begin:
            return
        rel = now - self.begin
        when = max(p["last"], rel - config.ESCAPE_LAG, 0.0, min(rel, t / 1000 - self.begin))
        advance(p, self.rows, when)
        if p["out"] is None:
            lands(p, when)
            act(p, action, when)
            p["last"] = when
            self.acted.add(pid)

    def tick(self, now):
        if self.done:
            return
        self.clock = now - self.begin
        if self.until:
            self.done = now >= self.until
            return
        judged = self.clock - config.ESCAPE_LAG          # si aspettano i gesti ancora in viaggio
        for pid in self.pids:
            advance(self.runners[pid], self.rows, judged)
        outs = [self.runners[p]["out"] for p in self.pids if self.runners[p]["out"] is not None]
        if len(self.pids) - len(outs) <= 1 and max(outs, default=0) <= judged or judged >= config.ESCAPE_LIMIT:
            self.until = now + config.ESCAPE_SHOW

    def ranking(self):
        return group_by(self.pids, lambda p: self.runners[p]["out"] or float("inf"))

    def score_text(self, pid):
        p = self.runners.get(pid)
        if not p:
            return ""
        return "mai preso" if p["out"] is None else Msg("{0} secondi", round(p["out"]))

    def _state(self):
        # solo le righe vicine: il resto del percorso non serve ancora
        near = [r for r in self.rows if self.clock - 2 < r["t"] < self.clock + 6]
        return {"begin": ms(self.begin), "over": bool(self.until), "rows": near, "pids": self.pids,
                "deadline": 0, "out": {p: self.runners[p]["out"] for p in self.pids if self.runners[p]["out"] is not None},
                "places": {p: 1 + sum(1 for q in self.pids if (self.runners[q]["out"] or 1e9) > (self.runners[p]["out"] or 1e9))
                           for p in self.pids},
                "winners": self.ranking()[0] if self.until else []}

    def tv_state(self):
        state = self._state()
        state["runners"] = {p: {k: self.runners[p][k] for k in ("lane", "jump", "roll")} for p in self.pids}
        return state

    def phone_state(self, pid):
        state = self._state()
        state["me"] = dict(self.runners[pid])
        state["moves"] = [config.ESCAPE_JUMP, config.ESCAPE_ROLL, config.ESCAPE_BUFFER]
        return state
