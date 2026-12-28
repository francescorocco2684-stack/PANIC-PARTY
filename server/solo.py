"""La partita «Solo minigiochi»: pre-lobby, minigioco, punti, classifica generale, podio.

Riusa pre-lobby e minigioco di Match; il tabellone qui non esiste.
"""
import config
from game.solo import Solo
from minigames import Bag
from minigames.base import ms
from server.match import Match
from server.settings import active_minigames, eligible
from msg import wire


class SoloMatch(Match):
    def __init__(self, room, settings):
        self.room = room
        self.rng = room.rng
        self.settings = settings
        self.each = settings["target"] == config.SOLO_EACH
        count = len(eligible(settings, len(room.players))) if self.each else settings["target"]
        self.game = Solo(list(room.players), count)
        self.bag = Bag(room.rng, room.minigame_order, active_minigames(settings))
        self.mg_class = self.mg = self.duel = None
        self.mg_started = 0.0
        self.results = None
        self.results_until = self.deadline = 0.0
        for conn in room.conns:
            self.send_static(conn)
        self._enter_prelobby()

    def send_static(self, conn):
        if conn.role:
            conn.send({"t": "static", "theme": self.settings["theme"]})
            if conn.role == "tv" and self.mg:
                for message in self.mg.tv_snapshot():
                    conn.send({"t": "mg", **message})

    def receive(self, conn, msg):
        pid, kind = conn.pid, msg.get("t")
        if conn.role != "phone" or pid not in self.game.players:
            return
        if kind == "ready" and self.phase == "prelobby":
            self.ready.add(pid)
            self._check_ready()
        elif kind == "mg" and self.phase == "minigame":
            self.mg.on_input(pid, msg.get("d"), self.now())

    def remove_player(self, pid):
        if pid not in self.game.players or self.phase == "end":
            return
        now = self.now()
        del self.game.players[pid]
        self.ready.discard(pid)
        if self.mg:
            self.mg.remove_player(pid, now)
        if self.results:
            self.results["rows"] = [r for r in self.results["rows"] if r["pid"] != pid]
        if len(self.game.players) < config.MIN_PLAYERS:
            self._end()
        else:
            playing = self.phase == "minigame" or \
                self.phase == "prelobby" and self.mg_class.min_players <= len(self.game.players)
            if self.each:                   # chi non si può più fare non si aspetta, e niente doppioni
                self.game.count = self.game.played + playing + len(self._left())
            if self.phase == "prelobby":
                if playing:
                    self._check_ready()
                elif self.each and not self._left():
                    self._end()
                else:
                    self._enter_prelobby()

    def _enter_prelobby(self):
        if self.each and not self.bag.order:            # quanti ne restano, con le persone e le lingue di adesso
            players, mixed = len(self.game.players), self.mixed()
            if self.game.played:
                self.game.count = self.game.played + len(self._left())
            else:
                self.bag.widen(players, mixed)
                self.game.count = sum(self.bag.fits(i, players, mixed) for i in self.bag.registry)
        super()._enter_prelobby()

    def _left(self):
        """Con «Uno per tipo»: quelli non ancora usciti che si possono ancora fare."""
        if self.bag.order:                  # ordine fisso delle prove
            return self.bag.order
        players, mixed = len(self.game.players), self.mixed()
        return [i for i in self.bag.left if i in self.bag.registry and self.bag.fits(i, players, mixed)]

    def skip(self):
        """"Vai avanti" dell'host."""
        if self.phase == "results":
            self._enter_table()
        elif self.phase == "table":
            self._next()
        elif self.phase != "end":
            super().skip()

    def skip_turn(self, pid):
        pass                                        # qui non ci sono turni

    def _finish_minigame(self):
        mg = self.mg
        self.game.award(mg.result())
        rows = [{"pid": p, "rank": rank, "points": points, "score": mg.score_text(p)}
                for p, (rank, points) in self.game.gained.items()]
        rows += [{"pid": p, "rank": None, "points": 0, "score": mg.score_text(p)}
                 for p in self.game.players if p not in self.game.gained]
        self.results = {"name": mg.name, "rows": rows}
        self.mg = None
        self.phase = "results"
        self.results_until = self.now() + config.SOLO_RESULTS_TIME

    def _enter_table(self):
        self.phase = "table"
        self.results = None
        self.deadline = self.now() + config.SOLO_TABLE_TIME

    def _next(self):
        if self.game.over() or self.each and not self._left():
            self._end()
        else:
            self._enter_prelobby()

    def _end(self):
        self.phase = "end"
        self.mg = self.results = None

    def tick(self):
        if self.phase == "results":
            if self.now() >= self.results_until:
                self._enter_table()
        elif self.phase == "table":
            if self.now() >= self.deadline:
                self._next()
        else:
            super().tick()                          # pre-lobby e minigioco, come sul tabellone

    def view(self, conn):
        game = self.game
        view = {"phase": self.phase, "solo": {"k": game.played + (self.phase in ("prelobby", "minigame")), "n": game.count},
                "players": [p for p in self.room.public_players() if p["id"] in game.players]}
        if self.phase in ("prelobby", "minigame"):
            self._mg_view(view, conn, conn.role == "phone" and conn.pid in game.players)
        elif self.phase == "results":
            view["results"] = {**self.results, "rows": [{**r, "score": wire(r["score"])} for r in self.results["rows"]]}
        else:
            view["standings"] = game.standings()
            if self.phase == "end":
                view["winners"] = game.winners()
        return view
