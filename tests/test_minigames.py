"""Ogni minigioco: partite senza rete, classifiche e casi limite."""
import json
import random
import shutil
import subprocess
from pathlib import Path

import pytest

import config
from minigames import REGISTRY, Bag
from minigames.duels import DUELS


def make(game_id, n=4, seed=1):
    game = REGISTRY[game_id](list(range(1, n + 1)), random.Random(seed))
    game.start(100.0)
    return game


def run_until(game, condition, now, step=0.05, limit=300):
    end = now + limit
    while not condition() and now < end:
        now += step
        game.tick(now)
    assert condition(), "il gioco non avanza"
    return now


def finish(game, now):
    return run_until(game, lambda: game.done, now, limit=game.hard_limit)


def flat(groups):
    return [p for g in groups for p in g]


@pytest.mark.parametrize("game_id", list(REGISTRY))
@pytest.mark.parametrize("players", [2, 3, 7, 10])
def test_ends_by_itself_and_nobody_wins_by_doing_nothing(game_id, players):
    if REGISTRY[game_id].min_players > players:
        pytest.skip("troppo pochi")
    game = make(game_id, players)
    game.tv_state()
    game.phone_state(1)
    now = finish(game, 100.0)
    assert now - 100 <= game.hard_limit
    everyone = flat(game.ranking())
    assert sorted(everyone) == list(range(1, players + 1))
    assert set(flat(game.result())) == set(everyone) - game.inactive()
    for pid in everyone:
        assert isinstance(game.score_text(pid), str)


@pytest.mark.parametrize("game_id", list(REGISTRY))
def test_garbage_input_and_disconnections(game_id):
    game = make(game_id, 5)
    rng = random.Random(3)
    junk = [None, 1, "x", [], {}, {"a": None}, {"a": "tap", "x": []}, {"a": "press", "ms": "1"},
            {"a": "press", "c": 99, "r": "1"}, {"a": "pick", "door": -1}, {"a": "answer", "c": []},
            {"a": "pass", "to": "1", "s": 1}, {"a": "guess", "text": 5}, {"a": "stroke", "pts": "a"},
            {"a": "tilt", "x": float("nan"), "y": {}}, {"a": "shake", "n": float("inf")},
            {"a": "price", "v": -1}, {"a": "vote", "i": 1e9}, {"a": "lie", "text": None},
            {"a": "choose", "i": "0"}, {"a": "hit", "i": None, "s": None}]
    now = 100.0
    for i in range(2000):
        now += 0.05
        game.on_input(rng.randrange(0, 7), rng.choice(junk), now)
        game.tick(now)
        if i == 20:
            game.set_connected(2, False, now)
        if i == 40:
            game.remove_player(3, now)
        if i == 60:
            game.set_connected(2, True, now)
        if game.done:
            break
    finish(game, now)
    assert 3 not in flat(game.ranking())


def test_bag_draws_everything_before_repeating():
    bag = Bag(random.Random(1))
    for _ in range(3):
        assert {bag.draw(5).id for _ in range(len(REGISTRY))} == set(REGISTRY)


def test_bag_respects_minimum_and_choice():
    bag = Bag(random.Random(1))
    assert all(bag.draw(2).min_players <= 2 for _ in range(40))
    only = Bag(random.Random(1), enabled=["quiz", "memory"])
    assert {only.draw(4).id for _ in range(6)} == {"quiz", "memory"}


def test_tap_race_ranking_and_anti_autoclick():
    game = make("tap_race", 3)
    for i in range(1000):                            # 1000 tocchi in un secondo
        game.on_input(1, {"a": "tap"}, 100 + i / 1000)
    assert game.taps[1] <= config.MAX_TAPS_PER_SEC + config.TAP_BURST + 1
    for i in range(5):
        game.on_input(2, {"a": "tap"}, 102 + i)
    assert game.ranking() == [[1], [2], [3]]
    assert game.result() == [[1], [2]]


def test_races_show_the_ending_before_the_ranking():
    race = make("tap_race", 2)
    now = run_until(race, lambda: race.until, 100.0)
    race.on_input(1, {"a": "tap"}, now)
    assert not race.done and race.taps[1] == 0 and race.tv_state()["over"] and race.tv_state()["deadline"] == 0
    assert finish(race, now) - now == pytest.approx(config.TAP_SHOW, abs=0.1)

    tug = make("tug_of_war", 2)
    winner = next(p for p in tug.pids if tug.team[p] == 1)
    now = 100.0
    while not tug.until:
        now += 0.1
        tug.on_input(winner, {"a": "tap"}, now)
        tug.tick(now)
    state = tug.phone_state(winner)
    assert not tug.done and state["over"] and state["win"] == state["team"] == 1
    finish(tug, now)
    assert tug.ranking()[0] == [winner]


def test_hot_potato_survivor_celebrates_without_a_bomb():
    game = make("hot_potato", 2)
    now = run_until(game, lambda: game.until, 100.0)
    state = game.tv_state()
    assert not game.done and state["over"] and state["holder"] is None and len(game.order) == 1
    finish(game, now)


def test_reflex_early_press_eliminates_and_fastest_wins():
    game = make("reflex", 3)
    game.on_input(3, {"a": "press", "r": 1, "early": True}, 100.1)
    now = 100.0
    for round_ in range(1, config.REFLEX_ROUNDS + 1):
        now = run_until(game, lambda: game.stage == "green" and game.round == round_, now, 0.01)
        game.on_input(1, {"a": "press", "r": round_, "ms": 300}, now + 0.32)
        game.on_input(2, {"a": "press", "r": round_, "ms": 250}, now + 0.27)
        game.on_input(2, {"a": "press", "r": round_, "ms": 100}, now + 0.3)    # doppio: ignorato
    finish(game, now + 0.4)
    assert game.result() == [[2], [1]]
    assert game.score_text(3) == "partenza falsa"


@pytest.mark.parametrize("reaction", [10, 5000, -1, None, "200", True])
def test_reflex_rejects_implausible_times(reaction):
    game = make("reflex", 2)
    now = run_until(game, lambda: game.stage == "green", 100.0, 0.01)
    game.on_input(1, {"a": "press", "r": 1, "ms": reaction}, now + 0.4)
    assert 1 not in game.times and 1 not in game.out


def test_quiz_scores_correctness_and_speed():
    game = make("quiz", 3)
    now = 100.0
    for q in range(config.QUIZ_QUESTIONS):
        now = run_until(game, lambda: game.stage == "ask" and game.index == q, now)
        right = game.questions[q][2]
        game.on_input(1, {"a": "answer", "q": q, "c": right}, now + 1)
        game.on_input(2, {"a": "answer", "q": q, "c": right}, now + 5)
        game.on_input(3, {"a": "answer", "q": q, "c": (right + 1) % 4}, now + 1)
    finish(game, now + 6)
    assert game.ranking() == [[1], [2], [3]] and game.points[3] == 0


def test_quiz_data():
    from minigames.data.quiz_it import QUESTIONS
    assert len(QUESTIONS) >= 100
    assert len({q[0] for q in QUESTIONS}) == len(QUESTIONS)
    assert all(len(q) == 5 and len(set(q[1:])) == 4 for q in QUESTIONS)


def test_trap_doors_always_leaves_a_survivor():
    for seed in range(40):
        game = make("trap_doors", 6, seed)
        now, rng = 100.0, random.Random(seed)
        while not game.done:
            if game.stage == "choose":
                for pid in game._alive():
                    game.on_input(pid, {"a": "pick", "door": rng.randrange(game.doors)}, now)
            now += 0.5
            game.tick(now)
        assert game._alive()
        winners = game.ranking()[0]
        assert set(winners) == set(game._alive())


def test_hot_potato_pass_and_single_winner():
    game = make("hot_potato", 4)
    holder = game.holder
    other = next(p for p in game.pids if p != holder)
    game.on_input(holder, {"a": "pass", "to": other, "s": game.serial}, 100.1)
    assert game.holder == holder                     # prima va superata la prova
    while not game.passed_challenge:
        game.on_input(holder, {"a": "hit", "i": game.hits, "s": game.serial}, 100.2)
    game.on_input(holder, {"a": "pass", "to": other, "s": game.serial}, 100.3)
    assert game.holder == other
    finish(game, 100.3)
    assert len(game.order) == 3
    assert len(game.ranking()[0]) == 1 and game.ranking()[-1] == [game.order[0]]


def test_hot_potato_fuse_starts_when_seen_and_lasts_at_least_ten_seconds():
    for seed in range(30):
        game = make("hot_potato", 3, seed)
        assert not game.fuse
        game.on_input(game.holder, {"a": "seen", "s": game.serial}, 101.0)
        assert 111.0 <= game.fuse <= 121.0
    unseen = make("hot_potato", 3)
    now = run_until(unseen, lambda: unseen.fuse, 100.0)
    assert now - 100 <= config.POTATO_SEEN_WAIT + 0.1 and unseen.fuse - now >= 10


def test_memory_wrong_color_is_out():
    game = make("memory", 3)
    now = run_until(game, lambda: game.stage == "input", 100.0)
    for i, color in enumerate(game.sequence):
        game.on_input(1, {"a": "press", "c": color}, now + i * 0.1)
    game.on_input(2, {"a": "press", "c": (game.sequence[0] + 1) % 4}, now)
    finish(game, now + 1)
    assert game.ranking()[0] == [1] and 2 in game.failed
    assert 3 in game.inactive()


def test_tug_uses_team_average_and_contribution():
    game = make("tug_of_war", 3)
    team = {s: [p for p in game.pids if game.team[p] == s] for s in (0, 1)}
    big, small = sorted(team.values(), key=len, reverse=True)
    assert (len(big), len(small)) == (2, 1)
    for i in range(20):
        game.on_input(small[0], {"a": "tap"}, 101 + i * 0.5)
    for i in range(12):
        game.on_input(big[0], {"a": "tap"}, 101 + i * 0.5)
    for i in range(10):
        game.on_input(big[1], {"a": "tap"}, 101 + i * 0.5)
    finish(game, 115.0)
    # 20 di media contro 11: vince il giocatore da solo anche con meno tocchi totali
    assert game.ranking() == [[small[0]], [big[0]], [big[1]]]


# --- minigiochi 3, 7, 10, 11, 12, 13 ---

def test_text_tolerance():
    from minigames.text import clean, close, matches
    assert matches("  Perché ", "perche")
    assert matches("ellefante", "elefante")
    assert not matches("cane", "pane")           # parole corte: nessun errore ammesso
    assert close("elefanti!!", "elefante") or matches("elefanti!!", "elefante")
    assert clean("x" * 100, 10) == "x" * 10
    assert clean(7, 10) == ""


def draw_turn(game, now):
    drawer = game.drawer
    game.handle(drawer, {"a": "choose", "i": 0}, now)
    assert game.stage == "draw"
    return drawer


def test_draw_everyone_draws_once_and_scores():
    game = make("draw_guess", 4)
    now, drawers = 100.0, []
    while not game.done:
        drawer = draw_turn(game, now)
        drawers.append(drawer)
        others = [p for p in game.pids if p != drawer]
        game.handle(others[0], {"a": "guess", "text": game.word.upper()}, now)
        assert game.guessed[others[0]] == 100
        now += game.draw_time / 2
        game.handle(others[1], {"a": "guess", "text": game.word}, now)
        assert game.guessed[others[1]] == 75
        game.handle(others[2], {"a": "guess", "text": "zzzzzz"}, now)
        now = run_until(game, lambda: game.stage == "reveal", now)
        assert game.drawer_points == 67
        now = run_until(game, lambda: game.done or game.stage == "choose", now)
    assert sorted(drawers) == game.pids


def test_draw_next_at_once_when_all_guessed_and_skips_absent_drawer():
    game = make("draw_guess", 3)
    drawer = draw_turn(game, 100.0)
    for p in game.pids:
        if p != drawer:
            game.handle(p, {"a": "guess", "text": game.word}, 101.0)
    assert game.stage == "reveal"
    absent = game.queue[0]
    game.set_connected(absent, False, 101.0)
    run_until(game, lambda: game.stage == "choose", 101.0)
    assert game.drawer != absent and game.turn == 3


def test_draw_automatic_word_and_time_by_players():
    assert [make("draw_guess", n).draw_time for n in (3, 5, 6, 7, 8, 10)] == [45, 45, 35, 35, 25, 25]
    game = make("draw_guess", 3)
    run_until(game, lambda: game.stage == "draw", 100.0)
    assert game.word in game.options


def test_draw_rejects_bad_strokes():
    game = make("draw_guess", 3)
    drawer = draw_turn(game, 100.0)
    game.drain_tv()
    other = next(p for p in game.pids if p != drawer)
    stroke = {"a": "stroke", "pts": [[1, 2]], "new": True, "c": 0, "w": 0}
    game.handle(other, stroke, 100.0)
    game.handle(drawer, {**stroke, "pts": [[1, 2000]]}, 100.0)
    game.handle(drawer, {**stroke, "c": 99}, 100.0)
    assert not game.strokes and not game.drain_tv()
    game.handle(drawer, stroke, 100.0)
    assert game.tv_snapshot()[0]["strokes"][0]["pts"] == [[1, 2]]
    assert game.phone_state(other)["word"] is None


def test_maze_is_the_same_for_all_and_changes_every_game():
    a, b = make("tilt_ball", 3, seed=1), make("tilt_ball", 3, seed=2)
    assert a.phone_state(1)["maze"] == a.phone_state(2)["maze"] != b.phone_state(1)["maze"]
    assert make("shake_bottle").motion and not a.motion and not make("quiz").motion


def test_tilting_moves_only_your_own_ball():
    game = make("tilt_ball", 2)
    before = game.tv_state()["balls"]
    now = 100.0
    for _ in range(20):
        now += 0.05
        game.handle(1, {"a": "tilt", "x": 1, "y": 1}, now)
        game.tick(now)
    after = game.tv_state()["balls"]
    assert after[1] != before[1] and after[2] == before[2]


def test_the_big_maze_can_be_finished_in_time():
    from tools.bot_inputs import tilt_ball
    for seed in range(8):
        game, rng, memory, now = make("tilt_ball", 2, seed), random.Random(seed), {}, 100.0
        assert game.maze.to_goal[(0, 0)] >= config.BALL_MIN_PATH
        while not game.done:
            now += 0.05
            for data in tilt_ball(game.phone_state(1), None, memory, rng):
                game.handle(1, data, now)
            game.tick(now)
        assert 1 in game.finished and game.ranking() == [[1], [2]]


def test_shaking_faster_fills_the_bottle_first():
    game = make("shake_bottle", 2)
    now = 100.0
    while not game.done:
        now += 0.1
        game.handle(1, {"a": "shake", "n": 2}, now)
        if int(now * 10) % 4 == 0:
            game.handle(2, {"a": "shake", "n": 0.5}, now)
        game.tick(now)
    assert game.ranking() == [[1], [2]]


def test_dragon_punishes_hits_on_the_shield():
    game = make("dragon", 2)
    start, end = (t / 1000 for t in game.phone_state(1)["shields"][0])
    game.handle(1, {"a": "tap"}, 100.5)
    hp = game.phone_state(1)["hp"]
    game.handle(1, {"a": "tap"}, start + 0.1)            # entro la tolleranza
    assert game.phone_state(1)["hp"] == hp
    game.handle(1, {"a": "tap"}, (start + end) / 2)
    assert game.phone_state(1)["hp"] == hp - 1
    assert game.phone_state(2)["hp"] == hp


def test_dragon_ends_with_the_best_hero():
    game = make("dragon", 3)
    for pid, taps in ((1, 3), (2, 6), (3, 6)):
        for k in range(taps):
            game.handle(pid, {"a": "tap"}, 100.1 + k * 0.2)
    now = run_until(game, lambda: game.until, 100.0)
    assert game.tv_state()["best"] == [2, 3] and game.phone_state(1)["over"] and not game.done
    game.handle(1, {"a": "tap"}, now)
    assert game.damage[1] == 3
    finish(game, now)


def test_estimate_closest_wins():
    game = make("estimate", 3)
    now = 100.0
    while not game.done:
        if game.stage == "ask":
            answer = game.questions[game.index][2]
            game.handle(1, {"a": "guess", "q": game.index, "v": answer}, now)
            game.handle(2, {"a": "guess", "q": game.index, "v": answer * 3 // 2}, now)
        now += 0.5
        game.tick(now)
    assert game.ranking() == [[1], [2], [3]]


def test_estimate_questions_are_valid():
    from minigames.data.estimates_it import QUESTIONS
    assert len(QUESTIONS) >= 60 and len({q[1] for q in QUESTIONS}) == len(QUESTIONS)
    for icon, text, answer, unit in QUESTIONS:
        assert icon and unit and text.endswith("?")
        assert type(answer) is int and 20 <= answer <= 9_999_999, text


def test_estimate_hides_the_answer_until_the_reveal():
    game = make("estimate", 2)
    assert game.tv_state()["answer"] is None and game.phone_state(1)["answer"] is None
    for bad in (1.5, -1, True, "330", 10_000_000):
        game.handle(1, {"a": "guess", "q": 0, "v": bad}, 100.0)
    assert game.phone_state(1)["mine"] is None
    game.handle(1, {"a": "guess", "q": 0, "v": 100}, 100.0)
    game.handle(2, {"a": "guess", "q": 0, "v": 200}, 100.0)
    assert game.stage == "reveal" and game.tv_state()["answer"] == game.questions[0][2]


def test_liar_rejects_the_truth_and_your_own_lie():
    game = make("liar", 3)
    truth = game.questions[0][1]
    game.handle(1, {"a": "lie", "text": truth.upper()}, 100.0)
    assert game.phone_state(1)["mine"] is None and game.phone_state(1)["rejected"] == 1
    for p, text in ((1, "bugia uno"), (2, "bugia due"), (3, "bugia tre")):
        game.handle(p, {"a": "lie", "text": text}, 101.0)
    assert game.stage == "vote"
    options = game.phone_state(1)["options"]
    assert len(options) == 4
    own = next(i for i, o in enumerate(options) if o["own"])
    game.handle(1, {"a": "vote", "i": own}, 102.0)
    assert game.phone_state(1)["vote"] is None
    true = next(i for i, o in enumerate(options) if o["text"].lower() == truth.lower())
    two = next(i for i, o in enumerate(options) if o["text"] == "bugia due")
    game.handle(1, {"a": "vote", "i": true}, 102.0)
    game.handle(3, {"a": "vote", "i": two}, 102.0)
    game.handle(2, {"a": "vote", "i": true}, 102.0)
    assert game.stage == "reveal"
    assert game.tv_state()["points"] == {1: 100, 2: 160, 3: 0}


# --- duelli ---
def duel_game(name, seed=1):
    game = DUELS[name]([1, 2], random.Random(seed))
    game.start(100.0)
    return game


def test_pong_perfect_player_wins():
    for seed in range(20):
        game, now = duel_game("duel_pong", seed), 100.0
        while not game.done:
            now += 1 / 30
            if game.stage == "play":
                game.on_input(1, {"a": "move", "y": min(1, max(0, game.ball_y(game.hit_at)))}, now)
            game.on_input(2, {"a": "move", "y": 0.14}, now)
            game.tick(now)
            assert config.PONG_BALL <= game.ball_y(now) <= 1 - config.PONG_BALL
        assert game.winner == 1 and game.score[1] == config.PONG_GOALS


def test_pong_ignores_garbage_and_always_ends():
    game, now = duel_game("duel_pong"), 100.0
    for bad in ({"a": "move"}, {"a": "move", "y": "x"}, {"a": "move", "y": float("nan")}, {"a": "move", "y": 9}):
        game.on_input(1, bad, now)
    assert game.paddle == {1: 0.5, 2: 0.5}
    while not game.done:
        now += 1 / 30
        for pid in (1, 2):
            game.on_input(pid, {"a": "move", "y": game.ball_y(game.hit_at)}, now)
        game.tick(now)
    assert game.winner and now - 100 <= config.PONG_TIME + config.PONG_SHRINK + config.PONG_OVERTIME + 4


def test_turn_memory():
    game, now = duel_game("duel_memory"), 100.0
    first, second = game.pids[game.turn], game.pids[1 - game.turn]
    game.on_input(second, {"a": "press", "c": 0}, now)
    assert game.sequence == []
    game.on_input(first, {"a": "press", "c": 2}, now)
    game.on_input(second, {"a": "press", "c": 2}, now)
    game.on_input(second, {"a": "press", "c": 1}, now)
    assert game.sequence == [2, 1] and game.pids[game.turn] == first
    game.on_input(first, {"a": "press", "c": 2}, now)
    game.on_input(first, {"a": "press", "c": 3}, now)
    assert game.done and game.winner == second
    slow = duel_game("duel_memory")
    loser = slow.pids[slow.turn]
    finish(slow, 100.0)
    assert slow.winner == slow.other(loser)


def test_tug_duel():
    game, now = duel_game("duel_tug"), 100.0
    while not game.done:
        now += 0.1
        game.on_input(1, {"a": "tap"}, now)
        game.tick(now)
    assert game.winner == 1 and now - 100 < config.DUEL_TUG_TIME
    still = duel_game("duel_tug")
    finish(still, 100.0)
    assert still.winner is None


def test_color_sequence_duel():
    game, now = duel_game("duel_simon"), 100.0
    now = run_until(game, lambda: game.stage == "input", now)
    for color in game.sequence:
        game.on_input(1, {"a": "press", "c": color}, now)
    game.on_input(2, {"a": "press", "c": (game.sequence[0] + 1) % 4}, now)
    finish(game, now)
    assert game.winner == 1
    idle = duel_game("duel_simon")
    finish(idle, 100.0)
    assert idle.winner is None


def test_western_duel():
    game, now = duel_game("duel_western"), 100.0
    game.on_input(1, {"a": "press", "r": 1, "early": True}, now + 0.1)
    assert game.stage == "show" and game.score == {1: 0, 2: 1}
    now = run_until(game, lambda: game.stage == "fire", now, 0.01)
    assert game.round == 2 and game.word == "FUOCO!"
    game.on_input(1, {"a": "press", "r": 1, "ms": 200}, now + 0.2)            # manche sbagliata
    game.on_input(1, {"a": "press", "r": 2, "ms": 5}, now + 0.2)              # impossibile
    assert not game.times
    game.on_input(1, {"a": "press", "r": 2, "ms": 230}, now + 0.24)
    game.on_input(2, {"a": "press", "r": 2, "ms": 210}, now + 0.30)           # arriva dopo ma ha sparato prima
    assert game.round_winner == 2
    finish(game, now)
    assert game.winner == 2
    for seed in range(60):                                  # le parole finte non toccano mai quella vera
        game = duel_game("duel_western", seed)
        assert all(a >= 101.3 and b < game.go for a, b, _ in game.fakes)      # prima ci sono gli sguardi
    idle = duel_game("duel_western")
    finish(idle, 100.0)
    assert idle.winner is None


def hockey_step(game, now, moves):
    for pid, (x, y) in moves.items():
        game.on_input(pid, {"a": "move", "x": x, "y": y}, now)
    game.tick(now)
    r, L = config.HOCKEY_PUCK, config.HOCKEY_LENGTH
    x, y = game.puck
    assert r - 1e-6 <= y <= 1 - r + 1e-6 and -2 * r <= x <= L + 2 * r
    assert (x * x + y * y) >= 0 and max(map(abs, game.speed)) <= config.HOCKEY_MAX_SPEED + 1e-6


def test_air_hockey_scores_and_stays_in_the_field():
    for seed in range(12):
        game, now, rng = duel_game("duel_hockey", seed), 100.0, random.Random(seed)
        while not game.done:
            now += 1 / 30
            x, y = game.puck
            behind = int(now * 3) % 2           # si mette dietro al disco, poi colpisce
            hockey_step(game, now, {1: (max(0, min(.8, x - .2 if behind else x + .05)), max(0, min(1, y + rng.uniform(-.05, .05)))), 2: (1.5, 0.1)})
        assert game.winner == 1, seed
        assert now - 100 <= config.HOCKEY_TIME + config.HOCKEY_EXTRA + config.HOCKEY_PAUSE + 1


def test_air_hockey_garbage_halves_and_stall():
    game = duel_game("duel_hockey")
    before = {p: list(t) for p, t in game.target.items()}
    for bad in ({"a": "move"}, {"a": "move", "x": "1", "y": 0}, {"a": "move", "x": float("nan"), "y": 0.5}, {"a": "move", "x": 9, "y": 0.5}):
        game.on_input(1, bad, 100.0)
    assert game.target == before
    game.on_input(1, {"a": "move", "x": 1.5, "y": 0.5}, 100.0)
    assert game.target[1][0] <= config.HOCKEY_LENGTH / 2 - config.HOCKEY_MALLET
    game = duel_game("duel_hockey")
    side = game.side
    run_until(game, lambda: game.side != side, 100.0)       # nessuno lo tocca: passa all'altro


# --- sumo, torre, numero solitario, foto di gruppo, scherma ---

def test_sumo_pushing_and_falling():
    from minigames.sumo import STEP
    for seed in range(8):
        game = make("sumo", 10, seed)
        now, rng = 100.0, random.Random(seed)
        while not game.done:
            now += STEP * 2
            for pid in game.alive():
                foe = rng.choice(game.alive())
                game.on_input(pid, {"a": "dir", "x": game.pos[foe][0] - game.pos[pid][0], "y": game.pos[foe][1] - game.pos[pid][1]}, now)
            game.tick(now)
            assert all(abs(v) < 3 for p in game.alive() for v in game.pos[p] + game.vel[p])
        assert now - 100 < config.SUMO_INTRO + config.SUMO_TIME + config.SUMO_SHOW + 1
        assert len(game.ranking()[0]) == 1 and game.ranking()[0][0] not in game.out
    game = make("sumo", 2)
    game.pos[1], game.pos[2] = [0.0, 0.0], [0.5, 0.0]
    for bad in ({"a": "dir"}, {"a": "dir", "x": float("nan"), "y": 0}, {"a": "dir", "x": 9, "y": 0}):
        game.on_input(1, bad, 100.0)
    assert game.push[1] == (0.0, 0.0)
    game.on_input(1, {"a": "dir", "x": 1, "y": 0}, 100.0)       # spinge l'altro giù
    run_until(game, lambda: game.out, 100.0)
    assert list(game.out) == [2] and game.out[2] - game.begin >= config.SUMO_SAFE      # prima regge il cordolo


def test_tower_cuts_perfect_drops_and_misses():
    from minigames.tower import sway
    game = make("tower", 2)
    def drop(pid, x, now=None):
        """Lascia il piano quando passa da x (la prima volta)."""
        w = game.towers[pid]
        n, t = len(w["b"]), w["at"] + 0.06
        while abs(sway(n, t - w["at"]) - x) > 0.01:
            t += 0.001
        game.on_input(pid, {"a": "drop", "n": n, "t": t * 1000}, (now or t) + 0.1)
        return t
    drop(1, 0.0)
    assert game.towers[1]["b"][-1] == [0.0, 1.0]
    drop(1, 0.3)
    x, width = game.towers[1]["b"][-1]
    assert abs(x - 0.15) < 0.01 and abs(width - 0.7) < 0.02
    game.on_input(1, {"a": "drop", "n": 1, "t": 0}, 110.0)          # un tocco vecchio non conta
    assert len(game.towers[1]["b"]) == 3
    t = drop(1, -0.8)
    assert game.towers[1]["dead"] and game.floors(1) == 2
    drop(2, 0.0)
    finish(game, t)
    assert game.ranking() == [[1], [2]] and game.score_text(2) == "1 piano"


def test_lonely_number_wins_only_when_alone():
    game = make("lonely", 5)
    for pid, v in enumerate((10, 10, 8, 7, 3), 1):
        assert game.phone_state(pid)["picks"] == {}
        game.on_input(pid, {"a": "pick", "v": v}, 101.0)
    assert game.stage == "show" and game.best == [3, 4, 5]
    assert game.points == {1: 0, 2: 0, 3: 3, 4: 2, 5: 1}
    now = run_until(game, lambda: game.round == 2, 101.0)
    for bad in (0, 11, "3", True, 2.0):
        game.on_input(1, {"a": "pick", "v": bad}, now)
    assert not game.picks
    game.on_input(1, {"a": "pick", "v": 4}, now)
    game.on_input(1, {"a": "pick", "v": 5}, now)
    assert game.picks == {1: 4}
    finish(game, now)
    assert game.points[1] == 3 and game.ranking()[0] == [1, 3]


def test_group_photo_votes():
    game = make("photo", 5)
    for pid, target in enumerate((2, 2, 2, 5, 5), 1):
        game.on_input(pid, {"a": "vote", "pid": 99}, 101.0)
        assert game.phone_state(pid)["votes"] == {}
        game.on_input(pid, {"a": "vote", "pid": target}, 101.0)
    assert game.stars == [2] and game.points == {1: 2, 2: 3, 3: 2, 4: 0, 5: 0}
    now = run_until(game, lambda: game.round == 2, 101.0)
    for pid, target in ((1, 2), (2, 1)):                    # pari: tutti e due al centro
        game.on_input(pid, {"a": "vote", "pid": target}, now)
    game.remove_player(5, now)
    now = run_until(game, lambda: game.stage == "show", now)
    assert game.stars == [1, 2]
    game.remove_player(2, now)
    assert game.stars == [1] and 2 not in game.tv_state()["votes"].values()
    finish(game, now)


def test_fencing_moves():
    beats = {"high": "low", "low": "parry", "parry": "high"}
    for a, b in beats.items():
        game = duel_game("duel_fencing")
        game.on_input(1, {"v": b}, 100.1)
        assert game.tv_state()["picks"] == {} and game.phone_state(2)["picks"] == {}
        game.on_input(2, {"v": a}, 100.2)
        assert game.round_winner == 2
    game = duel_game("duel_fencing")
    now = 100.0
    while not game.done:
        now += 0.05
        game.on_input(1, {"v": "high"}, now)                # l'altro non sceglie mai
        game.tick(now)
    assert game.winner == 1 and game.score == {1: 3, 2: 0}
    idle = duel_game("duel_fencing")
    assert finish(idle, 100.0) - 100 < config.DUEL_LIMIT and idle.winner is None


# --- orchestra, impostore, stella, intruso, rigori, magia ---
def test_orchestra_counts_only_notes_taken_in_time():
    game = make("orchestra", 3)
    for note in game.song:
        at = game.begin + note["at"]
        game.on_input(1, {"a": "tap", "lane": note["lane"], "t": at * 1000}, at + 0.3)          # in ritardo di rete
        game.on_input(2, {"a": "tap", "lane": note["lane"], "t": (at + 0.15) * 1000}, at + 0.2)
        game.on_input(3, {"a": "tap", "lane": (note["lane"] + 1) % 3, "t": at * 1000}, at + 0.1)
        game.on_input(3, {"a": "tap", "lane": note["lane"], "t": at * 1000}, at + 0.1)           # troppo tardi: è persa
    n = len(game.song)
    assert game._points(1) == 2 * n and game._points(2) <= n and game._points(3) < game._points(2)
    before = game._points(1)
    game.on_input(1, {"a": "tap", "lane": 0, "t": float("inf")}, game.end)
    game.on_input(1, {"a": "tap", "lane": 0, "t": 0}, game.begin - 1)
    assert game._points(1) == before
    finish(game, game.end)
    assert game.tv_state()["best"] == [1]


def test_impostor_keeps_the_secret_and_scores():
    game = make("impostor", 4)
    odd, others = game.odd, [p for p in game.pids if p != game.odd]
    assert game.phone_state(odd)["word"] != game.phone_state(others[0])["word"]
    game.on_input(odd, {"a": "clue", "text": game.words[1].upper() + "!"}, 101.0)
    assert game.phone_state(odd)["rejected"] == 1 and odd not in game.clues
    for p in game.pids:
        assert not {"odd", "words", "votes"} & set(game.phone_state(p)) and game.phone_state(p)["clues"] == {}
        game.on_input(p, {"a": "clue", "text": "boh"}, 101.0)
    assert game.stage == "vote" and "odd" not in game.phone_state(odd)
    game.on_input(odd, {"a": "vote", "pid": odd}, 102.0)
    assert odd not in game.votes
    game.on_input(odd, {"a": "vote", "pid": others[0]}, 102.0)
    for p in others:
        game.on_input(p, {"a": "vote", "pid": odd}, 102.0)
    assert game.caught and game.points[odd] == 0 and all(game.points[p] == 2 for p in others)
    tie = make("impostor", 4, seed=2)
    a, b, c = [p for p in tie.pids if p != tie.odd]
    for p in tie.pids:
        tie.on_input(p, {"a": "clue", "text": "boh"}, 101.0)
    for p, t in ((a, tie.odd), (b, a), (c, a), (tie.odd, b)):
        tie.on_input(p, {"a": "vote", "pid": t}, 102.0)
    assert not tie.caught and tie.points[tie.odd] == 3 and tie.points[a] == 2
    gone = make("impostor", 4)
    gone.remove_player(gone.odd, 101.0)
    assert gone.done


def test_statues_runs_only_when_the_witch_is_not_looking():
    game, now = make("statues", 3), 100.0
    game.on_input(2, {"a": "hold", "on": True}, now)             # non toglie mai il dito
    while not game.over:
        now += 0.05
        game.on_input(1, {"a": "hold", "on": game.mode == "count"}, now)
        game.tick(now)
        if game.mode == "look" and 1 in game.hold:
            assert now - game.since < 0.1
    assert game.best == [1] and 1 not in game.back and 2 in game.back and now < game.end
    game.set_connected(2, False, now)
    assert 2 not in game.hold


def test_intruder_points_and_waiting():
    game = make("intruder", 4)
    wrong = (game.odd + 1) % 20
    game.on_input(4, {"a": "pick", "r": 1, "i": wrong}, 101.0)
    game.on_input(4, {"a": "pick", "r": 1, "i": game.odd}, 101.5)          # deve aspettare
    assert game.phone_state(4)["odd"] is None and game.found == []
    for p, at in ((2, 102.0), (1, 102.1), (4, 103.5), (3, 104.0)):
        game.on_input(p, {"a": "pick", "r": 1, "i": game.odd}, at)
    assert game.points == {2: 3, 1: 2, 4: 1, 3: 1} and game.stage == "show"
    run_until(game, lambda: game.round == 2, 104.0)


def test_penalty_shootout():
    game, now = duel_game("duel_penalty"), 100.0
    while not game.done:                                         # il primo segna sempre e para sempre
        now += 0.05
        if game.stage == "pick" and not game.picks:
            assert game.tv_state()["picks"] == {}
            game.on_input(1, {"v": 0}, now)
            assert game.phone_state(2)["mine"] is None and game.tv_state()["picks"] == {}
            game.on_input(2, {"v": 1 if game.shooter == 0 else 0}, now)
        game.tick(now)
    assert game.winner == 1 and sum(game.marks[2]) == 0 and len(game.marks[1]) <= 3
    even, now = duel_game("duel_penalty"), 100.0                 # sei parate a testa, poi il 2 sbaglia
    while not even.done:
        now += 0.05
        late = min(len(m) for m in even.marks.values()) >= 6
        even.on_input(1, {"v": 0}, now)
        even.on_input(2, {"v": 1 if late and even.shooter == 0 else 0}, now)
        assert even.extra == (min(len(m) for m in even.marks.values()) >= 3) or even.stage != "pick"
        even.tick(now)
    assert even.winner == 1 and len(even.marks[1]) == 7
    idle = duel_game("duel_penalty")
    assert finish(idle, 100.0) - 100 < config.DUEL_LIMIT and idle.winner is None


def cast_at(game, pid, now, green=True):
    """Aspetta che il cursore sia sul verde (o sul rosso) e tocca."""
    while True:
        now += 0.005
        bar = game.bars[pid]
        q = (bar["p"] + (now - bar["at"]) * game.speed(bar["n"])) % 2
        q = q if q < 1 else 2 - q
        a, b = bar["zone"]
        if now > bar["at"] + 0.3 and (a < q < b if green else q < a - 0.1 or q > b + 0.1):
            game.on_input(pid, {"a": "cast", "n": bar["n"], "t": now * 1000}, now + 0.05)
            return now


def test_magic_duel():
    game, now = duel_game("duel_magic"), 100.0
    for _ in range(20):
        if game.until:
            break
        now = cast_at(game, 2, now)
    assert game.lean == -1 and finish(game, now) and game.winner == 2
    game = duel_game("duel_magic")
    now = cast_at(game, 1, 100.0, green=False)
    assert game.lean < 0
    lean = game.lean
    game.on_input(1, {"a": "cast", "n": 0, "t": now * 1000}, now + 0.1)      # barra già usata
    game.on_input(1, {"a": "cast", "n": 1, "t": float("nan")}, now + 1)
    assert game.lean == lean
    finish(game, now)
    assert game.winner == 2
    idle = duel_game("duel_magic")
    finish(idle, 100.0)
    assert idle.winner is None


def test_magic_goes_on_when_the_beams_are_even():
    game, now = duel_game("duel_magic"), 100.0
    game.acted.add(1)
    now += config.MAGIC_TIME + 0.1
    game.tick(now)
    assert game.extra and not game.until
    game.lean = 0.01
    cast_at(game, 1, now)
    game.tick(now + 5)
    assert game.until and game.leader == 1


def test_tug_goes_on_when_the_taps_are_even():
    game, now = duel_game("duel_tug"), 100.0
    for p in (1, 2):
        game.on_input(p, {"a": "tap"}, now)
    now += config.DUEL_TUG_TIME + 0.1
    game.tick(now)
    assert game.extra and not game.until
    game.on_input(1, {"a": "tap"}, now + 1)
    finish(game, now + 1)
    assert game.winner == 1


@pytest.mark.parametrize("game_id", list(REGISTRY))
def test_everyone_leaving_and_coming_back_does_not_cut_the_game_short(game_id):
    game = make(game_id, 4)
    for pid in range(1, 5):
        game.set_connected(pid, False, 100.0)
    for i in range(1, 41):                  # due secondi con tutti i telefoni fuori
        game.tick(100.0 + i * 0.05)
    assert not game.done
    for pid in range(1, 5):
        game.set_connected(pid, True, 102.0)
    finish(game, 102.0)
    assert sorted(flat(game.ranking())) == [1, 2, 3, 4]


@pytest.mark.skipif(not shutil.which("node"), reason="serve Node per provare la copia in JavaScript")
def test_the_phone_predicts_the_ball_like_the_server():
    """La stessa strada, urti coi muri compresi, con gli stessi ingressi."""
    game, rng, now = make("tilt_ball", 2), random.Random(5), 100.0
    start, steps, path = list(game.balls[1]), [], []
    for i in range(600):
        if i % 12 == 0:
            tilt = (rng.uniform(-1, 1), rng.uniform(-1, 1))
        game.handle(1, {"a": "tilt", "x": tilt[0], "y": tilt[1]}, now)
        elapsed = rng.uniform(0.01, 0.07)
        now, before = now + elapsed, now
        game.tick(now)
        steps.append([tilt, now - before])
        path.append(game.balls[1])
    data = {**game.phone_state(1), "steps": steps, "start": start}
    script = ("import { roll } from './web/js/mg/ball.js';"
              "let s = ''; for await (const c of process.stdin) s += c;"
              "const d = JSON.parse(s); let b = d.start;"
              "console.log(JSON.stringify(d.steps.map(([t, e]) => b = roll(d, b, t, e))));")
    out = subprocess.run(["node", "--input-type=module", "-e", script], input=json.dumps(data), capture_output=True,
                         text=True, cwd=Path(__file__).parent.parent, check=True).stdout
    for server, phone in zip(path, json.loads(out), strict=True):
        assert phone == pytest.approx(server, abs=1e-6)
    assert len({(int(x), int(y)) for x, y, *_ in path}) > 3          # ha girato davvero fra i muri


def crosses(game, a, b):
    """Il tratto da a a b attraversa un muro?"""
    def side(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return any(side(a, b, p) * side(a, b, q) < 0 and side(p, q, a) * side(p, q, b) < 0
               for x1, y1, x2, y2 in game.maze.segments(int(a[0]), int(a[1]))
               for p, q in [((x1, y1), (x2, y2))])


@pytest.mark.skipif(not shutil.which("node"), reason="serve Node per provare la copia in JavaScript")
def test_the_drawn_ball_never_goes_through_a_wall():
    """Il telefono in ritardo di 100 ms, con il bot che gira il labirinto."""
    from tools.bot_inputs import tilt_ball
    game, rng, memory, now = make("tilt_ball", 2), random.Random(3), {}, 100.0
    states, frames = [game.phone_state(1)], []
    for i in range(3600):                               # un minuto a 60 fotogrammi
        now += 1 / 60
        for data in tilt_ball(states[max(0, len(states) - 3)], None, memory, rng) if i % 3 == 0 else []:
            game.handle(1, data, now)
        if i % 3 == 0:
            game.tick(now)
            states.append(game.phone_state(1))
        seen = states[max(0, len(states) - 3)]
        frames.append({"state": len(states) - 1 if i < 6 else len(states) - 3, "ahead": min(.2, now - seen["at"] / 1000),
                       "tilt": game.tilt.get(1, (0, 0))})
    script = ("import { roll, glide } from './web/js/mg/ball.js';"
              "let s = ''; for await (const c of process.stdin) s += c;"
              "const { states, frames } = JSON.parse(s); let shown = [.5, .5];"
              "console.log(JSON.stringify(frames.map(f => { const d = states[f.state];"
              "return shown = glide(d, shown, roll(d, [d.x, d.y, d.vx, d.vy], f.tilt, f.ahead), 1 - Math.exp(-25 / 60)); })));")
    out = subprocess.run(["node", "--input-type=module", "-e", script], input=json.dumps({"states": states, "frames": frames}),
                         capture_output=True, text=True, cwd=Path(__file__).parent.parent, check=True).stdout
    path = [(.5, .5)] + json.loads(out)
    assert not [(a, b) for a, b in zip(path, path[1:]) if crosses(game, a, b)]
    assert len({(int(x), int(y)) for x, y in path}) > 20


@pytest.mark.parametrize("cls", [*REGISTRY.values(), *DUELS.values()], ids=lambda c: c.id)
def test_starts_with_someone_already_disconnected(cls):
    players = [1, 2] if cls.id in DUELS else list(range(1, max(3, cls.min_players) + 1))
    game = cls(players, random.Random(1))
    game.set_connected(2, False, 100.0)          # come fa il match: prima di start
    game.start(100.0)
    now = 100.0
    for i in range(100):
        if i == 50:
            game.set_connected(2, True, now)
        now += 0.1
        game.tick(now)
        game.tv_state()
        game.phone_state(1)
        game.phone_state(2)
