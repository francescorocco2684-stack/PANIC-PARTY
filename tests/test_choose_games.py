"""Scelta dei minigiochi: «Tutti», «Nessuno», «Uno per tipo» e il turno corto dei compagni finti."""
import random
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

import config
from server import settings
from tests.test_minigames import make
from tests.test_room import join, make_room
from tests.test_solo import WHO
from tests.test_turns import Table

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from compagni import live_inputs  # noqa: E402


def room(n, **patch):
    r, _ = make_room()
    conns = [join(r, *WHO[i]) for i in range(n)]
    r.receive(conns[0], {"t": "settings", "set": patch})
    return r, conns


def test_none_chosen_stays_none_and_says_why():
    r, conns = room(2, minigames=[])
    assert r.settings["minigames"] == [] and settings.blocked(r.settings, 2) == "Scegli almeno un minigioco"
    r.receive(conns[0], {"t": "start"})
    assert r.match is None and r.view(conns[0])["startBlock"]
    r.receive(conns[0], {"t": "settings", "set": {"minigames": ["mime"]}})
    assert "3 giocatori" in settings.blocked(r.settings, 2) and settings.blocked(r.settings, 3) is None


def play_one(r):
    mg = r.match.mg_class
    r.match.game.award([])
    r.match._next()
    return mg.id


def test_one_of_each_plays_every_playable_game_once():
    r, conns = room(3, mode="solo", target=config.SOLO_EACH, minigames=["quiz", "memory", "mime", "tug_of_war"])
    r.receive(conns[0], {"t": "start"})
    match = r.match
    assert match.game.count == 4 - (1 if match.bag.registry["tug_of_war"].min_players > 3 else 0)
    seen = []
    while match.phase != "end":
        seen.append(play_one(r))
    assert len(seen) == len(set(seen)) == match.game.count


def test_one_of_each_shrinks_when_someone_leaves_before_the_start():
    r, conns = room(3, mode="solo", target=config.SOLO_EACH, minigames=["quiz", "mime"])
    r.receive(conns[0], {"t": "start"})
    match = r.match
    assert match.game.count == 2
    r.remove_player(conns[2].pid)
    assert match.game.count == 1 and match.mg_class.id == "quiz"
    assert play_one(r) == "quiz" and match.phase == "end"


def test_a_bot_turn_is_short():
    game = make("mime", 3)
    game.bots = {game.actor}
    game.go("mime", 100.0, 120)
    assert game.until == 100.0 + config.BOT_TURN
    game.go("reveal", 100.0, 120)
    assert game.until == 220.0


@pytest.mark.parametrize("game_id", ["mime", "forbidden", "emotion", "who_am_i"])
def test_companions_play_the_live_games_slowly_from_what_their_phone_gets(game_id):
    table = Table(game_id, 3)
    bots = {c.pid: SimpleNamespace(pid=c.pid, memory={}, rng=random.Random(c.pid)) for c in table.conns}
    sent = []

    def step():
        if not table.room.match.mg:
            return True
        for pid, bot in bots.items():
            data = table.game.phone_state(pid)
            for payload in live_inputs(game_id, data, bot, table.clock.t):
                sent.append((pid, table.clock.t, payload))
                table.send(pid, **payload)
                if not table.room.match.mg:
                    return True
        return table.clock.t > 400

    table.until(step, step=0.5)
    assert sent and all(p["a"] != "foul" for _, _, p in sent)
    times = {}
    for pid, t, payload in sent:                    # mai raffiche: ci pensa come una persona
        if payload["a"] in ("guess", "know", "asked"):
            assert t - times.get(pid, -99) >= 5.9, (pid, t)
            times[pid] = t
