"""Frasi qualunque ed emozioni da recitare; ogni famiglia raccoglie emozioni simili fra loro."""

PHRASES = tuple("""È finito il latte|Domani piove|Ho trovato le chiavi|La pizza è arrivata|Il gatto è sul tavolo|Sono le otto|Ha chiamato la zia|Manca un calzino|Oggi si mangia riso|La macchina è pulita|Il treno parte alle nove|C'è posta per te|Ho comprato il pane|La finestra è aperta|Stasera restiamo a casa|Il telefono è scarico|Sono arrivati i vicini|Domani è lunedì|La pasta è pronta|Ho cambiato le lenzuola|Il cane ha mangiato|Si è spenta la luce|Andiamo al mare|È suonato il campanello|La torta è nel forno|Ho perso l'autobus|Il caffè è sul fuoco|Nevica in montagna|Hanno aperto un negozio nuovo|La lavatrice ha finito|Ti ho messo via un piatto|Il parcheggio è pieno|Ho visto il tuo maestro|Le piante hanno sete|È tornato il sole|Mi hanno regalato un libro|La riunione è spostata|C'è un ragno in bagno|Il frigo fa rumore|Abbiamo finito le uova|Domenica viene il nonno|Ho tagliato i capelli|La partita comincia adesso|Il pacco è in ritardo|Qui fa un po' freddo""".split("|"))

FAMILIES = tuple(tuple(f.split("|")) for f in (
    "innamorato|commosso|nostalgico|intenerito",
    "terrorizzato|ansioso|agitato|nervoso",
    "offeso|furioso|seccato|indignato",
    "sospettoso|curioso|perplesso|incredulo",
    "entusiasta|fiero|divertito|sollevato",
    "annoiato|assonnato|rassegnato|svogliato",
    "disgustato|imbarazzato|timido|a disagio",
    "disperato|deluso|triste|malinconico",
))
