import config
from minigames.base import Minigame, group_by, ms
from msg import Msg

# Inno alla gioia (Beethoven): nota e durata in battiti
FREQ = {"c": 262, "d": 294, "e": 330, "f": 349, "g": 392}
LANE = {"c": 0, "d": 0, "e": 1, "f": 2, "g": 2}
BEAT = 0.5
TUNE = ("e1 e1 f1 g1 g1 f1 e1 d1 c1 c1 d1 e1 e1.5 d.5 d2 "
        "e1 e1 f1 g1 g1 f1 e1 d1 c1 c1 d1 e1 d1.5 c.5 c2")


def score():
    song, at = [], 0.0
    for word in TUNE.split():
        beats = float(word[1:]) * BEAT
        song.append({"at": at, "lane": LANE[word[0]], "f": FREQ[word[0]], "len": beats})
        at += beats
    return song, at


class Orchestra(Minigame):
    id = "orchestra"
    name = "L'orchestra"
    summary = "Tocca la colonna giusta quando la nota arriva sulla linea bianca."
    rules = ("Le note scendono sul VOSTRO telefono: toccate la colonna quando arrivano sulla linea bianca.",
             "La melodia esce dal telefono: suona forte se prendete la nota, piano se la mancate.",
             "2 punti se siete perfetti, 1 se ci siete quasi. Se sbagliate colonna la nota è persa.")

    def start(self, now):
        self.song, self.length = score()
        self.begin = now + config.ORCHESTRA_LEAD
        self.end = self.begin + self.length + config.ORCHESTRA_LAG
        self.hits = {p: {} for p in self.pids}       # pid -> {nota: 2 | 1 | 0}
        self.lane = {p: 0 for p in self.pids}
        self.until = 0

    def _points(self, pid):
        return sum(self.hits[pid].values())

    def handle(self, pid, data, now):
        """`t`: quando il dito ha toccato, secondo l'orologio del server."""
        lane, t = data.get("lane"), data.get("t")
        if data.get("a") != "tap" or self.until or type(lane) is not int or not 0 <= lane <= 2 \
                or type(t) not in (int, float) or t != t:
            return
        at, hits = max(now - config.ORCHESTRA_LAG, min(now, t / 1000)) - self.begin, self.hits[pid]
        near = [(n["lane"] != lane, abs(n["at"] - at), i) for i, n in enumerate(self.song)
                if i not in hits and abs(n["at"] - at) < config.ORCHESTRA_WINDOW]
        if not near:
            return
        self.acted.add(pid)
        wrong, gap, i = min(near)          # prima le note della colonna toccata
        hits[i] = 0 if wrong else 2 if gap < config.ORCHESTRA_PERFECT else 1
        if hits[i]:
            self.lane[pid] = lane

    def tick(self, now):
        if self.done:
            return
        if not self.until:
            if now >= self.end:
                self.until = now + config.ORCHESTRA_SHOW
        elif now >= self.until:
            self.done = True

    def ranking(self):
        return group_by(self.pids, self._points)

    def score_text(self, pid):
        n = self._points(pid)
        return Msg("{0} punto" if n == 1 else "{0} punti", n)

    def _common(self):
        over = bool(self.until)
        return {"begin": ms(self.begin), "length": self.length, "over": over,
                "best": self.ranking()[0] if over and self.pids else []}

    def tv_state(self):
        return {**self._common(), "pids": self.pids, "pts": {p: self._points(p) for p in self.pids},
                "lane": self.lane, "n": {p: sum(v > 0 for v in self.hits[p].values()) for p in self.pids}}

    def phone_state(self, pid):
        return {**self._common(), "song": self.song, "hits": self.hits.get(pid, {}), "pts": self._points(pid),
                "window": [config.ORCHESTRA_WINDOW, config.ORCHESTRA_PERFECT]}
