"""Parole da disegnare in cinque lingue: italiano|inglese|portoghese del Brasile|francese|tedesco."""
from minigames.data import lines
from minigames.data.words_it import WORDS as IT
from msg import Tr

_OTHERS = lines("""
gatto|cat|gato|chat|Katze
cane|dog|cachorro|chien|Hund
elefante|elephant|elefante|éléphant|Elefant
giraffa|giraffe|girafa|girafe|Giraffe
leone|lion|leão|lion|Löwe
coccodrillo|crocodile|crocodilo|crocodile|Krokodil
balena|whale|baleia|baleine|Wal
squalo|shark|tubarão|requin|Hai
delfino|dolphin|golfinho|dauphin|Delfin
polpo|octopus|polvo|pieuvre|Krake
farfalla|butterfly|borboleta|papillon|Schmetterling
ragno|spider|aranha|araignée|Spinne
lumaca|snail|caracol|escargot|Schnecke
tartaruga|turtle|tartaruga|tortue|Schildkröte
serpente|snake|cobra|serpent|Schlange
pinguino|penguin|pinguim|manchot|Pinguin
gufo|owl|coruja|hibou|Eule
gallina|hen|galinha|poule|Huhn
mucca|cow|vaca|vache|Kuh
maiale|pig|porco|cochon|Schwein
cavallo|horse|cavalo|cheval|Pferd
pecora|sheep|ovelha|mouton|Schaf
coniglio|rabbit|coelho|lapin|Hase
topo|mouse|rato|souris|Maus
cammello|camel|camelo|chameau|Kamel
canguro|kangaroo|canguru|kangourou|Känguru
pipistrello|bat|morcego|chauve-souris|Fledermaus
rana|frog|sapo|grenouille|Frosch
granchio|crab|caranguejo|crabe|Krabbe
medusa|jellyfish|água-viva|méduse|Qualle
casa|house|casa|maison|Haus
castello|castle|castelo|château|Schloss
chiesa|church|igreja|église|Kirche
ponte|bridge|ponte|pont|Brücke
faro|lighthouse|farol|phare|Leuchtturm
piramide|pyramid|pirâmide|pyramide|Pyramide
igloo|igloo|iglu|igloo|Iglu
tenda|tent|barraca|tente|Zelt
grattacielo|skyscraper|arranha-céu|gratte-ciel|Wolkenkratzer
mulino|windmill|moinho|moulin|Windmühle
albero|tree|árvore|arbre|Baum
fiore|flower|flor|fleur|Blume
cactus|cactus|cacto|cactus|Kaktus
fungo|mushroom|cogumelo|champignon|Pilz
palma|palm tree|palmeira|palmier|Palme
foglia|leaf|folha|feuille|Blatt
montagna|mountain|montanha|montagne|Berg
vulcano|volcano|vulcão|volcan|Vulkan
isola|island|ilha|île|Insel
cascata|waterfall|cachoeira|cascade|Wasserfall
arcobaleno|rainbow|arco-íris|arc-en-ciel|Regenbogen
nuvola|cloud|nuvem|nuage|Wolke
pioggia|rain|chuva|pluie|Regen
neve|snow|neve|neige|Schnee
fulmine|lightning|raio|éclair|Blitz
sole|sun|sol|soleil|Sonne
luna|moon|lua|lune|Mond
stella|star|estrela|étoile|Stern
cometa|comet|cometa|comète|Komet
pianeta|planet|planeta|planète|Planet
razzo|rocket|foguete|fusée|Rakete
astronave|spaceship|nave espacial|vaisseau spatial|Raumschiff
aereo|airplane|avião|avion|Flugzeug
elicottero|helicopter|helicóptero|hélicoptère|Hubschrauber
mongolfiera|hot air balloon|balão de ar quente|montgolfière|Heißluftballon
nave|ship|navio|navire|Schiff
barca|boat|barco|bateau|Boot
sottomarino|submarine|submarino|sous-marin|U-Boot
treno|train|trem|train|Zug
automobile|car|carro|voiture|Auto
autobus|bus|ônibus|bus|Bus
bicicletta|bicycle|bicicleta|vélo|Fahrrad
motorino|scooter|lambreta|scooter|Motorroller
trattore|tractor|trator|tracteur|Traktor
ambulanza|ambulance|ambulância|ambulance|Krankenwagen
semaforo|traffic light|semáforo|feu tricolore|Ampel
ombrello|umbrella|guarda-chuva|parapluie|Regenschirm
occhiali|glasses|óculos|lunettes|Brille
cappello|hat|chapéu|chapeau|Hut
scarpa|shoe|sapato|chaussure|Schuh
stivale|boot|bota|botte|Stiefel
guanto|glove|luva|gant|Handschuh
sciarpa|scarf|cachecol|écharpe|Schal
cravatta|tie|gravata|cravate|Krawatte
corona|crown|coroa|couronne|Krone
anello|ring|anel|bague|Ring
orologio|watch|relógio|montre|Uhr
sveglia|alarm clock|despertador|réveil|Wecker
chiave|key|chave|clé|Schlüssel
lucchetto|padlock|cadeado|cadenas|Vorhängeschloss
martello|hammer|martelo|marteau|Hammer
sega|saw|serrote|scie|Säge
cacciavite|screwdriver|chave de fenda|tournevis|Schraubenzieher
scala|ladder|escada|échelle|Leiter
secchio|bucket|balde|seau|Eimer
scopa|broom|vassoura|balai|Besen
forbici|scissors|tesoura|ciseaux|Schere
matita|pencil|lápis|crayon|Bleistift
pennello|paintbrush|pincel|pinceau|Pinsel
libro|book|livro|livre|Buch
busta|envelope|envelope|enveloppe|Briefumschlag
zaino|backpack|mochila|sac à dos|Rucksack
valigia|suitcase|mala|valise|Koffer
telefono|phone|telefone|téléphone|Telefon
computer|computer|computador|ordinateur|Computer
televisore|television|televisão|télévision|Fernseher
radio|radio|rádio|radio|Radio
lampadina|light bulb|lâmpada|ampoule|Glühbirne
candela|candle|vela|bougie|Kerze
frigorifero|fridge|geladeira|frigo|Kühlschrank
lavatrice|washing machine|máquina de lavar|machine à laver|Waschmaschine
forno|oven|forno|four|Ofen
pentola|pot|panela|casserole|Topf
padella|frying pan|frigideira|poêle|Pfanne
forchetta|fork|garfo|fourchette|Gabel
cucchiaio|spoon|colher|cuillère|Löffel
coltello|knife|faca|couteau|Messer
bicchiere|glass|copo|verre|Glas
tazza|cup|xícara|tasse|Tasse
bottiglia|bottle|garrafa|bouteille|Flasche
pizza|pizza|pizza|pizza|Pizza
spaghetti|spaghetti|espaguete|spaghettis|Spaghetti
gelato|ice cream|sorvete|glace|Eis
torta|cake|bolo|gâteau|Kuchen
panino|sandwich|sanduíche|sandwich|Sandwich
formaggio|cheese|queijo|fromage|Käse
uovo|egg|ovo|œuf|Ei
banana|banana|banana|banane|Banane
mela|apple|maçã|pomme|Apfel
fragola|strawberry|morango|fraise|Erdbeere
anguria|watermelon|melancia|pastèque|Wassermelone
uva|grapes|uva|raisin|Traube
limone|lemon|limão|citron|Zitrone
carota|carrot|cenoura|carotte|Karotte
pomodoro|tomato|tomate|tomate|Tomate
peperone|bell pepper|pimentão|poivron|Paprika
chitarra|guitar|violão|guitare|Gitarre
pianoforte|piano|piano|piano|Klavier
violino|violin|violino|violon|Geige
tamburo|drum|tambor|tambour|Trommel
tromba|trumpet|trompete|trompette|Trompete
microfono|microphone|microfone|micro|Mikrofon
pallone|ball|bola|ballon|Ball
racchetta|racket|raquete|raquette|Schläger
sci|skis|esquis|skis|Ski
canestro|basketball hoop|cesta de basquete|panier de basket|Basketballkorb
aquilone|kite|pipa|cerf-volant|Drachen
altalena|swing|balanço|balançoire|Schaukel
scivolo|slide|escorregador|toboggan|Rutsche
trottola|spinning top|pião|toupie|Kreisel
dado|die|dado|dé|Würfel
robot|robot|robô|robot|Roboter
fantasma|ghost|fantasma|fantôme|Gespenst
strega|witch|bruxa|sorcière|Hexe
drago|dragon|dragão|dragon|Drache
unicorno|unicorn|unicórnio|licorne|Einhorn
sirena|mermaid|sereia|sirène|Meerjungfrau
pirata|pirate|pirata|pirate|Pirat
astronauta|astronaut|astronauta|astronaute|Astronaut
cuoco|chef|cozinheiro|cuisinier|Koch
pompiere|firefighter|bombeiro|pompier|Feuerwehrmann
pagliaccio|clown|palhaço|clown|Clown
re|king|rei|roi|König
regina|queen|rainha|reine|Königin
angelo|angel|anjo|ange|Engel
naso|nose|nariz|nez|Nase
occhio|eye|olho|œil|Auge
bocca|mouth|boca|bouche|Mund
mano|hand|mão|main|Hand
piede|foot|pé|pied|Fuß
orecchio|ear|orelha|oreille|Ohr
cuore|heart|coração|cœur|Herz
dente|tooth|dente|dent|Zahn
baffi|moustache|bigode|moustache|Schnurrbart
pupazzo di neve|snowman|boneco de neve|bonhomme de neige|Schneemann
albero di natale|Christmas tree|árvore de Natal|sapin de Noël|Weihnachtsbaum
ruota panoramica|Ferris wheel|roda-gigante|grande roue|Riesenrad
palla di vetro|snow globe|globo de neve|boule à neige|Schneekugel
cabina telefonica|phone booth|cabine telefônica|cabine téléphonique|Telefonzelle
""")

WORDS = tuple(Tr(w, *_OTHERS[w]) for w in IT)
