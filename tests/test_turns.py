"""Giochi a turni e «Chi sono?»: segreti, uscite e rientri, punti, limiti di tempo."""
import json

import pytest

from minigames import REGISTRY
from minigames.text import normalize, tolerance
from tests.test_minigames import finish, make, run_until
from tests.test_solo import WHO
from tests.test_room import join, last, make_room, phone


class Table:
    """Una partita vera «Solo minigiochi» con un solo gioco: si leggono i messaggi inviati."""

    def __init__(self, game_id, n=4):
        self.room, self.clock = make_room()
        self.conns = [join(self.room, *WHO[i]) for i in range(n)]
        self.tv = phone(self.room)                  # come TV basta un ruolo diverso
        self.tv.role = "tv"
        self.room.receive(self.conns[0], {"t": "settings", "set": {"mode": "solo", "target": 5, "minigames": [game_id]}})
        self.room.receive(self.conns[0], {"t": "start"})
        self.tokens = {c.pid: last(c, "welcome")["token"] for c in self.conns}
        for c in self.conns:
            self.room.receive(c, {"t": "ready"})
        self.until(lambda: self.room.match.phase == "minigame")

    @property
    def game(self):
        return self.room.match.mg

    def until(self, condition, step=0.1):
        for _ in range(100000):
            if condition():
                return
            self.clock.t += step
            self.room.tick()
        raise AssertionError("fermo")

    def conn(self, pid):
        return next(c for c in self.conns if c.pid == pid)

    def send(self, pid, **data):
        self.room.receive(self.conn(pid), {"t": "mg", "d": data})

    def rejoin(self, pid):
        """Il telefono si chiude e torna: stesso giocatore, connessione nuova."""
        self.room.drop_conn(self.conn(pid))
        self.clock.t += 1
        self.room.tick()
        self.conns = [c for c in self.conns if c.pid != pid] + [phone(self.room, self.tokens[pid])]

def check_secret(table, secret, allowed):
    """Nel messaggio che il server manda davvero, `secret` arriva solo ai telefoni in `allowed`."""
    for conn in [table.tv, *table.conns]:
        conn.last_view = None
        conn.outbox.clear()
    table.room.publish()
    for conn in [table.tv, *table.conns]:
        text = "".join(conn.outbox)
        assert (secret in text) == (conn is not table.tv and conn.pid in allowed), (secret, conn.pid, text)


def test_mime_word_only_for_the_mimer_until_the_reveal():
    table = Table("mime")
    for turn in range(4):
        game = table.game
        actor, word = game.actor, game.word
        others = [p for p in game.pids if p != actor]
        for stage in ("read", "mime"):
            table.until(lambda: game.stage == stage)
            check_secret(table, f'"{word}"', {actor})
            table.rejoin(actor)
            table.rejoin(others[0])
            check_secret(table, f'"{word}"', {actor})
        assert f'"{word}"' not in "".join(table.tv.outbox)
        table.send(others[0], a="guess", text="sicuramente no")
        for pid in others:
            table.send(pid, a="guess", text=word)
        assert game.stage == "reveal"
        assert [game.gain[p] for p in others] == [100, 90, 80] and game.gain[actor] == 100
        assert f'"{word}"' in json.dumps(table.room.view(table.tv), ensure_ascii=False)
        table.until(lambda: table.room.match.mg is None or game.stage != "reveal")


def test_mime_change_once_and_times_by_players():
    for n, seconds in ((3, 120), (5, 90), (10, 60)):
        game = make("mime", n)
        assert game.time == seconds and game.hard_limit > n * (seconds + 10)
    first = game.word
    game.on_input(game.actor, {"a": "change"}, 101)
    second = game.word
    game.on_input(game.actor, {"a": "change"}, 102)
    assert first != second == game.word


@pytest.mark.parametrize("game_id", ["mime", "emotion", "forbidden"])
def test_turn_of_who_is_away(game_id):
    game = make(game_id, 4)
    first, second = game.actor, game.queue[0]
    game.set_connected(second, False, 100)                  # assente al suo turno: saltato
    game.set_connected(first, False, 101)                   # esce durante il suo: un po' si aspetta
    now = run_until(game, lambda: game.stage == "reveal", 101)
    assert now - 101 >= 10
    run_until(game, lambda: game.stage != "reveal", now)
    assert game.actor not in (first, second)
    game.remove_player(game.actor, now)
    for pid in list(game.pids):
        game.set_connected(pid, False, now)
    finish(game, now)                                       # tutti fuori: il gioco finisce lo stesso


def test_emotion_secret_scores_and_data():
    from minigames.data.emotions_it import FAMILIES, PHRASES
    assert len(set(PHRASES)) >= 40 and len({e for f in FAMILIES for e in f}) >= 24
    table = Table("emotion")
    for turn in range(4):
        game = table.game
        actor, emotion = game.actor, game.options[game.answer]
        assert sum(o in f for o in game.options for f in FAMILIES) == len({next(f for f in FAMILIES if o in f) for o in game.options}) == 6
        others = [p for p in game.pids if p != actor]
        # la parola compare anche fra le sei scelte: segreto è il campo che dice quale
        field = f'"emotion":"{emotion}"'
        check_secret(table, field, {actor})
        table.rejoin(actor)
        table.rejoin(others[0])
        check_secret(table, field, {actor})
        wrong = (game.answer + 1) % 6
        table.send(others[0], a="pick", i=wrong)
        table.send(others[0], a="pick", i=game.answer)          # una sola scelta
        table.send(others[1], a="pick", i=game.answer)
        table.send(others[2], a="pick", i=game.answer)
        assert game.stage == "reveal" and game.gain == {others[1]: 100, others[2]: 100, actor: 67}
        table.until(lambda: table.room.match.mg is None or game.stage != "reveal")


def test_forbidden_secret_referee_fouls_and_three_players():
    from minigames.data.forbidden_it import CARDS
    assert len({w for w, _ in CARDS}) >= 120
    assert all(len(set(b)) == 4 and w not in b for w, b in CARDS)
    table = Table("forbidden", 3)
    referees = []
    for turn in range(3):
        game = table.game
        actor, referee, word = game.actor, game.referee, game.word
        guesser, = set(game.pids) - {actor, referee}
        referees.append(referee)
        check_secret(table, f'"{word}"', {actor, referee})
        table.rejoin(referee)
        table.rejoin(guesser)
        check_secret(table, f'"{word}"', {actor, referee})
        table.send(guesser, a="foul")                          # solo l'arbitro
        table.send(referee, a="guess", text=word)              # l'arbitro non indovina
        table.send(referee, a="foul")
        table.send(referee, a="foul")                          # doppio tocco: una volta sola
        assert game.fouls == 1 and not game.guessed
        table.send(guesser, a="guess", text=word)
        assert game.gain == {guesser: 100, actor: 80}
        table.until(lambda: table.room.match.mg is None or game.stage != "reveal")
    assert len(set(referees)) == 3                             # ognuno arbitra una volta


def test_forbidden_never_below_zero_and_without_referee():
    game = make("forbidden", 3)
    for i in range(3):
        game.on_input(game.referee, {"a": "foul"}, 101 + i * 2)
    run_until(game, lambda: game.stage == "reveal", 110)
    assert game.gain[game.actor] == 0
    game = make("forbidden", 3)
    game.set_connected(game.queue[0], False, 100)
    now = run_until(game, lambda: game.stage == "reveal", 100)
    run_until(game, lambda: game.stage == "talk", now)
    assert game.referee is None                                # resta solo uno: indovina lui


def test_who_am_i_never_sends_your_own_character_before_you_finish():
    table = Table("who_am_i", 4)
    game = table.game

    def check():
        for pid in game.pids:
            name = game.cast[pid][0]
            allowed = set(game.pids) - ({pid} if not game._out(pid) else set())
            check_secret(table, f'"{name}"', allowed)

    check()
    first = game.actor
    table.rejoin(first)
    other = next(p for p in game.pids if p != first)
    table.rejoin(other)
    check()
    table.send(other, a="know", text=game.cast[other][0])          # non è il suo turno
    assert not game.found
    typo = "q" * (tolerance(normalize(game.cast[first][0])) + 1)
    table.send(first, a="know", text=game.cast[first][0] + typo)
    assert game.near and game.actor == first and not game.wrong    # quasi: si riscrive
    table.send(first, a="know", text=game.cast[first][0].upper())
    assert game.found == {first: 1}
    check()
    second = game.actor
    table.send(second, a="know", text="boh non lo so")
    assert game.wrong == {second}
    third = game.actor
    table.send(third, a="asked")
    fourth = game.actor
    table.send(fourth, a="know", text=game.cast[fourth][0])
    assert game.ranking() == [[first, fourth] if first < fourth else [fourth, first], [third], [second]]
    assert game.actor == third and game.round == 2                 # chi ha finito esce dai turni
    table.send(third, a="know", text=game.cast[third][0])
    assert game.stage == "reveal" and game.found[third] == 2
    assert all(f'"{game.cast[p][0]}"' in json.dumps(table.room.view(table.tv), ensure_ascii=False) for p in game.pids)


def test_who_am_i_rounds_end_absent_and_data():
    from minigames.data.characters_it import CHARACTERS
    from minigames.who_am_i import judge
    assert len(CHARACTERS) >= 100
    for i, mine in enumerate(CHARACTERS):
        assert all(judge(name, mine) == "si" for name in mine)
        assert not any(judge(other[0], mine) == "si" for j, other in enumerate(CHARACTERS) if i != j), mine
    assert judge("Leonardo", ("Leonardo da Vinci", "Leonardo")) == "si"
    for n, rounds in ((3, 6), (5, 6), (7, 4), (10, 3)):
        game = make("who_am_i", n)
        assert game.rounds == rounds and len({c[0] for c in game.cast.values()}) == n
        now = run_until(game, lambda: game.stage == "reveal", 100, step=0.5, limit=game.hard_limit)
        assert game.round == rounds
    game = make("who_am_i", 4)
    away, gone = game.order[1], game.order[2]
    game.set_connected(away, False, 100)
    game.on_input(game.actor, {"a": "asked"}, 101)
    assert game.actor == gone                                       # chi manca è saltato
    game.remove_player(gone, 102)
    assert game.actor == game.order[2] and str(gone) not in map(str, game.phone_state(game.actor)["cast"])
    for pid in list(game.pids):
        game.set_connected(pid, False, 103)
    finish(game, 103)


@pytest.mark.parametrize("n", range(3, 11))
def test_who_am_i_is_over_within_a_quarter_hour_even_if_nobody_answers(n):
    game = make("who_am_i", n)
    assert finish(game, 100.0) - 100 < 15 * 60
