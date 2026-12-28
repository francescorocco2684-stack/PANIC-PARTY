"""Domande di «A occhio e croce» in cinque lingue: la domanda italiana, poi «domanda|unità» in en, pt, fr, de.
Il numero è lo stesso per tutti, in unità metriche."""
from minigames.data import blocks
from minigames.data.estimates_it import QUESTIONS as IT
from msg import Tr

_OTHERS = blocks("""
Quanto è alta la Torre Eiffel, antenne comprese?
How tall is the Eiffel Tower, antennas included?|metres
Qual é a altura da Torre Eiffel, com as antenas?|metros
Quelle est la hauteur de la tour Eiffel, antennes comprises ?|mètres
Wie hoch ist der Eiffelturm mit Antennen?|Meter

Quante tonnellate pesa la struttura in ferro della Torre Eiffel, circa?
About how many tonnes does the Eiffel Tower's iron frame weigh?|tonnes
Quantas toneladas pesa a estrutura de ferro da Torre Eiffel?|toneladas
Combien de tonnes pèse la structure en fer de la tour Eiffel ?|tonnes
Wie viele Tonnen wiegt das Eisengerüst des Eiffelturms etwa?|Tonnen

Quanto è alto il Burj Khalifa di Dubai?
How tall is the Burj Khalifa in Dubai?|metres
Qual é a altura do Burj Khalifa, em Dubai?|metros
Quelle est la hauteur du Burj Khalifa à Dubaï ?|mètres
Wie hoch ist der Burj Khalifa in Dubai?|Meter

Quanto è alta la Statua della Libertà, piedistallo compreso?
How tall is the Statue of Liberty, pedestal included?|metres
Qual é a altura da Estátua da Liberdade, com o pedestal?|metros
Quelle est la hauteur de la statue de la Liberté, avec son socle ?|mètres
Wie hoch ist die Freiheitsstatue mit Sockel?|Meter

Quanto è alto l'Empire State Building, antenna compresa?
How tall is the Empire State Building, antenna included?|metres
Qual é a altura do Empire State Building, com a antena?|metros
Quelle est la hauteur de l'Empire State Building, antenne comprise ?|mètres
Wie hoch ist das Empire State Building mit Antenne?|Meter

Quanto è alta la torre del Big Ben?
How tall is the Big Ben tower?|metres
Qual é a altura da torre do Big Ben?|metros
Quelle est la hauteur de la tour de Big Ben ?|mètres
Wie hoch ist der Turm des Big Ben?|Meter

Quanto è alto il Colosseo, circa?
About how tall is the Colosseum?|metres
Qual é mais ou menos a altura do Coliseu?|metros
Quelle est la hauteur du Colisée, environ ?|mètres
Wie hoch ist das Kolosseum etwa?|Meter

Quanto è alta la Torre di Pisa, circa?
About how tall is the Leaning Tower of Pisa?|metres
Qual é mais ou menos a altura da Torre de Pisa?|metros
Quelle est la hauteur de la tour de Pise, environ ?|mètres
Wie hoch ist der Schiefe Turm von Pisa etwa?|Meter

Quanto è alta la cupola di San Pietro, croce compresa?
How tall is the dome of St Peter's, cross included?|metres
Qual é a altura da cúpula de São Pedro, com a cruz?|metros
Quelle est la hauteur de la coupole de Saint-Pierre, croix comprise ?|mètres
Wie hoch ist die Kuppel des Petersdoms mit Kreuz?|Meter

Quanto è alta la Mole Antonelliana di Torino?
How tall is the Mole Antonelliana in Turin?|metres
Qual é a altura da Mole Antonelliana, em Turim?|metros
Quelle est la hauteur de la Mole Antonelliana de Turin ?|mètres
Wie hoch ist die Mole Antonelliana in Turin?|Meter

A che altezza sta la Madonnina del Duomo di Milano, circa?
About how high up is the golden Madonna on Milan Cathedral?|metres
A que altura fica a Madonnina da Catedral de Milão?|metros
À quelle hauteur est la Madonnina de la cathédrale de Milan ?|mètres
Wie hoch steht die goldene Madonna des Mailänder Doms?|Meter

Quanto è alto il Cristo Redentore di Rio, senza piedistallo?
How tall is Rio's Christ the Redeemer, without the pedestal?|metres
Qual é a altura do Cristo Redentor, sem o pedestal?|metros
Quelle est la hauteur du Christ Rédempteur de Rio, sans socle ?|mètres
Wie hoch ist die Christusstatue in Rio ohne Sockel?|Meter

Quanto era alta la Grande Piramide appena costruita, circa?
About how tall was the Great Pyramid when new?|metres
Que altura tinha a Grande Pirâmide quando ficou pronta?|metros
Quelle était la hauteur de la Grande Pyramide à l'origine ?|mètres
Wie hoch war die Große Pyramide, als sie neu war?|Meter

Quanto è lungo il Golden Gate Bridge?
How long is the Golden Gate Bridge?|metres
Qual é o comprimento da ponte Golden Gate?|metros
Quelle est la longueur du pont du Golden Gate ?|mètres
Wie lang ist die Golden-Gate-Brücke?|Meter

Quanto è lunga in tutto la Muraglia cinese, circa?
About how long is the Great Wall of China in total?|km
Qual é o comprimento total da Muralha da China?|km
Quelle est la longueur totale de la Grande Muraille de Chine ?|km
Wie lang ist die Chinesische Mauer insgesamt?|km

Quanti spettatori contiene lo stadio di San Siro, circa?
About how many spectators does Milan's San Siro stadium hold?|people
Quantos torcedores cabem no estádio San Siro, em Milão?|pessoas
Combien de spectateurs contient le stade San Siro de Milan ?|personnes
Wie viele Zuschauer fasst das San-Siro-Stadion in Mailand?|Personen

Quanto è alto l'Everest?
How high is Mount Everest?|metres
Qual é a altura do Everest?|metros
Quelle est l'altitude de l'Everest ?|mètres
Wie hoch ist der Everest?|Meter

Quanto è alto il K2?
How high is K2?|metres
Qual é a altura do K2?|metros
Quelle est l'altitude du K2 ?|mètres
Wie hoch ist der K2?|Meter

Quanto è alto il Monte Bianco, circa?
About how high is Mont Blanc?|metres
Qual é mais ou menos a altura do Mont Blanc?|metros
Quelle est l'altitude du mont Blanc, environ ?|mètres
Wie hoch ist der Mont Blanc etwa?|Meter

Quanto è alto il Vesuvio?
How high is Vesuvius?|metres
Qual é a altura do Vesúvio?|metros
Quelle est l'altitude du Vésuve ?|mètres
Wie hoch ist der Vesuv?|Meter

Quanto è alto il Kilimangiaro?
How high is Kilimanjaro?|metres
Qual é a altura do Kilimanjaro?|metros
Quelle est l'altitude du Kilimandjaro ?|mètres
Wie hoch ist der Kilimandscharo?|Meter

Quanto è profonda la Fossa delle Marianne, circa?
About how deep is the Mariana Trench?|metres
Qual é a profundidade da Fossa das Marianas?|metros
Quelle est la profondeur de la fosse des Mariannes ?|mètres
Wie tief ist der Marianengraben etwa?|Meter

Quanto è lungo il Nilo, circa?
About how long is the Nile?|km
Qual é o comprimento do rio Nilo?|km
Quelle est la longueur du Nil, environ ?|km
Wie lang ist der Nil etwa?|km

Quanto è lungo il Po?
How long is the Po, Italy's main river?|km
Qual é o comprimento do rio Pó, na Itália?|km
Quelle est la longueur du Pô, en Italie ?|km
Wie lang ist der Po in Italien?|km

Quanto è lungo il Tevere?
How long is the Tiber, the river of Rome?|km
Qual é o comprimento do Tibre, o rio de Roma?|km
Quelle est la longueur du Tibre, le fleuve de Rome ?|km
Wie lang ist der Tiber in Rom?|km

Quanto è grande il Lago di Garda, circa?
About how big is Lake Garda in Italy?|km²
Qual é a área do lago de Garda, na Itália?|km²
Quelle est la surface du lac de Garde, en Italie ?|km²
Wie groß ist der Gardasee etwa?|km²

Quanto è grande l'Italia, circa?
About how big is Italy?|km²
Qual é a área da Itália?|km²
Quelle est la superficie de l'Italie ?|km²
Wie groß ist Italien etwa?|km²

Quanto distano Roma e Milano in linea d'aria, circa?
About how far is Rome from Milan in a straight line?|km
Qual é a distância em linha reta entre Roma e Milão?|km
Quelle distance sépare Rome de Milan à vol d'oiseau ?|km
Wie weit ist es per Luftlinie von Rom nach Mailand?|km

Quanto è lungo il Canale di Suez?
How long is the Suez Canal?|km
Qual é o comprimento do Canal de Suez?|km
Quelle est la longueur du canal de Suez ?|km
Wie lang ist der Sueskanal?|km

Quanto è lungo il tunnel sotto la Manica, circa?
About how long is the Channel Tunnel?|km
Qual é o comprimento do túnel do Canal da Mancha?|km
Quelle est la longueur du tunnel sous la Manche ?|km
Wie lang ist der Tunnel unter dem Ärmelkanal etwa?|km

Quanto è lungo il tunnel ferroviario di base del San Gottardo?
How long is the Gotthard Base rail tunnel?|km
Qual é o comprimento do túnel ferroviário de base do Gotardo?|km
Quelle est la longueur du tunnel de base du Saint-Gothard ?|km
Wie lang ist der Gotthard-Basistunnel?|km

Quanti Paesi fanno parte dell'ONU?
How many countries belong to the United Nations?|countries
Quantos países fazem parte da ONU?|países
Combien de pays font partie de l'ONU ?|pays
Wie viele Länder sind in den Vereinten Nationen?|Länder

Quanti Paesi fanno parte dell'Unione europea?
How many countries belong to the European Union?|countries
Quantos países fazem parte da União Europeia?|países
Combien de pays font partie de l'Union européenne ?|pays
Wie viele Länder gehören zur Europäischen Union?|Länder

Quanti comuni ci sono in Italia, circa?
About how many towns and cities (comuni) does Italy have?|towns
Quantos municípios existem na Itália?|municípios
Combien de communes y a-t-il en Italie ?|communes
Wie viele Gemeinden gibt es in Italien etwa?|Gemeinden

Quanto dista la Luna dalla Terra, in media?
On average, how far is the Moon from the Earth?|km
Qual é a distância média da Terra até a Lua?|km
À quelle distance moyenne est la Lune de la Terre ?|km
Wie weit ist der Mond im Schnitt von der Erde entfernt?|km

Quanto misura il giro della Terra all'equatore?
How far is it round the Earth at the equator?|km
Quanto mede a volta na Terra pela linha do equador?|km
Combien mesure le tour de la Terre à l'équateur ?|km
Wie lang ist der Erdumfang am Äquator?|km

Quanto misura il diametro della Terra, circa?
About what is the diameter of the Earth?|km
Qual é o diâmetro da Terra?|km
Quel est le diamètre de la Terre ?|km
Wie groß ist der Durchmesser der Erde etwa?|km

Quanto misura il diametro della Luna, circa?
About what is the diameter of the Moon?|km
Qual é o diâmetro da Lua?|km
Quel est le diamètre de la Lune ?|km
Wie groß ist der Durchmesser des Mondes etwa?|km

Quanto misura il diametro del Sole, circa?
About what is the diameter of the Sun?|km
Qual é o diâmetro do Sol?|km
Quel est le diamètre du Soleil ?|km
Wie groß ist der Durchmesser der Sonne etwa?|km

Quanti giorni terrestri dura un anno su Marte, circa?
About how many Earth days is a year on Mars?|days
Quantos dias terrestres dura um ano em Marte?|dias
Combien de jours terrestres dure une année sur Mars ?|jours
Wie viele Erdtage dauert ein Jahr auf dem Mars etwa?|Tage

Quanti giorni terrestri dura un anno su Mercurio, circa?
About how many Earth days is a year on Mercury?|days
Quantos dias terrestres dura um ano em Mercúrio?|dias
Combien de jours terrestres dure une année sur Mercure ?|jours
Wie viele Erdtage dauert ein Jahr auf dem Merkur etwa?|Tage

Quanti km percorre la luce in un secondo, circa?
About how many km does light travel in one second?|km
Quantos km a luz percorre em um segundo?|km
Combien de km la lumière parcourt-elle en une seconde ?|km
Wie viele km legt das Licht in einer Sekunde zurück?|km

Quanti secondi impiega la luce del Sole ad arrivare fin qui, circa?
About how many seconds does sunlight take to reach us?|seconds
Quantos segundos a luz do Sol leva para chegar aqui?|segundos
Combien de secondes la lumière du Soleil met-elle à arriver ?|secondes
Wie viele Sekunden braucht das Sonnenlicht bis zu uns?|Sekunden

A che altezza vola la Stazione spaziale internazionale, circa?
About how high does the International Space Station fly?|km
A que altura voa a Estação Espacial Internacional?|km
À quelle altitude vole la Station spatiale internationale ?|km
In welcher Höhe fliegt die Internationale Raumstation?|km

A che velocità viaggia la Stazione spaziale internazionale, circa?
About how fast does the International Space Station travel?|km/h
A que velocidade viaja a Estação Espacial Internacional?|km/h
À quelle vitesse file la Station spatiale internationale ?|km/h
Wie schnell fliegt die Internationale Raumstation etwa?|km/h

Ogni quanti anni torna la cometa di Halley, circa?
About how often, in years, does Halley's Comet return?|years
De quantos em quantos anos o cometa Halley volta?|anos
Tous les combien d'années revient la comète de Halley ?|ans
Alle wie viele Jahre kehrt der Halleysche Komet zurück?|Jahre

Quanti gradi ci sono sulla superficie del Sole, circa?
About how many degrees Celsius is the Sun's surface?|degrees
Quantos graus Celsius tem a superfície do Sol?|graus
Combien de degrés Celsius fait la surface du Soleil ?|degrés
Wie viel Grad Celsius hat die Oberfläche der Sonne?|Grad

Quanti secondi ci sono in un giorno?
How many seconds are there in a day?|seconds
Quantos segundos tem um dia?|segundos
Combien y a-t-il de secondes dans une journée ?|secondes
Wie viele Sekunden hat ein Tag?|Sekunden

Quante ore ci sono in un anno non bisestile?
How many hours are there in a non-leap year?|hours
Quantas horas tem um ano não bissexto?|horas
Combien d'heures compte une année non bissextile ?|heures
Wie viele Stunden hat ein Jahr ohne Schalttag?|Stunden

Quanti minuti ci sono in una settimana?
How many minutes are there in a week?|minutes
Quantos minutos tem uma semana?|minutos
Combien de minutes y a-t-il dans une semaine ?|minutes
Wie viele Minuten hat eine Woche?|Minuten

A che velocità viaggia il suono nell'aria a 20 gradi, circa?
About how fast does sound travel in air at 20 degrees?|km/h
A que velocidade o som viaja no ar a 20 graus?|km/h
À quelle vitesse va le son dans l'air à 20 degrés ?|km/h
Wie schnell ist der Schall in der Luft bei 20 Grad?|km/h

Quanti versi ha la Divina Commedia?
How many verses does Dante's Divine Comedy have?|verses
Quantos versos tem a Divina Comédia?|versos
Combien de vers compte la Divine Comédie ?|vers
Wie viele Verse hat Dantes Göttliche Komödie?|Verse

Quante caselle numerate ha la roulette francese, zero compreso?
How many numbered pockets has a French roulette wheel, zero included?|pockets
Quantas casas numeradas tem a roleta francesa, com o zero?|casas
Combien de cases numérotées a la roulette française, zéro compris ?|cases
Wie viele Zahlenfelder hat das französische Roulette mit Null?|Felder

Con quante carte si gioca a Scala 40, jolly compresi?
How many cards are there in two full decks with two jokers each?|cards
Quantas cartas há em dois baralhos completos, com dois curingas cada?|cartas
Combien de cartes dans deux jeux complets avec deux jokers chacun ?|cartes
Wie viele Karten haben zwei volle Kartenspiele mit je zwei Jokern?|Karten

Quante tessere ha il domino classico?
How many tiles are in a classic domino set?|tiles
Quantas peças tem um dominó clássico?|peças
Combien de dominos contient un jeu classique ?|dominos
Wie viele Steine hat ein klassisches Domino?|Steine

A quanti gradi fonde il ferro?
At how many degrees Celsius does iron melt?|degrees
A quantos graus o ferro derrete?|graus
À combien de degrés fond le fer ?|degrés
Bei wie viel Grad schmilzt Eisen?|Grad

A quanti gradi fonde l'oro?
At how many degrees Celsius does gold melt?|degrees
A quantos graus o ouro derrete?|graus
À combien de degrés fond l'or ?|degrés
Bei wie viel Grad schmilzt Gold?|Grad

Quante volte batte il cuore in un giorno, circa?
About how many times does the heart beat in a day?|beats
Quantas vezes o coração bate em um dia?|batidas
Combien de fois le cœur bat-il en une journée ?|battements
Wie oft schlägt das Herz etwa an einem Tag?|Schläge

Quante ossa ci sono in un piede?
How many bones are there in a foot?|bones
Quantos ossos há em um pé?|ossos
Combien d'os y a-t-il dans un pied ?|os
Wie viele Knochen hat ein Fuß?|Knochen

Quante ossa ci sono in una mano, polso compreso?
How many bones are there in a hand, wrist included?|bones
Quantos ossos há em uma mão, contando o pulso?|ossos
Combien d'os y a-t-il dans une main, poignet compris ?|os
Wie viele Knochen hat eine Hand mit Handgelenk?|Knochen

Quanti denti ha un cane adulto?
How many teeth does an adult dog have?|teeth
Quantos dentes tem um cachorro adulto?|dentes
Combien de dents a un chien adulte ?|dents
Wie viele Zähne hat ein erwachsener Hund?|Zähne

Quanti denti ha un gatto adulto?
How many teeth does an adult cat have?|teeth
Quantos dentes tem um gato adulto?|dentes
Combien de dents a un chat adulte ?|dents
Wie viele Zähne hat eine erwachsene Katze?|Zähne

Quanti mesi dura la gravidanza di un'elefantessa, circa?
About how many months is an elephant pregnant?|months
Quantos meses dura a gestação de uma elefanta?|meses
Combien de mois dure la grossesse d'une éléphante ?|mois
Wie viele Monate ist eine Elefantenkuh trächtig?|Monate

Quanti giorni servono per covare un uovo di gallina?
How many days does it take to hatch a hen's egg?|days
Quantos dias leva para chocar um ovo de galinha?|dias
Combien de jours faut-il pour couver un œuf de poule ?|jours
Wie viele Tage wird ein Hühnerei bebrütet?|Tage

A che altezza sta il canestro da basket?
How high is a basketball hoop?|cm
A que altura fica a cesta de basquete?|cm
À quelle hauteur est le panier de basket ?|cm
Wie hoch hängt der Basketballkorb?|cm

Quanto è larga una porta da calcio?
How wide is a football goal?|cm
Qual é a largura de um gol de futebol?|cm
Quelle est la largeur d'un but de football ?|cm
Wie breit ist ein Fußballtor?|cm

Quanto è alta la rete della pallavolo maschile?
How high is the net in men's volleyball?|cm
Qual é a altura da rede do vôlei masculino?|cm
Quelle est la hauteur du filet au volley masculin ?|cm
Wie hoch ist das Netz beim Männer-Volleyball?|cm

Qual è il record mondiale maschile di salto in alto?
What is the men's high jump world record?|cm
Qual é o recorde mundial masculino de salto em altura?|cm
Quel est le record du monde masculin du saut en hauteur ?|cm
Was ist der Weltrekord der Männer im Hochsprung?|cm

Qual è il record mondiale maschile di salto in lungo?
What is the men's long jump world record?|cm
Qual é o recorde mundial masculino de salto em distância?|cm
Quel est le record du monde masculin du saut en longueur ?|cm
Was ist der Weltrekord der Männer im Weitsprung?|cm

Quanto era lungo il Titanic?
How long was the Titanic?|metres
Qual era o comprimento do Titanic?|metros
Quelle était la longueur du Titanic ?|mètres
Wie lang war die Titanic?|Meter

Quanto è larga l'apertura alare di un Airbus A380, circa?
About what is the wingspan of an Airbus A380?|metres
Qual é a envergadura de um Airbus A380?|metros
Quelle est l'envergure d'un Airbus A380 ?|mètres
Welche Spannweite hat ein Airbus A380 etwa?|Meter
""")

QUESTIONS = tuple((icon, Tr(text, *(t for t, _ in _OTHERS[text])), answer, Tr(unit, *(u for _, u in _OTHERS[text])))
                  for icon, text, answer, unit in IT)
