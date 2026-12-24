"""I giochi della casella Duello: due giocatori, un vincitore (o pari).

Seguono la stessa interfaccia dei minigiochi, con in più `winner`. Per aggiungerne uno basta una
classe qui, una riga in DUELS e la grafica in web/js/mg/<id>.js.
"""
import math

import config
from minigames.base import Minigame, ms
from minigames.duel import Duel
from minigames.tug_of_war import TugOfWar


class DuelGame(Minigame):
    winner = None

    def other(self, pid):
        return self.pids[1] if pid == self.pids[0] else self.pids[0]

    def finish(self, winner=None):
        if not self.done:
            self.done, self.winner = True, winner


class Pong(DuelGame):
    """Campo lungo PONG_LENGTH e largo 1. La pallina è descritta dall'ultimo rimbalzo sulle
    racchette (posizione, velocità, istante): ogni schermo la muove da sé, senza scatti."""
    id = "duel_pong"
    name = "Pong"
    summary = "Trascina il dito per muovere la racchetta e non far passare la pallina."
    rules = ("Guardate il campo sul VOSTRO telefono: la TV può essere in ritardo.",
             "Trascinate il dito a destra e a sinistra per muovere la racchetta.",
             f"Vince chi arriva prima a {config.PONG_GOALS} punti.")

    def start(self, now):
        self.end = now + config.PONG_TIME
        self.score = {p: 0 for p in self.pids}
        self.paddle = {p: 0.5 for p in self.pids}
        self.scorer = None
        self._serve(now, self.rng.randrange(2))

    def _serve(self, now, side):
        self.stage = "play"
        angle = self.rng.uniform(-0.6, 0.6)
        self._launch(config.PONG_LENGTH / 2, 0.5, side, angle, config.PONG_SPEED, now + config.PONG_SERVE)

    def _launch(self, x, y, side, angle, speed, at):
        """Verso la racchetta `side` (0 a sinistra, 1 a destra)."""
        self.speed, self.toward, self.at = speed, side, at
        self.x, self.y = x, y
        self.vx = speed * math.cos(angle) * (1 if side else -1)
        self.vy = speed * math.sin(angle)
        wall = config.PONG_LENGTH - config.PONG_PLANE if side else config.PONG_PLANE
        self.hit_at = at + abs(wall - x) / abs(self.vx)

    def ball_y(self, when):
        """Altezza della pallina, con i rimbalzi sulle sponde."""
        r = config.PONG_BALL
        span = 1 - 2 * r
        k = (self.y - r + self.vy * max(0.0, when - self.at)) % (2 * span)
        return r + (k if k <= span else 2 * span - k)

    def handle(self, pid, data, now):
        y = data.get("y")
        if data.get("a") == "move" and type(y) in (int, float) and 0 <= y <= 1:
            self.acted.add(pid)
            half = config.PONG_PADDLE / 2
            self.paddle[pid] = round(max(half, min(1 - half, y)), 3)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "goal":
            if now >= self.until:
                if self.score[self.scorer] >= config.PONG_GOALS or now >= self.end:
                    self.force_end(now)
                else:
                    self._serve(now, self.pids.index(self.other(self.scorer)))
        # un attimo di tolleranza: la mossa può essere ancora in viaggio dal telefono
        elif now >= self.hit_at + config.PONG_GRACE:
            pid, y = self.pids[self.toward], self.ball_y(self.hit_at)
            offset = (y - self.paddle[pid]) / (config.PONG_PADDLE / 2 + config.PONG_BALL)
            if abs(offset) <= 1.05:
                wall = config.PONG_LENGTH - config.PONG_PLANE if self.toward else config.PONG_PLANE
                self._launch(wall, y, 1 - self.toward, offset * 0.95,
                             min(config.PONG_MAX_SPEED, self.speed * config.PONG_FASTER), self.hit_at)
            else:
                self.scorer = self.other(pid)
                self.score[self.scorer] += 1
                self.stage, self.until = "goal", now + config.PONG_PAUSE
        elif now >= self.end + config.PONG_OVERTIME:
            self.force_end(now)

    def force_end(self, now):
        a, b = self.pids
        self.finish(None if self.score[a] == self.score[b] else a if self.score[a] > self.score[b] else b)

    def tv_state(self):
        return {"pids": self.pids, "stage": self.stage, "score": self.score, "paddle": self.paddle,
                "goals": config.PONG_GOALS, "scorer": self.scorer, "deadline": ms(self.end),
                "ball": [round(self.x, 4), round(self.y, 4), round(self.vx, 4), round(self.vy, 4), ms(self.at)],
                "field": [config.PONG_LENGTH, config.PONG_PLANE, config.PONG_PADDLE, config.PONG_BALL]}

    def phone_state(self, pid):
        return self.tv_state()


class RockPaperScissors(DuelGame):
    id = "duel_rps"
    name = "Sasso, carta, forbici"
    summary = "Scegli in segreto: sasso batte forbici, forbici batte carta, carta batte sasso."
    rules = ("Scegliete in segreto sul telefono, poi si scopre insieme.",
             "Sasso batte forbici, forbici batte carta, carta batte sasso.",
             f"Vince chi arriva prima a {config.RPS_WINS}. Chi non sceglie perde la manche.")
    MOVES = ("rock", "paper", "scissors")

    def start(self, now):
        self.score = {p: 0 for p in self.pids}
        self.round = 0
        self._next(now)

    def _next(self, now):
        self.round += 1
        self.stage, self.until = "pick", now + config.RPS_TIME
        self.picks, self.round_winner = {}, None

    def handle(self, pid, data, now):
        if self.stage == "pick" and pid not in self.picks and data.get("v") in self.MOVES:
            self.acted.add(pid)
            self.picks[pid] = data["v"]
            self.tick(now)

    def _beats(self, a, b):
        """a batte b? Chi non ha scelto perde contro chiunque abbia scelto."""
        if a is None or b is None:
            return a is not None and b is None
        return (self.MOVES.index(a) - self.MOVES.index(b)) % 3 == 1

    def tick(self, now):
        if self.done:
            return
        if self.stage == "pick" and (len(self.picks) == 2 or now >= self.until):
            a, b = self.pids
            pa, pb = self.picks.get(a), self.picks.get(b)
            self.round_winner = a if self._beats(pa, pb) else b if self._beats(pb, pa) else None
            if self.round_winner:
                self.score[self.round_winner] += 1
            self.stage, self.until = "show", now + config.RPS_REVEAL
        elif self.stage == "show" and now >= self.until:
            if max(self.score.values()) >= config.RPS_WINS or self.round >= config.RPS_ROUNDS:
                self.force_end(now)
            else:
                self._next(now)

    force_end = Pong.force_end

    def tv_state(self):
        shown = self.stage == "show"
        return {"pids": self.pids, "stage": self.stage, "round": self.round, "score": self.score,
                "wins": config.RPS_WINS, "picks": self.picks if shown else {}, "chosen": sorted(self.picks),
                "roundWinner": self.round_winner, "deadline": ms(self.until) if not shown else 0}

    def phone_state(self, pid):
        return {**self.tv_state(), "mine": self.picks.get(pid)}


class TurnMemory(DuelGame):
    id = "duel_memory"
    name = "Memoria a turni"
    summary = "Ripeti tutta la sequenza, poi aggiungi un colore a scelta. Chi sbaglia perde."
    rules = ("A turno: ripetete la sequenza dall'inizio, a memoria.",
             "Poi aggiungete un colore a scelta e tocca all'altro.",
             "Chi sbaglia, o finisce il tempo, perde il duello.")

    def start(self, now):
        self.sequence = []
        self.turn = self.rng.randrange(2)
        self.presses = 0            # quanti tocchi in tutto: serve alle animazioni
        self.last = None
        self.wrong = None
        self._turn(now)

    def _turn(self, now):
        self.progress = 0
        self.until = now + config.DUEL_MEMORY_BASE + len(self.sequence) * config.DUEL_MEMORY_STEP

    def handle(self, pid, data, now):
        color = data.get("c")
        if pid != self.pids[self.turn] or data.get("a") != "press" \
                or type(color) is not int or not 0 <= color < 4:
            return
        self.acted.add(pid)
        self.presses += 1
        self.last = color
        if self.progress < len(self.sequence):
            if color != self.sequence[self.progress]:
                return self._lost(pid)
            self.progress += 1
            return
        self.sequence.append(color)
        if len(self.sequence) >= config.DUEL_MEMORY_MAX:
            return self.finish()
        self.turn = 1 - self.turn
        self._turn(now)

    def _lost(self, pid):
        self.wrong = pid
        self.finish(self.other(pid))

    def tick(self, now):
        if not self.done and now >= self.until:
            self._lost(self.pids[self.turn])

    def force_end(self, now):
        self.finish()

    def tv_state(self):
        return {"pids": self.pids, "turn": self.pids[self.turn], "length": len(self.sequence),
                "progress": self.progress, "last": self.last, "presses": self.presses, "wrong": self.wrong,
                "deadline": ms(self.until)}

    def phone_state(self, pid):
        return self.tv_state()


class TugDuel(TugOfWar):
    id = "duel_tug"
    name = "Tiro alla fune"
    summary = "Uno contro uno: tocca a raffica per tirare la fune dalla tua parte."
    rules = ("Toccate il pulsante a raffica per tirare la fune.",
             f"Vince chi stacca l'altro di {config.DUEL_TUG_DIFF} tocchi,",
             "oppure chi è avanti quando finisce il tempo.")
    duration = config.DUEL_TUG_TIME
    win_diff = config.DUEL_TUG_DIFF

    @property
    def winner(self):
        side = self._winner()
        return next((p for p in self.pids if self.team[p] == side), None)


DUELS = {cls.id: cls for cls in (Pong, Duel, RockPaperScissors, TugDuel, TurnMemory)}
