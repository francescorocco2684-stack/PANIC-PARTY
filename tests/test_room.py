import json
import random
from types import SimpleNamespace

import pytest

import config
from game.players import ANIMALS, COLORS
from minigames.duels import DUELS
from server.room import Conn, Room
from tools.bot_inputs import mg_inputs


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


def test_duel_starts_by_itself_and_goes_on_when_someone_leaves():
    room, clock, match, a, b = start_duel("duel_pong")
    clock.t += config.DUEL_READY_TIMEOUT
    match.tick()
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play"
    room.drop_conn(b)
    for _ in range(200):                    # molto più dei vecchi 20 secondi
        clock.t += 0.2
        match.tick()
        if not match.duel or match.duel_stage != "play":
            break
        match.duel.on_input(a.pid, {"a": "move", "y": match.duel.ball_y(match.duel.hit_at)}, clock.t)
    run_duel(match, clock)
    assert match.duel is None


def test_every_roll_is_written_in_the_server_window(capsys):
    room, clock, match, game, a, b = start_revenge()
    advance(clock, match, lambda: not match.revenge and clock.t >= match.busy_until)
    game.players[b.pid].inventory = ["rocket"]
    room.receive(b, {"t": "act", "a": "use", "item": "rocket"})
    clock.t += 30
    room.receive(b, {"t": "act", "a": "roll"})
    line = capsys.readouterr().out.strip().splitlines()[-1]
    who = room.players[b.pid]
    assert line.startswith(f"Dado: {who.name} ({who.animal}) [") and line.endswith("bonus 5 oggetto rocket")


def test_after_the_halfway_minigame_the_round_goes_on():
    room, clock = make_room()
    conns = [join(room, f"G{i}", animal, color) for i, (animal, color) in enumerate(list(zip(ANIMALS, COLORS))[:5])]
    room.receive(conns[0], {"t": "start"})
    match, game = room.match, room.match.game
    order = list(game.order)
    for pid in order[:3]:
        assert game.current == pid
        match.skip_turn(pid)
    advance(clock, match, lambda: match.phase == "prelobby")
    match.skip()
    advance(clock, match, lambda: match.phase == "minigame")
    match.skip()
    advance(clock, match, lambda: match.phase == "results", limit=20)
    match.skip()
    advance(clock, match, lambda: match.phase == "turn")
    assert (game.current, game.round) == (order[3], 1)
    assert match.deadline > clock.t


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


def test_only_the_host_changes_the_tv_language_even_during_the_match():
    room, clock = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    pc = Conn(local=True)
    room.add_conn(pc)
    room.receive(pc, {"t": "hello", "role": "tv"})
    room.receive(a, {"t": "start"})
    clock.t += 30
    turn = room.match.game.turn_id
    room.receive(b, {"t": "settings", "set": {"tvLang": "de"}})
    assert room.view(pc)["tvLang"] == "it"                      # non è l'host
    room.receive(a, {"t": "settings", "set": {"tvLang": "de", "theme": "space", "mode": "solo"}})
    assert room.view(pc)["tvLang"] == "de" and room.settings["theme"] != "space" and room.settings["mode"] != "solo"
    for wrong in ({"tvLang": "xx"}, {"tvLang": ["fr"]}, "fr", None):
        room.receive(a, {"t": "settings", "set": wrong})
    assert room.view(pc)["tvLang"] == "de" and room.match.game.turn_id == turn
    room.receive(pc, {"t": "settings", "set": {"tvLang": "fr"}})   # anche dal PC
    assert room.view(pc)["tvLang"] == "fr"
    room.drop_conn(a)                                           # l'host passa al secondo telefono
    room.receive(b, {"t": "settings", "set": {"tvLang": "pt"}})
    assert room.view(pc)["tvLang"] == "pt"
    room.receive(b, {"t": "host", "a": "quit"})
    assert room.view(b)["phase"] == "lobby" and room.view(pc)["tvLang"] == "pt"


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


# --- scommesse di chi guarda un duello ---
def duel_with_spectators():
    room, clock = make_room()
    conns = [join(room, *who) for who in (("Ada", "gatto", "#e6394a"), ("Bea", "cane", "#1d8fe1"),
                                          ("Ciro", "volpe", "#2fb344"), ("Dora", "panda", "#f5b700"))]
    room.receive(conns[0], {"t": "start"})
    match, game = room.match, room.match.game
    clock.t += 30
    a = next(c for c in conns if c.pid == game.current)
    b, c, d = [x for x in conns if x is not a]
    for state in game.players.values():
        state.coins = 6
    game.step, game.choices = "duel", [b.pid]
    match.duel_left = ["duel_pong"]
    room.receive(a, {"t": "act", "a": "duel", "target": b.pid})
    return room, clock, match, a, b, c, d


def end_duel(match, clock, winner):
    clock.t += config.COUNTDOWN + config.BET_TIME
    match.tick()
    match.tick()
    assert match.duel_stage == "play"
    match.duel.finish(winner)
    match.tick()
    clock.t += config.DUEL_REVEAL
    match.tick()
    assert match.duel is None


@pytest.mark.parametrize("result, change", [("a", {"c": 2, "d": -1}), ("b", {"c": -2, "d": 1}), (None, {"c": 0, "d": 0})])
def test_bets_are_paid_when_the_duel_ends(result, change):
    room, clock, match, a, b, c, d = duel_with_spectators()
    players = match.game.players
    assert match.view(c)["duel"]["bet"] == (None, 0) and "bet" not in match.view(a)["duel"]
    for msg in ({"on": a.pid, "coins": 3}, {"on": c.pid, "coins": 1}, {"on": a.pid, "coins": True}, {"on": None}, {"on": a.pid, "coins": -1}):
        room.receive(c, {"t": "bet", **msg})
    room.receive(a, {"t": "bet", "on": a.pid, "coins": 1})
    assert match.bets == {}
    room.receive(c, {"t": "bet", "on": b.pid, "coins": 1})
    room.receive(c, {"t": "bet", "on": a.pid, "coins": 2})           # si può cambiare idea
    room.receive(d, {"t": "bet", "on": b.pid, "coins": 1})
    room.receive(a, {"t": "ready"})
    room.receive(b, {"t": "ready"})
    assert match.duel_countdown                                       # hanno puntato tutti: si parte subito
    end_duel(match, clock, {"a": a.pid, "b": b.pid, None: None}[result])
    assert players[c.pid].coins == 6 + change["c"] and players[d.pid].coins == 6 + change["d"]
    assert match.bets == {}


def test_ready_duelists_wait_a_moment_for_the_bets():
    room, clock, match, a, b, c, d = duel_with_spectators()
    room.receive(a, {"t": "ready"})
    room.receive(b, {"t": "ready"})
    assert not match.duel_countdown
    clock.t += config.BET_TIME - config.COUNTDOWN
    match.tick()
    assert match.duel_countdown
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play"
    room.receive(c, {"t": "bet", "on": a.pid, "coins": 1})            # troppo tardi
    assert match.bets == {}


def test_who_has_no_coins_cannot_bet_and_who_leaves_loses_nothing():
    room, clock, match, a, b, c, d = duel_with_spectators()
    match.game.players[d.pid].coins = 0
    assert "bet" not in match.view(d)["duel"]
    room.receive(d, {"t": "bet", "on": a.pid, "coins": 1})
    room.receive(c, {"t": "bet", "on": a.pid, "coins": 2})
    match.remove_player(c.pid)
    assert match.bets == {}
    room.receive(a, {"t": "ready"})
    room.receive(b, {"t": "ready"})
    end_duel(match, clock, a.pid)


def reconnect(room, token):
    again = Conn(local=False)
    room.add_conn(again)
    room.receive(again, {"t": "hello", "role": "phone", "token": token})
    return again


def test_a_spectator_leaving_and_returning_does_not_touch_the_duel():
    room, clock, match, a, b, c, d = duel_with_spectators()
    token = room.players[c.pid].token
    room.drop_conn(c)
    reconnect(room, token)
    assert match.duel.connected == {a.pid, b.pid}


def test_who_is_away_at_the_ready_screen_counts_as_ready():
    room, clock, match, a, b = start_duel("duel_magic")
    token = room.players[b.pid].token
    room.drop_conn(b)
    room.receive(a, {"t": "ready"})
    match.tick()
    assert match.duel_countdown == clock.t + config.COUNTDOWN
    again = reconnect(room, token)                  # è tornato prima del via: gioca normalmente
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play" and match.view(again)["duel"]["data"]["bar"]


def test_host_skip_starts_the_duel_even_with_someone_away():
    room, clock, match, a, b = start_duel("duel_magic")
    room.drop_conn(b)
    match.skip()
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play"


def play_duel(match, clock, players, monkeypatch, step=0.05):
    """I bot giocano il duello fino alla fine; ritorna la vista della schermata con il vincitore."""
    monkeypatch.setattr("time.monotonic", lambda: clock.t)          # i bot contano il tempo del test
    bots = {c.pid: SimpleNamespace(pid=c.pid, memory={}, rng=random.Random(c.pid), speed=1.0) for c in players}
    for _ in range(int(400 / step)):
        if match.duel_stage == "done":
            return match.view(players[0])["duel"]
        clock.t += step
        for conn in players:
            state = match.duel.phone_state(conn.pid)
            for data in mg_inputs(match.duel.id, json.loads(json.dumps(state)), bots[conn.pid]):
                match.duel.on_input(conn.pid, data, clock.t)
        match.tick()
    raise AssertionError("il duello non finisce")


@pytest.mark.parametrize("game_id", list(DUELS))
@pytest.mark.parametrize("away", ["sfidante", "sfidato"])
@pytest.mark.parametrize("when", ["ready", "play"])
def test_a_duel_with_someone_away_ends_without_a_draw(game_id, away, when, monkeypatch):
    room, clock, match, a, b = start_duel(game_id)
    gone, here = (a, b) if away == "sfidante" else (b, a)
    if when == "ready":
        room.drop_conn(gone)
    room.receive(here, {"t": "ready"})
    if when == "play":
        room.receive(gone, {"t": "ready"})
    clock.t += config.COUNTDOWN
    match.tick()
    clock.t += config.COUNTDOWN
    match.tick()
    assert match.duel_stage == "play"
    if when == "play":
        room.drop_conn(gone)
    assert play_duel(match, clock, [here], monkeypatch)["winner"] in match.duel.pids


@pytest.mark.parametrize("game_id", list(DUELS))
def test_a_duel_with_nobody_there_is_a_draw(game_id):
    room, clock, match, a, b = start_duel(game_id)
    room.drop_conn(a)
    room.drop_conn(b)
    coins = [p.coins for p in match.game.players.values()]
    run_duel(match, clock)
    assert [p.coins for p in match.game.players.values()] == coins


def test_five_minutes_without_touching_disconnects_nobody():
    """Solo i ping di net.js: nessun limite di inattività, e il ping non è un'azione di gioco."""
    room, clock = make_room()
    phones = [join(room, "Ada", "gatto", "#e6394a"), join(room, "Bea", "cane", "#1d8fe1")]
    for _ in range(150):
        clock.t += 2
        for conn in phones:
            room.receive(conn, {"t": "ping", "c": clock.t})
        room.tick()
    assert [p.connected for p in room.players.values()] == [True, True] and room.match is None


def test_windows_is_asked_to_stay_awake_only_while_the_game_is_open(monkeypatch):
    import ctypes
    import run
    asked = []
    kernel = SimpleNamespace(SetThreadExecutionState=asked.append)
    monkeypatch.setattr(ctypes, "windll", SimpleNamespace(kernel32=kernel), raising=False)
    monkeypatch.setattr(run.sys, "platform", "win32")
    run.stay_awake(True)
    run.stay_awake(False)
    assert asked == [0x80000003, 0x80000000]
