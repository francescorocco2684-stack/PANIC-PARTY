"""Fuga a ostacoli: il percorso è sempre superabile, i gesti li giudica il server, la gara finisce."""
import json
import random
import shutil
import subprocess
from pathlib import Path

import pytest

import config
from minigames.escape import TALL, act, advance, course, lands, runner
from tests.test_minigames import finish, make, run_until


def path(rows):
    """Una corsia per riga, mai siepe alta, spostandosi al massimo di una; None se non esiste."""
    reach = [{1: None}]
    for row in rows:
        here = {}
        for lane in range(3):
            if row["cells"][lane] != TALL:
                for before in reach[-1]:
                    if abs(before - lane) <= 1:
                        here[lane] = before
        if not here:
            return None
        reach.append(here)
    lane, lanes = next(iter(reach[-1])), []
    for here in reversed(reach[1:]):
        lanes.append(lane)
        lane = here[lane]
    return lanes[::-1]


def test_every_course_can_be_run_to_the_end():
    for seed in range(1000):
        rows = course(random.Random(seed))
        lanes = path(rows)
        assert lanes, seed
        p = runner(1)
        for row, lane in zip(rows, lanes):
            t = row["t"] - .2
            advance(p, rows, t)
            lands(p, t)
            while p["lane"] != lane:
                act(p, "right" if lane > p["lane"] else "left", t)
            move = {"low": "up", "hang": "down"}.get(row["cells"][lane])
            if move:
                act(p, move, t)
        advance(p, rows, rows[-1]["t"])
        assert p["out"] is None, (seed, p["out"])
        assert rows[-1]["t"] >= config.ESCAPE_LIMIT - 2


def test_who_does_nothing_is_out_early_and_falls_together_tie():
    game = make("escape", 3)
    now = finish(game, 100.0)
    assert now - 100 < config.ESCAPE_INTRO + 11 + config.ESCAPE_LAG + config.ESCAPE_SHOW
    assert all(p["out"] <= 10.2 for p in game.runners.values())
    assert game.result() == []                              # nessuno ha giocato


def test_gestures_are_judged_at_the_time_of_the_finger():
    game = make("escape", 3)
    begin, (a, b, c) = game.begin, game.pids
    for p in (a, b):
        game.runners[p]["lane"] = 1                          # la prima staccionata è al centro, a 3 s
    game.runners[c]["lane"] = 1
    game.tick(begin + 2.9)
    game.on_input(a, {"a": "up", "t": (begin + 2.8) * 1000}, begin + 3.2)       # arriva tardi ma il dito era in tempo
    game.on_input(b, {"a": "up", "t": (begin + 1.0) * 1000}, begin + 3.2)       # oltre il mezzo secondo: non si torna così indietro
    for junk in ({"a": "up", "t": "x"}, {"a": "fly", "t": 1}, {"a": "up", "t": float("nan")}, {"a": "up"}):
        game.on_input(c, junk, begin + 2.9)
    game.tick(begin + 3.6)
    assert game.runners[a]["out"] is None and game.runners[c]["out"] == 3.0
    assert game.runners[b]["out"] is None                    # saltato a 2,7: in aria fino a 3,35
    run_until(game, lambda: game.done, begin + 3.6)
    assert game.ranking()[-1] == [c]


def test_two_left_the_last_one_wins_and_the_one_who_left_the_game_does_not_block():
    game = make("escape", 2)
    a, b = game.pids
    game.runners[a].update(out=8.4, next=4)
    game.runners[b]['next'] = 4
    game.tick(game.begin + 9)
    assert game.until and game.ranking() == [[b], [a]]
    game = make("escape", 3)
    game.set_connected(1, False, 100)
    game.remove_player(2, 101)
    finish(game, 101)


def test_phone_moves_match_the_server():
    """Le stesse mosse, in JavaScript e in Python, fanno cadere nello stesso punto."""
    node = shutil.which("node")
    if not node:
        pytest.skip("serve Node")
    rows = course(random.Random(5))
    rng = random.Random(9)
    lanes, gestures = path(rows), []
    for row, lane in zip(rows, lanes):
        move = {"low": "up", "hang": "down"}.get(row["cells"][lane], "left")
        gestures.append([round(row["t"] - rng.uniform(.01, .7), 3), move if rng.random() < .7 else rng.choice(["up", "down", "left", "right"])])
    gestures.sort()
    outs = []
    for start in range(3):
        for skip in range(0, 40, 4):
            p = runner(start)
            for t, a in gestures[skip:]:
                advance(p, rows, t)
                if p["out"] is None:
                    lands(p, t)
                    act(p, a, t)
            advance(p, rows, 500)
            outs.append(p["out"])
    moves = [config.ESCAPE_JUMP, config.ESCAPE_ROLL, config.ESCAPE_BUFFER]
    script = f"""globalThis.document = {{ querySelector: () => null }};
const {{ runner, act, lands, advance }} = await import({json.dumps((Path('web/js/escape.js').resolve()).as_uri())});
const rows = {json.dumps(rows)}, gestures = {json.dumps(gestures)}, moves = {json.dumps(moves)}, outs = [];
for (let start = 0; start < 3; start++) for (let skip = 0; skip < 40; skip += 4) {{
  const p = runner(start);
  for (const [t, a] of gestures.slice(skip)) {{ advance(p, rows, t, moves); if (p.out === null) {{ lands(p, t, moves); act(p, a, t, moves); }} }}
  advance(p, rows, 500, moves); outs.push(p.out);
}}
console.log(JSON.stringify(outs));"""
    got = subprocess.run([node, "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout
    assert json.loads(got) == outs
