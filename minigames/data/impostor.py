"""Coppie dell'impostore in cinque lingue: italiano|en|pt|fr|de, ognuna «parola/parola simile»."""
from minigames.data import lines
from minigames.data.impostor_it import PAIRS as IT
from msg import Tr

_OTHERS = lines("""
Mare/Piscina|Sea/Pool|Mar/Piscina|Mer/Piscine|Meer/Pool
Gatto/Tigre|Cat/Tiger|Gato/Tigre|Chat/Tigre|Katze/Tiger
Pizza/Focaccia|Pizza/Flatbread|Pizza/Focaccia|Pizza/Fougasse|Pizza/Fladenbrot
Caffè/Tè|Coffee/Tea|Café/Chá|Café/Thé|Kaffee/Tee
Natale/Capodanno|Christmas/New Year|Natal/Réveillon|Noël/Nouvel An|Weihnachten/Silvester
Chitarra/Violino|Guitar/Violin|Violão/Violino|Guitare/Violon|Gitarre/Geige
Treno/Metropolitana|Train/Underground|Trem/Metrô|Train/Métro|Zug/U-Bahn
Gelato/Granita|Ice cream/Slushy|Sorvete/Raspadinha|Glace/Sorbet|Eis/Sorbet
Cinema/Teatro|Cinema/Theatre|Cinema/Teatro|Cinéma/Théâtre|Kino/Theater
Montagna/Collina|Mountain/Hill|Montanha/Morro|Montagne/Colline|Berg/Hügel
Calcio/Rugby|Football/Rugby|Futebol/Rúgbi|Football/Rugby|Fußball/Rugby
Lasagne/Parmigiana|Lasagne/Cannelloni|Lasanha/Panqueca|Lasagnes/Gratin|Lasagne/Auflauf
Medico/Infermiere|Doctor/Nurse|Médico/Enfermeiro|Médecin/Infirmier|Arzt/Sanitäter
Doccia/Pioggia|Shower/Rain|Chuveiro/Chuva|Douche/Pluie|Dusche/Regen
Divano/Letto|Sofa/Bed|Sofá/Cama|Canapé/Lit|Sofa/Bett
Ape/Vespa|Bee/Wasp|Abelha/Vespa|Abeille/Guêpe|Biene/Wespe
Vampiro/Zombie|Vampire/Zombie|Vampiro/Zumbi|Vampire/Zombie|Vampir/Zombie
Aereo/Elicottero|Plane/Helicopter|Avião/Helicóptero|Avion/Hélicoptère|Flugzeug/Hubschrauber
Matrimonio/Compleanno|Wedding/Birthday|Casamento/Aniversário|Mariage/Anniversaire|Hochzeit/Geburtstag
Birra/Vino|Beer/Wine|Cerveja/Vinho|Bière/Vin|Bier/Wein
Cane/Lupo|Dog/Wolf|Cachorro/Lobo|Chien/Loup|Hund/Wolf
Libro/Giornale|Book/Newspaper|Livro/Jornal|Livre/Journal|Buch/Zeitung
Neve/Zucchero a velo|Snow/Icing sugar|Neve/Açúcar|Neige/Sucre glace|Schnee/Puderzucker
Castello/Palazzo|Castle/Palace|Castelo/Palácio|Château/Palais|Burg/Palast
Bicicletta/Monopattino|Bicycle/Scooter|Bicicleta/Patinete|Vélo/Trottinette|Fahrrad/Roller
Occhiali/Binocolo|Glasses/Binoculars|Óculos/Binóculo|Lunettes/Jumelles|Brille/Fernglas
Cioccolato/Caramella|Chocolate/Sweet|Chocolate/Bala|Chocolat/Bonbon|Schokolade/Bonbon
Sindaco/Re|Mayor/King|Prefeito/Rei|Maire/Roi|Bürgermeister/König
Pirata/Ladro|Pirate/Thief|Pirata/Ladrão|Pirate/Voleur|Pirat/Dieb
Tennis/Ping pong|Tennis/Ping pong|Tênis/Pingue-pongue|Tennis/Ping-pong|Tennis/Tischtennis
Forno/Microonde|Oven/Microwave|Forno/Micro-ondas|Four/Micro-ondes|Ofen/Mikrowelle
Zaino/Valigia|Backpack/Suitcase|Mochila/Mala|Sac à dos/Valise|Rucksack/Koffer
Luna/Sole|Moon/Sun|Lua/Sol|Lune/Soleil|Mond/Sonne
Spiaggia/Deserto|Beach/Desert|Praia/Deserto|Plage/Désert|Strand/Wüste
Hotel/Campeggio|Hotel/Campsite|Hotel/Camping|Hôtel/Camping|Hotel/Camping
Farfalla/Pipistrello|Butterfly/Bat|Borboleta/Morcego|Papillon/Chauve-souris|Schmetterling/Fledermaus
Coltello/Forbici|Knife/Scissors|Faca/Tesoura|Couteau/Ciseaux|Messer/Schere
Panettone/Pandoro|Fruitcake/Gingerbread|Panetone/Chocotone|Bûche de Noël/Galette|Stollen/Lebkuchen
Scuola/Ufficio|School/Office|Escola/Escritório|École/Bureau|Schule/Büro
Rana/Coccodrillo|Frog/Crocodile|Sapo/Jacaré|Grenouille/Crocodile|Frosch/Krokodil
Specchio/Finestra|Mirror/Window|Espelho/Janela|Miroir/Fenêtre|Spiegel/Fenster
Orologio/Sveglia|Watch/Alarm clock|Relógio/Despertador|Montre/Réveil|Uhr/Wecker
Fantasma/Mummia|Ghost/Mummy|Fantasma/Múmia|Fantôme/Momie|Gespenst/Mumie
Supermercato/Mercato|Supermarket/Market|Supermercado/Feira|Supermarché/Marché|Supermarkt/Markt
Pompiere/Poliziotto|Firefighter/Police officer|Bombeiro/Policial|Pompier/Policier|Feuerwehr/Polizei
Arancia/Limone|Orange/Lemon|Laranja/Limão|Orange/Citron|Orange/Zitrone
Discoteca/Concerto|Nightclub/Concert|Balada/Show|Discothèque/Concert|Disco/Konzert
Mago/Strega|Wizard/Witch|Mágico/Bruxa|Magicien/Sorcière|Zauberer/Hexe
Barca/Nave|Boat/Ship|Barco/Navio|Barque/Navire|Boot/Schiff
Sushi/Pesce fritto|Sushi/Fish and chips|Sushi/Peixe frito|Sushi/Friture|Sushi/Fischstäbchen
Dentista/Barbiere|Dentist/Barber|Dentista/Barbeiro|Dentiste/Coiffeur|Zahnarzt/Friseur
Ombrello/Ombrellone|Umbrella/Parasol|Guarda-chuva/Guarda-sol|Parapluie/Parasol|Regenschirm/Sonnenschirm
Coperta/Sciarpa|Blanket/Scarf|Cobertor/Cachecol|Couverture/Écharpe|Decke/Schal
Fungo/Albero|Mushroom/Tree|Cogumelo/Árvore|Champignon/Arbre|Pilz/Baum
Squalo/Delfino|Shark/Dolphin|Tubarão/Golfinho|Requin/Dauphin|Hai/Delfin
Tatuaggio/Cicatrice|Tattoo/Scar|Tatuagem/Cicatriz|Tatouage/Cicatrice|Tattoo/Narbe
Palestra/Parco giochi|Gym/Playground|Academia/Parquinho|Salle de sport/Aire de jeux|Turnhalle/Spielplatz
Maionese/Ketchup|Mayonnaise/Ketchup|Maionese/Ketchup|Mayonnaise/Ketchup|Mayonnaise/Ketchup
Astronauta/Sommozzatore|Astronaut/Diver|Astronauta/Mergulhador|Astronaute/Plongeur|Astronaut/Taucher
Karaoke/Coro|Karaoke/Choir|Karaokê/Coral|Karaoké/Chorale|Karaoke/Chor
""")


def _pair(pair):
    return tuple(Tr(*words) for words in zip(pair, *(o.split("/") for o in _OTHERS["/".join(pair)])))


PAIRS = tuple(map(_pair, IT))
