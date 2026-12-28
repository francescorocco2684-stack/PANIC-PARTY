"""Svolgimento della partita: turni, pre-lobby, minigioco, premi e fine.

Il motore (game/) decide le regole, i minigiochi (minigames/) il loro gioco;
qui ci sono i tempi, le attese e quello che ogni schermo può vedere.
"""
import config
from game.board import Board
from game.engine import Game, GameError
from game.items import ITEMS
from game.themes import legend
from minigames import Bag
from minigames.base import TapLimiter, ms
from minigames.duels import DUELS
from server.settings import active_minigames
from msg import wire

# pause (in secondi) che il server concede alle animazioni della TV
NOTABLE = {"item", "trap", "trophy", "teleport", "event", "frozen",
           "blocked", "found", "duel_won", "duel_draw", "chest", "cannon", "glitch",
           "treasure", "door", "blackhole", "eruption", "magnet", "skipped", "gate", "barred"}
# eventi mostrati anche sul telefono di chi li subisce, nel momento in cui passano in TV
TIMED = {"death", "glitch", "freeze", "frozen", "boom", "sand", "trap", "magnet", "potion", "cursed",
         "event", "blocked", "teleport", "private", "treasure", "door", "slide", "eruption", "blackhole",
         "trophy", "coins", "damage", "heal", "gate", "barred"}
# il colpo arriva un po' prima che finisca l'animazione della TV: (evento, anticipo)
EARLY = {"boom": config.BOMB_TIME * 0.34, "sand": config.EVENT_PAUSE * 0.25}
PARRY = {"bomb": "boom", "cannon": "sand"}
DICE_TIME = 1.3


class Match:
    def __init__(self, room, settings):
        self.room = room
        self.rng = room.rng
        self.settings = settings
        self.game = Game(list(room.players), settings["mode"], settings["target"], rng=room.rng,
                         board=Board.load(settings["map"], settings["theme"]),
                         max_hp=settings["maxHp"], start_coins=settings["startCoins"],
                         chest_cost=settings["chestCost"], chests=settings["chests"], items=settings["items"])
        self.bag = Bag(room.rng, room.minigame_order, active_minigames(settings))
        self.phase = "turn"         # turn | prelobby | minigame | results | end
        self.busy_until = 0.0
        self.deadline = 0.0
        self.revenge = None         # la rivincita di chi è appena finito a 0 HP
        self.revenge_count = 0
        self.duel = None            # il gioco del duello in corso
        self.duel_stage = "ready"   # ready | play | done
        self.duel_ready = set()
        self.duel_until = self.duel_countdown = self.duel_started = 0.0
        self.duel_begun = False
        self.duel_count = 0
        self.bets = {}              # pid -> (su chi, monete): solo chi guarda
        self.duel_left = []         # duelli non ancora usciti
        self.mg_class = self.mg = None
        self.mg_started = 0.0
        self.ready = set()
        self.ready_deadline = self.countdown = 0.0
        self.results = None
        self.results_until = 0.0
        self.held_events = []
        self.turn_key = None
        for conn in room.conns:
            self.send_static(conn)
        self._after(config.ROUND_INTRO)

    @property
    def over(self):
        return self.phase == "end"

    def now(self):
        return self.room.clock()

    def connected(self, pid):
        player = self.room.players.get(pid)
        return bool(player and player.connected)

    # ----------------------------------------------------------------- uscite
    def send_static(self, conn):
        if conn.role:
            items = {k: {**v, "desc": wire(v["desc"])} for k, v in ITEMS.items()}
            squares = [{**s, "desc": wire(s["desc"])} for s in legend(self.settings["theme"])]
            conn.send({"t": "static", "board": self.game.board.to_dict(), "items": items,
                       "maxHp": self.game.max_hp, "theme": self.settings["theme"],
                       "legend": squares, "slideTime": config.SLIDE_TIME,
                       "gameOverTime": config.GAME_OVER_TIME,
                       "stepTime": config.STEP_TIME, "bombTime": config.BOMB_TIME,
                       "dieTime": DICE_TIME})
            if conn.role == "tv" and self.mg:
                for message in self.mg.tv_snapshot():
                    conn.send({"t": "mg", **message})

    def _send_events(self, events, start):
        """`start`: quando la TV comincia ad animarli."""
        if not events:
            return
        for event in events:
            if event["k"] in TIMED:
                # lo scudo sul telefono para mentre il colpo arriva in TV
                kind = PARRY.get(event.get("cause")) if event["k"] == "blocked" else event["k"]
                event["at"] = ms(start - EARLY.get(kind, 0))
            start += self._animation([event])
        public = [e for e in events if e["k"] != "private"]
        for conn in self.room.conns:
            if not conn.role:
                continue
            mine = [dict(e, text=wire(e["text"])) if "text" in e else e for e in events if e["k"] == "private" and e["to"] == conn.pid
                    and conn.role == "phone"]
            if public or mine:
                conn.send({"t": "events", "list": public + mine})

    def _animation(self, events):
        total = 0.0
        for e in events:
            if e["k"] == "move":
                total += (len(e["path"]) - 1) * config.STEP_TIME + 0.2
            elif e["k"] == "slide":
                total += (len(e["path"]) - 1) * config.SLIDE_TIME + 0.7
            elif e["k"] == "dice":
                total += DICE_TIME
            elif e["k"] == "bomb":
                total += config.BOMB_TIME
            elif e["k"] == "death":
                total += config.GAME_OVER_TIME
            elif e["k"] in NOTABLE:
                total += config.EVENT_PAUSE
            elif e["k"] == "turn":
                total += config.TURN_PAUSE
        return total

    def _after(self, extra=0.0):
        """Dopo ogni azione sul motore: eventi, animazioni e nuove scadenze."""
        events = self.game.drain()
        for e in events:            # nella finestra del server: per poter ricontrollare i tiri
            if e["k"] == "dice":
                who = self.room.players[e["pid"]]
                print(f"  Dado: {who.name} ({who.animal}) {e['values']} bonus {e['bonus']} oggetto {e.get('item') or '-'}", flush=True)
        if self.revenge:                # si vedranno alla fine della rivincita
            self.revenge["later"] += events
        else:
            self._play(events, max(self.now(), self.busy_until), extra)

    def _play(self, events, start, extra=0.0):
        """Manda gli eventi alla TV; dopo un Game Over si ferma per la rivincita, se c'è qualcosa da salvare."""
        fallen = {}
        for i, event in enumerate(events):
            if event["k"] == "death" and event["lost"] >= 2 and event["pid"] in self.game.players:
                fallen[event["pid"]], cut = event["lost"], i + 1
        later = []
        if fallen:
            events, later = events[:cut], events[cut:]
        self._send_events(events, start)
        self.busy_until = start + self._animation(events) + extra
        if fallen:
            self.revenge_count += 1
            self.revenge = {"n": self.revenge_count, "stage": "wait", "start": self.busy_until, "end": 0.0, "until": 0.0,
                            "lost": fallen, "taps": dict.fromkeys(fallen, 0), "limit": TapLimiter(), "later": later}
        self._arm()

    def _tick_revenge(self, now):
        r = self.revenge
        if r["stage"] == "wait" and now >= r["start"]:
            if any(self.connected(p) for p in r["lost"]):
                r.update(stage="play", start=now + config.REVENGE_INTRO, end=now + config.REVENGE_INTRO + config.REVENGE_TIME)
            else:
                r.update(stage="done", until=now)
        elif r["stage"] == "play":
            if now >= r["end"] + config.REVENGE_GRACE or all(n >= config.REVENGE_GOAL for n in r["taps"].values()):
                r.update(stage="done", until=now + config.REVENGE_REVEAL)
        if r["stage"] == "done" and now >= r["until"]:
            self.revenge = None
            for pid in self._saved(r):
                self.game.redeem(pid, r["lost"][pid] // 2)
            self._play(self.game.drain() + r["later"], now)

    @staticmethod
    def _saved(r):
        return [p for p, n in r["taps"].items() if n >= config.REVENGE_GOAL]

    def _revenge_view(self):
        r = self.revenge
        return {"n": r["n"], "stage": r["stage"], "start": ms(r["start"]), "end": ms(r["end"]), "goal": config.REVENGE_GOAL,
                "lost": r["lost"], "taps": r["taps"], "saved": self._saved(r)}

    def _arm(self):
        game = self.game
        timeout = self.settings["turnTimeout"]
        if game.step == "choice":
            timeout = min(timeout, config.CHOICE_TIMEOUT)
        elif game.step == "discard":
            timeout = config.DISCARD_TIMEOUT
        if game.phase == "turn" and not self.connected(game.current):
            timeout = config.OFFLINE_TIMEOUT
        self.deadline = max(self.now(), self.busy_until) + timeout

    # ----------------------------------------------------------------- ingressi
    def receive(self, conn, msg):
        pid, kind, now = conn.pid, msg.get("t"), self.now()
        if conn.role != "phone" or pid not in self.game.players:
            return
        if kind == "act":
            self._act(conn, pid, msg)
        elif kind == "ready" and self.phase == "prelobby":
            self.ready.add(pid)
            self._check_ready()
        elif kind == "ready" and self.duel and pid in self.duel.pids and self.duel_stage == "ready":
            self.duel_ready.add(pid)
            self._check_duel_ready(now)
        elif kind == "bet":
            self._bet(pid, msg, now)
        elif kind == "mg":
            data = msg.get("d")
            if self.phase == "minigame":
                self.mg.on_input(pid, data, now)
            elif self.phase == "turn" and self.revenge:
                r = self.revenge
                if r["stage"] == "play" and pid in r["taps"] and isinstance(data, dict) and data.get("a") == "tap" \
                        and now >= r["start"] and r["limit"].allow(pid, now):
                    r["taps"][pid] = min(config.REVENGE_GOAL, r["taps"][pid] + 1)
            elif self.phase == "turn" and self.duel and self.duel_stage == "play":
                self.duel.on_input(pid, data, now)

    def _act(self, conn, pid, msg):
        action, game = msg.get("a"), self.game
        in_results = self.phase == "results" and action == "discard"
        if not in_results and (self.phase != "turn" or self.revenge or self.now() < self.busy_until):
            return
        try:
            if action == "roll":
                game.roll(pid)
            elif action == "use":
                game.use_item(pid, msg.get("item"), target=msg.get("target"),
                              square=msg.get("square"), value=msg.get("value"))
            elif action == "choose":
                game.choose(pid, msg.get("square"))
            elif action == "duel":
                game.choose_duel(pid, msg.get("target"))
                self._start_duel()
            elif action == "plant":
                game.choose_plant(pid, msg.get("item"))
            elif action == "cannon":
                game.choose_cannon(pid, msg.get("target"))
            elif action == "gate":
                game.choose_gate(pid, msg.get("square"))
            elif action == "discard":
                game.discard(pid, msg.get("index"))
            else:
                return
        except GameError as err:
            conn.send({"t": "error", "m": str(err)})
            return
        if in_results:
            self.held_events += game.drain()
        else:
            self._after()

    def set_connected(self, pid, connected):
        now = self.now()
        if self.mg:
            self.mg.set_connected(pid, connected, now)
        if self.duel:
            self.duel.set_connected(pid, connected, now)
        if self.phase == "turn" and pid == self.game.current:
            if connected:
                self._arm()
            else:
                self.deadline = min(self.deadline,
                                    max(now, self.busy_until) + config.OFFLINE_TIMEOUT)
        if self.phase == "prelobby":
            self._check_ready()

    def remove_player(self, pid):
        now = self.now()
        if pid not in self.game.players or self.phase == "end":
            return
        self.game.remove_player(pid)
        self.ready.discard(pid)
        if self.revenge:
            self.revenge["lost"].pop(pid, None)
            self.revenge["taps"].pop(pid, None)
        self.bets.pop(pid, None)
        if self.mg:
            self.mg.remove_player(pid, now)
        if self.duel and (pid in self.duel.pids or self.game.step != "dueling"):
            self.duel = None
        if self.phase == "turn":
            self._after()
        else:
            self.held_events += self.game.drain()
            if self.game.phase == "over" and self.phase != "results":
                self._end()
            elif self.phase == "prelobby":
                if self.mg_class.min_players > len(self.game.players):
                    self._enter_prelobby()
                else:
                    self._check_ready()

    def skip(self):
        now = self.now()
        if self.phase == "turn":
            if self.revenge:
                self.revenge.update(stage="done", until=now)
            elif self.duel:
                if self.duel_stage == "ready":
                    self.duel_countdown = self.duel_countdown or now + config.COUNTDOWN
                elif self.duel_stage == "play":
                    self.duel.force_end(now)
                else:
                    self.duel_until = now
            elif self.game.phase == "turn":
                self.busy_until = now
                self._auto_turn()
        elif self.phase == "prelobby":
            self.countdown = self.countdown or now + config.COUNTDOWN
        elif self.phase == "minigame":
            self.mg.force_end(now)
        elif self.phase == "results":
            self.results_until = now
            if self.game.phase == "discard":
                self.game.auto()
                self.held_events += self.game.drain()

    def skip_turn(self, pid):
        """L'host fa saltare un turno: quello in corso, oppure il prossimo."""
        current = self.phase == "turn" and pid == self.game.current
        if current:
            self.duel = None
            self.busy_until = self.now()
        self.game.skip_turn(pid)
        if current:
            self._after()

    # ------------------------------------------------------------------- fasi
    def _auto_turn(self):
        """Mossa automatica: tempo scaduto oppure turno saltato dall'host."""
        self.game.auto()
        if self.game.phase == "turn" and self.game.step == "dueling":
            self._start_duel()
        self._after()

    def _start_duel(self):
        game = self.game
        self.duel_left = self.duel_left or list(DUELS)
        choice = self.rng.choice(self.duel_left)
        self.duel_left.remove(choice)
        self.duel = DUELS[choice]([game.current, game.choices[0]], self.rng)
        for pid in self.duel.pids:
            self.duel.set_connected(pid, self.connected(pid), self.now())
        self.duel_stage, self.duel_ready, self.duel_begun = "ready", set(), False
        self.duel_count += 1
        self.bets, self.bets_until = {}, self.now() + config.BET_TIME
        self.duel_countdown = 0.0
        self.duel_until = self.now() + config.DUEL_READY_TIMEOUT

    def _bettors(self):
        """Chi guarda il duello e ha almeno una moneta."""
        return [p for p, s in self.game.players.items() if p not in self.duel.pids and s.coins > 0]

    def _bet(self, pid, msg, now):
        on, coins = msg.get("on"), msg.get("coins")
        if self.phase != "turn" or self.revenge or not self.duel or self.duel_stage != "ready" or pid in self.duel.pids \
                or on not in self.duel.pids or type(on) is not int or type(coins) is not int \
                or not 1 <= coins <= min(config.BET_MAX, self.game.players[pid].coins):
            return
        self.bets[pid] = (on, coins)
        self._check_duel_ready(now)

    def _check_duel_ready(self, now):
        """Con gli sfidanti pronti si parte, ma chi guarda deve avere avuto il tempo di puntare.
        Chi è scollegato vale come pronto: non si aspetta."""
        if all(p in self.duel_ready or p not in self.duel.connected for p in self.duel.pids) and not self.duel_countdown and (
                now >= self.bets_until - config.COUNTDOWN
                or all(p in self.bets for p in self._bettors() if self.connected(p))):
            self.duel_countdown = now + config.COUNTDOWN

    def _settle_bets(self, winner):
        """Chi indovina guadagna quanto ha puntato, chi sbaglia lo perde; con un pari non cambia niente."""
        bets, self.bets = self.bets, {}
        if winner is None:
            return
        for pid, (on, coins) in bets.items():
            self.game.add_coins(self.game.players[pid], coins if on == winner else -coins, "bet")

    def _tick_duel(self, now):
        duel, game = self.duel, self.game
        if self.duel_stage == "ready":
            self._check_duel_ready(now)
            if not self.duel_countdown and now >= self.duel_until:
                self.duel_countdown = now + config.COUNTDOWN
            elif self.duel_countdown and now >= self.duel_countdown:
                self.duel_stage, self.duel_started, self.duel_begun = "play", now, True
                duel.start(now)
        elif self.duel_stage == "play":
            duel.tick(now)
            if not duel.done and now - self.duel_started > config.DUEL_LIMIT:
                duel.force_end(now)
            if duel.done:
                self.duel_stage, self.duel_until = "done", now + config.DUEL_REVEAL
        elif now >= self.duel_until:
            winner, self.duel = self._duel_winner(), None
            self._settle_bets(winner)
            game.resolve_duel(winner)
            self.busy_until = now
            self._after()

    def _duel_winner(self):
        """Il pari resta solo se non ha giocato nessuno: se ha giocato uno solo, a lui non si nega la vittoria."""
        duel = self.duel
        if not duel.acted and not duel.connected:
            return None
        if duel.winner is None and len(duel.acted) == 1:
            return next(iter(duel.acted))
        return duel.winner

    def _duel_view(self, conn):
        duel, stage = self.duel, self.duel_stage
        view = {"n": self.duel_count, "id": duel.id, "name": duel.name, "summary": wire(duel.summary),
                "rules": [wire(r) for r in duel.rules], "stage": stage, "pids": duel.pids, "ready": sorted(self.duel_ready),
                "countdown": ms(self.duel_countdown) if self.duel_countdown and stage == "ready" else 0,
                "deadline": ms(self.duel_until) if stage == "ready" else 0, "extra": duel.extra}
        if stage == "done":
            view["winner"] = self._duel_winner()
        if conn.role == "phone" and (conn.pid in self.bets or conn.pid in self._bettors()):
            view["bet"] = self.bets.get(conn.pid, (None, 0))
        if self.duel_begun:
            view["data"] = duel.tv_state() if conn.role == "tv" else duel.phone_state(conn.pid)
        return view

    def _enter_prelobby(self):
        self.phase = "prelobby"
        self.mg_class = self.bag.draw(len(self.game.players), self.mixed())
        self.mg = None
        self.ready = set()
        self.countdown = 0.0
        self.ready_deadline = self.now() + config.READY_TIMEOUT

    def mixed(self):
        """Se i telefoni di chi gioca non hanno tutti la stessa lingua (i compagni finti non contano)."""
        people = (self.room.players[p] for p in self.game.players)
        return len({p.lang for p in people if p.connected and not p.bot}) > 1

    def lang_of(self, pid):
        return self.room.players[pid].lang if pid in self.room.players else "it"

    def _check_ready(self):
        waiting = [p for p in self.game.players if self.connected(p)]
        if waiting and all(p in self.ready for p in waiting) and not self.countdown:
            self.countdown = self.now() + config.COUNTDOWN

    def _start_minigame(self):
        now = self.now()
        self.phase = "minigame"
        self.mg = self.mg_class(list(self.game.players), self.rng)
        self.mg.bots = {p for p in self.game.players if self.room.players[p].bot}
        self.mg.lang_of = self.lang_of
        for pid in self.game.players:
            if not self.connected(pid):
                self.mg.set_connected(pid, False, now)
        self.mg.start(now)
        self.mg_started = now

    def _finish_minigame(self):
        mg, game = self.mg, self.game
        groups = mg.result()
        rows, rank = [], 1
        for group in groups:
            rows += [{"pid": p, "rank": rank, "score": mg.score_text(p)} for p in group]
            rank += len(group)
        ranked = {r["pid"] for r in rows}
        rows += [{"pid": p, "rank": None, "score": mg.score_text(p)}
                 for p in game.players if p not in ranked]
        prizes = {p["pid"]: p for p in game.award(groups)}
        for row in rows:
            prize = prizes.get(row["pid"])
            row["coins"] = prize["coins"] if prize else 0
            row["item"] = prize["item"] if prize else None
        self.results = {"name": mg.name, "rows": rows}
        self.held_events += game.drain()
        self.phase = "results"
        self.results_until = self.now() + config.RESULTS_TIME
        self.deadline = self.now() + config.DISCARD_TIMEOUT
        self.mg = None

    def _leave_results(self):
        self.results = None
        events, self.held_events = self.held_events, []
        self.phase = "turn"
        self._play(events, self.now())

    def _end(self):
        self.phase = "end"
        self.mg = self.duel = self.revenge = None
        events, self.held_events = self.held_events + self.game.drain(), []
        self._send_events(events, self.now())

    def tick(self):
        now, game = self.now(), self.game
        if self.phase == "turn":
            if self.revenge:
                self._tick_revenge(now)
            elif self.duel:
                self._tick_duel(now)
            elif game.phase == "over":
                if now >= self.busy_until:
                    self._end()
            elif game.phase == "minigame":
                if now >= self.busy_until:
                    self._enter_prelobby()
            elif now >= self.deadline:
                self._auto_turn()
        elif self.phase == "prelobby":
            if self.mg_class.one_lang and self.mixed():       # qualcuno ha cambiato lingua: si fa un altro gioco
                self.bag.left.append(self.mg_class.id)
                self._enter_prelobby()
            elif self.countdown:
                if now >= self.countdown:
                    self._start_minigame()
            elif now >= self.ready_deadline:
                self.countdown = now + config.COUNTDOWN
        elif self.phase == "minigame":
            self.mg.tick(now)
            for message in self.mg.drain_tv():
                for conn in self.room.conns:
                    if conn.role == "tv":
                        conn.send({"t": "mg", **message})
            if self.mg.done or now - self.mg_started > self.mg.hard_limit:
                if not self.mg.done:
                    self.mg.force_end(now)
                self._finish_minigame()
        elif self.phase == "results":
            if game.phase == "discard" and now >= self.deadline:
                game.auto()
                self.held_events += game.drain()
            if now >= self.results_until and game.phase != "discard":
                if game.phase == "over":
                    self._end()
                else:
                    self._leave_results()

    # ------------------------------------------------------------------- viste
    def _mg_view(self, view, conn, mine):
        """Pre-lobby e minigioco: `mine` dice se è il telefono di un giocatore."""
        if self.phase == "prelobby":
            cls = self.mg_class
            view["mg"] = {"id": cls.id, "name": cls.name, "summary": wire(cls.summary),
                          "rules": [wire(r) for r in cls.rules], "motion": cls.motion,
                          "mixed": cls.warn_lang and self.mixed()}
            view["ready"] = sorted(self.ready)
            view["countdown"] = ms(self.countdown) if self.countdown else 0
        else:
            view["mg"] = {"id": self.mg.id, "name": self.mg.name, "n": int(self.mg_started * 1000)}
            if conn.role == "tv":
                view["data"] = self.mg.tv_state()
            elif mine:
                view["data"] = self.mg.phone_state(conn.pid)

    def view(self, conn):
        game, now = self.game, self.now()
        players = []
        for public in self.room.public_players():
            state = game.players.get(public["id"])
            if not state:
                continue
            public.update(hp=state.hp, coins=state.coins, trophies=state.trophies,
                          pos=state.pos, ghost=state.ghost, frozen=state.frozen,
                          curse=state.curse, shield=state.shield, skip=state.skip)
            players.append(public)
        busy = now < self.busy_until or bool(self.revenge)
        view = {"phase": self.phase, "players": players, "round": game.round,
                "mode": game.mode, "target": game.target, "chests": game.chests,
                "traps": sorted(game.traps), "lava": sorted(game.lava), "gate": game.gate, "chestCost": game.chest_cost}
        mine = game.players.get(conn.pid) if conn.role == "phone" else None
        if mine:
            view["me"] = {"inventory": mine.inventory,
                          "mustDiscard": mine.id in game.pending_discard}
        if self.phase == "turn":
            current = game.current
            turn = {"pid": current, "step": game.step, "busy": busy,
                    "choices": game.choices if current else [],
                    "deadline": ms(self.deadline), "itemUsed": bool(game.item_used),
                    "n": game.turn_id, "steps": game.steps_left if game.step == "choice" else 0}
            if mine and mine.id == current:
                turn["offers"] = game.offers        # la pianta mostra i suoi oggetti solo a chi sceglie
            view["turn"] = turn
            if self.revenge and self.revenge["stage"] != "wait":
                view["revenge"] = self._revenge_view()
            elif self.duel:
                view["duel"] = self._duel_view(conn)
        elif self.phase in ("prelobby", "minigame"):
            self._mg_view(view, conn, mine)
        elif self.phase == "results":
            rows = [dict(r) for r in self.results["rows"]]
            for row in rows:
                row["score"] = wire(row["score"])
                if row["pid"] != conn.pid or conn.role == "tv":
                    row["item"] = bool(row["item"])     # l'oggetto resta segreto
            view["results"] = {"name": self.results["name"], "rows": rows,
                               "until": ms(self.results_until),
                               "discarding": game.pending_discard,
                               "deadline": ms(self.deadline)}
        elif self.phase == "end":
            view["winners"] = game.winners
            view["standings"] = [p.id for p in game.standings()]
        return view
