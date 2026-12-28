"""Altri modi di dire una parola: valgono come risposta in «Disegna e indovina», mimo e proibite, ma non si mostrano.

Per lingua: parola mostrata → le altre accettate. Nessuna può essere un'altra parola dello stesso gioco (c'è un test).
"""

SYNONYMS = {
    "it": {"bicicletta": "bici", "televisore": "tv|televisione", "televisione": "tv|tele", "frigorifero": "frigo",
           "automobile": "auto|macchina", "aereo": "aeroplano", "telefono": "cellulare", "fotografia": "foto",
           "calcio": "football", "computer": "pc", "pallacanestro": "basket", "pugilato": "boxe",
           "pallavolo": "volley", "pompiere": "vigile del fuoco", "medico": "dottore", "maestra": "insegnante",
           "mucca": "vacca", "maiale": "porco"},
    "en": {"bicycle": "bike", "airplane": "plane|aeroplane", "fridge": "refrigerator", "football": "soccer",
           "television": "tv|telly", "chef": "cook", "cooking": "cook", "photograph": "photo", "phone": "telephone",
           "lift": "elevator", "vacuum cleaner": "vacuum|hoover", "holiday": "vacation", "police officer": "policeman|cop",
           "firefighter": "fireman", "postman": "mailman", "flight attendant": "stewardess|air hostess",
           "bartender": "barman", "vet": "veterinarian", "bell pepper": "pepper", "spaceship": "spacecraft",
           "light bulb": "bulb", "phone booth": "telephone box|phone box", "kick scooter": "scooter",
           "Ferris wheel": "big wheel", "rabbit": "bunny", "bricklayer": "builder", "lighter": "cigarette lighter"},
    "de": {"Hase": "Kaninchen", "Fahrrad": "Rad", "Auto": "Wagen", "Fernseher": "TV|Fernsehen",
           "Schwimmbad": "Pool|Schwimmbecken", "Föhn": "Haartrockner|Fön", "Hubschrauber": "Helikopter",
           "Flugzeug": "Flieger", "Telefon": "Handy", "Aufzug": "Fahrstuhl|Lift", "Briefträger": "Postbote",
           "Friseur": "Frisör", "Schreiner": "Tischler", "Klempner": "Installateur", "Computer": "PC",
           "Foto": "Fotografie", "Motorroller": "Roller", "Tretroller": "Roller"},
    "fr": {"frigo": "réfrigérateur|frigidaire", "football": "foot", "télévision": "télé|TV",
           "vélo": "bicyclette", "voiture": "auto", "hélicoptère": "hélico", "photographie": "photo",
           "ordinateur": "PC", "micro": "microphone", "basket": "basketball", "institutrice": "maîtresse|professeur",
           "fermier": "agriculteur|paysan", "serveur": "garçon", "médecin": "docteur", "policier": "flic",
           "cuisinier": "chef"},
    "pt": {"semáforo": "sinal|sinaleira", "telefone": "celular", "televisão": "TV|tevê", "bicicleta": "bike",
           "carro": "automóvel", "geladeira": "refrigerador|frigorífico", "lambreta": "motoneta|scooter",
           "cachorro": "cão", "policial": "polícia", "aeromoça": "comissária", "fotografia": "foto",
           "computador": "PC", "guarda-chuva": "sombrinha", "sapo": "rã", "professora": "professor"},
}
