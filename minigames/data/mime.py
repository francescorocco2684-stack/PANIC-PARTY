"""Cose da mimare in cinque lingue: italiano|inglese|portoghese del Brasile|francese|tedesco."""
from minigames.data import lines
from minigames.data.mime_it import CATEGORIES as IT
from msg import Tr

_OTHERS = lines("""
Azioni|Actions|Ações|Actions|Tätigkeiten
Oggetti|Objects|Objetos|Objets|Gegenstände
Animali|Animals|Animais|Animaux|Tiere
Mestieri|Jobs|Profissões|Métiers|Berufe
Sport|Sports|Esportes|Sports|Sport
Film e personaggi|Films and characters|Filmes e personagens|Films et personnages|Filme und Figuren
lavarsi i denti|brushing your teeth|escovar os dentes|se brosser les dents|Zähne putzen
stendere i panni|hanging out washing|estender roupa|étendre le linge|Wäsche aufhängen
fare un selfie|taking a selfie|tirar uma selfie|faire un selfie|ein Selfie machen
gonfiare un palloncino|blowing up a balloon|encher um balão|gonfler un ballon|Luftballon aufblasen
pettinarsi|combing your hair|pentear o cabelo|se coiffer|sich kämmen
stirare|ironing|passar roupa|repasser|bügeln
cucinare|cooking|cozinhar|cuisiner|kochen
annaffiare i fiori|watering the flowers|regar as flores|arroser les fleurs|Blumen gießen
pescare|fishing|pescar|pêcher|angeln
dormire|sleeping|dormir|dormir|schlafen
starnutire|sneezing|espirrar|éternuer|niesen
fare la spesa|food shopping|fazer compras|faire les courses|einkaufen
allacciarsi le scarpe|tying your shoes|amarrar o tênis|lacer ses chaussures|Schuhe binden
cullare un bambino|rocking a baby|ninar um bebê|bercer un bébé|ein Baby wiegen
scattare una foto|taking a photo|tirar uma foto|prendre une photo|fotografieren
guidare|driving|dirigir|conduire|Auto fahren
lavare i vetri|cleaning windows|limpar os vidros|laver les vitres|Fenster putzen
passare l'aspirapolvere|vacuuming|passar o aspirador|passer l'aspirateur|staubsaugen
tagliare le unghie|cutting your nails|cortar as unhas|se couper les ongles|Nägel schneiden
soffiare sulle candeline|blowing out candles|soprar as velinhas|souffler les bougies|Kerzen ausblasen
fare la doccia|taking a shower|tomar banho|prendre une douche|duschen
farsi la barba|shaving|fazer a barba|se raser|sich rasieren
truccarsi|putting on make-up|se maquiar|se maquiller|sich schminken
portare a spasso il cane|walking the dog|passear com o cachorro|promener le chien|Gassi gehen
aprire un regalo|opening a present|abrir um presente|ouvrir un cadeau|Geschenk auspacken
sbucciare una banana|peeling a banana|descascar uma banana|éplucher une banane|Banane schälen
piantare un chiodo|hammering a nail|pregar um prego|planter un clou|Nagel einschlagen
lavorare a maglia|knitting|tricotar|tricoter|stricken
fare autostop|hitchhiking|pedir carona|faire du stop|per Anhalter fahren
mangiare spaghetti|eating spaghetti|comer espaguete|manger des spaghettis|Spaghetti essen
arrampicarsi|climbing|escalar|grimper|klettern
remare|rowing a boat|remar|ramer|paddeln
impastare|kneading dough|sovar massa|pétrir la pâte|Teig kneten
cercare le chiavi|looking for your keys|procurar as chaves|chercher ses clés|Schlüssel suchen
leggere il giornale|reading the newspaper|ler o jornal|lire le journal|Zeitung lesen
scrivere al computer|typing|digitar no computador|taper à l'ordinateur|tippen
fare ginnastica|working out|fazer ginástica|faire de la gym|turnen
montare una tenda|putting up a tent|armar uma barraca|monter une tente|Zelt aufbauen
accendere il camino|lighting the fireplace|acender a lareira|allumer la cheminée|Kamin anzünden
raccogliere funghi|picking mushrooms|colher cogumelos|ramasser des champignons|Pilze sammeln
ombrello|umbrella|guarda-chuva|parapluie|Regenschirm
aspirapolvere|vacuum cleaner|aspirador|aspirateur|Staubsauger
chitarra|guitar|violão|guitare|Gitarre
spazzolino|toothbrush|escova de dentes|brosse à dents|Zahnbürste
telefono|phone|telefone|téléphone|Telefon
forbici|scissors|tesoura|ciseaux|Schere
martello|hammer|martelo|marteau|Hammer
sveglia|alarm clock|despertador|réveil|Wecker
frullatore|blender|liquidificador|mixeur|Mixer
phon|hair dryer|secador de cabelo|sèche-cheveux|Föhn
binocolo|binoculars|binóculo|jumelles|Fernglas
aquilone|kite|pipa|cerf-volant|Drachen
valigia|suitcase|mala|valise|Koffer
scala|ladder|escada|échelle|Leiter
ventilatore|fan|ventilador|ventilateur|Ventilator
lavatrice|washing machine|máquina de lavar|machine à laver|Waschmaschine
ascensore|lift|elevador|ascenseur|Aufzug
tostapane|toaster|torradeira|grille-pain|Toaster
microfono|microphone|microfone|micro|Mikrofon
yo-yo|yo-yo|ioiô|yo-yo|Jo-Jo
trapano|drill|furadeira|perceuse|Bohrmaschine
semaforo|traffic light|semáforo|feu tricolore|Ampel
altalena|swing|balanço|balançoire|Schaukel
cavatappi|corkscrew|saca-rolhas|tire-bouchon|Korkenzieher
accendino|lighter|isqueiro|briquet|Feuerzeug
specchio|mirror|espelho|miroir|Spiegel
occhiali|glasses|óculos|lunettes|Brille
zaino|backpack|mochila|sac à dos|Rucksack
bicicletta|bicycle|bicicleta|vélo|Fahrrad
motosega|chainsaw|motosserra|tronçonneuse|Kettensäge
clessidra|hourglass|ampulheta|sablier|Sanduhr
fischietto|whistle|apito|sifflet|Trillerpfeife
termometro|thermometer|termômetro|thermomètre|Thermometer
bilancia|scales|balança|balance|Waage
candela|candle|vela|bougie|Kerze
cuscino|pillow|travesseiro|oreiller|Kissen
racchetta|racket|raquete|raquette|Schläger
secchio|bucket|balde|seau|Eimer
scopa|broom|vassoura|balai|Besen
monopattino|kick scooter|patinete|trottinette|Tretroller
elefante|elephant|elefante|éléphant|Elefant
gallina|hen|galinha|poule|Huhn
canguro|kangaroo|canguru|kangourou|Känguru
serpente|snake|cobra|serpent|Schlange
gatto|cat|gato|chat|Katze
cane|dog|cachorro|chien|Hund
scimmia|monkey|macaco|singe|Affe
pinguino|penguin|pinguim|manchot|Pinguin
giraffa|giraffe|girafa|girafe|Giraffe
leone|lion|leão|lion|Löwe
coniglio|rabbit|coelho|lapin|Hase
rana|frog|sapo|grenouille|Frosch
farfalla|butterfly|borboleta|papillon|Schmetterling
pesce|fish|peixe|poisson|Fisch
cavallo|horse|cavalo|cheval|Pferd
mucca|cow|vaca|vache|Kuh
maiale|pig|porco|cochon|Schwein
gorilla|gorilla|gorila|gorille|Gorilla
pipistrello|bat|morcego|chauve-souris|Fledermaus
granchio|crab|caranguejo|crabe|Krabbe
coccodrillo|crocodile|crocodilo|crocodile|Krokodil
tartaruga|turtle|tartaruga|tortue|Schildkröte
squalo|shark|tubarão|requin|Hai
delfino|dolphin|golfinho|dauphin|Delfin
gufo|owl|coruja|hibou|Eule
pavone|peacock|pavão|paon|Pfau
cammello|camel|camelo|chameau|Kamel
orso|bear|urso|ours|Bär
topo|mouse|rato|souris|Maus
ragno|spider|aranha|araignée|Spinne
aquila|eagle|águia|aigle|Adler
zanzara|mosquito|pernilongo|moustique|Mücke
lumaca|snail|caracol|escargot|Schnecke
foca|seal|foca|phoque|Robbe
polpo|octopus|polvo|pieuvre|Krake
struzzo|ostrich|avestruz|autruche|Strauß
toro|bull|touro|taureau|Stier
riccio|hedgehog|ouriço|hérisson|Igel
bradipo|sloth|bicho-preguiça|paresseux|Faultier
tacchino|turkey|peru|dindon|Truthahn
parrucchiere|hairdresser|cabeleireiro|coiffeur|Friseur
pompiere|firefighter|bombeiro|pompier|Feuerwehrmann
cameriere|waiter|garçom|serveur|Kellner
dentista|dentist|dentista|dentiste|Zahnarzt
cuoco|chef|cozinheiro|cuisinier|Koch
muratore|bricklayer|pedreiro|maçon|Maurer
pittore|painter|pintor|peintre|Maler
medico|doctor|médico|médecin|Arzt
vigile|traffic warden|guarda de trânsito|agent de la circulation|Verkehrspolizist
maestra|teacher|professora|institutrice|Lehrerin
contadino|farmer|agricultor|fermier|Bauer
pescatore|fisherman|pescador|pêcheur|Fischer
fotografo|photographer|fotógrafo|photographe|Fotograf
cantante|singer|cantor|chanteur|Sänger
ballerino|dancer|dançarino|danseur|Tänzer
astronauta|astronaut|astronauta|astronaute|Astronaut
postino|postman|carteiro|facteur|Briefträger
meccanico|mechanic|mecânico|mécanicien|Mechaniker
giardiniere|gardener|jardineiro|jardinier|Gärtner
falegname|carpenter|marceneiro|menuisier|Schreiner
pizzaiolo|pizza chef|pizzaiolo|pizzaiolo|Pizzabäcker
barista|bartender|barman|barman|Barkeeper
arbitro|referee|árbitro|arbitre|Schiedsrichter
pilota|pilot|piloto|pilote|Pilot
hostess|flight attendant|aeromoça|hôtesse de l'air|Stewardess
veterinario|vet|veterinário|vétérinaire|Tierarzt
sarto|tailor|alfaiate|tailleur|Schneider
mago|magician|mágico|magicien|Zauberer
pagliaccio|clown|palhaço|clown|Clown
bagnino|lifeguard|salva-vidas|maître-nageur|Rettungsschwimmer
tassista|taxi driver|taxista|chauffeur de taxi|Taxifahrer
fornaio|baker|padeiro|boulanger|Bäcker
direttore d'orchestra|conductor|maestro|chef d'orchestre|Dirigent
idraulico|plumber|encanador|plombier|Klempner
giornalista|journalist|jornalista|journaliste|Journalist
cassiere|cashier|caixa|caissier|Kassierer
poliziotto|police officer|policial|policier|Polizist
scultore|sculptor|escultor|sculpteur|Bildhauer
bibliotecario|librarian|bibliotecário|bibliothécaire|Bibliothekar
spazzacamino|chimney sweep|limpador de chaminés|ramoneur|Schornsteinfeger
nuoto|swimming|natação|natation|Schwimmen
pallavolo|volleyball|vôlei|volley-ball|Volleyball
scherma|fencing|esgrima|escrime|Fechten
bowling|bowling|boliche|bowling|Bowling
calcio|football|futebol|football|Fußball
tennis|tennis|tênis|tennis|Tennis
pallacanestro|basketball|basquete|basket|Basketball
ciclismo|cycling|ciclismo|cyclisme|Radsport
sci|skiing|esqui|ski|Skifahren
pugilato|boxing|boxe|boxe|Boxen
tiro con l'arco|archery|tiro com arco|tir à l'arc|Bogenschießen
golf|golf|golfe|golf|Golf
surf|surfing|surfe|surf|Surfen
judo|judo|judô|judo|Judo
karate|karate|caratê|karaté|Karate
equitazione|horse riding|hipismo|équitation|Reiten
canottaggio|rowing|remo|aviron|Rudern
ping pong|table tennis|pingue-pongue|ping-pong|Tischtennis
sollevamento pesi|weightlifting|levantamento de peso|haltérophilie|Gewichtheben
salto in alto|high jump|salto em altura|saut en hauteur|Hochsprung
salto con l'asta|pole vault|salto com vara|saut à la perche|Stabhochsprung
maratona|marathon|maratona|marathon|Marathon
pattinaggio|ice skating|patinação|patinage|Schlittschuhlaufen
rugby|rugby|rúgbi|rugby|Rugby
baseball|baseball|beisebol|baseball|Baseball
ginnastica artistica|gymnastics|ginástica artística|gymnastique artistique|Kunstturnen
tuffi|diving|saltos ornamentais|plongeon|Turmspringen
arrampicata|rock climbing|escalada|escalade|Klettersport
biliardo|billiards|sinuca|billard|Billard
freccette|darts|dardos|fléchettes|Darts
bocce|bowls|bocha|pétanque|Boccia
hockey|hockey|hóquei|hockey|Hockey
snowboard|snowboarding|snowboard|snowboard|Snowboarden
sumo|sumo|sumô|sumo|Sumo
lancio del peso|shot put|arremesso de peso|lancer du poids|Kugelstoßen
corsa a ostacoli|hurdles|corrida com barreiras|course de haies|Hürdenlauf
yoga|yoga|ioga|yoga|Yoga
tiro alla fune|tug of war|cabo de guerra|tir à la corde|Tauziehen
vela|sailing|iatismo|voile|Segeln
paracadutismo|skydiving|paraquedismo|parachutisme|Fallschirmspringen
Titanic|Titanic|Titanic|Titanic|Titanic
Pinocchio|Pinocchio|Pinóquio|Pinocchio|Pinocchio
Biancaneve|Snow White|Branca de Neve|Blanche-Neige|Schneewittchen
Spider-Man|Spider-Man|Homem-Aranha|Spider-Man|Spider-Man
Superman|Superman|Super-Homem|Superman|Superman
Batman|Batman|Batman|Batman|Batman
Cenerentola|Cinderella|Cinderela|Cendrillon|Aschenputtel
Tarzan|Tarzan|Tarzan|Tarzan|Tarzan
Dracula|Dracula|Drácula|Dracula|Dracula
Frankenstein|Frankenstein|Frankenstein|Frankenstein|Frankenstein
Babbo Natale|Santa Claus|Papai Noel|le Père Noël|Weihnachtsmann
la Befana|the Witch|a Bruxa|la Sorcière|die Hexe
Peter Pan|Peter Pan|Peter Pan|Peter Pan|Peter Pan
Shrek|Shrek|Shrek|Shrek|Shrek
Harry Potter|Harry Potter|Harry Potter|Harry Potter|Harry Potter
Rocky|Rocky|Rocky|Rocky|Rocky
King Kong|King Kong|King Kong|King Kong|King Kong
Topolino|Mickey Mouse|Mickey|Mickey|Micky Maus
Paperino|Donald Duck|Pato Donald|Donald Duck|Donald Duck
Zorro|Zorro|Zorro|Zorro|Zorro
Robin Hood|Robin Hood|Robin Hood|Robin des Bois|Robin Hood
Mary Poppins|Mary Poppins|Mary Poppins|Mary Poppins|Mary Poppins
Aladdin|Aladdin|Aladdin|Aladdin|Aladdin
la Sirenetta|The Little Mermaid|A Pequena Sereia|La Petite Sirène|Arielle die Meerjungfrau
il Re Leone|The Lion King|O Rei Leão|Le Roi Lion|Der König der Löwen
Cappuccetto Rosso|Little Red Riding Hood|Chapeuzinho Vermelho|Le Petit Chaperon rouge|Rotkäppchen
Sherlock Holmes|Sherlock Holmes|Sherlock Holmes|Sherlock Holmes|Sherlock Holmes
James Bond|James Bond|James Bond|James Bond|James Bond
Indiana Jones|Indiana Jones|Indiana Jones|Indiana Jones|Indiana Jones
Frozen|Frozen|Frozen|La Reine des neiges|Die Eiskönigin
Toy Story|Toy Story|Toy Story|Toy Story|Toy Story
Jurassic Park|Jurassic Park|Jurassic Park|Jurassic Park|Jurassic Park
Ghostbusters|Ghostbusters|Os Caça-Fantasmas|SOS Fantômes|Ghostbusters
E.T.|E.T.|E.T.|E.T.|E.T.
Cleopatra|Cleopatra|Cleópatra|Cléopâtre|Kleopatra
Napoleone|Napoleon|Napoleão|Napoléon|Napoleon
Charlie Chaplin|Charlie Chaplin|Charlie Chaplin|Charlot|Charlie Chaplin
Fantozzi|Mr. Bean|Mr. Bean|Mr. Bean|Mr. Bean
Pippi Calzelunghe|Pippi Longstocking|Píppi Meialonga|Fifi Brindacier|Pippi Langstrumpf
Braccio di Ferro|Popeye|Popeye|Popeye|Popeye
""")


def _tr(word):
    return Tr(word, *_OTHERS[word])


CATEGORIES = tuple((_tr(name), color, icon, tuple(map(_tr, words))) for name, color, icon, words in IT)
