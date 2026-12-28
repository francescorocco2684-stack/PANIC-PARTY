"""Le ambientazioni: aspetto, musica e la casella speciale che ognuna porta sul tabellone.

La grafica sta in web/js/scenery.js, i colori in web/css/common.css, la musica in web/audio/.
"""
import config

THEMES = {
    "garden": {"name": "Giardino", "square": "plant", "music": "giardino", "label": "Pianta magica",
               "special": "Scegli un oggetto fra quelli che offre."},
    "desert": {"name": "Deserto", "square": "cannon", "music": "deserto", "label": "Cannone",
               "args": [config.CANNON_DAMAGE, config.CANNON_COINS],
               "special": f"Spari a un avversario, che perde {config.CANNON_DAMAGE} HP e {config.CANNON_COINS} monete."},
    "pixel": {"name": "Pixel", "square": "glitch", "music": "pixel", "label": "Glitch",
              "special": "Finisci in un punto a caso del tabellone."},
    "pirates": {"name": "Pirati", "square": "treasure", "music": "pirati", "label": "Tesoro sepolto",
                "args": [config.TREASURE_COINS, config.CRAB_DAMAGE],
                "special": f"Scavi: di solito trovi {config.TREASURE_COINS} monete, ma a volte un granchio ti pizzica (-{config.CRAB_DAMAGE} HP)."},
    "castle": {"name": "Castello", "square": "door", "music": "castello", "label": "Porta girevole",
               "args": list(config.DOOR_STEPS),
               "special": f"Ti sbatte avanti o indietro di {config.DOOR_STEPS[0]}-{config.DOOR_STEPS[1]} caselle.",
               # una seconda casella speciale, sulle caselle `extra` della mappa
               "extra": {"square": "gate", "label": "Cancello",
                         "special": "Scegli una strada a un bivio e la chiudi: fino al tuo prossimo turno gli altri devono passare dall'altra."}},
    "glacier": {"name": "Ghiacciaio", "square": "slide", "music": "ghiacciaio", "label": "Lastra scivolosa",
                "special": "Scivoli finché non sbatti contro un giocatore, un bivio, il forziere o una trappola."},
    "volcano": {"name": "Vulcano", "square": "crater", "music": "vulcano", "label": "Cratere",
                "args": [config.LAVA_DAMAGE, config.LAVA_EVERY],
                "special": f"Fa eruttare il vulcano: per un giro la lava copre alcune caselle, e chi ci si ferma perde {config.LAVA_DAMAGE} HP."
                           f" Erutta anche da solo, ogni {config.LAVA_EVERY} round."},
    "space": {"name": "Spazio", "square": "blackhole", "music": "spazio", "label": "Buco nero",
              "special": "Ti risucchia sulla casella di un altro giocatore."},
}


def legend(theme):
    """La spiegazione delle caselle, per il pulsante informazioni del telefono: [(icona, nome, testo)]."""
    rows = [
        ("start", "Partenza", "Si comincia da qui, e qui si torna quando si finiscono gli HP."),
        ("empty", "Vuota", "Non succede niente."),
        ("coins", "Monete", f"Prendi {config.SQUARE_COINS} monete."),
        ("damage", "Danno", f"Perdi {config.SQUARE_DAMAGE} HP."),
        ("heal", "Cura", f"Recuperi {config.SQUARE_HEAL} HP."),
        ("item", "Oggetto", "Ricevi un oggetto a caso."),
        ("event", "Evento", "Un imprevisto a caso, bello o brutto."),
        ("duel", "Duello", f"Sfidi un avversario: chi vince gli ruba {config.DUEL_STEAL} monete."),
    ]
    special = THEMES[theme]
    rows.append((special["square"], special["label"], special["special"]))
    if "extra" in special:
        rows.append((special["extra"]["square"], special["extra"]["label"], special["extra"]["special"]))
    return [{"type": t, "name": n, "desc": d} for t, n, d in rows]
