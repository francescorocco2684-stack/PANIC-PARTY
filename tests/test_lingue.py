"""Lingue: contenuti, risposte scritte, giochi che vogliono una lingua sola."""
import json
import random

import config

from game.players import ANIMALS, COLORS
from minigames import REGISTRY, Bag
from minigames.text import judge, matches, normalize
from msg import ByLang, Tr, pick, version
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


def contents():
    """Ogni gruppo di contenuti: nome → elenco delle voci, ognuna un elenco di `Tr`."""
    from minigames.data import characters, emotions, estimates, forbidden, impostor, liar, mime, photo, quiz, words
    return {"disegno": [(w,) for w in words.WORDS],
            "mimo": [(w,) for c in mime.CATEGORIES for w in c[3]],
            "categorie": [(c[0],) for c in mime.CATEGORIES],
            "emozioni": [(e,) for f in emotions.FAMILIES for e in f],
            "frasi": [(p,) for p in emotions.PHRASES],
            "foto": [(q,) for q in photo.QUESTIONS],
            "proibite": [(word, *banned) for word, banned in forbidden.CARDS],
            "impostore": list(impostor.PAIRS),
            "personaggi": [(c[0],) for c in characters.CHARACTERS],
            "bugiardo": list(liar.QUESTIONS),
            "stime": [(q[1], q[3]) for q in estimates.QUESTIONS],
            "quiz": list(quiz.QUESTIONS)}


# caratteri al massimo, perché stiano sugli schermi e nei campi dove si scrivono
LIMITS = {"disegno": 30, "mimo": 30, "categorie": 24, "emozioni": 18, "frasi": 45, "foto": 80,
          "proibite": 24, "impostore": 18, "personaggi": 30, "bugiardo": 100, "stime": 90, "quiz": 110}


def test_every_content_has_all_languages_without_gaps_repeats_or_long_texts():
    for name, items in contents().items():
        for item in items:
            for text in item:
                assert len(text.values) == len(config.LANGS) and all(v.strip() for v in text.values), (name, text)
                assert max(map(len, text.values)) <= LIMITS[name], (name, max(text.values, key=len))
        if name not in ("stime", "quiz", "bugiardo"):
            continue
        for i, lang in enumerate(config.LANGS):
            asked = [item[0].values[i] for item in items]
            assert len(set(asked)) == len(asked), (name, lang)
    for name in ("disegno", "mimo", "emozioni", "frasi", "foto", "personaggi", "proibite"):
        for i, lang in enumerate(config.LANGS):
            first = [item[0].values[i].casefold() for item in contents()[name]]
            assert len(set(first)) == len(first), (name, lang, [w for w in set(first) if first.count(w) > 1])


def test_options_and_banned_words_make_sense_in_every_language():
    items = contents()
    for i, lang in enumerate(config.LANGS):
        for q in items["quiz"]:
            assert len({a.values[i] for a in q[1:]}) == 4, (q[0], lang)     # la giusta non si confonde con le altre
        for word, *banned in items["proibite"]:
            assert len({b.values[i] for b in banned}) == 4 and word.values[i] not in {b.values[i] for b in banned}, (word, lang)
        for a, b in items["impostore"]:
            assert a.values[i] != b.values[i], (a, lang)
        for question, answer in items["bugiardo"]:
            assert len(answer.values[i]) <= 40, (answer, lang)      # è quanto si può scrivere


def pools():
    """Le parole fra cui si indovina, per gioco."""
    from minigames.draw_guess import WORDS
    from minigames.forbidden import Forbidden
    from minigames.mime import Mime
    return {"disegno": WORDS, "mimo": Mime.pool, "proibite": Forbidden.pool}


def test_no_word_of_a_game_counts_as_another_one():
    for name, pool in pools().items():
        for lang in config.LANGS:
            said = {w: version(w, lang) for w in pool}
            wrong = [(answer, text) for answer in pool for w, text in said.items()
                     if w != answer and judge(text, answer, lang, pool) == "si"]
            assert not wrong, (name, lang, wrong[:8])


def test_synonyms_are_accepted_and_never_mean_another_word():
    from minigames.data.synonyms import SYNONYMS
    used = set()
    for name, pool in pools().items():
        for lang in config.LANGS:
            shown = {normalize(version(w, lang), lang): w for w in pool}
            for w in pool:
                more = SYNONYMS[lang].get(version(w, lang))
                for other in more.split("|") if more else ():
                    used.add((lang, version(w, lang)))
                    assert shown.get(normalize(other, lang), w) == w, (name, lang, other)
                    assert judge(other, w, lang, pool) == "si", (name, lang, other)
    assert used == {(lang, word) for lang, table in SYNONYMS.items() for word in table}      # niente voci a vuoto
