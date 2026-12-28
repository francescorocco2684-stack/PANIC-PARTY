"""Come un bot gioca a ciascun minigioco: ritorna gli input da mandare."""
import time

import config
from minigames.data.characters_it import CHARACTERS
from minigames.data.forbidden_it import CARDS
from minigames.data.mime import CATEGORIES
from msg import version


def mg_inputs(game_id, data, bot):
    return HANDLERS[game_id](data, bot, bot.memory, bot.rng)


def tap_race(data, bot, memory, rng):
    return [{"a": "tap"}] if rng.random() < 0.8 else []


HANDLERS = {"tap_race": tap_race}


def reflex(data, bot, memory, rng):
    if data["isOut"] or data["stage"] == "pause" or memory.get("sent") == data["round"]:
        return []
    if data["stage"] == "wait":
        if rng.random() < 0.001:
            memory["sent"] = data["round"]
            return [{"a": "press", "r": data["round"], "early": True}]
        return []
    memory["seen"] = memory.get("seen", 0) + 1
    if memory["seen"] < 2 or rng.random() < 0.5:
        return []
    memory["sent"], memory["seen"] = data["round"], 0
    return [{"a": "press", "r": data["round"], "ms": 100}]


def quiz(data, bot, memory, rng):
    if data["stage"] != "ask" or data["mine"] is not None or rng.random() > 0.05:
        return []
    return [{"a": "answer", "q": data["q"], "c": rng.randrange(4)}]


def trap_doors(data, bot, memory, rng):
    if data["stage"] != "choose" or data["isOut"] or rng.random() > 0.1:
        return []
    return [{"a": "pick", "door": rng.randrange(data["doors"])}]


def hot_potato(data, bot, memory, rng):
    if data["holder"] != bot.pid or rng.random() > 0.3:
        return []
    serial = data["serial"]
    if data["passed"]:
        others = [p for p in data["alive"] if p != bot.pid]
        return [{"a": "pass", "to": rng.choice(others), "s": serial}] if others else []
    if memory.get("seen") != serial:
        memory["seen"] = serial
        return [{"a": "seen", "s": serial}]
    return [{"a": "hit", "i": data["hits"], "s": serial}]


def memory_game(data, bot, memory, rng):
    if data["stage"] == "show":
        memory["seq"] = data["sequence"]
        return []
    if data["stage"] != "input" or data["isOut"] or data["progress"] >= data["length"] \
            or rng.random() > 0.2:
        return []
    if "seq" not in memory or len(memory["seq"]) != data["length"] or rng.random() < 0.04:
        return [{"a": "press", "c": rng.randrange(4)}]
    return [{"a": "press", "c": memory["seq"][data["progress"]]}]


def tug_of_war(data, bot, memory, rng):
    return [{"a": "tap"}] if rng.random() < 0.7 else []


HANDLERS.update(reflex=reflex, quiz=quiz, trap_doors=trap_doors, hot_potato=hot_potato,
                memory=memory_game, tug_of_war=tug_of_war)


def tilt_ball(data, bot, memory, rng):
    """Il bot segue il labirinto verso l'uscita (con un po' di rumore)."""
    if data["done"] or rng.random() > 0.3:
        return []
    cols, rows, cells = data["cols"], data["rows"], data["maze"]
    if "dist" not in memory:
        dist, queue = {(cols - 1, rows - 1): 0}, [(cols - 1, rows - 1)]
        for x, y in queue:
            for wall, dx, dy in ((1, 0, -1), (2, 1, 0), (4, 0, 1), (8, -1, 0)):
                if not cells[y * cols + x] & wall and (x + dx, y + dy) not in dist:
                    dist[(x + dx, y + dy)] = dist[(x, y)] + 1
                    queue.append((x + dx, y + dy))
        memory["dist"] = dist
    x, y = int(data["x"]), int(data["y"])
    best = (x, y)
    for wall, dx, dy in ((1, 0, -1), (2, 1, 0), (4, 0, 1), (8, -1, 0)):
        if not cells[y * cols + x] & wall and memory["dist"][(x + dx, y + dy)] < memory["dist"][best]:
            best = (x + dx, y + dy)
    tx, ty = best[0] + 0.5 - data["x"], best[1] + 0.5 - data["y"]
    return [{"a": "tilt", "x": max(-1, min(1, tx * 1.5 + rng.uniform(-.2, .2))),
             "y": max(-1, min(1, ty * 1.5 + rng.uniform(-.2, .2)))}]


def draw_guess(data, bot, memory, rng):
    if data["drawer"] == bot.pid:
        if data["stage"] == "choose" and rng.random() < 0.1:
            return [{"a": "choose", "i": rng.randrange(3)}]
        if data["stage"] == "draw" and rng.random() < 0.2:
            pts = [[rng.randrange(1001), rng.randrange(1001)] for _ in range(5)]
            return [{"a": "stroke", "pts": pts, "new": rng.random() < 0.3,
                     "c": rng.randrange(8), "w": rng.randrange(3)}]
        return []
    if data["stage"] == "draw" and data.get("mine") is None and rng.random() < 0.03:
        # per indovinare i bot sbirciano la TV, che nel loro caso è il vocabolario
        from minigames.data.words_it import WORDS
        return [{"a": "guess", "text": rng.choice(WORDS)}]
    return []


def shake_bottle(data, bot, memory, rng):
    return [{"a": "shake", "n": rng.uniform(0.5, 2)}] if rng.random() < 0.5 else []


def dragon(data, bot, memory, rng):
    return [{"a": "tap"}] if data["hp"] and rng.random() < 0.4 else []


def estimate(data, bot, memory, rng):
    if data["stage"] != "ask" or data["mine"] is not None or rng.random() > 0.05:
        return []
    return [{"a": "guess", "q": data["q"], "v": rng.choice((30, 90, 300, 1000, 8000, 50000))}]


def liar(data, bot, memory, rng):
    if data["stage"] == "write" and data["mine"] is None and rng.random() < 0.05:
        return [{"a": "lie", "text": rng.choice(("boh", "sette", "il tonno", f"bugia {bot.pid}"))}]
    if data["stage"] == "vote" and data["vote"] is None and rng.random() < 0.05:
        choices = [i for i, o in enumerate(data["options"]) if not o["own"]]
        return [{"a": "vote", "i": rng.choice(choices)}]
    return []


HANDLERS.update(tilt_ball=tilt_ball, draw_guess=draw_guess, shake_bottle=shake_bottle,
                dragon=dragon, estimate=estimate, liar=liar)


# --- duelli ---
def duel_pong(data, bot, memory, rng):
    x, y, vx, vy, _ = data["ball"]
    side = data["pids"].index(bot.pid)
    if data["stage"] != "play" or (vx > 0) != bool(side) or memory.get("ball") == data["ball"]:
        return []
    memory["ball"] = data["ball"]
    length, plane, _, r = data["field"]
    wall = length - plane if side else plane
    k = (y - r + vy * abs(wall - x) / abs(vx)) % (2 * (1 - 2 * r))
    aim = r + min(k, 2 * (1 - 2 * r) - k) + rng.uniform(-.17, .17)
    return [{"a": "move", "y": max(0, min(1, aim))}]


def duel_memory(data, bot, memory, rng):
    """Tutti e due i bot vedono i tocchi: l'errore è a caso."""
    if data["presses"] != memory.get("presses", 0):
        memory["presses"] = data["presses"]
        if data["length"] > len(memory.setdefault("seq", [])):
            memory["seq"].append(data["last"])
    if data["turn"] != bot.pid or data["wrong"] or rng.random() > 0.2:
        return []
    seq = memory.get("seq", [])
    if data["progress"] < min(len(seq), data["length"]) and rng.random() > 0.05:
        return [{"a": "press", "c": seq[data["progress"]]}]
    return [{"a": "press", "c": rng.randrange(4)}]


def duel_western(data, bot, memory, rng):
    if data["stage"] == "wait":
        early = memory.get("shot") != data["round"] and rng.random() < 0.002
    elif data["stage"] == "fire" and memory.get("shot") != data["round"]:
        early = False
        memory.setdefault("fire", {}).setdefault(data["round"], time.monotonic())
        if rng.random() > 0.2:
            return []
    else:
        return []
    if data["stage"] == "wait" and not early:
        return []
    memory["shot"] = data["round"]
    if early:
        return [{"a": "press", "r": data["round"], "early": True}]
    seen = (time.monotonic() - memory["fire"][data["round"]]) * 1000 * bot.speed
    return [{"a": "press", "r": data["round"], "ms": max(90, seen)}]


def duel_hockey(data, bot, memory, rng):
    side, (x, y, *_), length = data["pids"].index(bot.pid), data["puck"], data["field"][0]
    mine = (x > length / 2) == bool(side)
    home = length - 0.2 if side else 0.2
    goal = (x + (0.03 if side else -0.03), y + rng.uniform(-.05, .05)) if mine else (home, 0.5 + (y - 0.5) * 0.5)
    return [{"a": "move", "x": max(0, min(length, goal[0])), "y": max(0, min(1, goal[1]))}] if rng.random() < .5 else []


HANDLERS.update(duel_western=duel_western, duel_hockey=duel_hockey, duel_simon=HANDLERS["memory"])
HANDLERS.update(duel_pong=duel_pong, duel_memory=duel_memory, duel_tug=tug_of_war)


def sumo(data, bot, memory, rng):
    if bot.pid in map(int, data["out"]) or data["over"] or rng.random() > 0.4:
        return []
    pos = {int(p): v for p, v in data["p"].items()}
    x, y, vx, vy = pos[bot.pid]
    rivals = [p for p in pos if p != bot.pid and str(p) not in data["out"]]
    memory.setdefault("brave", rng.uniform(0.6, 0.85))
    if memory.get("foe") not in rivals or rng.random() < 0.03:
        memory["foe"] = rng.choice(rivals) if rivals else None
    if (x * x + y * y) ** 0.5 > data["rings"][data["ring"]] * memory["brave"] or not rivals:
        dx, dy = -x, -y
    else:
        dx, dy = pos[memory["foe"]][0] - x - vx * 0.3, pos[memory["foe"]][1] - y - vy * 0.3
    size = max(0.01, (dx * dx + dy * dy) ** 0.5)
    return [{"a": "dir", "x": dx / size, "y": dy / size}]


def tower(data, bot, memory, rng):
    mine = data["towers"][str(bot.pid)]
    n = len(mine["b"])
    if mine["dead"] or data["over"] or memory.get("n_sent") == n:
        return []
    # senza orologio del server: aspetta il momento giusto contando dal primo stato visto con questo piano
    if memory.get("floor") != n:
        memory.update(floor=n, seen=time.monotonic(), turns=rng.randint(0, 1))
    speed, faster, swing = data["swing"]
    x = mine["b"][-1][0] / swing
    hit = ((x + 1 if n % 2 else 1 - x) + 4 * memory["turns"] + rng.uniform(-0.12, 0.12)) / (speed + min(n, 22) * faster)
    when = max(mine["at"], data["begin"]) + hit * 1000
    if (time.monotonic() - memory["seen"]) * 1000 * bot.speed < hit * 1000 + (1300 if n == 1 else 0):
        return []
    memory["n_sent"] = n
    return [{"a": "drop", "n": n, "t": when}]


def lonely(data, bot, memory, rng):
    if data["stage"] != "pick" or data["mine"] or rng.random() > 0.1:
        return []
    return [{"a": "pick", "v": rng.choice((10, 10, 9, 9, 8, 8, 7, 7, 6, 5, 4, 3, 2, 1))}]


def photo(data, bot, memory, rng):
    if data["stage"] != "vote" or data["mine"] or rng.random() > 0.1:
        return []
    return [{"a": "vote", "pid": rng.choice(data["pids"])}]


def duel_fencing(data, bot, memory, rng):
    if data["stage"] != "pick" or data["mine"] or rng.random() > 0.1:
        return []
    return [{"v": rng.choice(("high", "low", "parry"))}]


def orchestra(data, bot, memory, rng):
    # senza orologio del server: lo ricava da quando ha visto il primo stato
    memory.setdefault("seen", time.monotonic())
    now = (time.monotonic() - memory["seen"]) * bot.speed - 3.4
    out = []
    for i, n in enumerate(data["song"]):
        if i >= memory.get("next", 0) and now >= n["at"]:
            memory["next"] = i + 1
            if rng.random() < 0.8:
                out.append({"a": "tap", "lane": n["lane"], "t": data["begin"] + (n["at"] + rng.uniform(-.15, .1)) * 1000})
    return out if not data["over"] else []


def impostor(data, bot, memory, rng):
    if rng.random() > 0.05:
        return []
    if data["stage"] == "write" and data["clue"] is None:
        return [{"a": "clue", "text": rng.choice(("grande", "estate", "mi piace", "in casa", "rumoroso", "colorato", "due volte", "morbido"))}]
    if data["stage"] == "vote" and data["mine"] is None:
        return [{"a": "vote", "pid": rng.choice([p for p in data["pids"] if p != bot.pid])}]
    return []


def statues(data, bot, memory, rng):
    key = data["since"]
    if data["over"] or memory.get("mode") == key:
        return []
    if memory.setdefault("wake", (key, time.monotonic() + rng.uniform(.05, .55) / bot.speed))[0] != key:
        memory["wake"] = (key, time.monotonic() + rng.uniform(.05, .55) / bot.speed)
    if time.monotonic() < memory["wake"][1]:
        return []
    memory["mode"] = key
    return [{"a": "hold", "on": data["mode"] == "count"}]


def intruder(data, bot, memory, rng):
    if data["shown"] or data["found"] or rng.random() > 0.01 * bot.speed:
        return []
    return [{"a": "pick", "r": data["round"], "i": rng.randrange(len(data["crowd"]))}]


def duel_penalty(data, bot, memory, rng):
    if data["stage"] != "pick" or data["mine"] is not None or rng.random() > 0.05:
        return []
    return [{"v": rng.randrange(3)}]


def duel_magic(data, bot, memory, rng):
    bar = data["bar"]
    if data["over"]:
        return []
    if memory.get("bar") != bar["n"]:
        memory.update(bar=bar["n"], seen=time.monotonic(), wait=rng.uniform(.4, 1.6))
        a, b = bar["zone"]
        aim = (a + b) / 2 + rng.uniform(-.12, .12)      # il primo passaggio buono dopo una breve attesa
        memory["hit"] = min(h for h in ((q - bar["p"]) / bar["speed"] + k * 2 / bar["speed"]
                                        for q in (aim, 2 - aim) for k in range(9)) if h > memory["wait"])
    passed = (time.monotonic() - memory["seen"]) * bot.speed
    if passed < memory["hit"] or memory.get("cast") == bar["n"]:
        return []
    memory["cast"] = bar["n"]
    return [{"a": "cast", "n": bar["n"], "t": bar["at"] + memory["hit"] * 1000}]


HANDLERS.update(orchestra=orchestra, impostor=impostor, statues=statues, intruder=intruder,
                duel_penalty=duel_penalty, duel_magic=duel_magic)
HANDLERS.update(sumo=sumo, tower=tower, lonely=lonely, photo=photo, duel_fencing=duel_fencing)


def mime(data, bot, memory, rng):
    if data["stage"] == "read" and data["actor"] == bot.pid and not data["changed"] and rng.random() < 0.02:
        return [{"a": "change"}]
    if data["stage"] != "mime" or data["actor"] == bot.pid or data["mine"] is not None or rng.random() > 0.01:
        return []
    return [{"a": "guess", "text": rng.choice(CATEGORY_WORDS[data["category"][0]]) if rng.random() < 0.7 else "boh"}]


def emotion(data, bot, memory, rng):
    if data["stage"] != "act" or data["actor"] == bot.pid or data["mine"] is not None or rng.random() > 0.03:
        return []
    return [{"a": "pick", "i": rng.randrange(len(data["options"]))}]


def forbidden(data, bot, memory, rng):
    if data["stage"] != "talk" or data["actor"] == bot.pid:
        return []
    if data["referee"] == bot.pid:
        return [{"a": "foul"}] if rng.random() < 0.003 else []
    if data["mine"] is not None or rng.random() > 0.015:
        return []
    return [{"a": "guess", "text": rng.choice(CARDS)[0]}]


def who_am_i(data, bot, memory, rng):
    if data["stage"] != "ask" or data["actor"] != bot.pid or rng.random() > 0.05:
        return []
    if data["round"] > 1 and rng.random() < 0.4:           # il bot non può barare: tira a caso
        return [{"a": "know", "text": rng.choice(CHARACTERS)[0]}]
    return [{"a": "asked"}]


def escape(data, bot, memory, rng):
    # il bot non ha l'orologio del server: conta da quando è partito il gioco
    start = memory.setdefault("start", time.monotonic())
    rel = (time.monotonic() - start) * bot.speed - config.ESCAPE_INTRO
    me = data["me"]
    row = next((r for r in data["rows"] if r["t"] > rel), None)
    if me["out"] is not None or not row or row["t"] - rel > .35 or memory.get("row") == row["i"]:
        return []
    memory["row"] = row["i"]
    if rng.random() < .05:
        return []
    lane = min((i for i in range(3) if row["cells"][i] != "tall"), key=lambda i: abs(i - me["lane"]))
    moves = ["right" if lane > me["lane"] else "left"] * abs(lane - me["lane"])
    moves += {"low": ["up"], "hang": ["down"]}.get(row["cells"][lane], [])
    return [{"a": a, "t": data["begin"] + rel * 1000} for a in moves]


# la categoria arriva nella lingua del bot: si riconosce in tutte
CATEGORY_WORDS = {version(c[0], lang): c[3] for c in CATEGORIES for lang in config.LANGS}
HANDLERS.update(mime=mime, emotion=emotion, forbidden=forbidden,
                who_am_i=who_am_i, escape=escape)


def revenge_inputs(state, bot):
    """Chi è a 0 HP tocca a raffica, più o meno in fretta."""
    r = state["revenge"]
    if r["stage"] != "play" or str(bot.pid) not in r["lost"]:
        return []
    memory, now = bot.memory, time.monotonic()
    if memory.get("revenge") != r["n"]:
        memory.update(revenge=r["n"], since=now, tapped=0, rate=bot.rng.uniform(4, 8))
    due = int(((now - memory["since"]) * bot.speed - (r["start"] and 2.7)) * memory["rate"]) - memory["tapped"]
    memory["tapped"] += max(0, due)
    return [{"a": "tap"}] * max(0, due)
