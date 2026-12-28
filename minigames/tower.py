import config
from minigames.base import Minigame, group_by, ms
from msg import Msg


def sway(count, age):
    """Dove si trova il piano nuovo dopo `age` secondi, con `count` piani sotto. Uguale in tower.js."""
    speed = config.TOWER_SPEED + min(count, 22) * config.TOWER_FASTER
    k = (max(0.0, age) * speed + (0 if count % 2 else 2)) % 4
    return (k - 1 if k < 2 else 3 - k) * config.TOWER_SWING


class Tower(Minigame):
    id = "tower"
    name = "La torre"
    summary = "Tocca per far cadere il piano sulla torre: quello che sporge si taglia."
    rules = ("Il piano nuovo scorre avanti e indietro: tocca il telefono per farlo cadere.",
             "Quello che sporge si taglia. Se lo manchi del tutto, la tua torre finisce lì.",
             Msg("Vince la torre più alta dopo {0} secondi.", config.TOWER_TIME))

    def start(self, now):
        self.begin = now + config.TOWER_INTRO
        self.end, self.until = self.begin + config.TOWER_TIME, 0.0
        self.towers = {p: {"b": [[0.0, 1.0]], "at": self.begin, "dead": 0, "cut": None, "good": 0, "row": 0} for p in self.pids}

    def handle(self, pid, data, now):
        """`t`: quando il dito ha toccato, secondo l'orologio del server; così la rete non sposta il piano."""
        t, tower = data.get("t"), self.towers[pid]
        if data.get("a") != "drop" or self.until or tower["dead"] or type(t) not in (int, float) \
                or data.get("n") != len(tower["b"]) or t != t:
            return
        when = max(now - config.TOWER_LAG, min(now, t / 1000))
        if when < tower["at"] + 0.05 or when > self.end:
            return
        self.acted.add(pid)
        blocks = tower["b"]
        n, (px, width) = len(blocks), blocks[-1]
        x = sway(n, when - tower["at"])
        left, right = max(x, px) - width / 2, min(x, px) + width / 2
        side = 1 if x > px else -1
        tower["at"] = when + 0.18
        if right - left <= 0.03:
            tower["dead"], tower["cut"] = ms(when), [round(x, 3), round(width, 3), n, side, ms(when)]
        elif abs(x - px) < config.TOWER_PERFECT:
            tower["row"] += 1
            tower["good"] = ms(when)
            blocks.append([px, min(1.0, round(width + (0.05 if tower["row"] > 2 else 0), 3))])
        else:
            tower["row"], cut = 0, width - (right - left)
            blocks.append([round((left + right) / 2, 3), round(right - left, 3)])
            tower["cut"] = [round((right if side > 0 else left) + side * cut / 2, 3), round(cut, 3), n, side, ms(when)]

    def tick(self, now):
        if self.done:
            return
        if self.until:
            self.done = now >= self.until
        elif now >= self.end + config.TOWER_LAG or all(self.towers[p]["dead"] for p in self.pids):
            self.until = now + config.TOWER_SHOW

    def floors(self, pid):
        return len(self.towers[pid]["b"]) - 1

    def ranking(self):
        return group_by(self.pids, self.floors)

    def score_text(self, pid):
        n = self.floors(pid)
        return Msg("{0} piano" if n == 1 else "{0} piani", n)

    def _state(self, pids):
        return {"pids": self.pids, "begin": ms(self.begin), "deadline": 0 if self.until else ms(self.end), "over": bool(self.until),
                "swing": [config.TOWER_SPEED, config.TOWER_FASTER, config.TOWER_SWING],
                "best": max(self.floors(p) for p in self.pids),
                "towers": {p: {**{k: v for k, v in self.towers[p].items() if k != "row"}, "at": ms(self.towers[p]["at"])} for p in pids}}

    def tv_state(self):
        return self._state(self.pids)

    def phone_state(self, pid):
        return self._state([pid])
