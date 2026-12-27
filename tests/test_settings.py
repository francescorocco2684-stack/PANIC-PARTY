import pytest

from game.engine import Game
from game.items import ITEMS
from minigames import REGISTRY
from server import settings
from test_room import join, make_room


def test_defaults_are_ready_to_start():
    s = settings.defaults()
    assert s["minigames"] == list(REGISTRY) and s["items"] == list(ITEMS)
    assert settings.playable(s, 2)


def test_invalid_values_are_ignored():
    base = settings.defaults()
    for patch in (None, [], {"mode": "boh"}, {"target": 31}, {"maxHp": 31}, {"maxHp": True},
                  {"startCoins": "5"}, {"volumes": 3}, {"volumes": {"music": 101, "effects": True, "other": "9", "boh": 1}}, {"theme": "luna"}, {"theme": []}, {"items": ["nope"]}, {"items": "trap"},
                  {"minigames": []}, {"minigames": [1]}):
        assert settings.apply(base, patch) == base


def test_valid_changes():
    s = settings.apply(settings.defaults(),
                       {"mode": "trophies", "maxHp": 50, "items": ["potion"], "volumes": {"music": 0}})
    assert (s["mode"], s["target"], s["maxHp"], s["items"], s["volumes"]) == \
        ("trophies", 3, 50, ["potion"], {"music": 0, "effects": 70, "other": 70})


def test_map_can_be_chosen():
    assert [(m["id"], m["size"]) for m in settings.catalog()["maps"]] == [("classic", 50), ("large", 75)]
    base = settings.defaults()
    assert base["map"] == "classic"
    for bad in ("nope", "../config", 75, None, ["large"]):
        assert settings.apply(base, {"map": bad})["map"] == "classic"
    room, _ = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "settings", "set": {"map": "large"}})
    room.receive(a, {"t": "start"})
    assert len(room.match.game.board) == 75


def test_only_host_changes_settings_and_they_lock_and_persist():
    room, _ = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    b = join(room, "Bea", "cane", "#1d8fe1")
    room.receive(b, {"t": "settings", "set": {"maxHp": 40}})
    assert room.settings["maxHp"] == 30
    room.receive(a, {"t": "settings", "set": {"maxHp": 40}})
    room.receive(a, {"t": "start"})
    assert room.match.game.max_hp == 40 and room.match.game.players[1].hp == 40
    room.receive(a, {"t": "settings", "set": {"maxHp": 20}})
    assert room.settings["maxHp"] == 40
    room.match.phase = "end"
    room.receive(a, {"t": "host", "a": "lobby"})
    assert room.match is None and room.settings["maxHp"] == 40


def test_rules_reach_the_engine():
    game = Game([1, 2], start_coins=0, chest_cost=10, max_hp=20, items=["potion"])
    assert game.players[1].coins == 0 and game.players[1].hp == 20
    game.phase = "minigame"
    game.award([[1]])
    assert game.players[1].inventory == ["potion"]


def test_no_items_means_coins_only():
    game = Game([1, 2], items=[])
    game.phase = "minigame"
    prizes = game.award([[1]])
    assert prizes[0]["item"] is None and prizes[0]["coins"] == 10
    assert game.players[1].inventory == []


def test_number_of_chests_follows_the_map_but_can_be_chosen():
    s = settings.defaults()
    assert s["chests"] == 1
    s = settings.apply(s, {"map": "large"})
    assert s["chests"] == 2
    s = settings.apply(s, {"chests": 1})
    assert s["chests"] == 1
    assert settings.apply(s, {"map": "large", "theme": "space"})["chests"] == 1      # stessa mappa: resta la scelta
    assert settings.apply(s, {"map": "classic"})["chests"] == 1
    assert settings.apply(settings.defaults(), {"chests": 2})["chests"] == 2         # anche sulla piccola
    for bad in (0, 3, "2", True, None):
        assert settings.apply(s, {"chests": bad}) == s
    room, _ = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "settings", "set": {"map": "large"}})
    room.receive(a, {"t": "start"})
    assert len(room.match.game.chests) == 2


@pytest.mark.parametrize("mode, top", [("rounds", 30), ("trophies", 15)])
def test_match_length_is_any_whole_number_within_limits(mode, top):
    base = settings.apply(settings.defaults(), {"mode": mode})
    assert base["target"] == {"rounds": 10, "trophies": 3}[mode]
    for good in (1, 7, top):
        assert settings.apply(base, {"mode": mode, "target": good})["target"] == good
    for bad in (0, -1, top + 1, 2.5, 3.0, True, "3", None, [3]):
        assert settings.apply(base, {"mode": mode, "target": bad}) == base


@pytest.mark.parametrize("mode, target", [("rounds", 1), ("trophies", 15)])
def test_the_chosen_length_reaches_the_match(mode, target):
    room, _ = make_room()
    a = join(room, "Ada", "gatto", "#e6394a")
    join(room, "Bea", "cane", "#1d8fe1")
    room.receive(a, {"t": "settings", "set": {"mode": mode, "target": target}})
    room.receive(a, {"t": "start"})
    game = room.match.game
    assert (game.mode, game.target) == (mode, target)
    if mode == "rounds":
        while game.phase == "turn":
            game.skip_turn(game.current)
        game.award([])
        assert game.phase == "over"
    else:
        player = game.players[game.current]
        for owned in range(target):
            player.coins, player.trophies = 100, owned
            game._open_chest(player)
            assert (game.phase == "over") == (owned + 1 >= target)
