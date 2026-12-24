"""Le ambientazioni: aspetto, musica e la casella speciale che ognuna porta sul tabellone.

La grafica sta in web/js/scenery.js, i colori in web/css/common.css, la musica in web/audio/.
"""
import config

THEMES = {
    "garden": {"name": "Giardino", "square": "plant", "music": "giardino",
               "special": "Pianta magica: scegli un oggetto fra quelli che offre."},
    "desert": {"name": "Deserto", "square": "cannon", "music": "deserto",
               "special": f"Cannone: spari a un avversario, che perde {config.CANNON_DAMAGE} HP e {config.CANNON_COINS} monete."},
    "pixel": {"name": "Pixel", "square": "glitch", "music": "pixel",
              "special": "Glitch: finisci in un punto a caso del tabellone."},
}
