import config
from minigames.base import Minigame, group_by, ms
from minigames.data.impostor import PAIRS
from minigames.text import clean, normalize
from msg import Msg, pick


class Impostor(Minigame):
    id = "impostor"
    name = "L'impostore"
    summary = "Scrivi un indizio sulla tua parola, poi scova chi ne ha una diversa."
    rules = ("Avete tutti la stessa parola, tranne uno che ne ha una simile. Nessuno sa di essere l'impostore!",
             "Scrivete un indizio breve sulla vostra parola, senza essere troppo chiari.",
             "Poi votate chi ha la parola diversa: 2 punti a chi lo trova.",
             "Se l'impostore non viene preso, prende 3 punti.")
    min_players = 3
    one_lang = True
    used = set()

    def start(self, now):
        fresh = [i for i in range(len(PAIRS)) if i not in Impostor.used]
        if not fresh:
            Impostor.used.clear()
            fresh = list(range(len(PAIRS)))
        chosen = self.rng.choice(fresh)
        Impostor.used.add(chosen)
        self.lang = self.lang_of(self.pids[0])        # la lingua di partenza, fino alla fine
        self.words = pick(PAIRS[chosen], self.lang)
        self.rng.shuffle(self.words)
        self.odd = self.rng.choice(self.pids)
        self.points = {p: 0 for p in self.pids}
        self.clues, self.votes, self.rejected = {}, {}, {}
        self.caught = False
        self._stage("write", now, config.IMPOSTOR_WRITE)

    def _stage(self, stage, now, seconds):
        self.stage, self.since, self.until = stage, now, now + seconds

    def _word(self, pid):
        return self.words[1] if pid == self.odd else self.words[0]

    def handle(self, pid, data, now):
        action = data.get("a")
        if action == "clue" and self.stage == "write" and pid not in self.clues:
            text = clean(data.get("text"), config.IMPOSTOR_CLUE).replace("’", "'")
            if not normalize(text, self.lang):
                return
            if normalize(self._word(pid), self.lang) in normalize(text, self.lang):
                self.rejected[pid] = self.rejected.get(pid, 0) + 1
                return
            self.clues[pid] = text
        elif action == "vote" and self.stage == "vote" and pid not in self.votes:
            target = data.get("pid")
            if type(target) is not int or target not in self.pids or target == pid:
                return
            self.votes[pid] = target
        else:
            return
        self.acted.add(pid)
        self.tick(now)

    def _verdict(self, now):
        got = {p: list(self.votes.values()).count(p) for p in self.pids}
        self.caught = got[self.odd] > 0 and all(v < got[self.odd] for p, v in got.items() if p != self.odd)
        for pid, target in self.votes.items():
            if target == self.odd:
                self.points[pid] += 2
        if not self.caught:
            self.points[self.odd] += 3
        self._stage("show", now, config.IMPOSTOR_SHOW)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "show":
            self.done = now >= self.until
            return
        given, waiting = self.clues if self.stage == "write" else self.votes, self.waiting_for(self.pids)
        if now >= self.until or (waiting and all(p in given for p in waiting)):
            if self.stage == "write":
                self._stage("vote", now, config.IMPOSTOR_VOTE)
            else:
                self._verdict(now)

    def remove_player(self, pid, now):
        super().remove_player(pid, now)
        self.clues.pop(pid, None)
        self.votes.pop(pid, None)
        self.votes = {p: t for p, t in self.votes.items() if t != pid}
        if pid == self.odd:
            self.done = True

    def ranking(self):
        return group_by(self.pids, lambda p: self.points[p])

    def score_text(self, pid):
        return Msg("{0} punti", self.points[pid])

    def tv_state(self):
        write, show = self.stage == "write", self.stage == "show"
        out = {"pids": self.pids, "stage": self.stage, "since": ms(self.since), "deadline": 0 if show else ms(self.until),
               "length": ms(self.until - self.since), "done": sorted(self.clues), "clues": {} if write else self.clues,
               "voted": sorted(self.votes)}
        if show:
            out.update(odd=self.odd, caught=self.caught, words=self.words, votes=self.votes)
        return out

    def phone_state(self, pid):
        return {**self.tv_state(), "word": self._word(pid), "clue": self.clues.get(pid),
                "mine": self.votes.get(pid), "rejected": self.rejected.get(pid, 0)}
