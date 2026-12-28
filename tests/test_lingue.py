"""Lingue: contenuti, risposte scritte, giochi che vogliono una lingua sola."""
import json
import random

from game.players import ANIMALS, COLORS
from minigames import REGISTRY, Bag
from minigames.text import judge, matches
from msg import ByLang, Tr, pick
from tests.test_room import last, make_room, phone


def tr(*v):
    return Tr(*v)


def test_every_screen_gets_only_its_language():
    view = {"a": [tr("gatto", "cat", "gato", "chat", "Katze")], "b": ByLang([[5], [3], [4], [4], [5]])}
    assert pick(view, "de") == {"a": ["Katze"], "b": [5]} and pick(view, "en") == {"a": ["cat"], "b": [3]}
    assert json.dumps(pick(view, "fr")) == '{"a": ["chat"], "b": [4]}'


def test_an_answer_is_right_in_any_language_but_false_friends_are_not():
    butter = tr("burro", "butter", "manteiga", "beurre", "Butter")
    donkey = tr("asino", "donkey", "burro", "âne", "Esel")
    pool = (butter, donkey)
    assert judge("Esel", donkey, "it", pool) == judge("l'âne", donkey, "fr", pool) == "si"
    assert judge("burro", donkey, "pt", pool) == "si"
    assert judge("burro", donkey, "it", pool) == "no"       # in italiano è un'altra parola del gioco
    assert judge("burro", butter, "pt", pool) == "no"       # e in portoghese è l'asino
    assert matches("die Katze", "Katze", "de") and matches("Fussball", "Fußball", "de") and matches("an apple", "apple", "en")


def join_as(room, conn, name, animal, color):
    room.receive(conn, {"t": "join", "name": name, "animal": animal, "color": color})


def speak(room, conn, lang):
    room.receive(conn, {"t": "lang", "l": lang})


def test_language_bound_games_stay_out_when_phones_differ():
    bag = Bag(random.Random(1), enabled=["liar", "impostor", "quiz"])
    assert {bag.draw(5, mixed=True).id for _ in range(20)} == {"quiz"}
    assert {bag.draw(5).id for _ in range(9)} == {"liar", "impostor", "quiz"}
    alone = Bag(random.Random(1), enabled=["liar"])
    assert not alone.draw(5, mixed=True).one_lang          # niente blocco: se ne fa un altro
    assert [i for i, c in REGISTRY.items() if c.one_lang] == ["liar", "impostor"]
    assert [i for i, c in REGISTRY.items() if c.warn_lang] == ["emotion", "forbidden", "who_am_i"]


def test_changing_language_swaps_a_bound_game_before_it_starts():
    room, clock = make_room()
    conns = []
    for name, animal, color in zip("ABC", ANIMALS, COLORS):
        conns.append(phone(room))
        join_as(room, conns[-1], name, animal, color)
    room.receive(conns[0], {"t": "settings", "set": {"mode": "solo", "minigames": ["liar", "quiz"]}})
    room.minigame_order = ["liar"]
    room.receive(conns[0], {"t": "start"})
    assert room.match.mg_class.id == "liar"
    room.minigame_order = None
    room.match.bag.order = []
    speak(room, conns[1], "de")
    room.tick()
    assert room.match.mg_class.id == "quiz"
    assert last(conns[1], "state")["lang"] == "de" and last(conns[0], "state")["lang"] == "it"
