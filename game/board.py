"""Tabellone: grafo orientato caricato da un file in maps/.

Per ingrandire la mappa o aggiungerne una basta un file JSON con le caselle
(id progressivi da 0, coordinate, tipo, caselle successive).
"""
import json
from collections import deque
from pathlib import Path

import config
from game.themes import THEMES

MAPS = Path(__file__).resolve().parent.parent / "maps"
TYPES = ("empty", "coins", "damage", "item", "heal", "event", "duel") + tuple(t["square"] for t in THEMES.values()) \
    + tuple(t["extra"]["square"] for t in THEMES.values() if "extra" in t)


def available():
    """Le mappe della cartella maps/, dalla più piccola: [{id, name, size, squares}]."""
    found = []
    for path in MAPS.glob("*.json"):
        data = json.loads(path.read_text(encoding="utf-8"))
        found.append({"id": path.stem, "name": data.get("name", path.stem),
                      "size": len(data["squares"]), "special": data.get("special", []), "extra": data.get("extra", []),
                      # per la miniatura nella scelta della mappa
                      "squares": [{k: s[k] for k in ("id", "x", "y", "type", "next")} for s in data["squares"]]})
    return sorted(found, key=lambda m: (m["size"], m["id"]))


class Board:
    def __init__(self, points, edges, types=None, start=0, name=""):
        types = types or {}
        self.name = name
        self.start = start
        self.points = list(points)
        self.next = {i: list(edges[i]) for i in range(len(points))}
        self.prev = {i: [] for i in range(len(points))}
        for src, dests in self.next.items():
            if not dests:
                raise ValueError(f"La casella {src} è un vicolo cieco.")
            for dst in dests:
                self.prev[dst].append(src)
        dead = [i for i, sources in self.prev.items() if not sources]
        if dead:
            raise ValueError(f"Caselle irraggiungibili: {dead}")
        self.types = {i: types.get(i, "empty") for i in range(len(points))}
        unknown = set(self.types.values()) - set(TYPES)
        if unknown:
            raise ValueError(f"Tipi di casella sconosciuti: {unknown}")

    @classmethod
    def load(cls, name=None, theme=None):
        """La mappa `name`; con un'ambientazione, le caselle `special` diventano la sua casella speciale."""
        data = json.loads((MAPS / f"{name or config.MAP}.json").read_text(encoding="utf-8"))
        squares = sorted(data["squares"], key=lambda s: s["id"])
        if [s["id"] for s in squares] != list(range(len(squares))):
            raise ValueError("Gli id delle caselle devono essere 0, 1, 2…")
        types = {s["id"]: s["type"] for s in squares}
        if theme:
            types.update({i: THEMES[theme]["square"] for i in data.get("special", [])})
            if "extra" in THEMES[theme]:
                types.update({i: THEMES[theme]["extra"]["square"] for i in data.get("extra", [])})
        return cls([(s["x"], s["y"]) for s in squares], {s["id"]: s["next"] for s in squares},
                   types, data.get("start", 0), data.get("name", ""))

    def __len__(self):
        return len(self.points)

    def distance(self, a, b):
        """Distanza in caselle senza tener conto del verso di marcia."""
        seen, queue = {a: 0}, deque([a])
        while queue:
            node = queue.popleft()
            if node == b:
                return seen[node]
            for other in self.next[node] + self.prev[node]:
                if other not in seen:
                    seen[other] = seen[node] + 1
                    queue.append(other)
        return len(self)

    def to_dict(self):
        return [{"id": i, "x": x, "y": y, "type": self.types[i], "next": self.next[i]}
                for i, (x, y) in enumerate(self.points)]
