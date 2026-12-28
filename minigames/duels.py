"""I giochi della casella Duello: due giocatori, un vincitore (o pari).

Seguono la stessa interfaccia dei minigiochi, con in più `winner`. Per aggiungerne uno basta una
classe qui, una riga in DUELS e la grafica in web/js/mg/<id>.js.
"""
import math

import config
from minigames.base import Minigame, ms
from minigames.memory import Memory
from minigames.tug_of_war import TugOfWar
from msg import Msg


class DuelGame(Minigame):
    """In parità si va a oltranza (`extra`): il pari resta solo se nessuno ha giocato."""
    winner = None
    extra = False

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
             Msg("Vince chi arriva prima a {0} punti.", config.PONG_GOALS))

    def start(self, now):
        self.end = now + config.PONG_TIME
        self.score = {p: 0 for p in self.pids}
        self.paddle = {p: 0.5 for p in self.pids}
        self.size = config.PONG_PADDLE
        self.scorer = None
        self._serve(now, self.rng.randrange(2))

    def _serve(self, now, side):
        self.stage = "play"
        self.extra = now >= self.end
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
            half = self.size / 2
            self.paddle[pid] = round(max(half, min(1 - half, y)), 3)

    def _even(self):
        a, b = self.pids
        return self.score[a] == self.score[b]

    def tick(self, now):
        if self.done:
            return
        if now >= self.end and self._even() and self.acted:
            self.extra = True
            left = max(0.0, 1 - (now - self.end) / config.PONG_SHRINK)
            self.size = config.PONG_SMALL + (config.PONG_PADDLE - config.PONG_SMALL) * left
        if self.stage == "goal":
            if now >= self.until:
                if self.score[self.scorer] >= config.PONG_GOALS or now >= self.end and not (self._even() and self.acted):
                    self.force_end(now)
                else:
                    self._serve(now, self.pids.index(self.other(self.scorer)))
        # un attimo di tolleranza: la mossa può essere ancora in viaggio dal telefono
        elif now >= self.hit_at + config.PONG_GRACE:
            pid, y = self.pids[self.toward], self.ball_y(self.hit_at)
            offset = (y - self.paddle[pid]) / (self.size / 2 + config.PONG_BALL)
            # se dopo tanto nessuno sbaglia, la racchetta non basta più: passa il prossimo colpo
            tired = self.extra and now >= self.end + config.PONG_SHRINK + config.PONG_OVERTIME
            if abs(offset) <= 1.05 and not tired:
                wall = config.PONG_LENGTH - config.PONG_PLANE if self.toward else config.PONG_PLANE
                self._launch(wall, y, 1 - self.toward, offset * 0.95,
                             min(config.PONG_MAX_SPEED, self.speed * config.PONG_FASTER), self.hit_at)
            else:
                self.scorer = self.other(pid)
                self.score[self.scorer] += 1
                self.stage, self.until = "goal", now + config.PONG_PAUSE
        elif now >= self.end + config.PONG_OVERTIME and not self.extra:
            self.force_end(now)

    def force_end(self, now):
        a, b = self.pids
        self.finish(None if self.score[a] == self.score[b] else a if self.score[a] > self.score[b] else b)

    def tv_state(self):
        return {"pids": self.pids, "stage": self.stage, "score": self.score, "paddle": self.paddle,
                "goals": config.PONG_GOALS, "scorer": self.scorer, "deadline": 0 if self.extra else ms(self.end),
                "ball": [round(self.x, 4), round(self.y, 4), round(self.vx, 4), round(self.vy, 4), ms(self.at)],
                "field": [config.PONG_LENGTH, config.PONG_PLANE, round(self.size, 3), config.PONG_BALL]}

    def phone_state(self, pid):
        return self.tv_state()


class Fencing(DuelGame):
    """Ogni mossa batte quella che la precede in MOVES."""
    id = "duel_fencing"
    name = "Scherma"
    summary = "Scegli in segreto: l'attacco alto batte il basso, il basso batte la parata, la parata batte l'alto."
    rules = ("Scegliete in segreto la mossa sul telefono: attacco alto, attacco basso o parata.",
             "L'alto batte il basso, il basso batte la parata, la parata batte l'alto.",
             Msg("Vince chi arriva a {0} stoccate. Chi non sceglie prende la stoccata.", config.FENCING_WINS))
    MOVES = ("high", "parry", "low")
    WINS, ROUNDS, TIME, REVEAL = config.FENCING_WINS, config.FENCING_ROUNDS, config.FENCING_TIME, config.FENCING_REVEAL

    def start(self, now):
        self.score = {p: 0 for p in self.pids}
        self.round = 0
        self._next(now)

    def _next(self, now):
        self.round += 1
        self.stage, self.until = "pick", now + self.TIME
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
            self.stage, self.until = "show", now + self.REVEAL
        elif self.stage == "show" and now >= self.until:
            over = self.round >= self.ROUNDS
            self.extra = over and self._even() and bool(self.acted)
            if max(self.score.values()) >= self.WINS or over and not self.extra or self.round >= config.FENCING_MAX:
                self.force_end(now)
            else:
                self._next(now)

    _even, force_end = Pong._even, Pong.force_end

    def tv_state(self):
        shown = self.stage == "show"
        return {"pids": self.pids, "stage": self.stage, "round": self.round, "score": self.score,
                "wins": self.WINS, "picks": self.picks if shown else {}, "chosen": sorted(self.picks),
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
        n, top = len(self.sequence), config.DUEL_MEMORY_MAX
        self.extra = n >= top           # da qui il tempo cala a ogni turno, finché qualcuno sbaglia
        self.until = now + max(1.5, config.DUEL_MEMORY_BASE + min(n, top) * config.DUEL_MEMORY_STEP - 2.5 * max(0, n - top))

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
             Msg("Vince chi stacca l'altro di {0} tocchi,", config.DUEL_TUG_DIFF),
             "oppure chi è avanti quando finisce il tempo.")
    duration = config.DUEL_TUG_TIME
    win_diff = config.DUEL_TUG_DIFF
    extras = 0

    @property
    def extra(self):
        return self.extras > 0

    def tick(self, now):
        """A tempo scaduto in parità: brevi supplementari, dove basta staccarsi di poco."""
        if not self.until and self.acted:
            pull = abs(self.pull())
            if self.extras and pull >= max(1, 4 - self.extras):
                self.end = now
            elif now >= self.end and pull < 1e-9 and self.extras < config.DUEL_TUG_EXTRAS:
                self.extras += 1
                self.end = now + config.DUEL_TUG_EXTRA
        super().tick(now)

    @property
    def winner(self):
        side = self._winner()
        return next((p for p in self.pids if self.team[p] == side), None)


class ColorSequence(Memory):
    """La Memoria dei minigiochi, uno contro uno."""
    extra = False
    id = "duel_simon"
    name = "Sequenza di colori"
    summary = "Ripeti la sequenza, che si allunga ogni volta. Vince chi resiste di più."
    rules = ("Guardate la sequenza di colori sul telefono.",
             "Poi ripetetela tutti e due, toccando i colori nello stesso ordine.",
             "Ogni volta si allunga: chi sbaglia per primo perde. A parità vince il più veloce.")

    @property
    def winner(self):
        if not self.acted or len(self.pids) < 2:
            return None
        a, b = self.pids
        first, second = (*self._score(a), -self.spent[a]), (*self._score(b), -self.spent[b])      # al millesimo
        return None if first == second else a if first > second else b


class Western(DuelGame):
    id = "duel_western"
    name = "Western"
    summary = "Spara solo quando leggi “FUOCO!”. Attenzione alle parole finte."
    rules = ("Guardate il VOSTRO telefono: cadono dei cartelli con una parola.",
             "Toccate lo schermo appena leggete “FUOCO!”. Le altre sono trappole.",
             Msg("Chi spara prima del tempo regala il punto. Vince chi arriva a {0}.", config.WESTERN_WINS))

    def start(self, now):
        self.score = {p: 0 for p in self.pids}
        self.round = 0
        self._next(now)

    def _next(self, now):
        self.round += 1
        self.stage, self.word = "wait", None
        self.go = now + self.rng.uniform(*config.WESTERN_DELAY)
        self.fakes, at = [], now + self.rng.uniform(1.4, 2.0)       # (da, a, parola)
        words = self.rng.sample(config.WESTERN_FAKES, len(config.WESTERN_FAKES))
        while at + 1.2 < self.go and words:
            self.fakes.append((at, at + 0.8, words.pop()))
            at += self.rng.uniform(1.2, 2.0)
        self.times, self.early, self.round_winner = {}, None, None

    def handle(self, pid, data, now):
        if data.get("a") != "press" or data.get("r") != self.round or pid in self.times:
            return
        if self.stage == "wait" or self.stage == "fire" and data.get("early"):
            self.acted.add(pid)
            self.early = pid
            self._show(self.other(pid), now)
        elif self.stage == "fire":
            reaction, elapsed = data.get("ms"), (now - self.go) * 1000
            if type(reaction) not in (int, float) or not (
                    config.REFLEX_MIN_MS <= reaction <= elapsed + 50 and reaction >= elapsed - config.REFLEX_LAG_MS):
                return
            self.acted.add(pid)
            self.times[pid] = round(reaction)
            self.until = min(self.until, now + config.WESTERN_GRACE)
            self.tick(now)

    def _show(self, winner, now):
        self.round_winner = winner
        if winner:
            self.score[winner] += 1
        self.stage, self.until = "show", now + config.WESTERN_REVEAL

    def tick(self, now):
        if self.done:
            return
        if self.stage == "wait":
            self.word = next((w for a, b, w in self.fakes if a <= now < b), None)
            if now >= self.go:
                self.stage, self.word, self.go = "fire", "FUOCO!", now
                self.until = now + config.WESTERN_WINDOW
        elif self.stage == "fire" and (len(self.times) == 2 or now >= self.until):
            best = min(self.times.values(), default=None)
            first = [p for p, t in self.times.items() if t == best]
            self._show(first[0] if len(first) == 1 else None, now)
        elif self.stage == "show" and now >= self.until:
            over = self.round >= config.WESTERN_ROUNDS
            self.extra = over and self._even() and bool(self.acted)
            if max(self.score.values()) >= config.WESTERN_WINS or over and not self.extra or self.round >= config.WESTERN_MAX:
                self.force_end(now)
            else:
                self._next(now)

    _even, force_end = Pong._even, Pong.force_end

    def tv_state(self):
        return {"pids": self.pids, "stage": self.stage, "round": self.round, "score": self.score,
                "wins": config.WESTERN_WINS, "word": self.word, "times": self.times if self.stage == "show" else {},
                "early": self.early, "roundWinner": self.round_winner}

    def phone_state(self, pid):
        return self.tv_state()


class AirHockey(DuelGame):
    """Stesso campo del Pong. Il server simula disco e manopole; gli schermi prevedono solo l'attimo dopo."""
    id = "duel_hockey"
    name = "Mini air hockey"
    summary = "Trascina la manopola nella tua metà e tira il disco nella porta dell'altro."
    rules = ("Guardate il campo sul VOSTRO telefono: la TV può essere in ritardo.",
             "Trascinate la manopola e colpite il disco: più veloce il colpo, più forte il tiro.",
             Msg("Vince chi segna {0} gol. In parità decide il gol d'oro.", config.HOCKEY_GOALS))

    def start(self, now):
        self.end = now + config.HOCKEY_TIME
        self.last = now
        self.score = {p: 0 for p in self.pids}
        length = config.HOCKEY_LENGTH
        self.mallet = {p: [0.25 if i == 0 else length - 0.25, 0.5] for i, p in enumerate(self.pids)}
        self.target = {p: list(m) for p, m in self.mallet.items()}
        self.scorer, self.golden, self.mouth = None, False, config.HOCKEY_GOAL
        self._serve(now, self.rng.randrange(2))

    def _serve(self, now, side):
        """Il disco fermo nella metà di `side`, che tira per primo."""
        self.stage = "play"
        middle = config.HOCKEY_LENGTH / 2
        self.puck = [middle + (0.22 if side else -0.22), 0.5]
        self.speed = [0.0, 0.0]
        self.side, self.side_since = side, now

    def handle(self, pid, data, now):
        x, y = data.get("x"), data.get("y")
        if data.get("a") != "move" or any(type(v) not in (int, float) or not 0 <= v <= config.HOCKEY_LENGTH for v in (x, y)):
            return
        self.acted.add(pid)
        r, middle = config.HOCKEY_MALLET, config.HOCKEY_LENGTH / 2
        low, high = (r, middle - r) if pid == self.pids[0] else (middle + r, config.HOCKEY_LENGTH - r)
        self.target[pid] = [max(low, min(high, x)), max(r, min(1 - r, y))]

    def tick(self, now):
        if self.done:
            return
        dt, self.last = min(0.1, max(0.0, now - self.last)), now
        if self.stage == "goal":
            if now >= self.until:
                if self.golden or self.score[self.scorer] >= config.HOCKEY_GOALS:
                    return self.force_end(now)
                self._serve(now, self.pids.index(self.other(self.scorer)))
            return
        if now >= self.end:
            if len(set(self.score.values())) > 1 or self.golden and not self.acted:
                return self.force_end(now)
            if self.golden:         # nessun gol d'oro: vince chi ha il disco nella metà dell'altro
                return self.finish(self.pids[self.puck[0] < config.HOCKEY_LENGTH / 2])
            self.golden = self.extra = True
            self.end = now + config.HOCKEY_EXTRA
        if self.golden:
            self.mouth = min(0.94, self.mouth + config.HOCKEY_WIDER * dt)
        steps = max(1, math.ceil(dt / 0.006))
        for _ in range(steps):
            self._move(dt / steps)
            if self.stage == "goal":
                self.until = now + config.HOCKEY_PAUSE
                return
        side = int(self.puck[0] > config.HOCKEY_LENGTH / 2)
        if side != self.side:
            self.side, self.side_since = side, now
        elif now - self.side_since > config.HOCKEY_STALL:
            self._serve(now, 1 - side)

    def _move(self, h):
        if h <= 0:
            return
        r, big = config.HOCKEY_PUCK, config.HOCKEY_MALLET
        p, v = self.puck, self.speed
        drag = math.exp(-config.HOCKEY_FRICTION * h)
        for i in (0, 1):
            v[i] *= drag
            p[i] += v[i] * h
        for pid, m in self.mallet.items():
            dx, dy = self.target[pid][0] - m[0], self.target[pid][1] - m[1]
            far = math.hypot(dx, dy)
            k = min(1.0, config.HOCKEY_MALLET_SPEED * h / far) if far else 0.0
            mv = (dx * k / h, dy * k / h)
            m[0] += dx * k
            m[1] += dy * k
            nx, ny = p[0] - m[0], p[1] - m[1]
            gap = math.hypot(nx, ny)
            if gap >= r + big:
                continue
            nx, ny = (nx / gap, ny / gap) if gap > 1e-6 else (1.0 if pid == self.pids[0] else -1.0, 0.0)
            p[0], p[1] = m[0] + nx * (r + big), m[1] + ny * (r + big)
            towards = (v[0] - mv[0]) * nx + (v[1] - mv[1]) * ny
            if towards < 0:
                v[0] -= 1.85 * towards * nx
                v[1] -= 1.85 * towards * ny
        fast = math.hypot(*v)
        if fast > config.HOCKEY_MAX_SPEED:
            v[0] *= config.HOCKEY_MAX_SPEED / fast
            v[1] *= config.HOCKEY_MAX_SPEED / fast
        if not r <= p[1] <= 1 - r:
            p[1] = max(r, min(1 - r, p[1]))
            v[1] = abs(v[1]) * 0.92 * (1 if p[1] < 0.5 else -1)
        length, mouth = config.HOCKEY_LENGTH, abs(p[1] - 0.5) < self.mouth / 2 - r * 0.5
        if mouth:
            if p[0] < -r or p[0] > length + r:
                self.scorer = self.pids[1] if p[0] < 0 else self.pids[0]
                self.score[self.scorer] += 1
                self.stage = "goal"
        elif not r <= p[0] <= length - r:
            p[0] = max(r, min(length - r, p[0]))
            v[0] = abs(v[0]) * 0.92 * (1 if p[0] < length / 2 else -1)

    force_end = Pong.force_end

    def tv_state(self):
        return {"pids": self.pids, "stage": self.stage, "score": self.score, "goals": config.HOCKEY_GOALS, "golden": self.golden,
                "scorer": self.scorer, "deadline": 0 if self.golden else ms(self.end),
                "puck": [*(round(x, 4) for x in (*self.puck, *self.speed)), ms(self.last)],
                "mallet": {p: [round(x, 3) for x in m] for p, m in self.mallet.items()},
                "field": [config.HOCKEY_LENGTH, round(self.mouth, 3), config.HOCKEY_PUCK, config.HOCKEY_MALLET]}

    def phone_state(self, pid):
        return self.tv_state()


class Penalty(DuelGame):
    """Uno tira e l'altro para, poi si scambiano. Scelte segrete: 0 sinistra, 1 centro, 2 destra."""
    id = "duel_penalty"
    name = "Rigori"
    summary = "Scegli in segreto sinistra, centro o destra: uno tira, l'altro para."
    rules = ("Uno tira e l'altro para, poi vi scambiate.",
             "Scegliete in segreto sul telefono: sinistra, centro o destra.",
             Msg("{0} tiri a testa, poi a oltranza.", config.PENALTY_SHOTS))

    def start(self, now):
        self.marks = {p: [] for p in self.pids}      # 1 gol, 0 parato
        self.slow = {p: 0.0 for p in self.pids}      # quanto ci mette a scegliere
        self.shooter = self.rng.randrange(2)
        self._next(now)

    def _next(self, now):
        self.stage, self.since, self.until = "pick", now, now + config.PENALTY_TIME
        self.picks = {}

    def handle(self, pid, data, now):
        side = data.get("v")
        if self.stage == "pick" and pid not in self.picks and type(side) is int and 0 <= side <= 2:
            self.acted.add(pid)
            self.picks[pid] = side
            self.slow[pid] += now - self.since
            self.tick(now)

    def _decided(self):
        """Il vincitore è già sicuro, oppure si è tirato abbastanza."""
        a, b = (self.marks[p] for p in self.pids)
        left_a, left_b = (max(0, config.PENALTY_SHOTS - len(m)) for m in (a, b))
        if left_a or left_b:
            return sum(a) > sum(b) + left_b or sum(b) > sum(a) + left_a
        return len(a) == len(b) and (sum(a) != sum(b) or len(a) >= config.PENALTY_MAX or not self.acted)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "pick" and (len(self.picks) == 2 or now >= self.until):
            for pid in self.pids:                    # chi non sceglie va a caso
                self.slow[pid] += 0 if pid in self.picks else config.PENALTY_TIME
                self.picks.setdefault(pid, self.rng.randrange(3))
            pid = self.pids[self.shooter]
            self.marks[pid].append(int(self.picks[pid] != self.picks[self.other(pid)]))
            self.stage, self.since, self.until = "shot", now, now + config.PENALTY_SHOW
        elif self.stage == "shot" and now >= self.until:
            if self._decided():
                self.force_end(now)
            else:
                self.shooter = 1 - self.shooter
                self.extra = min(len(m) for m in self.marks.values()) >= config.PENALTY_SHOTS
                self._next(now)

    def force_end(self, now):
        a, b = self.pids
        x, y = sum(self.marks[a]), sum(self.marks[b])
        if x == y:                  # dopo tantissimi tiri: vince chi ha scelto più in fretta
            x, y = self.slow[b], self.slow[a]
        self.stage = "over"
        self.finish(None if x == y or not self.acted else a if x > y else b)

    def tv_state(self):
        shot = self.stage == "shot"
        return {"pids": self.pids, "extra": self.extra, "stage": self.stage, "since": ms(self.since), "shooter": self.shooter,
                "marks": self.marks, "picks": self.picks if shot else {}, "chosen": sorted(self.picks),
                "deadline": ms(self.until) if self.stage == "pick" else 0, "winner": self.winner,
                "length": config.PENALTY_TIME * 1000}

    def phone_state(self, pid):
        return {**self.tv_state(), "mine": self.picks.get(pid)}


class Magic(DuelGame):
    """Due raggi che si spingono. Ognuno ha la sua barra: il cursore va avanti e indietro e si calcola
    dall'istante dell'ultimo tocco, così telefono e server lo vedono nello stesso punto."""
    id = "duel_magic"
    name = "Duello di magia"
    summary = "Tocca quando il cursore è sul verde: il tuo raggio spinge più forte."
    rules = ("Sul VOSTRO telefono un cursore va avanti e indietro, sempre più veloce.",
             "Toccate quando è sul verde: il raggio spinge forte. Sul giallo spinge poco, sul rosso perdete terreno.",
             "Vince chi spinge le scintille fino all'avversario.")

    def start(self, now):
        self.lean = 0.0             # da -1 a 1: più è alto, più vince il primo
        self.extras = 0
        self.end, self.until, self.leader = now + config.MAGIC_TIME, 0, None
        self.bars = {p: {"n": 0, "p": self.rng.uniform(0, 2), "at": now, "zone": self._zone(0), "v": 0}
                     for p in self.pids}

    def _zone(self, n):
        width = max(0.11, 0.2 - n * 0.006)
        a = self.rng.uniform(0.08, 0.92 - width)
        return [round(a, 3), round(a + width, 3)]

    @staticmethod
    def speed(n):
        return config.MAGIC_SPEED + n * config.MAGIC_FASTER

    def handle(self, pid, data, now):
        """`t`: quando il dito ha toccato; `n`: quale barra vedeva."""
        t, bar = data.get("t"), self.bars[pid]
        if data.get("a") != "cast" or self.until or type(t) not in (int, float) or t != t or data.get("n") != bar["n"]:
            return
        when = max(now - config.MAGIC_LAG, min(now, t / 1000))
        if when < bar["at"] + (config.MAGIC_GAP if bar["n"] else 0):
            return
        self.acted.add(pid)
        phase = (bar["p"] + (when - bar["at"]) * self.speed(bar["n"])) % 2
        cursor, (a, b), margin = phase if phase < 1 else 2 - phase, bar["zone"], config.MAGIC_MARGIN
        v = 2 if a <= cursor <= b else 1 if a - margin <= cursor <= b + margin else 0
        n = bar["n"] + 1
        self.bars[pid] = {"n": n, "p": round(phase, 4), "at": when, "zone": self._zone(n) if v else bar["zone"], "v": v}
        push = config.MAGIC_PUSH[v] * (1 if pid == self.pids[0] else -1)
        self.lean = round(max(-1.0, min(1.0, self.lean + push)), 3)
        if abs(self.lean) >= 1 or self.extra and abs(self.lean) >= config.MAGIC_EVEN:
            self._over(now)

    def _over(self, now):
        self.leader = None if abs(self.lean) < config.MAGIC_EVEN else self.pids[0] if self.lean > 0 else self.pids[1]
        self.until = now + config.MAGIC_SHOW

    def tick(self, now):
        if self.done:
            return
        if not self.until:
            if now >= self.end:
                if self.acted and abs(self.lean) < config.MAGIC_EVEN and self.extras < 6:
                    self.extra, self.extras, self.end = True, self.extras + 1, now + config.MAGIC_EXTRA
                else:
                    self._over(now)
        elif now >= self.until:
            self.finish(self.leader)

    def force_end(self, now):
        if not self.until:
            self._over(now)
        self.finish(self.leader)

    def tv_state(self):
        return {"pids": self.pids, "extra": self.extra, "lean": self.lean, "over": bool(self.until), "leader": self.leader,
                "deadline": ms(self.end), "length": config.MAGIC_TIME * 1000}

    def phone_state(self, pid):
        bar = self.bars.get(pid)
        return {**self.tv_state(), "bar": bar and {**bar, "at": ms(bar["at"]), "speed": self.speed(bar["n"])}}


DUELS = {cls.id: cls for cls in (Pong, AirHockey, Western, Fencing, ColorSequence, TugDuel, TurnMemory, Penalty, Magic)}
