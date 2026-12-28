import config
from minigames.base import Minigame, group_by, ms
from minigames.data.photo_it import QUESTIONS
from msg import Msg


class Photo(Minigame):
    id = "photo"
    name = "La foto di gruppo"
    summary = "Vota chi del gruppo è il più adatto alla domanda, e cerca di votare come gli altri."
    rules = ("La TV fa una domanda su di voi: votate in segreto uno del gruppo, anche voi stessi.",
             "Chi vota come la maggioranza prende 2 punti.",
             "Chi finisce al centro della foto prende 1 punto.")
    min_players = 4

    def start(self, now):
        self.points = {p: 0 for p in self.pids}
        self.asked = self.rng.sample(QUESTIONS, config.PHOTO_QUESTIONS)
        self.round = 0
        self._next(now)

    def _next(self, now):
        self.round += 1
        self.votes, self.stars = {}, []
        self.stage, self.until = "vote", now + config.PHOTO_TIME

    def handle(self, pid, data, now):
        target = data.get("pid")
        if self.stage == "vote" and data.get("a") == "vote" and pid not in self.votes and type(target) is int and target in self.pids:
            self.acted.add(pid)
            self.votes[pid] = target
            self.tick(now)

    def tick(self, now):
        if self.done:
            return
        if self.stage == "vote":
            waiting = self.waiting_for(self.pids)
            if now >= self.until or (waiting and all(p in self.votes for p in waiting)):
                votes = list(self.votes.values())
                most = max(map(votes.count, votes), default=0)
                self.stars = [p for p in self.pids if most and votes.count(p) == most]
                for pid in self.pids:
                    self.points[pid] += self.gain(pid)
                self.stage, self.until, self.shown = "show", now + config.PHOTO_REVEAL, now
        elif now >= self.until:
            if self.round >= config.PHOTO_QUESTIONS:
                self.done = True
            else:
                self._next(now)

    def gain(self, pid):
        return 2 * (self.votes.get(pid) in self.stars) + (pid in self.stars)

    def remove_player(self, pid, now):
        super().remove_player(pid, now)
        self.votes = {p: t for p, t in self.votes.items() if pid not in (p, t)}
        self.stars = [p for p in self.stars if p != pid]

    def ranking(self):
        return group_by(self.pids, lambda p: self.points[p])

    def score_text(self, pid):
        n = self.points[pid]
        return Msg("{0} punto" if n == 1 else "{0} punti", n)

    def tv_state(self):
        show = self.stage == "show"
        return {"pids": self.pids, "stage": self.stage, "round": self.round, "rounds": config.PHOTO_QUESTIONS,
                "question": self.asked[self.round - 1], "deadline": 0 if show else ms(self.until), "at": ms(self.shown) if show else 0,
                "voted": sorted(self.votes), "votes": self.votes if show else {}, "stars": self.stars,
                "points": self.points if show else {}}

    def phone_state(self, pid):
        return {**self.tv_state(), "mine": self.votes.get(pid), "gain": self.gain(pid) if self.stage == "show" else 0}
