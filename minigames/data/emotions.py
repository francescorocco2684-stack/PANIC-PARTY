"""Frasi ed emozioni di «Dillo con emozione» in cinque lingue: italiano|inglese|portoghese del Brasile|francese|tedesco."""
from minigames.data import lines
from minigames.data.emotions_it import FAMILIES as IT_FAMILIES, PHRASES as IT_PHRASES
from msg import Tr

_OTHERS = lines("""
È finito il latte|We're out of milk|Acabou o leite|Il n'y a plus de lait|Die Milch ist alle
Domani piove|It'll rain tomorrow|Amanhã vai chover|Demain, il pleut|Morgen regnet es
Ho trovato le chiavi|I found the keys|Achei as chaves|J'ai trouvé les clés|Ich habe die Schlüssel gefunden
La pizza è arrivata|The pizza's here|A pizza chegou|La pizza est arrivée|Die Pizza ist da
Il gatto è sul tavolo|The cat is on the table|O gato está na mesa|Le chat est sur la table|Die Katze ist auf dem Tisch
Sono le otto|It's eight o'clock|São oito horas|Il est huit heures|Es ist acht Uhr
Ha chiamato la zia|Auntie called|A tia ligou|Tata a appelé|Die Tante hat angerufen
Manca un calzino|A sock is missing|Falta uma meia|Il manque une chaussette|Eine Socke fehlt
Oggi si mangia riso|We're having rice today|Hoje tem arroz|Aujourd'hui, c'est du riz|Heute gibt es Reis
La macchina è pulita|The car is clean|O carro está limpo|La voiture est propre|Das Auto ist sauber
Il treno parte alle nove|The train leaves at nine|O trem sai às nove|Le train part à neuf heures|Der Zug fährt um neun
C'è posta per te|You've got mail|Chegou carta para você|Tu as du courrier|Du hast Post
Ho comprato il pane|I bought the bread|Comprei pão|J'ai acheté du pain|Ich habe Brot gekauft
La finestra è aperta|The window is open|A janela está aberta|La fenêtre est ouverte|Das Fenster ist offen
Stasera restiamo a casa|We're staying in tonight|Hoje à noite ficamos em casa|Ce soir, on reste à la maison|Heute Abend bleiben wir daheim
Il telefono è scarico|The phone is dead|O celular está sem bateria|Le téléphone est déchargé|Der Akku ist leer
Sono arrivati i vicini|The neighbours are here|Os vizinhos chegaram|Les voisins sont arrivés|Die Nachbarn sind da
Domani è lunedì|Tomorrow is Monday|Amanhã é segunda|Demain, c'est lundi|Morgen ist Montag
La pasta è pronta|The pasta is ready|O macarrão está pronto|Les pâtes sont prêtes|Die Nudeln sind fertig
Ho cambiato le lenzuola|I changed the sheets|Troquei os lençóis|J'ai changé les draps|Ich habe das Bett frisch bezogen
Il cane ha mangiato|The dog has eaten|O cachorro já comeu|Le chien a mangé|Der Hund hat gefressen
Si è spenta la luce|The light went out|Apagou a luz|La lumière s'est éteinte|Das Licht ist ausgegangen
Andiamo al mare|We're going to the beach|Vamos à praia|On va à la mer|Wir fahren ans Meer
È suonato il campanello|The doorbell rang|Tocou a campainha|On a sonné|Es hat geklingelt
La torta è nel forno|The cake is in the oven|O bolo está no forno|Le gâteau est au four|Der Kuchen ist im Ofen
Ho perso l'autobus|I missed the bus|Perdi o ônibus|J'ai raté le bus|Ich habe den Bus verpasst
Il caffè è sul fuoco|The coffee is on|O café está no fogo|Le café est sur le feu|Der Kaffee steht auf dem Herd
Nevica in montagna|It's snowing in the mountains|Está nevando na serra|Il neige en montagne|In den Bergen schneit es
Hanno aperto un negozio nuovo|A new shop has opened|Abriu uma loja nova|Un nouveau magasin a ouvert|Ein neuer Laden hat eröffnet
La lavatrice ha finito|The washing is done|A máquina terminou|La machine a fini|Die Waschmaschine ist fertig
Ti ho messo via un piatto|I saved you a plate|Guardei um prato para você|Je t'ai gardé une assiette|Ich hab dir einen Teller aufgehoben
Il parcheggio è pieno|The car park is full|O estacionamento está lotado|Le parking est plein|Der Parkplatz ist voll
Ho visto il tuo maestro|I saw your teacher|Vi o seu professor|J'ai vu ton maître|Ich habe deinen Lehrer gesehen
Le piante hanno sete|The plants are thirsty|As plantas estão com sede|Les plantes ont soif|Die Pflanzen haben Durst
È tornato il sole|The sun is back|O sol voltou|Le soleil est revenu|Die Sonne ist zurück
Mi hanno regalato un libro|I got a book as a present|Ganhei um livro|On m'a offert un livre|Ich habe ein Buch geschenkt bekommen
La riunione è spostata|The meeting has moved|A reunião mudou de hora|La réunion est déplacée|Das Treffen ist verschoben
C'è un ragno in bagno|There's a spider in the bathroom|Tem uma aranha no banheiro|Il y a une araignée dans la salle de bain|Im Bad ist eine Spinne
Il frigo fa rumore|The fridge is noisy|A geladeira está fazendo barulho|Le frigo fait du bruit|Der Kühlschrank brummt
Abbiamo finito le uova|We're out of eggs|Acabaram os ovos|On n'a plus d'œufs|Die Eier sind alle
Domenica viene il nonno|Grandpa is coming on Sunday|Domingo o vovô vem|Papi vient dimanche|Sonntag kommt Opa
Ho tagliato i capelli|I got a haircut|Cortei o cabelo|Je me suis coupé les cheveux|Ich habe mir die Haare geschnitten
La partita comincia adesso|The match is starting now|O jogo vai começar agora|Le match commence|Das Spiel fängt jetzt an
Il pacco è in ritardo|The parcel is late|A encomenda está atrasada|Le colis est en retard|Das Paket hat Verspätung
Qui fa un po' freddo|It's a bit cold here|Está um pouco frio aqui|Il fait un peu froid ici|Hier ist es etwas kalt
innamorato|in love|apaixonado|amoureux|verliebt
commosso|moved|comovido|ému|gerührt
nostalgico|nostalgic|saudoso|nostalgique|nostalgisch
intenerito|touched|enternecido|attendri|entzückt
terrorizzato|terrified|apavorado|terrifié|panisch
ansioso|anxious|ansioso|anxieux|ängstlich
agitato|flustered|agitado|agité|aufgeregt
nervoso|nervous|nervoso|nerveux|nervös
offeso|offended|ofendido|vexé|beleidigt
furioso|furious|furioso|furieux|wütend
seccato|annoyed|chateado|agacé|genervt
indignato|outraged|indignado|indigné|empört
sospettoso|suspicious|desconfiado|méfiant|misstrauisch
curioso|curious|curioso|curieux|neugierig
perplesso|puzzled|confuso|perplexe|ratlos
incredulo|in disbelief|incrédulo|incrédule|ungläubig
entusiasta|thrilled|empolgado|enthousiaste|begeistert
fiero|proud|orgulhoso|fier|stolz
divertito|amused|divertido|amusé|belustigt
sollevato|relieved|aliviado|soulagé|erleichtert
annoiato|bored|entediado|ennuyé|gelangweilt
assonnato|sleepy|sonolento|endormi|schläfrig
rassegnato|resigned|conformado|résigné|resigniert
svogliato|listless|desanimado|sans entrain|lustlos
disgustato|disgusted|com nojo|dégoûté|angewidert
imbarazzato|embarrassed|constrangido|gêné|verlegen
timido|shy|tímido|timide|schüchtern
a disagio|uneasy|desconfortável|mal à l'aise|unbehaglich
disperato|desperate|desesperado|désespéré|verzweifelt
deluso|disappointed|decepcionado|déçu|enttäuscht
triste|sad|triste|triste|traurig
malinconico|wistful|melancólico|mélancolique|wehmütig
""")


def _tr(text):
    return Tr(text, *_OTHERS[text])


PHRASES = tuple(map(_tr, IT_PHRASES))
FAMILIES = tuple(tuple(map(_tr, f)) for f in IT_FAMILIES)
