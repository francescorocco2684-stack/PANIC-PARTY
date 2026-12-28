"""Giochi a turni: a ognuno tocca una volta, chi manca al suo turno viene saltato.

`Guessing` aggiunge le risposte scritte dagli altri, a punti in ordine di arrivo.
"""
import config
from minigames.base import Minigame, TapLimiter, group_by, ms
from minigames.text import clean, judge
from msg import Msg


class Turns(Minigame):
    min_players = 3
    turn_max = 0.0          # secondi al massimo per un turno: ne esce il limite di sicurezza

    def start(self, now):
        self.queue = list(self.pids)
        self.rng.shuffle(self.queue)
        self.order = list(self.queue)
        self.turns = len(self.queue)
        self.turn = 0
        self.points = {p: 0 for p in self.pids}
        self.gain = {}
        self.hard_limit = self.turns * self.turn_max + 30
        self.actor = None
        self._next(now)

    def present(self):
        return [p for p in self.pids if p in (self.connected or self.pids)]

    def _next(self, now):
        while self.queue:
            actor = self.queue.pop(0)
            self.turn += 1
            if actor in self.present():
                break
        else:
            self.done = True
            return
        self.actor, self.away, self.gain = actor, None, {}
        self.begin(now)

    def go(self, stage, now, seconds):
        if self.actor in self.bots and stage != "reveal":
            seconds = min(seconds, config.BOT_TURN)         # un bot non mima e non parla
        self.stage, self.until, self.length = stage, now + seconds, seconds

    def give(self, pid, points):
        self.gain[pid] = points
        self.points[pid] += points

    def tick(self, now):
        if self.done:
            return
        if self.stage == "reveal":
            if now >= self.until:
                self._next(now)
            return
        if self.actor in self.present():
            self.away = None
        elif self.away is None:
            self.away = now
        if self.away is not None and now - self.away >= config.TURN_AWAY:
            self.reveal(now)
        else:
            self.play(now)

    def remove_player(self, pid, now):
        if pid in self.queue:
            self.queue.remove(pid)
            self.turns -= 1
        was_actor = pid == self.actor
        super().remove_player(pid, now)
        self.points.pop(pid, None)
        self.gain.pop(pid, None)
        if was_actor and not self.done:
            self._next(now)

    def ranking(self):
        return group_by(self.pids, lambda p: self.points[p])

    def score_text(self, pid):
        return Msg("{0} punti", self.points.get(pid, 0))

    def _state(self):
        return {"stage": self.stage, "actor": self.actor, "turn": self.turn, "turns": self.turns,
                "pids": self.pids, "deadline": 0 if self.stage == "reveal" else ms(self.until),
                "gain": self.gain}

    # --- da ridefinire ------------------------------------------------------
    def begin(self, now):
        """Comincia il turno di `self.actor`."""

    def play(self, now):
        """Avanza il turno in corso."""

    def reveal(self, now):
        """Chiude il turno: punti e risposta."""


class Guessing(Turns):
    play_stage = ""         # la fase in cui si può rispondere
    reveal_time = 5.0
    word = ""
    pool = ()               # tutte le parole del gioco, per i falsi amici

    def start(self, now):
        self.limiter = TapLimiter(rate=2, burst=4)
        self.used = set()
        super().start(now)

    def begin(self, now):
        self.guessed = []
        self.near, self.wrong = set(), {}

    def bystanders(self):
        """Chi in questo turno non indovina."""
        return (self.actor,)

    def guessers(self):
        here = self.present()
        return [p for p in self.pids if p not in self.bystanders() and (p in here or p in self.guessed)]

    def guess(self, pid, data, now):
        if self.stage != self.play_stage or pid in self.bystanders() or pid in self.guessed:
            return
        text = clean(data.get("text"), 30)
        if not text or not self.limiter.allow(pid, now):
            return
        self.acted.add(pid)
        self.near.discard(pid)
        verdict = judge(text, self.word, self.lang_of(pid), self.pool)
        if verdict == "si":
            points = config.GUESS_POINTS
            self.give(pid, points[min(len(self.guessed), len(points) - 1)])
            self.guessed.append(pid)
            self.acted.add(self.actor)          # farsi capire vuol dire aver giocato
            self.tick(now)
        elif verdict == "quasi":
            self.near.add(pid)
        else:
            self.wrong[pid] = self.wrong.get(pid, 0) + 1

    def play(self, now):
        guessers = self.guessers()
        # se chi indovina è uscito un attimo non si chiude niente: decide il tempo
        if now >= self.until or guessers and all(p in self.guessed for p in guessers):
            self.reveal(now)

    def penalty(self):
        return 0

    def reveal(self, now):
        guessers = self.guessers()
        share = round(100 * len(self.guessed) / len(guessers)) if guessers else 0
        self.give(self.actor, max(0, share - self.penalty()))
        self.go("reveal", now, self.reveal_time)

    def remove_player(self, pid, now):
        if pid in self.guessed:
            self.guessed.remove(pid)
        super().remove_player(pid, now)

    def guess_state(self, pid):
        return {"mine": self.gain.get(pid) if pid in self.guessed else None,
                "near": pid in self.near, "wrong": self.wrong.get(pid, 0), "guessed": self.guessed}
