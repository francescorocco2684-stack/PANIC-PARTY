"""Stanza di gioco: connessioni, lobby, riconnessione e permessi dell'host.

Non dipende dalla rete: riceve messaggi già decodificati e mette le risposte
nella coda di ogni connessione. Il tempo è iniettabile (utile nei test).
"""
import json
import random
import secrets
import unicodedata

import config
from msg import pick
from game.players import ANIMALS, COLORS
from server import settings as match_settings
from server.match import Match
from server.solo import SoloMatch


class Conn:
    """Una connessione (telefono o TV). `outbox` viene svuotata dal server."""

    def __init__(self, local=False):
        self.local = local          # collegata dal PC stesso
        self.role = None            # "tv" | "phone"
        self.pid = None
        self.lang = "it"
        self.outbox = []
        self.last_view = None
        self.tokens = float(config.MSG_BURST)
        self.stamp = None
        self.closed = False

    def send(self, msg):
        self.outbox.append(json.dumps(msg, ensure_ascii=False, separators=(",", ":")))


class Player:
    def __init__(self, pid, token, name, animal, color):
        self.id = pid
        self.token = token
        self.name = name
        self.animal = animal
        self.color = color
        self.conns = 0
        self.lang = "it"            # la lingua del suo telefono
        self.bot = False            # compagno finto: nei giochi a turni non lo si aspetta a lungo

    @property
    def connected(self):
        return self.conns > 0


def clean_name(raw):
    if not isinstance(raw, str):
        return ""
    text = "".join(c for c in raw if unicodedata.category(c)[0] != "C")
    return " ".join(text.split())[:config.NAME_MAX].strip()


class Room:
    def __init__(self, clock, url="", rng=None, speed=1.0, minigame_order=None):
        self.clock = clock
        self.url = url
        self.speed = speed
        self.rng = rng or random.Random()
        self.minigame_order = minigame_order
        self.conns = []
        self.players = {}           # pid -> Player, in ordine di ingresso
        self.next_pid = 1
        self.settings = match_settings.defaults()
        self.match = None

    # ------------------------------------------------------------ connessioni
    def add_conn(self, conn):
        self.conns.append(conn)

    def drop_conn(self, conn):
        if conn not in self.conns:
            return
        self.conns.remove(conn)
        conn.closed = True
        self._detach(conn)

    def _attach(self, conn, player):
        conn.pid = player.id
        player.conns += 1
        player.lang = conn.lang
        conn.send({"t": "welcome", "pid": player.id, "token": player.token})
        if player.conns == 1 and self.match:
            self.match.set_connected(player.id, True)

    def _detach(self, conn):
        player = self.players.get(conn.pid)
        conn.pid = None
        if player:
            player.conns -= 1
            if player.conns == 0 and self.match:
                self.match.set_connected(player.id, False)

    # ------------------------------------------------------------------- host
    @property
    def host_pid(self):
        for p in self.players.values():
            if p.connected:
                return p.id
        return next(iter(self.players), None)

    def is_host(self, conn):
        if conn.role == "tv":
            return conn.local
        return conn.pid is not None and conn.pid == self.host_pid

    # --------------------------------------------------------------- messaggi
    def _allow(self, conn):
        now = self.clock()
        if conn.stamp is not None:
            elapsed = (now - conn.stamp) / self.speed
            conn.tokens = min(config.MSG_BURST, conn.tokens + elapsed * config.MSG_RATE)
        conn.stamp = now
        if conn.tokens < 1:
            return False
        conn.tokens -= 1
        return True

    def receive(self, conn, msg):
        if not isinstance(msg, dict) or not self._allow(conn):
            return
        kind = msg.get("t")
        if kind == "ping":
            conn.send({"t": "pong", "c": msg.get("c") if _is_num(msg.get("c")) else 0,
                       "s": self.now_ms(), "speed": self.speed})
        elif kind == "hello":
            self._hello(conn, msg)
        elif conn.role is None:
            return
        elif kind == "lang" and conn.role == "phone":
            self._set_lang(conn, msg.get("l"))
        elif kind == "join" and conn.role == "phone":
            self._join(conn, msg)
        elif kind == "settings":
            self._set_settings(conn, msg)
        elif kind == "start":
            self._start(conn, msg)
        elif kind == "host":
            self._host_action(conn, msg)
        elif kind in ("act", "ready", "mg", "bet") and self.match and conn.pid in self.players:
            self.match.receive(conn, msg)

    def _set_lang(self, conn, lang):
        if lang in config.LANGS:
            conn.lang = lang
            if conn.pid in self.players:
                self.players[conn.pid].lang = lang

    def _hello(self, conn, msg):
        role = msg.get("role")
        if role not in ("tv", "phone") or conn.role is not None:
            return
        conn.role = role
        if role == "phone":
            self._set_lang(conn, msg.get("lang"))
        token = msg.get("token")
        if role == "phone" and isinstance(token, str):
            for p in self.players.values():
                if secrets.compare_digest(p.token.encode(), token.encode()):
                    self._attach(conn, p)
                    break
        conn.last_view = None
        if self.match:
            self.match.send_static(conn)

    def _join(self, conn, msg):
        """Ingresso in lobby, o modifica del proprio profilo."""
        if self.match:
            return conn.send({"t": "error", "m": "La partita è già iniziata.", "k": "errStarted"})
        name = clean_name(msg.get("name"))
        animal, color = msg.get("animal"), msg.get("color")
        if not name:
            return conn.send({"t": "error", "m": "Scrivi un nome.", "k": "errName"})
        if animal not in ANIMALS or color not in COLORS:
            return conn.send({"t": "error", "m": "Scegli animaletto e colore.", "k": "errChoose"})
        mine = self.players.get(conn.pid)
        for p in self.players.values():
            if p is mine:
                continue
            if p.name.casefold() == name.casefold():
                return conn.send({"t": "error", "m": "Nome già preso.", "k": "errNameTaken"})
            if p.animal == animal:
                return conn.send({"t": "error", "m": "Animaletto già preso.", "k": "errAnimalTaken"})
            if p.color == color:
                return conn.send({"t": "error", "m": "Colore già preso.", "k": "errColorTaken"})
        if mine:
            mine.name, mine.animal, mine.color = name, animal, color
            return
        if len(self.players) >= config.MAX_PLAYERS:
            return conn.send({"t": "error", "m": "La partita è piena.", "k": "errFull"})
        player = Player(self.next_pid, secrets.token_urlsafe(18), name, animal, color)
        player.bot = msg.get("bot") is True
        self.next_pid += 1
        self.players[player.id] = player
        self._attach(conn, player)

    def _set_settings(self, conn, msg):
        if not self.is_host(conn):
            return
        patch = msg.get("set")
        if self.match:      # a partita in corso si cambia solo la lingua della TV
            patch = {"tvLang": patch.get("tvLang")} if isinstance(patch, dict) else None
        self.settings = match_settings.apply(self.settings, patch)

    def _start(self, conn, msg):
        if self.match or not self.is_host(conn):
            return
        reason = match_settings.blocked(self.settings, len(self.players))
        if reason:
            return conn.send({"t": "error", "k": reason[0], "n": reason[1], "m": reason[2] + "."})
        kind = SoloMatch if self.settings["mode"] == "solo" else Match
        self.match = kind(self, dict(self.settings))

    def _host_action(self, conn, msg):
        if not self.is_host(conn):
            return
        action = msg.get("a")
        if action == "remove":
            self.remove_player(msg.get("pid"))
        elif action == "volumes":               # anche a partita in corso
            self.settings = match_settings.apply(self.settings, {"volumes": msg.get("set")})
        elif action == "skipTurn" and self.match and type(msg.get("pid")) is int:
            self.match.skip_turn(msg["pid"])
        elif action == "skip" and self.match:
            self.match.skip()
        elif action == "lobby" and self.match and self.match.over:
            self.match = None
        elif action == "quit":                  # a partita in corso: giocatori e impostazioni restano
            self.match = None

    def remove_player(self, pid):
        if type(pid) is not int or pid not in self.players:
            return
        if self.match:
            self.match.remove_player(pid)
        del self.players[pid]
        for c in self.conns:
            if c.pid == pid:
                c.pid = None
                c.send({"t": "kicked"})

    # ----------------------------------------------------------------- uscite
    def now_ms(self):
        return int(self.clock() * 1000)

    def tick(self):
        if self.match:
            self.match.tick()
        self.publish()

    def publish(self):
        """Manda a ogni connessione la sua vista, solo se è cambiata."""
        for conn in self.conns:
            if conn.role is None:
                continue
            view = self.view(conn)
            text = json.dumps(view, ensure_ascii=False, separators=(",", ":"))
            if text != conn.last_view:
                conn.last_view = text
                conn.outbox.append(text)

    def public_players(self):
        return [{"id": p.id, "name": p.name, "animal": p.animal, "color": p.color,
                 "connected": p.connected} for p in self.players.values()]

    def view(self, conn):
        view = {"t": "state", "you": conn.pid, "host": self.is_host(conn),
                "hostPid": self.host_pid, "url": self.url}
        if conn.role == "tv" or view["host"]:
            view["volumes"] = self.settings["volumes"]
        if self.match:
            view.update(self.match.view(conn))
        else:
            view.update(phase="lobby", players=self.public_players(),
                        settings=self.settings, catalog=match_settings.catalog(),
                        animals=ANIMALS, colors=COLORS,
                        startBlock=match_settings.blocked(self.settings, len(self.players)))
        view["tvLang"] = self.settings["tvLang"]
        view["lang"] = self.settings["tvLang"] if conn.role == "tv" else conn.lang
        return pick(view, view["lang"])      # a ogni schermo arriva solo la sua lingua


def _is_num(value):
    return type(value) in (int, float) and value == value and abs(value) < 1e15
