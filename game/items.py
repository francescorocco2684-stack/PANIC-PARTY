"""I 15 oggetti. `target` dice cosa va scelto quando si usa: player, square, value o niente."""
import config
from msg import Msg


def _item(name, icon, desc, target=None, hostile=False):
    return {"name": name, "icon": icon, "desc": desc, "target": target, "hostile": hostile}


ITEMS = {
    "trap": _item("Trappola", "🪤", Msg("Piazzala su una casella: chi ci passa o ci finisce perde {0} HP, poi sparisce.", config.TRAP_DAMAGE), "square"),
    "ice": _item("Ghiaccio", "🧊", "Un avversario salta il prossimo turno.", "player", True),
    "magnet": _item("Calamita", "🧲", Msg("Rubi {0} monete a un avversario.", config.MAGNET_COINS), "player", True),
    "rocket": _item("Razzo", "🚀", Msg("Dopo il lancio avanzi di {0} caselle in più.", config.ROCKET_BONUS)),
    "swap": _item("Scambio", "🔄", "Scambi la tua posizione con quella di un giocatore.", "player", True),
    "chest_teleport": _item("Teletrasporto del forziere", "🌀", "Il forziere salta in un punto a caso."),
    "double_die": _item("Dado doppio", "🎲", "Lanci due dadi e sommi i risultati."),
    "shield": _item("Scudo", "🛡️", "Annulla il prossimo oggetto usato contro di te."),
    "potion": _item("Pozione", "🧪", Msg("Recuperi {0} HP.", config.POTION_HEAL)),
    "bomb": _item("Bomba", "💣", Msg("{0} HP di danno a un avversario, {1} a chi gli sta vicino (anche tu).", config.BOMB_DAMAGE, config.BOMB_SPLASH), "player", True),
    "ghost": _item("Fantasma", "👻", "Fino al tuo prossimo turno sei intoccabile e attraversi le trappole."),
    "thief": _item("Ladro di oggetti", "🦝", "Rubi un oggetto a caso a un avversario.", "player", True),
    "tornado": _item("Tornado", "🌪️", "Rimescola le posizioni di tutti."),
    "rigged_die": _item("Dado truccato", "🎯", "Scegli tu il risultato del dado, da 1 a 6.", "value"),
    "curse": _item("Maledizione", "💀", Msg("Per {0} turni il bersaglio si muove all'indietro.", config.CURSE_TURNS), "player", True),
}
