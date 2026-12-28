"""Le ambientazioni: aspetto, musica e la casella speciale che ognuna porta sul tabellone.

La grafica sta in web/js/scenery.js, i colori in web/css/common.css, la musica in web/audio/.
"""
import config
from msg import Msg

THEMES = {
    "garden": {"name": "Giardino", "square": "plant", "music": "giardino", "label": "Pianta magica",
               "special": "Scegli un oggetto fra quelli che offre."},
    "desert": {"name": "Deserto", "square": "cannon", "music": "deserto", "label": "Cannone",
               "args": [config.CANNON_DAMAGE, config.CANNON_COINS],
               "special": Msg("Spari a un avversario, che perde {0} HP e {1} monete.", config.CANNON_DAMAGE, config.CANNON_COINS)},
    "pixel": {"name": "Pixel", "square": "glitch", "music": "pixel", "label": "Glitch",
              "special": "Finisci in un punto a caso del tabellone."},
    "pirates": {"name": "Pirati", "square": "treasure", "music": "pirati", "label": "Tesoro sepolto",
                "args": [config.TREASURE_COINS, config.CRAB_DAMAGE],
                "special": Msg("Scavi: di solito trovi {0} monete, ma a volte un granchio ti pizzica (-{1} HP).", config.TREASURE_COINS, config.CRAB_DAMAGE)},
    "castle": {"name": "Castello", "square": "door", "music": "castello", "label": "Porta girevole",
               "args": list(config.DOOR_STEPS),
               "special": Msg("Ti sbatte avanti o indietro di {0}-{1} caselle.", *config.DOOR_STEPS),
               # una seconda casella speciale, sulle caselle `extra` della mappa
               "extra": {"square": "gate", "label": "Cancello",
                         "special": "Scegli una strada a un bivio e la chiudi: fino al tuo prossimo turno gli altri devono passare dall'altra."}},
    "glacier": {"name": "Ghiacciaio", "square": "slide", "music": "ghiacciaio", "label": "Lastra scivolosa",
                "special": "Scivoli finché non sbatti contro un giocatore, un bivio, il forziere o una trappola."},
    "volcano": {"name": "Vulcano", "square": "crater", "music": "vulcano", "label": "Cratere",
                "args": [config.LAVA_DAMAGE, config.LAVA_EVERY],
                "special": Msg("Fa eruttare il vulcano: per un giro la lava copre alcune caselle, e chi ci si ferma perde {0} HP. Erutta anche da solo, ogni {1} round.",
                           config.LAVA_DAMAGE, config.LAVA_EVERY)},
    "space": {"name": "Spazio", "square": "blackhole", "music": "spazio", "label": "Buco nero",
              "special": "Ti risucchia sulla casella di un altro giocatore."},
}


def legend(theme):
    """La spiegazione delle caselle, per il pulsante informazioni del telefono: [(icona, nome, testo)]."""
    rows = [
        ("start", "Partenza", "Si comincia da qui, e qui si torna quando si finiscono gli HP."),
        ("empty", "Vuota", "Non succede niente."),
        ("coins", "Monete", Msg("Prendi {0} monete.", config.SQUARE_COINS)),
        ("damage", "Danno", Msg("Perdi {0} HP.", config.SQUARE_DAMAGE)),
        ("heal", "Cura", Msg("Recuperi {0} HP.", config.SQUARE_HEAL)),
        ("item", "Oggetto", "Ricevi un oggetto a caso."),
        ("event", "Evento", "Un imprevisto a caso, bello o brutto."),
        ("duel", "Duello", Msg("Sfidi un avversario: chi vince gli ruba {0} monete.", config.DUEL_STEAL)),
    ]
    special = THEMES[theme]
    rows.append((special["square"], special["label"], special["special"]))
    if "extra" in special:
        rows.append((special["extra"]["square"], special["extra"]["label"], special["extra"]["special"]))
    return [{"type": t, "name": n, "desc": d} for t, n, d in rows]
