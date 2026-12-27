import random

import pytest

import config
from game.board import Board
from game.engine import Game, GameError
from game.items import ITEMS
from game.themes import THEMES
from game.prizes import draw_item, item_weights, placements, prize_places

HOSTILE_TARGETED = ["ice", "magnet", "swap", "bomb", "thief", "curse"]


def line(n=20, types=None):
    """Anello semplice di n caselle neutre, comodo per le prove."""
    return Board([(i, 0) for i in range(n)], {i: [(i + 1) % n] for i in range(n)}, types or {})


def make(n=3, board=None, seed=1, **kw):
    game = Game(list(range(1, n + 1)), board=board or line(), rng=random.Random(seed), **kw)
    game.chests = [15]
    game.drain()
    return game


def give(game, pid, *items):
    game.players[pid].inventory = list(items)


def kinds(game):
    return [e["k"] for e in game.events]


# ----------------------------------------------------------------- tabellone
@pytest.mark.parametrize("name, size", [("classic", 50), ("large", 75)])
def test_board_is_always_walkable(name, size):
    board = Board.load(name)
    assert len(board) == size
    assert sum(len(v) > 1 for v in board.next.values()) >= 3
    assert all(board.next[i] and board.prev[i] for i in range(len(board)))
    # da ogni casella si può tornare alla partenza, in avanti e all'indietro
    for graph in (board.next, board.prev):
        for square in range(len(board)):
            seen, todo = set(), [square]
            while todo:
                for nxt in graph[todo.pop()]:
                    if nxt not in seen:
                        seen.add(nxt)
                        todo.append(nxt)
            assert board.start in seen


@pytest.mark.parametrize("name, theme", [("classic", None), ("large", None), ("classic", "garden"),
                                         ("classic", "desert"), ("large", "desert"), ("large", "pixel"),
                                         ("classic", "castle"), ("large", "castle")])
def test_random_full_games_on_real_board_never_crash(name, theme):
    for seed in range(150):
        rng = random.Random(seed)
        n = rng.randint(2, 10)
        mode = rng.choice(["rounds", "trophies"])
        game = Game(list(range(n)), mode, 10 if mode == "rounds" else 2, rng=rng,
                    board=Board.load(name, theme), chests=1 + seed % 2)
        for _ in range(8000):
            if game.phase == "over":
                break
            if game.phase == "minigame":
                pids = list(game.players)
                rng.shuffle(pids)
                game.award([[p] for p in pids])
            elif game.phase == "discard":
                game.auto()
            elif game.step == "dueling":
                game.resolve_duel(rng.choice([None, game.current, game.choices[0]]))
            elif game.step == "action" and rng.random() < 0.7 and game.players[game.current].inventory:
                pid = game.current
                item = rng.choice(game.players[pid].inventory)
                try:
                    game.use_item(pid, item, target=rng.choice(list(game.players)),
                                  square=rng.randrange(len(game.board)), value=rng.randint(1, 6))
                except GameError:
                    game.auto()
            elif rng.random() < 0.005 and len(game.players) > 2:
                game.remove_player(rng.choice(list(game.players)))
            else:
                game.auto()
            for p in game.players.values():
                assert 0 < p.hp <= config.MAX_HP and p.coins >= 0
                assert 0 <= p.pos < len(game.board)
                assert len(p.inventory) <= config.INVENTORY_MAX + (p.id in game.pending_discard), seed
            assert game.board.start not in game.chests and len(set(game.chests)) == 1 + seed % 2
        assert game.phase == "over", seed
        assert game.winners


def test_square_counts_follow_the_plan():
    board = Board.load()
    counts = {t: list(board.types.values()).count(t) for t in set(board.types.values())}
    assert counts == {"empty": 25, "coins": 10, "damage": 5, "item": 4,
                      "heal": 2, "event": 2, "duel": 2}
    ring = set(range(34))
    short_damage = sum(board.types[s] == "damage" for s in range(34, 50))
    assert short_damage > sum(board.types[s] == "damage" for s in ring)


def test_large_map_keeps_the_same_balance():
    types = list(Board.load("large").types.values())
    counts = {t: types.count(t) for t in set(types)}
    assert counts == {"empty": 38, "coins": 14, "damage": 8, "item": 6,
                      "heal": 3, "event": 3, "duel": 3}
    assert types[42:].count("damage") > types[:42].count("damage")


# --------------------------------------------------------------------- turni
def test_initial_state():
    game = make(2)
    for p in game.players.values():
        assert (p.hp, p.coins, p.trophies, p.inventory, p.pos) == (30, 10, 0, [], 0)


def test_only_current_player_acts():
    game = make()
    for bad in (lambda: game.roll(2), lambda: game.choose(1, 1),
                lambda: game.use_item(1, "potion"), lambda: game.discard(1, 0)):
        with pytest.raises(GameError):
            bad()


def test_roll_moves_and_passes_turn():
    game = make()
    give(game, 1, "rigged_die")
    game.use_item(1, "rigged_die", value=4)
    game.roll(1)
    assert game.players[1].pos == 4 and game.current == 2


def test_one_item_per_turn_and_must_own_it():
    game = make()
    give(game, 1, "potion", "potion")
    game.use_item(1, "potion")
    with pytest.raises(GameError):
        game.use_item(1, "potion")
    with pytest.raises(GameError):
        game.use_item(1, ["potion"])


def test_junction_choice():
    game = make(board=Board.load())
    game.players[1].pos = 2
    give(game, 1, "rigged_die")
    game.use_item(1, "rigged_die", value=2)
    game.roll(1)
    assert game.step == "choice" and sorted(game.choices) == [3, 34]
    with pytest.raises(GameError):
        game.choose(1, 7)
    game.choose(1, 34)
    assert game.players[1].pos == 35 and game.current == 2


def test_round_ends_with_minigame_then_next_round():
    game = make()
    for _ in range(3):
        game.auto()
    assert game.phase == "minigame"
    game.award([[1], [2], [3]])
    assert game.phase == "turn" and game.round == 2 and game.current == 1


def test_square_effects():
    for kind, attr, delta in (("coins", "coins", 3), ("damage", "hp", -5), ("heal", "hp", 10)):
        game = make(board=line(types={2: kind}))
        game.players[1].hp = 20
        before = getattr(game.players[1], attr)
        give(game, 1, "rigged_die")
        game.use_item(1, "rigged_die", value=2)
        game.roll(1)
        assert getattr(game.players[1], attr) == before + delta


def land(game, value=1):
    pid = game.current
    give(game, pid, "rigged_die", *game.players[pid].inventory)
    game.use_item(pid, "rigged_die", value=value)
    game.roll(pid)


def test_random_square_events():
    seen = set()
    for seed in range(80):
        game = make(board=line(types={1: "event"}), seed=seed)
        game.players[1].hp, game.players[1].coins = 2, 1
        land(game)
        seen |= {e["type"] for e in game.events if e["k"] == "event"}
        assert game.players[1].coins >= 0 and game.players[1].hp > 0
    assert seen == {e[0] for e in config.SQUARE_EVENTS}


def test_item_square_gives_an_item():
    game = make(board=line(types={1: "item"}))
    land(game)
    assert len(game.players[1].inventory) == 1 and game.current == 2


def test_item_square_with_full_inventory_waits_for_discard():
    game = make(board=line(types={1: "item"}))
    give(game, 1, "potion", "ice", "bomb")
    game.players[1].inventory.append("rigged_die")
    game.use_item(1, "rigged_die", value=1)
    game.roll(1)
    assert game.step == "discard" and game.current == 1
    with pytest.raises(GameError):
        game.roll(1)
    game.discard(1, 0)
    assert game.current == 2 and len(game.players[1].inventory) == 3


def test_duel_square():
    game = make(board=line(types={1: "duel"}))
    game.players[3].ghost = True
    land(game)
    assert game.step == "duel" and game.choices == [2]
    with pytest.raises(GameError):
        game.choose_duel(1, 3)
    game.choose_duel(1, 2)
    game.players[2].coins = 3
    game.resolve_duel(1)
    assert game.players[1].coins == 13 and game.players[2].coins == 0 and game.current == 2


def test_duel_lost_and_drawn():
    for winner, coins in ((2, (5, 15)), (None, (10, 10))):
        game = make(board=line(types={1: "duel"}))
        land(game)
        game.choose_duel(1, 2)
        game.resolve_duel(winner)
        assert (game.players[1].coins, game.players[2].coins) == coins


def test_duel_with_removed_opponent_ends_turn():
    game = make(board=line(types={1: "duel"}))
    land(game)
    game.choose_duel(1, 3)
    game.remove_player(3)
    assert game.current == 2 and game.step == "action"


# ------------------------------------------------------------- HP e forziere
def test_death_returns_to_start_with_half_coins_rounded_for_player():
    game = make()
    p = game.players[2]
    p.pos, p.hp, p.coins = 9, 5, 15
    assert game.damage(p, 5, "test")
    assert (p.pos, p.hp, p.coins) == (0, 30, 8)


def roll(game, value):
    pid = game.current
    give(game, pid, "rigged_die")
    game.item_used = False
    game.use_item(pid, "rigged_die", value=value)
    game.roll(pid)


@pytest.mark.parametrize("chest", [3, 5])          # di passaggio e arrivandoci
def test_chest_opens_with_enough_coins(chest):
    game = make()
    game.chests = [chest]
    game.players[1].coins = 25
    roll(game, 5)
    assert game.players[1].trophies == 1 and game.players[1].coins == 5
    assert game.chests[0] != chest
    assert game.board.distance(chest, game.chests[0]) >= config.CHEST_MIN_DIST
    assert game.chests[0] not in {p.pos for p in game.players.values()}


def test_chest_needs_coins():
    game = make()
    game.chests = [3]
    game.players[1].coins = 19
    roll(game, 5)
    assert game.players[1].trophies == 0 and game.players[1].coins == 19 and game.chests[0] == 3


def test_trophy_mode_ends_immediately():
    game = make(mode="trophies", target=1)
    game.chests = [3]
    game.players[1].coins = 20
    roll(game, 6)
    assert game.phase == "over" and game.winners == [1] and game.players[1].pos == 3


def test_rounds_mode_tiebreak_on_coins():
    game = make(mode="rounds", target=1)
    game.players[1].trophies = game.players[2].trophies = 2
    game.players[2].coins = 50
    for _ in range(3):
        game.auto()
    game.award([[3]])
    assert game.phase == "over" and game.winners == [2]


def test_full_tie_shares_the_win():
    game = make(2, mode="rounds", target=1)
    game.auto()
    game.auto()
    for p in game.players.values():
        p.coins, p.trophies = 10, 0
    game.award([])
    assert sorted(game.winners) == [1, 2]


# ------------------------------------------------------------------- oggetti
def test_catalogue_has_15_items():
    assert len(ITEMS) == 15
    assert set(ITEMS) == set(config.ITEM_WEIGHTS_FIRST) == set(config.ITEM_WEIGHTS_LAST)


def test_trap_triggers_once_also_when_passing():
    game = make()
    give(game, 1, "trap")
    game.use_item(1, "trap", square=3)
    game.roll(1)
    game.traps = {3}
    game.players[1].pos = 10
    roll(game, 5)                                   # giocatore 2 passa sulla 3
    assert game.players[2].hp == 20 and game.players[2].pos == 5 and not game.traps


def test_trap_cannot_be_placed_on_start_chest_or_twice():
    game = make()
    give(game, 1, "trap")
    game.traps = {4}
    for square in (0, 15, 4, 99, -1, "3", None):
        with pytest.raises(GameError):
            game.use_item(1, "trap", square=square)
    assert game.players[1].inventory == ["trap"]


def test_trap_kills_and_stops_movement():
    game = make()
    game.traps = {2}
    game.players[1].hp = 10
    roll(game, 6)
    assert game.players[1].pos == 0 and game.players[1].hp == 30 and game.current == 2


def test_ice_skips_next_turn():
    game = make()
    give(game, 1, "ice")
    game.use_item(1, "ice", target=2)
    assert "freeze" in kinds(game)
    game.roll(1)
    assert game.current == 3 and "frozen" in kinds(game)
    assert not game.players[2].frozen


def test_frozen_last_player_goes_to_minigame():
    game = make(2)
    game.players[2].frozen = True
    game.auto()
    assert game.phase == "minigame" and not game.players[2].frozen


def test_magnet_steals_up_to_five():
    game = make()
    game.players[2].coins = 3
    give(game, 1, "magnet")
    game.use_item(1, "magnet", target=2)
    assert game.players[1].coins == 13 and game.players[2].coins == 0


def test_rocket_adds_five():
    game = make()
    give(game, 1, "rocket")
    game.use_item(1, "rocket")
    game.roll(1)
    dice = [e for e in game.events if e["k"] == "dice"][0]
    assert game.players[1].pos == dice["values"][0] + 5


def test_double_die_sums_two():
    game = make()
    give(game, 1, "double_die")
    game.use_item(1, "double_die")
    game.roll(1)
    dice = [e for e in game.events if e["k"] == "dice"][0]["values"]
    assert len(dice) == 2 and game.players[1].pos == sum(dice)


@pytest.mark.parametrize("value", [None, 0, 7, "3", 2.0, True])
def test_rigged_die_rejects_bad_values(value):
    game = make()
    give(game, 1, "rigged_die")
    with pytest.raises(GameError):
        game.use_item(1, "rigged_die", value=value)


def test_potion_caps_at_max():
    game = make()
    game.players[1].hp = 25
    give(game, 1, "potion")
    game.use_item(1, "potion")
    assert game.players[1].hp == 30


def test_swap_and_chest_teleport():
    game = make()
    game.players[2].pos = 7
    give(game, 1, "swap")
    game.use_item(1, "swap", target=2)
    assert game.players[1].pos == 7 and game.players[2].pos == 0
    game.item_used = False
    give(game, 1, "chest_teleport")
    old = game.chests[0]
    game.use_item(1, "chest_teleport")
    assert game.chests[0] != old and game.chests[0] not in (0, 7)


def test_bomb_damages_target_and_neighbours_including_thrower():
    game = make(5)
    positions = {1: 6, 2: 5, 3: 3, 4: 8, 5: 5}
    for pid, pos in positions.items():
        game.players[pid].pos = pos
    give(game, 1, "bomb")
    game.use_item(1, "bomb", target=2)
    assert [game.players[i].hp for i in range(1, 6)] == [25, 15, 25, 30, 25]


def test_death_on_someone_elses_turn():
    game = make()
    game.players[2].pos, game.players[2].hp, game.players[2].coins = 5, 10, 9
    give(game, 1, "bomb")
    game.use_item(1, "bomb", target=2)
    assert (game.players[2].pos, game.players[2].hp, game.players[2].coins) == (0, 30, 5)
    assert game.current == 1 and game.step == "action"


def test_thrower_can_die_from_own_bomb_and_still_rolls():
    game = make()
    game.players[1].pos = game.players[2].pos = 5
    game.players[1].hp = 5
    give(game, 1, "bomb")
    game.use_item(1, "bomb", target=2)
    assert game.players[1].pos == 0 and game.current == 1
    game.roll(1)
    assert game.players[1].pos > 0


def test_bomb_flies_from_the_thrower_to_the_victim():
    for shield in (False, True):
        game = make()
        give(game, 1, "bomb")
        game.players[2].shield = shield
        game.use_item(1, "bomb", target=2)
        bomb = [e for e in game.events if e["k"] == "bomb"][0]
        assert (bomb["pid"], bomb["target"], bomb["blocked"]) == (1, 2, shield)
        assert kinds(game).index("bomb") < kinds(game).index("blocked" if shield else "damage")


@pytest.mark.parametrize("item", HOSTILE_TARGETED)
def test_shield_blocks_every_targeted_item_once(item):
    game = make()
    victim = game.players[2]
    victim.shield, victim.pos, victim.inventory = True, 6, ["potion"]
    game.players[3].pos = 12
    give(game, 1, item)
    game.use_item(1, item, target=2)
    assert not victim.shield and "blocked" in kinds(game) and "freeze" not in kinds(game)
    assert (victim.hp, victim.coins, victim.pos, victim.frozen, victim.curse,
            victim.inventory) == (30, 10, 6, False, 0, ["potion"])
    assert game.players[1].inventory == [] and game.players[1].coins == 10


@pytest.mark.parametrize("item", HOSTILE_TARGETED)
def test_ghost_cannot_be_targeted(item):
    game = make()
    game.players[2].ghost = True
    give(game, 1, item)
    with pytest.raises(GameError):
        game.use_item(1, item, target=2)
    assert game.players[1].inventory == [item] and not game.item_used


@pytest.mark.parametrize("target", [1, 99, None, "2", True])
def test_bad_targets(target):
    game = make()
    give(game, 1, "ice")
    with pytest.raises(GameError):
        game.use_item(1, "ice", target=target)


def test_shield_blocks_bomb_splash_but_not_own_bomb():
    game = make()
    for p in game.players.values():
        p.pos, p.shield = 5, False
    game.players[1].shield = game.players[3].shield = True
    give(game, 1, "bomb")
    game.use_item(1, "bomb", target=2)
    assert [game.players[i].hp for i in (1, 2, 3)] == [25, 15, 30]
    assert game.players[1].shield and not game.players[3].shield


def test_shield_blocks_trap():
    game = make()
    game.traps = {2}
    game.players[1].shield = True
    roll(game, 4)
    assert game.players[1].hp == 30 and not game.traps and not game.players[1].shield


def test_ghost_crosses_traps_and_expires():
    game = make()
    game.traps = {2}
    give(game, 1, "ghost")
    game.use_item(1, "ghost")
    game.roll(1)
    assert game.players[1].hp == 30 and game.traps == {2}
    assert game.players[1].ghost                    # dura fino al suo prossimo turno
    game.players[2].pos = game.players[1].pos
    give(game, 2, "bomb")
    game.players[3].pos = 0
    game.use_item(2, "bomb", target=3)
    assert game.players[1].hp == 30                 # niente schizzi
    game.auto()
    game.auto()
    game.award([])
    assert not game.players[1].ghost


def test_tornado_skips_shielded_and_ghost():
    moved = False
    for seed in range(20):
        game = make(5, seed=seed)
        for pid in game.players:
            game.players[pid].pos = pid * 2
        game.players[2].shield = True
        game.players[3].ghost = True
        give(game, 1, "tornado")
        game.use_item(1, "tornado")
        assert game.players[2].pos == 4 and not game.players[2].shield
        assert game.players[3].pos == 6 and game.players[3].ghost
        rest = sorted(game.players[i].pos for i in (1, 4, 5))
        assert rest == [2, 8, 10]
        moved |= game.players[1].pos != 2
    assert moved


def test_thief_with_full_inventory_needs_no_discard():
    game = make()
    give(game, 1, "thief", "potion", "ice")
    give(game, 2, "bomb")
    game.use_item(1, "thief", target=2)
    assert sorted(game.players[1].inventory) == ["bomb", "ice", "potion"]
    assert game.players[2].inventory == [] and not game.pending_discard


def test_thief_on_empty_pockets():
    game = make()
    give(game, 1, "thief")
    game.use_item(1, "thief", target=2)
    assert game.players[1].inventory == []


def test_curse_moves_backwards_for_two_turns():
    game = make(2)
    give(game, 1, "curse")
    game.use_item(1, "curse", target=2)
    game.roll(1)
    game.players[2].pos = 10
    roll(game, 3)
    assert game.players[2].pos == 7 and game.players[2].curse == 1
    game.award([])
    game.auto()
    roll(game, 3)
    assert game.players[2].pos == 4 and game.players[2].curse == 0


def test_curse_not_consumed_while_frozen():
    game = make(2)
    p = game.players[2]
    p.curse, p.frozen = 2, True
    game.auto()
    assert game.phase == "minigame" and p.curse == 2


def test_curse_with_rocket_and_junction():
    game = make(board=Board.load())
    p = game.players[1]
    p.pos, p.curse = 10, 1
    give(game, 1, "rocket")
    game.use_item(1, "rocket")
    game.roll(1)                       # indietro: 10, 9, 8 e poi bivio
    assert game.step == "choice" and sorted(game.choices) == [7, 43]
    game.choose(1, 43)
    while game.step == "choice" and game.current == 1:
        game.auto()
    assert game.current == 2 and p.curse == 0 and p.pos != 10


def test_backwards_past_chest_opens_it():
    game = make()
    p = game.players[1]
    p.pos, p.curse, p.coins, game.chests = 10, 2, 20, [8]
    roll(game, 4)
    assert p.trophies == 1 and p.pos == 6


# --------------------------------------------------------------------- premi
@pytest.mark.parametrize("players,places", [(2, 1), (3, 1), (4, 1), (5, 3), (6, 3),
                                            (7, 3), (8, 5), (9, 5), (10, 5)])
def test_prizes_from_2_to_10_players(players, places):
    assert prize_places(players) == places
    game = make(players)
    for _ in range(players):
        game.auto()
    coins = {p.id: p.coins for p in game.players.values()}
    order = list(game.players)
    prizes = game.award([[pid] for pid in order])
    assert [p["pid"] for p in prizes] == order[:places]
    assert [p["coins"] for p in prizes] == list(config.PRIZE_COINS[:places])
    for i, pid in enumerate(order):
        won = i < places
        assert game.players[pid].coins == coins[pid] + (config.PRIZE_COINS[i] if won else 0)


def test_ties_share_the_position():
    assert placements([[1, 2], [3], [4]], 6) == [(1, 1), (2, 1), (3, 3)]
    assert placements([[1], [2, 3, 4, 5]], 7) == [(1, 1), (2, 2), (3, 2), (4, 2), (5, 2)]
    assert placements([[1, 2], [3]], 4) == [(1, 1), (2, 1)]
    assert placements([], 8) == []


def test_tornado_never_to_first_and_rare_items():
    for places in (1, 3, 5):
        assert item_weights(1, places)["tornado"] == 0
    rng = random.Random(3)
    first = [draw_item(rng, 1, 5) for _ in range(4000)]
    last = [draw_item(rng, 5, 5) for _ in range(4000)]
    assert "tornado" not in first and last.count("tornado") > 200
    assert first.count("rocket") > first.count("swap") * 4
    assert last.count("swap") < last.count("magnet")


def test_full_inventory_asks_to_discard():
    game = make()
    give(game, 1, "potion", "ice", "bomb")
    game.index, game.phase = len(game.order), "minigame"      # fine del round
    game.award([[1]])
    assert game.phase == "discard" and len(game.players[1].inventory) == 4
    with pytest.raises(GameError):
        game.discard(2, 0)
    with pytest.raises(GameError):
        game.discard(1, 9)
    game.discard(1, 0)
    assert game.phase == "turn" and len(game.players[1].inventory) == 3 and game.round == 2


def test_auto_discard_drops_the_new_item():
    game = make()
    give(game, 1, "potion", "ice", "bomb")
    game.index, game.phase = len(game.order), "minigame"      # fine del round
    game.award([[1]])
    game.auto()
    assert game.players[1].inventory == ["potion", "ice", "bomb"] and game.phase == "turn"


# ----------------------------------------------------------------- rimozioni
def test_remove_current_and_last_players():
    game = make()
    game.remove_player(1)
    assert game.current == 2
    game.remove_player(2)
    assert game.phase == "over" and game.winners == [3]


def test_remove_player_already_played_keeps_order():
    game = make()
    game.auto()
    game.remove_player(1)
    assert game.current == 2
    game.auto()
    assert game.current == 3


def test_remove_player_who_must_discard():
    game = make()
    give(game, 1, "potion", "ice", "bomb")
    game.phase = "minigame"
    game.award([[1]])
    game.remove_player(1)
    assert game.phase == "turn" and game.current == 2


# ------------------------------------------------------------ ambientazioni
@pytest.mark.parametrize("name, count", [("classic", 2), ("large", 3)])
@pytest.mark.parametrize("theme", list(THEMES))
def test_each_theme_adds_a_few_special_squares_on_empty_ones(name, count, theme):
    plain, board = Board.load(name), Board.load(name, theme)
    special = [i for i, t in board.types.items() if t == THEMES[theme]["square"]]
    assert len(special) == count and board.start not in special
    assert all(plain.types[i] == "empty" for i in special)
    assert sum(t in ("empty", "gate") for t in board.types.values()) * 2 >= len(board) - 6      # il castello ne ha qualcuna in più


def arrive(kind, **kw):
    game = make(board=line(types={3: kind}), **kw)
    game.players[1].pos = 2
    game.rigged = 1
    game.roll(1)
    return game


def test_plant_lets_you_pick_a_weak_item():
    game = arrive("plant")
    assert game.step == "plant" and len(game.offers) == 3 and set(game.offers) <= set(config.PLANT_ITEMS)
    with pytest.raises(GameError):
        game.choose_plant(1, "tornado")
    with pytest.raises(GameError):
        game.choose_plant(2, game.offers[0])
    item = game.offers[1]
    game.choose_plant(1, item)
    assert game.players[1].inventory == [item] and game.current == 2


def test_plant_with_full_inventory_and_without_items():
    game = make(board=line(types={3: "plant"}))
    give(game, 1, "ice", "ice", "ice")
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    game.choose_plant(1, game.offers[0])
    assert game.step == "discard"
    game.discard(1, 0)
    assert len(game.players[1].inventory) == 3 and game.current == 2
    assert arrive("plant", items=["bomb"]).current == 2


def test_cannon_hits_and_coins_vanish():
    game = arrive("cannon")
    assert game.step == "cannon" and game.choices == [2, 3]
    with pytest.raises(GameError):
        game.choose_cannon(1, 1)
    game.choose_cannon(1, 3)
    assert (game.players[3].hp, game.players[3].coins) == (30 - config.CANNON_DAMAGE, 10 - config.CANNON_COINS)
    assert game.players[1].coins == 10 and game.current == 2


def test_cannon_respects_shield_ghost_and_removal():
    game = make(board=line(types={3: "cannon"}))
    game.players[2].shield, game.players[3].ghost = True, True
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    assert game.choices == [2]
    game.choose_cannon(1, 2)
    assert game.players[2].hp == 30 and game.players[2].coins == 10 and not game.players[2].shield
    game = arrive("cannon")
    game.remove_player(2)
    game.remove_player(3)
    assert game.phase == "over"


def test_glitch_never_reaches_the_chest_and_does_not_chain():
    for seed in range(200):
        game = make(board=line(types={3: "glitch", 7: "glitch", **{i: "damage" for i in (4, 5, 6, 8)}}), seed=seed)
        game.traps = {9}
        game.players[1].pos, game.rigged = 2, 1
        game.roll(1)
        assert game.players[1].pos not in (3, 7, 9, 15) and game.players[1].hp == 30 and game.current == 2


def drained(game):
    return [e["k"] for e in game.drain()]


def test_treasure_gives_coins_or_a_crab():
    seen = set()
    for seed in range(40):
        game = arrive("treasure", seed=seed)
        p = game.players[1]
        seen.add((p.hp, p.coins))
        assert game.current == 2
    assert seen == {(30, 10 + config.TREASURE_COINS), (30 - config.CRAB_DAMAGE, 10)}


def test_revolving_door_moves_a_few_squares_without_effects():
    ahead = set()
    for seed in range(200):
        game = make(board=line(types={3: "door", **{i: "damage" for i in (0, 1, 5, 7, 19)}}), seed=seed)
        game.traps, game.chests = {6}, [1]
        game.players[1].pos, game.rigged = 2, 1
        game.roll(1)
        ahead.add(game.players[1].pos)
        assert game.players[1].hp == 30 and game.current == 2
    assert ahead == {5, 7, 0, 19}


@pytest.mark.parametrize("setup, pos, hit", [
    (lambda g: setattr(g.players[2], "pos", 8), 7, "player"),
    (lambda g: setattr(g.players[2], "pos", 4), 3, "player"),
    (lambda g: setattr(g, "chests", [9]), 9, "chest"),
    (lambda g: g.traps.add(6), 6, "trap"),
    (lambda g: None, 3 + config.SLIDE_MAX, None),
])
def test_ice_slab_slides_until_something_stops_you(setup, pos, hit):
    game = make(board=line(types={3: "slide", 7: "damage", 9: "damage"}))
    setup(game)
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    slide = next(e for e in game.drain() if e["k"] == "slide")
    assert game.players[1].pos == pos and slide["hit"] == hit and slide["path"][-1] == pos
    assert game.players[1].hp == 30 - (config.TRAP_DAMAGE if hit == "trap" else 0) and game.current == 2


def test_ice_slab_opens_the_chest_and_goes_backwards_when_cursed():
    game = make(board=line(types={3: "slide"}))
    game.chests, game.players[1].coins = [6], 25
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    assert game.players[1].trophies == 1 and game.chests[0] != 6
    game = make(board=line(types={3: "slide"}))
    game.players[1].pos, game.players[1].curse, game.rigged = 4, 1, 1
    game.players[2].pos = 1
    game.roll(1)
    assert game.players[1].pos == 2


def test_crater_covers_squares_with_lava_for_one_lap():
    game = make(board=line(30, types={3: "crater"}))
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    assert len(game.lava) == round(30 * config.LAVA_SHARE)
    assert not game.lava & {0, 3, 15, *(p.pos for p in game.players.values())}
    lava = min(game.lava)
    assert not game.can_trap(lava)
    game.players[2].pos, game.rigged = lava - 1, 1
    game.roll(2)
    assert game.players[2].hp == 30 - config.LAVA_DAMAGE
    game.players[3].pos, game.players[3].ghost, game.rigged = lava - 1, False, 1
    assert game.lava
    game.roll(3)
    assert game.players[3].hp == 30 - config.LAVA_DAMAGE
    game.award([])
    assert not game.lava and "lava_off" in drained(game)


def test_volcano_erupts_by_itself_for_the_whole_round():
    game = make(board=line(30, types={20: "crater"}))
    game.round = config.LAVA_EVERY - 1
    game.index, game.phase = 3, "minigame"
    game.award([])
    assert game.round == config.LAVA_EVERY and game.lava
    for pid in (1, 2, 3):
        assert game.lava
        game.players[pid].pos, game.rigged = 21, 1
        game.lava.discard(22)
        game.roll(pid)
    game.award([])
    assert not game.lava
    calm = make()
    calm.round, calm.phase = config.LAVA_EVERY - 1, "minigame"
    calm.award([])
    assert not calm.lava


def test_black_hole_takes_you_to_another_player():
    game = make(board=line(types={3: "blackhole", 8: "damage"}))
    game.players[2].pos, game.players[3].pos, game.players[3].ghost = 8, 12, True
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    assert game.players[1].pos == 8 and game.players[1].hp == 30 and game.current == 2
    game = make(board=line(types={3: "blackhole"}))
    game.players[2].pos, game.players[3].ghost = 15, True          # sul forziere: non vale
    game.players[1].pos, game.rigged = 2, 1
    game.roll(1)
    assert game.players[1].pos == 3 and game.current == 2


def test_host_can_skip_the_current_or_the_next_turn():
    game = make()
    game.skip_turn(1)
    assert game.current == 2 and game.players[1].pos == 0 and "skipped" in drained(game)
    game.skip_turn(3)
    game.skip_turn(3)
    assert not game.players[3].skip
    game.skip_turn(3)
    game.roll(2)
    assert game.phase == "minigame" and not game.players[3].skip
    for step, kind in (("plant", "plant"), ("cannon", "cannon"), ("duel", "duel")):
        game = arrive(kind)
        assert game.step == step
        game.skip_turn(1)
        assert game.current == 2 and game.step == "action" and not game.choices


def test_only_the_victims_get_the_phone_effects():
    game = make()
    game.players[1].pos = game.players[2].pos = game.players[3].pos = 5
    give(game, 1, "bomb")
    game.use_item(1, "bomb", target=2)
    assert [e["pid"] for e in game.drain() if e["k"] == "boom"] == [2, 3]
    game = make()
    give(game, 1, "magnet")
    game.players[2].coins = 3
    game.use_item(1, "magnet", target=2)
    assert next(e for e in game.drain() if e["k"] == "magnet") == {"k": "magnet", "pid": 2, "to": 1, "amount": 3}


def test_events_tell_what_really_changed():
    """Il telefono scrive quanto si è perso o guadagnato davvero."""
    for kind, value, coins, hp, expected in (("hole", -5, 2, 20, 2), ("picnic", 8, 0, 29, 1), ("rain", 8, 0, 20, 8)):
        game = make(max_hp=30)
        player = game.players[1]
        player.coins, player.hp = coins, hp
        game.rng.choices = lambda *a, **k: [(kind, value, 1)]
        game._random_event(player)
        event = next(e for e in game.events if e["k"] == "event")
        assert event["amount"] == expected


def test_small_effects_only_without_a_bigger_one():
    game = make()
    player = game.players[1]
    player.hp -= 10
    game.heal(player, 3)
    game.heal(player, 3, "square")
    assert [e["cause"] for e in game.events if e["k"] == "heal"] == [None, "square"]


def test_two_chests_stay_apart_and_only_the_opened_one_moves():
    for seed in range(60):
        game = Game([1, 2, 3], board=Board.load("large"), rng=random.Random(seed), chests=2)
        a, b = game.chests
        assert game.board.distance(a, b) >= config.CHEST_MIN_DIST
        player = game.players[1]
        player.coins, player.pos = 20, b
        game._open_chest(player)
        assert (player.coins, player.trophies) == (0, 1)
        assert game.chests[0] == a and game.chests[1] not in (a, b)
        assert all(game.board.distance(s, game.chests[1]) >= config.CHEST_MIN_DIST for s in (a, b))
        assert not game.can_trap(a) and not game.can_trap(game.chests[1])
        before = list(game.chests)
        give(game, 1, "chest_teleport")
        game.use_item(1, "chest_teleport")
        assert sum(x != y for x, y in zip(before, game.chests)) == 1


def test_either_of_two_chests_opens_when_passing():
    for index in (0, 1):
        game = make(board=line(60))
        game.chests = [3, 30] if index == 0 else [30, 3]
        game.players[1].coins = 25
        roll(game, 5)
        assert game.players[1].trophies == 1 and 30 in game.chests and 3 not in game.chests


# ------------------------------------------------------------------ cancello
def fork_board():
    """0-1-2-3 e poi il bivio in 3: di sotto 4-5, di sopra 7-8; si riuniscono in 6."""
    edges = {0: [1], 1: [2], 2: [3], 3: [4, 7], 4: [5], 5: [6], 6: [9], 7: [8], 8: [6], 9: [10]}
    edges.update({i: [i + 1] for i in range(10, 19)})
    edges[19] = [0]
    return Board([(i, 0) for i in range(20)], edges, {2: "gate"})


def test_gate_closes_a_road_until_the_next_turn_of_who_dropped_it():
    game = make(board=fork_board())
    roll(game, 2)
    assert game.step == "gate" and sorted(game.choices) == [4, 7]
    for bad in (5, None, "4", True, [4]):
        with pytest.raises(GameError):
            game.choose_gate(1, bad)
    with pytest.raises(GameError):
        game.choose_gate(2, 4)
    game.choose_gate(1, 4)
    assert game.gate == [3, 4] and game.current == 2
    roll(game, 4)                               # il bivio non fa scegliere: si passa dall'altra
    assert game.players[2].pos == 7 and "barred" in kinds(game) and "choice" not in kinds(game)
    game.players[3].pos, game.players[3].curse = 5, 1
    roll(game, 2)                               # chi va all'indietro ci passa
    assert game.players[3].pos == 3
    assert game.gate and game.phase == "minigame"
    game.award([[1]])
    assert game.current == 1 and game.gate is None and "gate_off" in kinds(game)
    roll(game, 2)
    assert game.step == "choice" and sorted(game.choices) == [4, 7]


def test_gate_reopens_even_if_who_dropped_it_is_frozen():
    game = make(board=fork_board())
    roll(game, 2)
    game.choose_gate(1, 7)
    game.players[1].frozen = True
    game.auto()
    game.auto()
    game.award([[2]])
    assert game.gate is None and game.current == 2


def test_only_one_gate_at_a_time_and_timeout_picks_a_road():
    game = make(board=fork_board())
    roll(game, 2)
    game.choose_gate(1, 4)
    roll(game, 2)
    assert game.choices == [7]                  # quella già chiusa non si può riscegliere
    game.auto()
    assert game.gate == [3, 7] and game.current == 3


def test_gate_squares_exist_only_in_the_castle_and_roads_are_never_all_closed():
    for name, count in (("classic", 2), ("large", 3)):
        for theme in THEMES:
            types = list(Board.load(name, theme).types.values())
            assert types.count("gate") == (count if theme == "castle" else 0)
        game = Game([1, 2], board=Board.load(name, "castle"))
        forks = [f for f, options in game.board.next.items() if len(options) > 1]
        assert len(game._roads()) == sum(len(game.board.next[f]) for f in forks)     # nessuna strada in comune


def test_chest_on_a_revolving_door():
    """Con le monete il forziere si apre prima che la porta giri; senza, la porta gira e il forziere resta lì."""
    for coins, opened in ((99, 1), (0, 0)):
        game = make(board=line(types={3: "door"}))
        player = game.players[game.current]
        player.pos, player.coins, game.chests = 2, coins, [3]
        game.rigged = 1
        game.roll(player.id)
        assert player.trophies == opened and player.pos not in (3, *game.chests)
        assert (3 in game.chests) == (not opened)
        kinds = [e["k"] for e in game.drain()]
        assert "door" in kinds and (not opened or kinds.index("trophy") < kinds.index("door"))


def turns_between_minigames(n, rounds=2):
    """Chi ha giocato, in ordine, con "M" a ogni minigioco."""
    game = Game(list(range(1, n + 1)), target=rounds, rng=random.Random(1))
    log = []
    while game.phase != "over":
        if game.phase == "minigame":
            log.append(("M", game.round))
            game.award([])
        else:
            log.append(game.current)
            game.skip_turn(game.current)
    return log


@pytest.mark.parametrize("n, half", [(2, 0), (4, 0), (5, 3), (6, 3), (7, 4), (8, 4), (9, 5), (10, 5)])
def test_minigame_also_halfway_from_five_players(n, half):
    order = list(range(1, n + 1))
    one = lambda r: order[:half] + [("M", r)] + order[half:] + [("M", r)] if half else order + [("M", r)]
    assert turns_between_minigames(n) == one(1) + one(2)         # il round avanza solo dopo quello finale


def halfway(n=5, **kw):
    game = Game(list(range(1, n + 1)), rng=random.Random(1), **kw)
    while game.phase == "turn":
        game.skip_turn(game.current)
    assert game.round == 1 and game.index == (n + 1) // 2
    return game


def test_skipped_turns_count_towards_halfway():
    game = Game([1, 2, 3, 4, 5], rng=random.Random(1))
    game.players[2].frozen = game.players[3].skip = True
    game.skip_turn(1)
    assert game.phase == "minigame" and game.index == 3


def test_no_halfway_minigame_if_nobody_could_play_after_it():
    game = Game([1, 2, 3, 4, 5], rng=random.Random(1))
    game.players[4].frozen = game.players[5].frozen = True
    for pid in (1, 2, 3):
        game.skip_turn(pid)
    assert game.phase == "minigame" and game.index == 5


def test_discard_after_the_halfway_minigame_resumes_the_round():
    game = halfway()
    game.players[1].inventory = ["trap", "potion", "shield"]
    game.award([[1]])
    assert game.phase == "discard"
    game.auto()
    assert (game.phase, game.current, game.round) == ("turn", 4, 1)


def test_game_ends_only_after_the_final_minigame():
    game = halfway(target=1)
    game.award([])
    assert (game.phase, game.current) == ("turn", 4)
    game.skip_turn(4)
    game.skip_turn(5)
    assert game.phase == "minigame"
    game.award([])
    assert game.phase == "over"


def test_removing_before_halfway_drops_below_five():
    game = Game([1, 2, 3, 4, 5], rng=random.Random(1))
    game.remove_player(5)
    for pid in (1, 2, 3, 4):
        assert game.current == pid
        game.skip_turn(pid)
    assert game.phase == "minigame" and game.index == 4


@pytest.mark.parametrize("gone, current", [(1, 4), (5, 4)])
def test_removing_during_the_halfway_minigame_resumes(gone, current):
    game = halfway()
    game.remove_player(gone)
    game.award([])
    assert (game.phase, game.current, game.round) == ("turn", current, 1)


def test_removing_everyone_left_during_the_halfway_minigame_starts_the_next_round():
    game = halfway()
    game.remove_player(4)
    game.remove_player(5)
    game.award([])
    assert (game.phase, game.current, game.round) == ("turn", 1, 2)          # non subito un altro minigioco


def test_removing_after_halfway_never_repeats_it():
    game = halfway(6)
    game.award([])
    game.remove_player(1)
    game.remove_player(2)
    for pid in (4, 5, 6):
        assert game.current == pid
        game.skip_turn(pid)
    assert game.phase == "minigame" and game.index == 4
    game.award([])
    assert game.round == 2


def test_removing_the_only_players_left_after_halfway_does_not_repeat_the_minigame():
    game = halfway()
    game.award([])
    game.remove_player(4)           # tocca a 5
    assert game.current == 5
    game.remove_player(5)           # nessuno ha giocato dal minigioco di metà: non se ne fa subito un altro
    assert (game.phase, game.current, game.round) == ("turn", 1, 2)


def test_the_halfway_minigame_does_not_use_up_lava_and_gate():
    game = halfway()
    game.lava, game.lava_left, game.gate, game.gate_left = {7}, 3, [1, 2], 3
    game.award([])
    assert (game.lava_left, game.gate_left) == (2, 2)          # solo il turno che comincia
