"""«Solo minigiochi»: punti, classifica generale, podio, uscite e rientri."""
import json

import pytest

import config
from game.players import ANIMALS, COLORS
from game.solo import Solo, places
from server.solo import SoloMatch
from tools.bot_inputs import mg_inputs
from tests.test_room import join, last, make_room, phone

WHO = [(f"Giocatore{i}", a, c) for i, (a, c) in enumerate(zip(ANIMALS, COLORS))]


def test_points_ties_and_absent():
    solo = Solo(range(1, 8), 5)
    solo.award([[1, 2], [3], [4], [5], [6]])            # 7 non ha partecipato
    assert solo.players == {1: 10, 2: 10, 3: 5, 4: 3, 5: 2, 6: 1, 7: 0}
    assert places(solo.players) == {1: 1, 2: 1, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7}
    assert solo.winners() == [1, 2]
    assert all(r["move"] == 0 for r in solo.standings())
    solo.award([[7], [3]])
    row = {r["pid"]: r for r in solo.standings()}
    assert row[7]["total"] == 10 and row[7]["place"] == 2 and row[7]["move"] == 5 and row[7]["from"] == 6
    assert row[3]["total"] == 12 and row[3]["place"] == 1 and row[3]["move"] == 2


def start(n, count=5):
    room, clock = make_room()
    conns = [join(room, *WHO[i]) for i in range(n)]
    room.receive(conns[0], {"t": "settings", "set": {"mode": "solo", "target": count}})
    room.receive(conns[0], {"t": "start"})
    assert isinstance(room.match, SoloMatch)
    return room, clock, conns


def step(room, clock, seconds=0.1):
    clock.t += seconds
    room.tick()


def run_until(room, clock, phase, act=None):
    for _ in range(20000):
        if room.match.phase == phase:
            return
        if act:
            act()
        step(room, clock)
    raise AssertionError(f"mai in {phase}, fermo in {room.match.phase}")


def play_one(room, clock, conns):
    run_until(room, clock, "minigame", lambda: [room.receive(c, {"t": "ready"}) for c in conns if c.pid])

    def inputs():
        match = room.match
        for c in conns:
            if c.pid in room.players and match.mg and room.rng.random() < 0.3:
                state = json.loads(json.dumps(match.mg.phone_state(c.pid)))
                for data in mg_inputs(match.mg.id, state, _Bot(c.pid, room.rng)):
                    room.receive(c, {"t": "mg", "d": data})
    run_until(room, clock, "results", inputs)


class _Bot:
    def __init__(self, pid, rng):
        self.pid, self.rng, self.memory, self.speed, self.state = pid, rng, {}, 1, {}


@pytest.mark.parametrize("n", [2, 3, 6, 10])
def test_a_whole_game(n):
    room, clock, conns = start(n)
    host = conns[0]
    for k in range(1, 6):
        assert room.view(host)["solo"] == {"k": k, "n": 5}
        play_one(room, clock, conns)
        view = room.view(host)
        assert view["solo"]["k"] == k and len(view["results"]["rows"]) == n
        assert "turn" not in view and "round" not in view and "hp" not in view["players"][0]
        run_until(room, clock, "table")
        assert [r["total"] for r in room.view(host)["standings"]] == sorted(room.match.game.players.values(), reverse=True)
        room.receive(host, {"t": "host", "a": "skip"})
    assert room.match.over
    view = room.view(conns[-1])
    best = max(room.match.game.players.values())
    assert view["winners"] == [p for p, total in room.match.game.players.items() if total == best]
    room.receive(host, {"t": "host", "a": "lobby"})
    assert room.match is None and room.settings["mode"] == "solo"


@pytest.mark.parametrize("phase", ["prelobby", "minigame", "results", "table", "end"])
def test_leaving_and_coming_back_in_every_phase(phase):
    room, clock, conns = start(3)
    token = last(conns[1], "welcome")["token"]
    pid = conns[1].pid
    if phase == "minigame":
        run_until(room, clock, "minigame", lambda: [room.receive(c, {"t": "ready"}) for c in conns])
    elif phase != "prelobby":
        play_one(room, clock, conns)
        if phase in ("table", "end"):
            run_until(room, clock, "table")
        if phase == "end":
            room.match.game.played = 5
            room.receive(conns[0], {"t": "host", "a": "skip"})
    assert room.match.phase == phase
    total = room.match.game.players[pid]
    room.drop_conn(conns[1])
    step(room, clock)
    assert pid in room.match.game.players
    back = phone(room, token)
    step(room, clock)
    assert back.pid == pid and room.match.game.players[pid] == total
    room.drop_conn(back)                       # e da assente non ferma niente
    here = [conns[0], conns[2]]
    for _ in range(5):
        if room.match.over:
            break
        if room.match.phase != "table":
            play_one(room, clock, here) if room.match.phase != "results" else None
            run_until(room, clock, "table")
        room.receive(conns[0], {"t": "host", "a": "skip"})
    assert room.match.over and pid in room.match.game.players


def test_nobody_presses_the_table_goes_on_by_itself():
    room, clock, conns = start(2)
    play_one(room, clock, conns)
    run_until(room, clock, "table")
    step(room, clock, config.SOLO_TABLE_TIME + 1)
    assert room.match.phase == "prelobby"


@pytest.mark.parametrize("phase", ["prelobby", "minigame", "results", "table"])
def test_host_removes_players_and_quits(phase):
    room, clock, conns = start(3)
    if phase == "minigame":
        run_until(room, clock, "minigame", lambda: [room.receive(c, {"t": "ready"}) for c in conns])
    elif phase != "prelobby":
        play_one(room, clock, conns)
        if phase == "table":
            run_until(room, clock, "table")
    gone = conns[2].pid
    room.receive(conns[0], {"t": "host", "a": "remove", "pid": gone})
    step(room, clock)
    assert gone not in room.match.game.players and room.match.phase == phase
    assert all(p["id"] != gone for p in room.view(conns[0])["players"])
    room.receive(conns[0], {"t": "host", "a": "remove", "pid": conns[1].pid})
    step(room, clock)
    assert room.match.over and room.view(conns[0])["winners"] == [conns[0].pid]
    room.receive(conns[0], {"t": "host", "a": "quit"})
    assert room.match is None


def test_board_messages_are_ignored():
    room, clock, conns = start(2)
    for msg in ({"t": "act", "a": "roll"}, {"t": "act", "a": "discard", "index": 0}, {"t": "bet", "on": 1, "coins": 1},
                {"t": "host", "a": "skipTurn", "pid": conns[1].pid}):
        room.receive(conns[0], msg)
    step(room, clock)
    assert room.match.phase == "prelobby"
