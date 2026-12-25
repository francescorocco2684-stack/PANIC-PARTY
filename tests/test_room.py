import json
import random

import pytest

import config
from minigames.duels import DUELS
from server.room import Conn, Room


class Clock:
    t = 0.0

    def __call__(self):
        return self.t


def make_room():
    clock = Clock()
    return Room(clock, url="http://x/", rng=random.Random(1)), clock


def phone(room, token=None):
    conn = Conn()
    room.add_conn(conn)
    room.receive(conn, {"t": "hello", "role": "phone", "token": token})
    return conn


def join(room, name, animal, color):
    conn = phone(room)
    room.receive(conn, {"t": "join", "name": name, "animal": animal, "color": color})
    return conn


def last(conn, kind):
    return [json.loads(m) for m in conn.outbox if json.loads(m)["t"] == kind][-1]


def test_names_are_truncated_and_unique():
    room, _ = make_room()
    a = join(room, "  Un nome davvero lunghissimo ", "gatto", "#e6394a")
    assert room.players[a.pid].name == "Un nome davv"
    b = join(room, "un NOME davv", "cane", "#1d8fe1")
    assert b.pid is None and "Nome" in last(b, "error")["m"]
    c = join(room, "Bea", "gatto", "#1d8fe1")
    assert c.pid is None
    d = join(room, "Bea", "cane", "#e6394a")
    assert d.pid is None


def test_reconnect_with_token():
    room, _ = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    token = last(a, "welcome")["token"]
    pid = a.pid
    room.drop_conn(a)
    assert not room.players[pid].connected
    again = phone(room, token)
    assert again.pid == pid and room.players[pid].connected


def test_host_is_first_connected_phone_and_tv_only_from_pc():
    room, _ = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    assert room.is_host(a) and not room.is_host(b)
    room.drop_conn(a)
    assert room.is_host(b)
    remote_tv = Conn(local=False)
    room.add_conn(remote_tv)
    room.receive(remote_tv, {"t": "hello", "role": "tv"})
    assert not room.is_host(remote_tv)
    room.receive(remote_tv, {"t": "start"})
    assert room.match is None


def test_rate_limit_and_garbage():
    room, _ = make_room()
    conn = phone(room)
    for junk in (None, 3, [], {"t": 9}, {"t": "join"}, {"t": "host", "a": "remove", "pid": "x"},
                 {"t": "ping", "c": float("nan")}, {"t": "settings", "mode": [], "target": {}}):
        room.receive(conn, junk)
    conn.outbox.clear()
    for _ in range(500):
        room.receive(conn, {"t": "ping", "c": 1})
    assert len(conn.outbox) <= config.MSG_BURST


def test_pages_show_the_game_name():
    from server.app import page
    for name in ("phone.html", "tv.html"):
        body = page(name).body.decode()
        assert config.GAME_NAME in body and "{{" not in body


def test_host_skip_while_choosing_the_duel_opponent_starts_the_duel():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    match, game = room.match, room.match.game
    clock.t += 30
    game.step = "duel"
    game.choices = [p for p in (a.pid, b.pid) if p != game.current]
    match.skip()
    assert game.step == "dueling" and match.duel
    assert match.duel_stage == "ready"
    match.skip()                    # l'host può far partire anche senza "Pronto"
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play"
    run_duel(match, clock)
    assert match.duel is None and game.step != "dueling"


def run_duel(match, clock):
    for _ in range(3000):
        if match.duel is None:
            return
        clock.t += 0.05
        match.tick()
    raise AssertionError("il duello non finisce")


def start_duel(game_id):
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    match, game = room.match, room.match.game
    clock.t += 30
    if game.current != a.pid:
        a, b = b, a
    game.step, game.choices = "duel", [b.pid]
    match.duel_left = [game_id]
    room.receive(a, {"t": "act", "a": "duel", "target": b.pid})
    assert match.duel.id == game_id
    return room, clock, match, a, b


@pytest.mark.parametrize("game_id", list(DUELS))
def test_every_duel_waits_for_both_ready_and_always_ends(game_id):
    room, clock, match, a, b = start_duel(game_id)
    room.receive(a, {"t": "ready"})
    clock.t += 5
    match.tick()
    assert match.duel_stage == "ready" and match.view(a)["duel"]["ready"] == [a.pid]
    assert "data" not in match.view(a)["duel"]
    room.receive(b, {"t": "ready"})
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play" and "data" in match.view(b)["duel"]
    run_duel(match, clock)
    assert match.game.step != "dueling"


def test_duel_starts_by_itself_and_is_a_draw_when_someone_leaves():
    room, clock, match, a, b = start_duel("duel_pong")
    clock.t += config.DUEL_READY_TIMEOUT
    match.tick()
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play"
    coins = [p.coins for p in match.game.players.values()]
    room.drop_conn(b)
    match.tick()
    clock.t += config.DUEL_OFFLINE + 0.1
    match.tick()
    assert match.duel_stage == "done" and match.view(a)["duel"]["left"]
    clock.t += config.DUEL_REVEAL
    match.tick()
    assert match.duel is None and [p.coins for p in match.game.players.values()] == coins


def test_plant_offers_are_private_and_theme_reaches_the_screens():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "settings", "set": {"theme": "pixel"}})
    room.receive(a, {"t": "start"})
    static = last(a, "static")
    assert static["theme"] == "pixel" and static["legend"][-1]["type"] == "glitch"
    assert "glitch" in {s["type"] for s in static["board"]}
    match, game = room.match, room.match.game
    clock.t += 30
    me, other = (a, b) if game.current == a.pid else (b, a)
    game.step, game.offers = "plant", ["potion", "trap"]
    assert match.view(me)["turn"]["offers"] == ["potion", "trap"]
    assert "offers" not in match.view(other)["turn"]
    room.receive(me, {"t": "act", "a": "plant", "item": "trap"})
    assert game.players[me.pid].inventory == ["trap"]


def test_death_is_timed_with_the_tv():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    match, game = room.match, room.match.game
    clock.t = match.busy_until = 50.0
    game.emit("dice", pid=1, values=[3], bonus=0, backward=False)
    game.damage(game.players[1], 99, "trap")
    match._after()
    death = [e for e in last(a, "events")["list"] if e["k"] == "death"][0]
    assert death["at"] == 51300 and death["cause"] == "trap"        # dopo il dado
    assert match.busy_until >= 51.3 + config.GAME_OVER_TIME


def test_freezing_is_timed_with_the_tv():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    match, game = room.match, room.match.game
    clock.t = match.busy_until = 50.0
    me = game.current
    game.players[me].inventory = ["ice"]
    game.use_item(me, "ice", target=3 - me)
    match._after()
    freeze = [e for e in last(a, "events")["list"] if e["k"] == "freeze"][0]
    assert freeze["pid"] == 3 - me and freeze["at"] == int((50 + config.EVENT_PAUSE) * 1000)     # dopo l'oggetto in TV


def test_phone_scenes_know_what_happened_and_when():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    match, game = room.match, room.match.game
    clock.t = match.busy_until = 50.0
    me = game.current
    thief, robbed = (a, b) if me == a.pid else (b, a)
    game.players[me].inventory, game.players[robbed.pid].inventory = ["thief"], ["potion"]
    game.use_item(me, "thief", target=robbed.pid)
    match._after()
    after_item = int((50 + config.EVENT_PAUSE) * 1000)
    for conn, scene in ((thief, "loot"), (robbed, "robbed")):
        note, = [e for e in last(conn, "events")["list"] if e["k"] == "private"]
        assert (note["fx"], note["item"], note["at"]) == (scene, "potion", after_item)
    # lo scudo para la bomba mentre in TV arriva, e dice che cosa ha parato
    clock.t = match.busy_until = 90.0
    game._reset_turn()
    victim = game.players[robbed.pid]
    victim.shield, game.players[me].inventory = True, ["bomb"]
    game.use_item(me, "bomb", target=robbed.pid)
    match._after()
    parry, = [e for e in last(robbed, "events")["list"] if e["k"] == "blocked"]
    assert parry["cause"] == "bomb"
    assert 90 + config.EVENT_PAUSE < parry["at"] / 1000 < 90 + config.EVENT_PAUSE + config.BOMB_TIME


def test_host_commands_during_the_match():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    game = room.match.game
    clock.t += 30
    room.receive(b, {"t": "host", "a": "volumes", "set": {"music": 10}})
    room.receive(b, {"t": "host", "a": "skipTurn", "pid": a.pid})
    assert room.settings["volumes"]["music"] == 70 and not game.players[a.pid].skip and game.turn_id == 1
    room.receive(a, {"t": "host", "a": "volumes", "set": {"music": 10, "other": 0}})
    assert room.view(a)["volumes"] == {"music": 10, "effects": 70, "other": 0} and "volumes" not in room.view(b)
    first, second = game.order
    room.receive(a, {"t": "host", "a": "skipTurn", "pid": first})
    assert game.current == second
    room.receive(a, {"t": "host", "a": "skipTurn", "pid": "x"})
    room.receive(a, {"t": "host", "a": "skipTurn", "pid": 99})
    room.receive(a, {"t": "host", "a": "skipTurn", "pid": first})
    assert next(p for p in room.view(b)["players"] if p["id"] == first)["skip"]


@pytest.mark.parametrize("game_id", list(DUELS))
def test_host_can_skip_the_turn_during_a_duel(game_id):
    room, clock, match, a, b = start_duel(game_id)
    host = a if room.is_host(a) else b
    room.receive(host, {"t": "host", "a": "skipTurn", "pid": a.pid})
    assert match.duel is None and match.game.step != "dueling" and match.game.current != a.pid


def test_host_can_go_back_to_the_start_during_the_match():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "settings", "set": {"theme": "space"}})
    room.receive(a, {"t": "start"})
    clock.t += 30
    room.receive(b, {"t": "host", "a": "quit"})
    assert room.match
    room.receive(a, {"t": "host", "a": "quit"})
    assert room.match is None and room.view(b)["phase"] == "lobby"
    assert len(room.players) == 2 and room.settings["theme"] == "space"
    room.receive(a, {"t": "act", "a": "roll"})      # un tocco arrivato in ritardo non fa niente
    room.receive(a, {"t": "start"})
    assert room.match and room.match.game.turn_id == 1


def start_revenge(coins=21, both=False):
    """Uno finisce a 0 HP con un po' di monete, e poi tocca all'altro."""
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "start"})
    match, game = room.match, room.match.game
    clock.t = match.busy_until = 50.0
    if game.current != a.pid:
        a, b = b, a
    for conn in (a, b):
        game.players[conn.pid].coins = coins
    game.damage(game.players[a.pid], 99, "trap")
    if both:
        game.damage(game.players[b.pid], 99, "trap")
    game._end_turn()
    match._after()
    return room, clock, match, game, a, b


def advance(clock, match, condition, limit=60):
    for _ in range(int(limit / 0.05)):
        if condition():
            return
        clock.t += 0.05
        match.tick()
    raise AssertionError("non succede niente")


def test_revenge_gives_back_half_of_the_lost_coins():
    room, clock, match, game, a, b = start_revenge()
    kinds = lambda conn: [e["k"] for e in last(conn, "events")["list"]]
    assert game.players[a.pid].coins == 11 and match.revenge["lost"] == {a.pid: 10}
    assert kinds(a)[-1] == "death" and "revenge" not in match.view(a)       # il turno dopo si annuncia alla fine
    room.receive(b, {"t": "act", "a": "roll"})
    assert match.revenge and game.current == b.pid and match.view(b)["turn"]["busy"]
    advance(clock, match, lambda: match.revenge["stage"] == "play")
    room.receive(a, {"t": "mg", "d": {"a": "tap"}})                         # troppo presto
    assert match.revenge["taps"] == {a.pid: 0}
    advance(clock, match, lambda: clock.t >= match.revenge["start"])
    for _ in range(300):
        if match.revenge["stage"] != "play":
            break
        clock.t += 0.1
        room.receive(a, {"t": "mg", "d": {"a": "tap"}})
        room.receive(b, {"t": "mg", "d": {"a": "tap"}})                     # chi guarda non può aiutare
        match.tick()
    assert match.view(b)["revenge"]["saved"] == [a.pid]
    advance(clock, match, lambda: not match.revenge)
    assert game.players[a.pid].coins == 16
    assert kinds(a)[0] == "coins" and "turn" in kinds(a)
    advance(clock, match, lambda: clock.t >= match.busy_until)
    room.receive(b, {"t": "act", "a": "roll"})
    assert match.busy_until > clock.t


def test_revenge_lost_skipped_or_useless():
    room, clock, match, game, a, b = start_revenge()
    advance(clock, match, lambda: not match.revenge)                        # nessun tocco
    assert game.players[a.pid].coins == 11 and game.current == b.pid
    assert start_revenge(coins=3)[2].revenge is None                        # si perde una moneta sola
    room, clock, match, game, a, b = start_revenge(both=True)
    assert set(match.revenge["lost"]) == {a.pid, b.pid}
    host = a if room.is_host(a) else b
    room.receive(host, {"t": "host", "a": "skip"})
    match.tick()
    assert match.revenge is None
    room, clock, match, game, a, b = start_revenge()                        # chi doveva giocare se n'è andato
    match.remove_player(a.pid)
    advance(clock, match, lambda: match.phase == "end")
    room, clock, match, game, a, b = start_revenge()
    room.drop_conn(a)
    advance(clock, match, lambda: not match.revenge, limit=config.GAME_OVER_TIME + 2)


def test_host_can_skip_a_turn_during_the_revenge():
    room, clock, match, game, a, b = start_revenge()
    match.skip_turn(b.pid)
    advance(clock, match, lambda: not match.revenge)
    assert match.phase == "turn" and game.phase == "minigame"           # con due giocatori il giro è finito
