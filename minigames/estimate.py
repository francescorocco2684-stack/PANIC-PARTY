import config
from minigames.base import Minigame, group_by, ms
from minigames.data.estimates_it import QUESTIONS
from msg import Msg


class Estimate(Minigame):
    id = "estimate"
    name = "A occhio e croce"
    summary = "Quanto è alta la Torre Eiffel? Vince chi si avvicina di più."
    rules = (Msg("Ci sono {0} domande, una alla volta: la risposta è un numero.", config.ESTIMATE_QUESTIONS),
             "Scrivete la vostra stima sul telefono.",
             "Non serve indovinare: vince chi ci va più vicino.")

    used = set()

    def start(self, now):
        fresh = [i for i in range(len(QUESTIONS)) if i not in Estimate.used]
        if len(fresh) < config.ESTIMATE_QUESTIONS:
            Estimate.used.clear()
            fresh = list(range(len(QUESTIONS)))
        picks = self.rng.sample(fresh, config.ESTIMATE_QUESTIONS)
        Estimate.used.update(picks)
        self.questions = [QUESTIONS[i] for i in picks]
        self.error = {p: 0.0 for p in self.pids}
        self.index = -1
        self._next(now)

    def _next(self, now):
        self.index += 1
        self.stage = "ask"
        self.until = now + config.ESTIMATE_TIME
        self.guesses = {}

    def handle(self, pid, data, now):
        value = data.get("v")
        if self.stage != "ask" or data.get("a") != "guess" or data.get("q") != self.index \
                or pid in self.guesses or type(value) is not int \
                or not 0 <= value <= 9_999_999:
            return
        self.acted.add(pid)
        self.guesses[pid] = value
        self.tick(now)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "ask":
            waiting = self.waiting_for(self.pids)
            if now >= self.until or (waiting and all(p in self.guesses for p in waiting)):
                answer = self.questions[self.index][2]
                for pid in self.pids:
                    guess = self.guesses.get(pid)
                    self.error[pid] += 1.0 if guess is None else min(1.0, abs(guess - answer) / answer)
                self.stage, self.until = "reveal", now + config.ESTIMATE_REVEAL
        elif now >= self.until:
            if self.index + 1 >= len(self.questions):
                self.done = True
            else:
                self._next(now)

    def ranking(self):
        return group_by(self.pids, lambda p: -round(self.error[p], 4))

    def score_text(self, pid):
        return Msg("scarto medio {0}%", round(100 * self.error[pid] / max(1, self.index + 1)))

    def _state(self):
        icon, text, answer, unit = self.questions[self.index]
        return {"stage": self.stage, "q": self.index, "total": len(self.questions), "icon": icon,
                "text": text, "unit": unit,
                "answer": answer if self.stage == "reveal" else None,
                "deadline": ms(self.until) if self.stage == "ask" else 0}

    def tv_state(self):
        state = self._state()
        state.update(pids=self.pids, answered=sorted(self.guesses),
                     guesses=self.guesses if self.stage == "reveal" else {})
        return state

    def phone_state(self, pid):
        state = self._state()
        state["mine"] = self.guesses.get(pid)
        return state
