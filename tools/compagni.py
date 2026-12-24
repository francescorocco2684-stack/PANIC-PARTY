"""Compagni di gioco finti, per provare il gioco da soli: entrano dopo la prima persona e giocano a ritmo umano.

    python tools/compagni.py                # 2 bot nella partita su questo PC
    python tools/compagni.py --count 3
Si chiudono da soli quando si chiude il gioco.
"""
import argparse
import asyncio
import random
import time

import bots
from bot_inputs import mg_inputs
from bots import ANIMALS, COLORS, Bot

NAMES = ["Bot Leo", "Bot Mia", "Bot Teo", "Bot Zoe", "Bot Ugo", "Bot Eva", "Bot Ivo", "Bot Ada", "Bot Pia"]


def human_inputs(game_id, data, bot):
    """Come i bot di prova, ma nei giochi di riflessi con tempi veri da persona."""
    memory, now = bot.memory, time.monotonic()
    if game_id not in ("reflex", "duel_reflex"):
        return mg_inputs(game_id, data, bot)
    if game_id == "reflex":
        lit, turn = data["stage"] not in ("wait", "pause") and not data["isOut"], data["round"]
    else:
        lit, turn = data["green"] and not data["done"], 0
    if not lit or memory.get("sent") == turn:
        return []
    if memory.get("lit") != turn:
        memory.update(lit=turn, seen_at=now, wait=bot.rng.uniform(0.28, 0.6))
    if now - memory["seen_at"] < memory["wait"]:
        return []
    memory["sent"] = turn
    return [{"a": "press", "r": turn, "ms": round((now - memory["seen_at"]) * 1000)}]


class Companion(Bot):
    joined = False
    moment = None                       # (turno, passo) davanti a cui sta pensando
    act_at = 0.0

    async def drop(self, seconds):      # niente disconnessioni finte
        pass

    async def play_turn(self, state, now):
        turn = state["turn"]
        mine = turn["pid"] == self.pid and not turn["busy"]
        key = (turn["n"], turn["step"], turn["itemUsed"]) if mine else None
        if key != self.moment:
            self.moment, self.act_at = key, now + self.rng.uniform(1.2, 2.6)
        if now >= self.act_at:
            self.act_at = now + 1
            await super().play_turn(state, now)

    async def join(self):
        """Entra quando in sala c'è già una persona, così il comando della partita resta a lei."""
        state = self.state
        if self.joined or not state or state["phase"] != "lobby":
            return
        players = state["players"]
        if not any(p["name"] not in NAMES for p in players):
            return
        self.joined = True
        animal = next(a for a in ANIMALS if a not in [p["animal"] for p in players])
        color = next(c for c in COLORS if c not in [p["color"] for p in players])
        await self.send({"t": "join", "name": NAMES[self.index], "animal": animal, "color": color})


async def main(count, port):
    bots.mg_inputs = human_inputs
    team = [Companion(i, f"ws://127.0.0.1:{port}/ws", random.Random(), 1) for i in range(count)]
    readers = [asyncio.create_task(b.read()) for b in team]
    lost = time.monotonic()
    while time.monotonic() - lost < 60:             # un minuto senza gioco: si smette
        for bot in team:
            try:
                await bot.think()
                if bot.ws:
                    lost = time.monotonic()
                if bot.pid is None and bot.ws:
                    before = bot.joined
                    await bot.join()
                    if bot.joined and not before:   # uno alla volta, con colori diversi
                        await asyncio.sleep(1)
            except OSError:
                await asyncio.sleep(1)
        await asyncio.sleep(0.1)
    for task in readers:
        task.cancel()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--count", type=int, default=2, choices=range(1, 10))
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    asyncio.run(main(args.count, args.port))
