"""Regole della modalità «Solo minigiochi»: niente tabellone, solo punti."""
import config


def places(scores):
    """pid -> posizione: a pari punti stessa posizione, la successiva si salta."""
    return {p: 1 + sum(other > score for other in scores.values()) for p, score in scores.items()}


class Solo:
    def __init__(self, pids, count):
        self.players = dict.fromkeys(pids, 0)       # pid -> punti totali
        self.count, self.played = count, 0
        self.gained = {}                            # pid -> (posizione, punti) dell'ultimo minigioco
        self.before = None                          # classifica prima dell'ultimo minigioco

    def table(self):
        """I giocatori dal primo all'ultimo; a pari punti in ordine di ingresso."""
        return sorted(self.players, key=lambda p: -self.players[p])

    def award(self, groups):
        """Dà i punti per la classifica di un minigioco (gruppi di pari merito, dal migliore)."""
        self.before = (self.table(), places(self.players)) if self.played else None
        self.played += 1
        self.gained, rank = {}, 1
        for group in groups:
            group = [p for p in group if p in self.players]
            for pid in group:
                points = config.SOLO_POINTS[rank - 1] if rank <= len(config.SOLO_POINTS) else 1
                self.gained[pid] = (rank, points)
                self.players[pid] += points
            rank += len(group)

    def standings(self):
        now = places(self.players)
        order, was = self.before or ([], {})
        return [{"pid": p, "total": self.players[p], "place": now[p],
                 "from": order.index(p) if p in order else i, "move": was.get(p, now[p]) - now[p]}
                for i, p in enumerate(self.table())]

    def winners(self):
        return [p for p, place in places(self.players).items() if place == 1]

    def over(self):
        return self.played >= self.count or len(self.players) < config.MIN_PLAYERS
