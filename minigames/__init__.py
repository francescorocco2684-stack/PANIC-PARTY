"""Elenco dei minigiochi: per aggiungerne uno basta un modulo (più il suo
file in web/js/mg/) e una riga qui."""
from minigames.dragon import Dragon
from minigames.draw_guess import DrawGuess
from minigames.emotion import Emotion
from minigames.escape import Escape
from minigames.estimate import Estimate
from minigames.forbidden import Forbidden
from minigames.hot_potato import HotPotato
from minigames.impostor import Impostor
from minigames.intruder import Intruder
from minigames.liar import Liar
from minigames.lonely import Lonely
from minigames.memory import Memory
from minigames.mime import Mime
from minigames.orchestra import Orchestra
from minigames.photo import Photo
from minigames.quiz import Quiz
from minigames.reflex import Reflex
from minigames.shake_bottle import ShakeBottle
from minigames.statues import Statues
from minigames.sumo import Sumo
from minigames.tap_race import TapRace
from minigames.tilt_ball import TiltBall
from minigames.tower import Tower
from minigames.trap_doors import TrapDoors
from minigames.tug_of_war import TugOfWar
from minigames.who_am_i import WhoAmI

REGISTRY = {cls.id: cls for cls in (
    TapRace, Reflex, TiltBall, Quiz, TrapDoors, HotPotato, DrawGuess, Memory, TugOfWar,
    ShakeBottle, Dragon, Estimate, Liar, Sumo, Tower, Lonely, Photo,
    Orchestra, Impostor, Statues, Intruder,
    Mime, Emotion, Forbidden, WhoAmI, Escape)}


class Bag:
    """Estrazione casuale senza ripetizioni finché non sono usciti tutti."""

    def __init__(self, rng, order=None, enabled=None):
        self.rng = rng
        self.registry = {i: c for i, c in REGISTRY.items() if enabled is None or i in enabled}
        self.order = [i for i in (order or []) if i in self.registry]
        self.turn = 0
        self.left = []

    def fits(self, i, players, mixed):
        """Se si può fare: abbastanza persone e, per certi giochi, tutte nella stessa lingua."""
        c = REGISTRY[i]
        return c.min_players <= players and not (mixed and c.one_lang)

    def widen(self, players, mixed):
        if not any(self.fits(i, players, mixed) for i in self.registry):
            self.registry = dict(REGISTRY)    # sono rimasti troppo pochi per quelli scelti

    def draw(self, players, mixed=False):
        if self.order:
            for _ in self.order:
                self.turn += 1
                choice = self.order[(self.turn - 1) % len(self.order)]
                if not (mixed and REGISTRY[choice].one_lang):
                    return self.registry[choice]
        self.widen(players, mixed)
        eligible = [i for i in self.left if i in self.registry and self.fits(i, players, mixed)]
        if not eligible:
            eligible = [i for i in self.registry if self.fits(i, players, mixed)]
            self.left = eligible + [i for i in self.left if i not in eligible]
        choice = self.rng.choice(eligible)
        self.left.remove(choice)
        return self.registry[choice]
