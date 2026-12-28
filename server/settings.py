"""Impostazioni della partita: predefiniti, scelte possibili e controlli."""
import config
from game.board import available
from game.items import ITEMS
from game.themes import THEMES
from minigames import REGISTRY

NUMBERS = {
    "maxHp": config.HP_CHOICES,
    "startCoins": config.START_COIN_CHOICES,
    "chests": config.CHEST_CHOICES,
    "chestCost": config.CHEST_COST_CHOICES,
    "turnTimeout": config.TURN_TIMEOUT_CHOICES,
}


VOLUMES = ("music", "effects", "other")      # da 0 a 100
MAPS = available()
MAP_IDS = [m["id"] for m in MAPS]


def defaults():
    return {"map": config.MAP, "theme": config.THEME, "mode": "rounds", "target": config.DEFAULT_ROUNDS,
            "minigames": list(REGISTRY), "noMotion": False, "tvLang": config.LANGS[0], "items": list(ITEMS),
            "maxHp": config.MAX_HP, "startCoins": config.START_COINS,
            "chests": config.CHESTS.get(config.MAP, 1), "chestCost": config.TROPHY_COST, "turnTimeout": config.TURN_TIMEOUT, "volumes": {v: 70 for v in VOLUMES}}


def catalog():
    return {"maps": MAPS, "themes": [{"id": i, **t} for i, t in THEMES.items()], "rounds": config.ROUND_CHOICES, "trophies": config.TROPHY_CHOICES, "solo": config.SOLO_CHOICES, **NUMBERS,
            "minigames": [{"id": i, "name": c.name, "motion": c.motion, "min": c.min_players}
                          for i, c in REGISTRY.items()],
            "items": [{"id": i, "name": v["name"], "icon": v["icon"]} for i, v in ITEMS.items()]}


def active_minigames(settings):
    return [i for i in settings["minigames"]
            if i in REGISTRY and not (settings["noMotion"] and REGISTRY[i].motion)]


def eligible(settings, players):
    """I minigiochi scelti che si possono giocare in così tanti."""
    return [i for i in active_minigames(settings) if REGISTRY[i].min_players <= players]


def blocked(settings, players):
    """Perché la partita non può partire: (chiave di web/js/i18n.js, numero, frase italiana), o None."""
    if players < config.MIN_PLAYERS:
        return "needPlayers", config.MIN_PLAYERS, f"Servono {config.MIN_PLAYERS} giocatori"
    active = active_minigames(settings)
    if not active:
        return "needGame", 0, "Scegli almeno un minigioco"
    if not eligible(settings, players):
        least = min(REGISTRY[i].min_players for i in active)
        return "needMore", least, f"I minigiochi scelti vogliono {least} giocatori"


def _subset(value, known):
    if not isinstance(value, list) or len(value) > 100 \
            or not all(isinstance(v, str) and v in known for v in value):
        return None
    return [k for k in known if k in value]


def apply(current, patch):
    """Ritorna le impostazioni aggiornate; i valori non validi vengono ignorati."""
    if not isinstance(patch, dict):
        return current
    new = dict(current)
    mode = patch.get("mode", new["mode"])
    target = patch.get("target")
    choices = {"rounds": config.ROUND_CHOICES, "trophies": config.TROPHY_CHOICES, "solo": (config.SOLO_EACH, *config.SOLO_CHOICES)}
    if mode in choices:
        if type(target) is int and target in choices[mode]:
            new["mode"], new["target"] = mode, target
        elif mode != new["mode"]:
            new["mode"] = mode
            new["target"] = {"rounds": config.DEFAULT_ROUNDS, "trophies": config.DEFAULT_TROPHIES,
                             "solo": config.DEFAULT_SOLO}[mode]
    if patch.get("tvLang") in config.LANGS:
        new["tvLang"] = patch["tvLang"]
    if isinstance(patch.get("map"), str) and patch["map"] in MAP_IDS:
        if patch["map"] != new["map"]:      # cambiando mappa si riparte dal numero di forzieri consigliato
            new["chests"] = config.CHESTS.get(patch["map"], 1)
        new["map"] = patch["map"]
    if isinstance(patch.get("theme"), str) and patch["theme"] in THEMES:
        new["theme"] = patch["theme"]
    for key, allowed in NUMBERS.items():
        value = patch.get(key)
        if type(value) is int and value in allowed:
            new[key] = value
    if type(patch.get("noMotion")) is bool:
        new["noMotion"] = patch["noMotion"]
    if isinstance(patch.get("volumes"), dict):
        new["volumes"] = {k: patch["volumes"][k] if type(patch["volumes"].get(k)) is int and 0 <= patch["volumes"][k] <= 100 else old
                          for k, old in new["volumes"].items()}
    if "items" in patch:
        items = _subset(patch["items"], ITEMS)
        if items is not None:
            new["items"] = items
    if "minigames" in patch:
        chosen = _subset(patch["minigames"], REGISTRY)
        if chosen is not None:
            new["minigames"] = chosen
    return new
