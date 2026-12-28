"""Regole della partita. Nessuna rete e nessun orologio: la casualità si inietta.

Ogni azione aggiunge eventi a `self.events`, che servono alle animazioni e ai
messaggi; `drain()` li consegna e svuota la lista.
"""
import random
from dataclasses import dataclass, field

import config
from game.board import Board
from game.items import ITEMS
from game.prizes import draw_item, placements, prize_places
from msg import Msg


class GameError(Exception):
    """Mossa non valida: il messaggio va mostrato a chi l'ha tentata."""


@dataclass
class PlayerState:
    id: int
    hp: int = config.MAX_HP
    coins: int = config.START_COINS
    trophies: int = 0
    pos: int = 0
    inventory: list = field(default_factory=list)
    frozen: bool = False
    curse: int = 0
    ghost: bool = False
    shield: bool = False
    skip: bool = False          # l'host gli fa saltare il prossimo turno


class Game:
    def __init__(self, pids, mode="rounds", target=config.DEFAULT_ROUNDS, board=None, rng=None,
                 max_hp=config.MAX_HP, start_coins=config.START_COINS,
                 chest_cost=config.TROPHY_COST, items=None, chests=1):
        self.max_hp, self.chest_cost = max_hp, chest_cost
        self.items = frozenset(ITEMS if items is None else items)     # oggetti che possono uscire
        self.rng = rng or random.Random()
        self.board = board or Board.load()
        self.mode, self.target = mode, target
        self.order = list(pids)
        self.players = {pid: PlayerState(pid, hp=max_hp, coins=start_coins, pos=self.board.start) for pid in self.order}
        self.events = []
        self.traps = set()
        self.lava = set()           # caselle roventi, solo sul vulcano
        self.lava_left = 0          # turni che mancano perché si raffreddi
        self.gate = None            # strada chiusa (dal bivio, alla casella), solo nel castello
        self.gate_left = 0          # turni che mancano perché si riapra
        self.winners = []
        self.pending_discard = []
        self.round = 1
        self.index = 0
        self.mid_done = False       # il minigioco di metà round c'è già stato
        self.played = False         # dall'ultimo minigioco qualcuno ha finito un turno
        self.phase = "turn"         # turn | minigame | discard | over
        self.step = "action"        # action | choice | duel | dueling | plant | cannon | gate | discard
        self.turn_id = 0            # cambia a ogni nuovo turno
        self._reset_turn()
        far = [s for s in range(len(self.board))
               if self.board.distance(self.board.start, s) >= config.CHEST_MIN_START_DIST]
        self.chests = [self.rng.choice(far or list(range(1, len(self.board))))]
        while len(self.chests) < chests:
            self.chests.append(self._chest_square([self.board.start, *self.chests]))
        self._begin_turn()

    # ------------------------------------------------------------------ utili
    def emit(self, kind, **data):
        self.events.append({"k": kind, **data})

    def drain(self):
        events, self.events = self.events, []
        return events

    @property
    def current(self):
        return self.order[self.index] if self.phase == "turn" else None

    def _reset_turn(self):
        self.item_used = None       # l'oggetto usato in questo turno
        self.rocket = self.double = False
        self.rigged = None
        self.steps_left = 0
        self.backward = False
        self.choices = []
        self.offers = []            # oggetti offerti dalla pianta
        self._path = []
        self.step = "action"

    def _begin_turn(self):
        while self.phase == "turn":
            if self.index >= len(self.order):
                if self.mid_done and not self.played:     # mai due minigiochi di fila
                    self._next_round()
                else:
                    self._to_minigame()
                return
            if self._halfway():
                self.mid_done = True
                self._to_minigame()
                return
            self._reset_turn()
            self.turn_id += 1
            player = self.players[self.current]
            player.ghost = False
            if self.lava:
                self.lava_left -= 1
                if self.lava_left <= 0:
                    self.lava = set()
                    self.emit("lava_off")
            if self.gate:
                self.gate_left -= 1
                if self.gate_left <= 0:
                    self.gate = None
                    self.emit("gate_off")
            if player.frozen:
                player.frozen = False
                self.emit("frozen", pid=player.id)
                self.index += 1
                continue
            if player.skip:
                player.skip = False
                self.emit("skipped", pid=player.id)
                self.index += 1
                continue
            self.emit("turn", pid=player.id)
            return

    def _halfway(self):
        """Metà round: dopo ceil(n/2) turni (quelli saltati contano), se poi c'è ancora chi può giocare."""
        n = len(self.order)
        return (not self.mid_done and self.played and n >= config.MID_MINIGAME_MIN and self.index >= (n + 1) // 2
                and any(not (self.players[p].frozen or self.players[p].skip) for p in self.order[self.index:]))

    def _to_minigame(self):
        self.phase, self.played = "minigame", False
        self.emit("minigame")

    def _after_minigame(self):
        """Dopo quello di metà il round riprende; altrimenti si passa al successivo."""
        if self.index < len(self.order):
            self.phase = "turn"
            self._begin_turn()
        else:
            self._next_round()

    def _end_turn(self):
        if self.phase != "turn":
            return
        player = self.players[self.current]
        if self.backward and player.curse:
            player.curse -= 1
        self.played = True
        self.index += 1
        self._begin_turn()

    def _require_turn(self, pid, step):
        if self.phase != "turn" or pid != self.current or self.step != step:
            raise GameError("Non puoi farlo adesso.")
        return self.players[pid]

    # ------------------------------------------------------------- danni e HP
    def damage(self, player, amount, cause):
        """Toglie HP; ritorna True se il giocatore torna alla partenza."""
        player.hp -= amount
        self.emit("damage", pid=player.id, amount=amount, cause=cause)
        if player.hp > 0:
            return False
        lost = player.coins // 2
        player.coins -= lost
        player.hp = self.max_hp
        player.pos = self.board.start
        self.emit("death", pid=player.id, lost=lost, to=player.pos, cause=cause)
        return True

    def heal(self, player, amount, cause=None):
        """`cause`: solo se la cura non fa già parte di un effetto più grande."""
        gained = min(amount, self.max_hp - player.hp)
        player.hp += gained
        self.emit("heal", pid=player.id, amount=gained, cause=cause)

    def redeem(self, pid, amount):
        """La rivincita riuscita dopo gli 0 HP: tornano parte delle monete perse."""
        if pid in self.players:
            self.add_coins(self.players[pid], amount, "revenge")

    def add_coins(self, player, amount, cause=None):
        amount = max(amount, -player.coins)
        player.coins += amount
        self.emit("coins", pid=player.id, amount=amount, cause=cause)

    # ---------------------------------------------------------------- oggetti
    def use_item(self, pid, item, target=None, square=None, value=None):
        player = self._require_turn(pid, "action")
        if self.item_used:
            raise GameError("Hai già usato un oggetto in questo turno.")
        if not isinstance(item, str) or item not in player.inventory:
            raise GameError("Non hai questo oggetto.")
        info = ITEMS[item]
        victim = None
        if info["target"] == "player":
            victim = self.players.get(target) if type(target) is int else None
            if victim is None or victim is player:
                raise GameError("Scegli un avversario.")
            if victim.ghost:
                raise GameError("È un fantasma: non puoi colpirlo.")
        elif info["target"] == "square":
            if type(square) is not int or not self.can_trap(square):
                raise GameError("Lì non puoi mettere la trappola.")
        elif info["target"] == "value":
            if type(value) is not int or not 1 <= value <= config.DIE_SIDES:
                raise GameError("Scegli un numero da 1 a 6.")

        player.inventory.remove(item)
        self.item_used = item
        self.emit("item", pid=pid, item=item, target=victim.id if victim else None)
        if item == "trap":
            self.traps.add(square)
            self.emit("trap_placed", square=square)
            return
        if item == "bomb":         # vola anche contro uno scudo, che poi la para
            self.emit("bomb", pid=pid, target=victim.id, blocked=victim.shield)
        if victim and self._blocked(victim, item):
            return
        if item == "ice":
            victim.frozen = True
            self.emit("freeze", pid=victim.id)
        elif item == "magnet":
            stolen = min(config.MAGNET_COINS, victim.coins)
            self.emit("magnet", pid=victim.id, to=player.id, amount=stolen)
            self.add_coins(victim, -stolen)
            self.add_coins(player, stolen, "magnet")
        elif item == "rocket":
            self.rocket = True
        elif item == "swap":
            player.pos, victim.pos = victim.pos, player.pos
            self.emit("teleport", moves={player.id: player.pos, victim.id: victim.pos})
        elif item == "chest_teleport":
            self._move_chest(self.chests[0] if len(self.chests) == 1 else self.rng.choice(self.chests))
        elif item == "double_die":
            self.double = True
        elif item == "shield":
            player.shield = True
        elif item == "potion":
            self.emit("potion", pid=player.id)
            self.heal(player, config.POTION_HEAL)
        elif item == "bomb":
            self._bomb(player, victim)
        elif item == "ghost":
            player.ghost = True
        elif item == "thief":
            self._steal(player, victim)
        elif item == "tornado":
            self._tornado(player)
        elif item == "rigged_die":
            self.rigged = value
        elif item == "curse":
            victim.curse = config.CURSE_TURNS
            self.emit("cursed", pid=victim.id)

    def _blocked(self, victim, cause):
        """`cause`: il colpo parato, da mostrare sul telefono."""
        if not victim.shield:
            return False
        victim.shield = False
        self.emit("blocked", pid=victim.id, cause=cause)
        return True

    def can_trap(self, square):
        return (0 <= square < len(self.board) and square != self.board.start
                and square not in self.chests and square not in self.traps and square not in self.lava)

    def _bomb(self, thrower, victim):
        centre = victim.pos
        near = [p for p in self.players.values()
                if p is not victim and not p.ghost
                and self.board.distance(centre, p.pos) <= config.BOMB_RADIUS]
        self.emit("boom", pid=victim.id)         # il "BOOM" sul telefono: a tutti i colpiti, non a chi lancia
        self.damage(victim, config.BOMB_DAMAGE, "bomb")
        for other in near:
            # lo scudo non ferma lo schizzo della propria bomba
            if other is not thrower and self._blocked(other, "bomb"):
                continue
            if other is not thrower:
                self.emit("boom", pid=other.id)
            self.damage(other, config.BOMB_SPLASH, "bomb")

    def _steal(self, thief, victim):
        if not victim.inventory:
            self.emit("private", to=thief.id, text="Aveva le tasche vuote!", fx="loot", item=None)
            return
        item = victim.inventory.pop(self.rng.randrange(len(victim.inventory)))
        thief.inventory.append(item)      # c'è sempre posto: il Ladro è appena uscito
        name = ITEMS[item]["name"]
        self.emit("private", to=thief.id, text=Msg("Hai rubato: {0}", Msg(name)), fx="loot", item=item)
        self.emit("private", to=victim.id, text=Msg("Ti hanno rubato: {0}", Msg(name)), fx="robbed", item=item)

    def _tornado(self, user):
        moving = [p for p in self.players.values()
                  if p is user or (not p.ghost and not self._blocked(p, "tornado"))]
        squares = [p.pos for p in moving]
        self.rng.shuffle(squares)
        for p, square in zip(moving, squares):
            p.pos = square
        self.emit("teleport", moves={p.id: p.pos for p in moving}, tornado=True)

    # ------------------------------------------------------------- movimento
    def roll(self, pid):
        player = self._require_turn(pid, "action")
        if self.rigged is not None:
            dice = [self.rigged]
        else:
            dice = [self.rng.randint(1, config.DIE_SIDES) for _ in range(2 if self.double else 1)]
        bonus = config.ROCKET_BONUS if self.rocket else 0
        self.steps_left = sum(dice) + bonus
        self.backward = player.curse > 0
        self.emit("dice", pid=pid, values=dice, bonus=bonus, backward=self.backward, item=self.item_used)
        self._advance(player)

    def choose(self, pid, square):
        player = self._require_turn(pid, "choice")
        if type(square) is not int or square not in self.choices:
            raise GameError("Strada non valida.")
        self.choices = []
        self.step = "action"
        self._advance(player, square)

    def _flush_path(self, player):
        if len(self._path) > 1:
            self.emit("move", pid=player.id, path=self._path, left=self.steps_left)
        self._path = [player.pos]

    def _advance(self, player, forced=None):
        graph = self.board.prev if self.backward else self.board.next
        self._path = [player.pos]
        while self.steps_left > 0:
            options = graph[player.pos]
            if forced is None and self.gate and self.gate[0] == player.pos and not self.backward:
                options = [s for s in options if s != self.gate[1]]
                self._flush_path(player)
                self.emit("barred", pid=player.id)
            if forced is not None:
                square, forced = forced, None
            elif len(options) > 1:
                self._flush_path(player)
                self.step, self.choices = "choice", list(options)
                self.emit("choice", pid=player.id, choices=self.choices)
                return
            else:
                square = options[0]
            player.pos = square
            self.steps_left -= 1
            self._path.append(square)
            last = self.steps_left == 0
            if square in self.traps and (config.TRAP_ON_PASS or last) and not player.ghost:
                self._flush_path(player)
                if self._spring_trap(player):
                    self.steps_left = 0
                    return self._end_turn()
            if square in self.chests and (config.CHEST_ON_PASS or last) \
                    and player.coins >= self.chest_cost:
                self._flush_path(player)
                self._open_chest(player)
                if self.phase == "over":
                    return
        self._flush_path(player)
        self._land(player)
        if self.step == "action":
            self._end_turn()

    def _spring_trap(self, player):
        """Scatta la trappola sotto i piedi; True se manda alla partenza."""
        self.traps.discard(player.pos)
        self.emit("trap", pid=player.id, square=player.pos, blocked=player.shield)
        return not self._blocked(player, "trap") and self.damage(player, config.TRAP_DAMAGE, "trap")

    def _land(self, player):
        if player.pos in self.lava and not player.ghost:      # la lava copre la casella
            self.damage(player, config.LAVA_DAMAGE, "lava")
            return
        kind = self.board.types[player.pos]
        if kind == "coins":
            self.add_coins(player, config.SQUARE_COINS, "square")
        elif kind == "damage":
            self.damage(player, config.SQUARE_DAMAGE, "square")
        elif kind == "heal":
            self.heal(player, config.SQUARE_HEAL, "square")
        elif kind == "event":
            self._random_event(player)
        elif kind == "item":
            self._find_item(player)
        elif kind == "duel":
            rivals = [p.id for p in self.players.values() if p is not player and not p.ghost]
            if rivals:
                self.step, self.choices = "duel", rivals
                self.emit("duel_choice", pid=player.id)
        elif kind == "plant":
            offers = [i for i in config.PLANT_ITEMS if i in self.items]
            if offers:
                self.step = "plant"
                self.offers = self.rng.sample(offers, min(config.PLANT_OFFERS, len(offers)))
                self.emit("plant", pid=player.id)
        elif kind == "cannon":
            targets = [p.id for p in self.players.values() if p is not player and not p.ghost]
            if targets:
                self.step, self.choices = "cannon", targets
                self.emit("cannon_choice", pid=player.id)
        elif kind == "gate":
            roads = [s for s in self._roads() if not self.gate or s != self.gate[1]]
            if roads:
                self.step, self.choices = "gate", roads
                self.emit("gate_choice", pid=player.id)
        elif kind == "glitch":
            self._glitch(player)
        elif kind == "treasure":
            self._dig(player)
        elif kind == "door":
            self._revolve(player)
        elif kind == "slide":
            self._slide(player)
        elif kind == "crater":
            self._erupt(player.id)
        elif kind == "blackhole":
            self._black_hole(player)

    # ------------------------------------------------- caselle delle ambientazioni
    def _glitch(self, player):
        """Un punto a caso, senza attivarne l'effetto: così non si creano catene."""
        types = self.board.types
        free = [s for s in range(len(self.board))
                if s not in (*self.chests, player.pos) and s not in self.traps and types[s] != "glitch"]
        player.pos = self.rng.choice(free)
        self.emit("glitch", pid=player.id, to=player.pos)

    def _dig(self, player):
        crab = self.rng.random() >= config.TREASURE_ODDS
        self.emit("treasure", pid=player.id, crab=crab,
                  amount=config.CRAB_DAMAGE if crab else config.TREASURE_COINS)
        if crab:
            self.damage(player, config.CRAB_DAMAGE, "crab")
        else:
            self.add_coins(player, config.TREASURE_COINS)

    def _around(self, start, graph):
        """Le caselle a distanza DOOR_STEPS da `start`, camminando in un solo verso."""
        low, high = config.DOOR_STEPS
        found, ring = set(), {start}
        for step in range(1, high + 1):
            ring = {n for s in ring for n in graph[s]}
            if step >= low:
                found |= ring
        return found

    def _revolve(self, player):
        """Come il glitch, la casella d'arrivo non ha effetto."""
        back = self.rng.random() < 0.5
        for backward in (back, not back):
            graph = self.board.prev if backward else self.board.next
            free = [s for s in sorted(self._around(player.pos, graph))
                    if s not in (*self.chests, player.pos) and s not in self.traps and self.board.types[s] != "door"]
            if free:
                player.pos = self.rng.choice(free)
                self.emit("door", pid=player.id, to=player.pos, back=backward)
                return

    def _slide(self, player):
        """Scivola nel verso di marcia finché non sbatte contro qualcosa."""
        graph = self.board.prev if self.backward else self.board.next
        others = {p.pos for p in self.players.values() if p is not player and not p.ghost}
        path, hit = [player.pos], None
        while hit is None and len(path) <= config.SLIDE_MAX:
            options = graph[player.pos]
            if len(options) > 1:
                hit = "bank"                    # il mucchio di neve al bivio
            elif options[0] in others:
                hit = "player"
            else:
                player.pos = options[0]
                path.append(player.pos)
                if player.pos in self.chests:
                    hit = "chest"
                elif player.pos in self.traps and not player.ghost:
                    hit = "trap"
        self.emit("slide", pid=player.id, path=path, hit=hit)
        if hit == "trap":
            self._spring_trap(player)
        elif hit == "chest" and player.coins >= self.chest_cost:
            self._open_chest(player)

    def _erupt(self, pid=None):
        """La lava copre alcune caselle libere per un giro. `pid`: chi ha toccato il cratere."""
        busy = {p.pos for p in self.players.values()} | self.traps | {self.board.start, *self.chests}
        free = [s for s in range(len(self.board)) if s not in busy and self.board.types[s] != "crater"]
        count = min(len(free), round(len(self.board) * config.LAVA_SHARE))
        self.lava = set(self.rng.sample(free, count))
        # fino al prossimo turno di chi l'ha svegliato, oppure per tutto il round
        self.lava_left = len(self.order) + (pid is None)
        self.emit("eruption", pid=pid, squares=sorted(self.lava))

    def _black_hole(self, player):
        targets = [p for p in self.players.values()
                   if p is not player and not p.ghost and p.pos not in (player.pos, *self.chests)]
        victim = self.rng.choice(targets) if targets else None
        if victim:
            player.pos = victim.pos
        self.emit("blackhole", pid=player.id, target=victim.id if victim else None, to=player.pos)

    def choose_plant(self, pid, item):
        player = self._require_turn(pid, "plant")
        if not isinstance(item, str) or item not in self.offers:
            raise GameError("La pianta non offre questo oggetto.")
        self.offers = []
        self.step = "action"
        self._give(player, item)
        if self.step == "action":
            self._end_turn()

    def _roads(self):
        """Le prime caselle delle strade che partono dai bivi: {casella: bivio}."""
        return {s: fork for fork, options in self.board.next.items() if len(options) > 1 for s in options}

    def choose_gate(self, pid, square):
        """Chiude una strada fino al prossimo turno di chi l'ha scelta. Ce n'è una sola chiusa per volta."""
        player = self._require_turn(pid, "gate")
        if type(square) is not int or square not in self.choices:
            raise GameError("Scegli una strada.")
        self.choices = []
        self.gate = [self._roads()[square], square]
        self.gate_left = len(self.order)
        self.emit("gate", pid=player.id, road=self.gate)
        self._end_turn()

    def choose_cannon(self, pid, target):
        player = self._require_turn(pid, "cannon")
        if type(target) is not int or target not in self.choices:
            raise GameError("Scegli un avversario.")
        self.choices = []
        victim = self.players[target]
        self.emit("cannon", pid=player.id, target=target)
        if not self._blocked(victim, "cannon"):
            self.emit("sand", pid=victim.id)
            self.add_coins(victim, -config.CANNON_COINS)
            self.damage(victim, config.CANNON_DAMAGE, "cannon")
        self._end_turn()

    def _find_item(self, player):
        weights = {i: w for i, w in config.ITEM_WEIGHTS_SQUARE.items() if i in self.items}
        if not weights:
            return
        self._give(player, self.rng.choices(list(weights), weights=list(weights.values()))[0])

    def _give(self, player, item):
        player.inventory.append(item)
        self.emit("found", pid=player.id)
        self.emit("private", to=player.id, text=Msg("Hai trovato: {0}", Msg(ITEMS[item]['name'])))
        if len(player.inventory) > config.INVENTORY_MAX:
            self.step = "discard"
            self.pending_discard = [player.id]

    def _random_event(self, player):
        events = config.SQUARE_EVENTS
        kind, value, _ = self.rng.choices(events, weights=[e[2] for e in events])[0]
        # quanto cambia davvero: non si perdono monete che non si hanno, né si superano gli HP massimi
        amount = {"hole": min(-value, player.coins), "picnic": min(value, self.max_hp - player.hp)}.get(kind, abs(value))
        self.emit("event", pid=player.id, type=kind, value=value, amount=amount)
        if kind in ("rain", "hole"):
            self.add_coins(player, value)
        elif kind == "lightning":
            self.damage(player, -value, "event")
        elif kind == "picnic":
            self.heal(player, value)
        elif kind == "party":
            for other in self.players.values():
                self.add_coins(other, value)

    # ----------------------------------------------------------------- duello
    def choose_duel(self, pid, target):
        self._require_turn(pid, "duel")
        if type(target) is not int or target not in self.choices:
            raise GameError("Scegli un avversario.")
        self.step, self.choices = "dueling", [target]
        self.emit("duel", pid=pid, target=target)

    def resolve_duel(self, winner):
        """Il vincitore ruba monete allo sconfitto; `winner` None = pari."""
        if self.phase != "turn" or self.step != "dueling":
            raise GameError("Non c'è un duello in corso.")
        pair = [self.current, self.choices[0]]
        if winner in pair:
            loser = pair[1] if winner == pair[0] else pair[0]
            stolen = min(config.DUEL_STEAL, self.players[loser].coins)
            self.emit("duel_won", pid=winner, loser=loser, coins=stolen)
            self.add_coins(self.players[loser], -stolen, "duel")
            self.add_coins(self.players[winner], stolen, "duel")
        else:
            self.emit("duel_draw")
        self.choices = []
        self._end_turn()

    # --------------------------------------------------------------- forziere
    def _open_chest(self, player):
        player.coins -= self.chest_cost
        player.trophies += 1
        self.emit("trophy", pid=player.id, square=player.pos)
        if self.mode == "trophies" and player.trophies >= self.target:
            self._finish([player.id])
            return
        self._move_chest(player.pos)

    def _chest_square(self, away):
        """Una casella libera per un forziere, lontana da quelle in `away`."""
        busy = {p.pos for p in self.players.values()} | self.traps | self.lava | {self.board.start, *away}
        free = [s for s in range(len(self.board)) if s not in busy]
        far = [s for s in free
               if all(self.board.distance(a, s) >= config.CHEST_MIN_DIST for a in away)]
        return self.rng.choice(far or free or [s for s in range(1, len(self.board)) if s not in away])

    def _move_chest(self, old):
        """Sposta solo il forziere che sta in `old`; l'altro, se c'è, resta dov'è."""
        new = self._chest_square(self.chests)
        self.chests = [new if s == old else s for s in self.chests]
        self.emit("chest", squares=list(self.chests))

    # ------------------------------------------------------- premi e inventario
    def award(self, groups):
        """Premia la classifica di un minigioco (gruppi di pari merito, dal migliore)."""
        if self.phase != "minigame":
            raise GameError("Non c'è un minigioco da premiare.")
        ranked = [[pid for pid in g if pid in self.players] for g in groups]
        places = prize_places(len(self.players))
        prizes = []
        for pid, rank in placements([g for g in ranked if g], len(self.players)):
            player = self.players[pid]
            coins = config.PRIZE_COINS[rank - 1]
            item = draw_item(self.rng, rank, places, self.items)
            player.coins += coins
            if item:
                player.inventory.append(item)
            if len(player.inventory) > config.INVENTORY_MAX:
                self.pending_discard.append(pid)
            prizes.append({"pid": pid, "rank": rank, "coins": coins, "item": item})
        if self.pending_discard:
            self.phase = "discard"
        else:
            self._after_minigame()
        return prizes

    def discard(self, pid, index):
        during_turn = self.phase == "turn" and self.step == "discard"
        if not (during_turn or self.phase == "discard") or pid not in self.pending_discard:
            raise GameError("Non devi scartare niente.")
        inventory = self.players[pid].inventory
        if type(index) is not int or not 0 <= index < len(inventory):
            raise GameError("Scelta non valida.")
        inventory.pop(index)
        self.pending_discard.remove(pid)
        if not self.pending_discard:
            self._end_turn() if during_turn else self._after_minigame()

    def _next_round(self):
        if self.mode == "rounds" and self.round >= self.target:
            best = max((p.trophies, p.coins) for p in self.players.values())
            self._finish([p.id for p in self.players.values() if (p.trophies, p.coins) == best])
            return
        self.round += 1
        self.index = 0
        self.mid_done = False
        self.phase = "turn"
        self.emit("round", n=self.round)
        if self.round % config.LAVA_EVERY == 0 and "crater" in self.board.types.values():
            self._erupt()
        self._begin_turn()

    def _finish(self, winners):
        self.phase = "over"
        self.winners = winners
        self.choices = []
        self.emit("over", winners=winners)

    def standings(self):
        return sorted(self.players.values(), key=lambda p: (-p.trophies, -p.coins, p.id))

    # ------------------------------------------------ automatismi e rimozioni
    def auto(self):
        """Azione automatica per chi non risponde."""
        if self.phase == "discard" or (self.phase == "turn" and self.step == "discard"):
            for pid in list(self.pending_discard):
                self.discard(pid, len(self.players[pid].inventory) - 1)
        elif self.phase == "turn":
            if self.step == "choice":
                self.choose(self.current, self.rng.choice(self.choices))
            elif self.step == "duel":
                self.choose_duel(self.current, self.rng.choice(self.choices))
            elif self.step == "dueling":
                self.resolve_duel(None)
            elif self.step == "plant":
                self.choose_plant(self.current, self.rng.choice(self.offers))
            elif self.step == "cannon":
                self.choose_cannon(self.current, self.rng.choice(self.choices))
            elif self.step == "gate":
                self.choose_gate(self.current, self.rng.choice(self.choices))
            else:
                self.roll(self.current)

    def skip_turn(self, pid):
        """Comando dell'host: chiude subito il turno di `pid`, o gli fa saltare il prossimo (se ripetuto, annulla)."""
        if pid not in self.players or self.phase == "over":
            return
        if pid != self.current:
            self.players[pid].skip = not self.players[pid].skip
        elif self.step == "discard":
            self.auto()
        elif self.step == "dueling":
            self.resolve_duel(None)
        else:
            self.choices, self.offers = [], []
            self.emit("skipped", pid=pid)
            self._end_turn()

    def remove_player(self, pid):
        if pid not in self.players or self.phase == "over":
            return
        was_current = self.current == pid
        position = self.order.index(pid)
        self.order.remove(pid)
        del self.players[pid]
        if position < self.index:
            self.index -= 1
        if len(self.players) < config.MIN_PLAYERS:
            self.pending_discard = []
            self._finish(list(self.players))
            return
        if was_current:
            self.pending_discard = []
            self._begin_turn()
            return
        if self.phase == "turn" and self.step in ("duel", "dueling", "cannon") and pid in self.choices:
            self.choices.remove(pid)
            if not self.choices:
                if self.step != "cannon":
                    self.emit("duel_draw")
                self._end_turn()
        elif self.phase == "discard" and pid in self.pending_discard:
            self.pending_discard.remove(pid)
            if not self.pending_discard:
                self._after_minigame()
