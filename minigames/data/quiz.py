"""Domande del Quiz lampo in cinque lingue: la domanda italiana, poi «domanda|giusta|sbagliata|sbagliata|sbagliata»
in en, pt, fr, de. L'ordine delle risposte è quello italiano."""
from minigames.data import blocks
from minigames.data.quiz_it import QUESTIONS as IT
from msg import Tr

_OTHERS = blocks("""
Qual è la capitale dell'Australia?
What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
Qual é a capital da Austrália?|Canberra|Sydney|Melbourne|Perth
Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth
Was ist die Hauptstadt von Australien?|Canberra|Sydney|Melbourne|Perth

Qual è la capitale del Canada?
What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver
Qual é a capital do Canadá?|Ottawa|Toronto|Montreal|Vancouver
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Was ist die Hauptstadt von Kanada?|Ottawa|Toronto|Montreal|Vancouver

Qual è la capitale del Brasile?
What is the capital of Brazil?|Brasília|Rio de Janeiro|São Paulo|Salvador
Qual é a capital do Brasil?|Brasília|Rio de Janeiro|São Paulo|Salvador
Quelle est la capitale du Brésil ?|Brasília|Rio de Janeiro|São Paulo|Salvador
Was ist die Hauptstadt von Brasilien?|Brasília|Rio de Janeiro|São Paulo|Salvador

Qual è la capitale della Svizzera?
What is the capital of Switzerland?|Bern|Zurich|Geneva|Basel
Qual é a capital da Suíça?|Berna|Zurique|Genebra|Basileia
Quelle est la capitale de la Suisse ?|Berne|Zurich|Genève|Bâle
Was ist die Hauptstadt der Schweiz?|Bern|Zürich|Genf|Basel

Qual è la capitale della Turchia?
What is the capital of Turkey?|Ankara|Istanbul|Izmir|Antalya
Qual é a capital da Turquia?|Ankara|Istambul|Esmirna|Antalya
Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
Was ist die Hauptstadt der Türkei?|Ankara|Istanbul|Izmir|Antalya

Qual è la capitale del Marocco?
What is the capital of Morocco?|Rabat|Casablanca|Marrakesh|Fez
Qual é a capital do Marrocos?|Rabat|Casablanca|Marrakech|Fez
Quelle est la capitale du Maroc ?|Rabat|Casablanca|Marrakech|Fès
Was ist die Hauptstadt von Marokko?|Rabat|Casablanca|Marrakesch|Fès

Qual è la capitale del Portogallo?
What is the capital of Portugal?|Lisbon|Porto|Coimbra|Faro
Qual é a capital de Portugal?|Lisboa|Porto|Coimbra|Faro
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Coimbra|Faro
Was ist die Hauptstadt von Portugal?|Lissabon|Porto|Coimbra|Faro

Qual è la capitale della Norvegia?
What is the capital of Norway?|Oslo|Bergen|Stockholm|Helsinki
Qual é a capital da Noruega?|Oslo|Bergen|Estocolmo|Helsinque
Quelle est la capitale de la Norvège ?|Oslo|Bergen|Stockholm|Helsinki
Was ist die Hauptstadt von Norwegen?|Oslo|Bergen|Stockholm|Helsinki

Qual è la capitale del Giappone?
What is the capital of Japan?|Tokyo|Kyoto|Osaka|Hiroshima
Qual é a capital do Japão?|Tóquio|Quioto|Osaka|Hiroshima
Quelle est la capitale du Japon ?|Tokyo|Kyoto|Osaka|Hiroshima
Was ist die Hauptstadt von Japan?|Tokio|Kyoto|Osaka|Hiroshima

Qual è la capitale dell'Argentina?
What is the capital of Argentina?|Buenos Aires|Córdoba|Montevideo|Santiago
Qual é a capital da Argentina?|Buenos Aires|Córdoba|Montevidéu|Santiago
Quelle est la capitale de l'Argentine ?|Buenos Aires|Córdoba|Montevideo|Santiago
Was ist die Hauptstadt von Argentinien?|Buenos Aires|Córdoba|Montevideo|Santiago

Qual è il fiume più lungo d'Italia?
What is the longest river in Italy?|Po|Adige|Tiber|Arno
Qual é o rio mais longo da Itália?|Pó|Ádige|Tibre|Arno
Quel est le plus long fleuve d'Italie ?|Pô|Adige|Tibre|Arno
Was ist der längste Fluss Italiens?|Po|Etsch|Tiber|Arno

Qual è il lago più grande d'Italia?
What is the largest lake in Italy?|Lake Garda|Lake Maggiore|Lake Como|Lake Trasimeno
Qual é o maior lago da Itália?|Lago de Garda|Lago Maior|Lago de Como|Lago Trasimeno
Quel est le plus grand lac d'Italie ?|Lac de Garde|Lac Majeur|Lac de Côme|Lac Trasimène
Was ist der größte See Italiens?|Gardasee|Lago Maggiore|Comer See|Trasimenischer See

Qual è l'isola più grande del Mediterraneo?
What is the largest island in the Mediterranean?|Sicily|Sardinia|Cyprus|Crete
Qual é a maior ilha do Mediterrâneo?|Sicília|Sardenha|Chipre|Creta
Quelle est la plus grande île de Méditerranée ?|Sicile|Sardaigne|Chypre|Crète
Was ist die größte Insel im Mittelmeer?|Sizilien|Sardinien|Zypern|Kreta

Quante sono le regioni italiane?
How many regions does Italy have?|20|18|21|22
Quantas regiões a Itália tem?|20|18|21|22
Combien de régions compte l'Italie ?|20|18|21|22
Wie viele Regionen hat Italien?|20|18|21|22

In quale regione si trova Matera?
In which region of Italy is Matera?|Basilicata|Apulia|Calabria|Campania
Em que região da Itália fica Matera?|Basilicata|Puglia|Calábria|Campânia
Dans quelle région d'Italie se trouve Matera ?|Basilicate|Pouilles|Calabre|Campanie
In welcher Region Italiens liegt Matera?|Basilikata|Apulien|Kalabrien|Kampanien

Qual è il capoluogo delle Marche?
What is the capital of the Marche region in Italy?|Ancona|Pesaro|Perugia|Macerata
Qual é a capital da região das Marcas, na Itália?|Ancona|Pesaro|Perugia|Macerata
Quelle est la capitale de la région des Marches, en Italie ?|Ancône|Pesaro|Pérouse|Macerata
Was ist die Hauptstadt der Region Marken in Italien?|Ancona|Pesaro|Perugia|Macerata

Qual è il capoluogo dell'Abruzzo?
What is the capital of the Abruzzo region in Italy?|L'Aquila|Pescara|Chieti|Teramo
Qual é a capital da região de Abruzos, na Itália?|L'Aquila|Pescara|Chieti|Teramo
Quelle est la capitale de la région des Abruzzes, en Italie ?|L'Aquila|Pescara|Chieti|Teramo
Was ist die Hauptstadt der Region Abruzzen in Italien?|L'Aquila|Pescara|Chieti|Teramo

Qual è l'oceano più grande?
Which is the largest ocean?|Pacific|Atlantic|Indian|Arctic
Qual é o maior oceano?|Pacífico|Atlântico|Índico|Ártico
Quel est le plus grand océan ?|Pacifique|Atlantique|Indien|Arctique
Welcher ist der größte Ozean?|Pazifik|Atlantik|Indischer Ozean|Arktischer Ozean

Qual è la montagna più alta sul livello del mare?
Which is the highest mountain above sea level?|Everest|K2|Mont Blanc|Kilimanjaro
Qual é a montanha mais alta acima do nível do mar?|Everest|K2|Mont Blanc|Kilimanjaro
Quelle est la plus haute montagne au-dessus de la mer ?|Everest|K2|Mont Blanc|Kilimandjaro
Welcher ist der höchste Berg über dem Meeresspiegel?|Everest|K2|Mont Blanc|Kilimandscharo

In quale continente si trova il deserto del Sahara?
On which continent is the Sahara desert?|Africa|Asia|America|Oceania
Em que continente fica o deserto do Saara?|África|Ásia|América|Oceania
Sur quel continent se trouve le désert du Sahara ?|Afrique|Asie|Amérique|Océanie
Auf welchem Kontinent liegt die Sahara?|Afrika|Asien|Amerika|Ozeanien

Qual è lo Stato più piccolo del mondo?
What is the smallest country in the world?|Vatican City|San Marino|Monaco|Liechtenstein
Qual é o menor país do mundo?|Cidade do Vaticano|San Marino|Mônaco|Liechtenstein
Quel est le plus petit État du monde ?|La cité du Vatican|Saint-Marin|Monaco|Liechtenstein
Was ist der kleinste Staat der Welt?|Vatikanstadt|San Marino|Monaco|Liechtenstein

Quale Stato ha la forma di uno stivale?
Which country is shaped like a boot?|Italy|Greece|Portugal|Croatia
Que país tem a forma de uma bota?|Itália|Grécia|Portugal|Croácia
Quel pays a la forme d'une botte ?|Italie|Grèce|Portugal|Croatie
Welches Land hat die Form eines Stiefels?|Italien|Griechenland|Portugal|Kroatien

Quale fiume attraversa Parigi?
Which river flows through Paris?|Seine|Loire|Rhône|Garonne
Que rio atravessa Paris?|Sena|Loire|Ródano|Garona
Quel fleuve traverse Paris ?|Seine|Loire|Rhône|Garonne
Welcher Fluss fließt durch Paris?|Seine|Loire|Rhone|Garonne

Quale fiume attraversa Londra?
Which river flows through London?|Thames|Severn|Mersey|Clyde
Que rio atravessa Londres?|Tâmisa|Severn|Mersey|Clyde
Quel fleuve traverse Londres ?|Tamise|Severn|Mersey|Clyde
Welcher Fluss fließt durch London?|Themse|Severn|Mersey|Clyde

In quale Paese si trova Machu Picchu?
In which country is Machu Picchu?|Peru|Mexico|Bolivia|Chile
Em que país fica Machu Picchu?|Peru|México|Bolívia|Chile
Dans quel pays se trouve le Machu Picchu ?|Pérou|Mexique|Bolivie|Chili
In welchem Land liegt Machu Picchu?|Peru|Mexiko|Bolivien|Chile

Qual è il simbolo chimico dell'oro?
What is the chemical symbol for gold?|Au|Ag|Or|O
Qual é o símbolo químico do ouro?|Au|Ag|Or|O
Quel est le symbole chimique de l'or ?|Au|Ag|Or|O
Was ist das chemische Zeichen für Gold?|Au|Ag|Or|O

Qual è il simbolo chimico del ferro?
What is the chemical symbol for iron?|Fe|F|Fr|Ir
Qual é o símbolo químico do ferro?|Fe|F|Fr|Ir
Quel est le symbole chimique du fer ?|Fe|F|Fr|Ir
Was ist das chemische Zeichen für Eisen?|Fe|F|Fr|Ir

Qual è il simbolo chimico del sodio?
What is the chemical symbol for sodium?|Na|So|S|Sd
Qual é o símbolo químico do sódio?|Na|So|S|Sd
Quel est le symbole chimique du sodium ?|Na|So|S|Sd
Was ist das chemische Zeichen für Natrium?|Na|So|S|Sd

Quale gas assorbono le piante con la fotosintesi?
Which gas do plants absorb in photosynthesis?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen
Que gás as plantas absorvem na fotossíntese?|Gás carbônico|Oxigênio|Nitrogênio|Hidrogênio
Quel gaz les plantes absorbent-elles par photosynthèse ?|Gaz carbonique|Oxygène|Azote|Hydrogène
Welches Gas nehmen Pflanzen bei der Fotosynthese auf?|Kohlendioxid|Sauerstoff|Stickstoff|Wasserstoff

Qual è il gas più abbondante nell'aria?
Which is the most abundant gas in the air?|Nitrogen|Oxygen|Carbon dioxide|Argon
Qual é o gás mais abundante no ar?|Nitrogênio|Oxigênio|Gás carbônico|Argônio
Quel est le gaz le plus abondant dans l'air ?|Azote|Oxygène|Gaz carbonique|Argon
Welches Gas kommt in der Luft am häufigsten vor?|Stickstoff|Sauerstoff|Kohlendioxid|Argon

Quante ossa ha di solito un adulto?
How many bones does an adult usually have?|206|186|226|306
Quantos ossos um adulto costuma ter?|206|186|226|306
Combien d'os un adulte a-t-il en général ?|206|186|226|306
Wie viele Knochen hat ein Erwachsener normalerweise?|206|186|226|306

Qual è l'organo più grande del corpo umano?
What is the largest organ of the human body?|The skin|The liver|The lungs|The intestine
Qual é o maior órgão do corpo humano?|A pele|O fígado|Os pulmões|O intestino
Quel est le plus grand organe du corps humain ?|La peau|Le foie|Les poumons|L'intestin
Was ist das größte Organ des menschlichen Körpers?|Die Haut|Die Leber|Die Lunge|Der Darm

Quante camere ha il cuore umano?
How many chambers does the human heart have?|4|2|3|5
Quantas cavidades tem o coração humano?|4|2|3|5
Combien de cavités a le cœur humain ?|4|2|3|5
Wie viele Kammern und Vorhöfe hat das menschliche Herz?|4|2|3|5

Quale pianeta è il più vicino al Sole?
Which planet is closest to the Sun?|Mercury|Venus|Mars|Earth
Qual planeta está mais perto do Sol?|Mercúrio|Vênus|Marte|Terra
Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|Mars|Terre
Welcher Planet ist der Sonne am nächsten?|Merkur|Venus|Mars|Erde

Qual è il pianeta più grande del Sistema solare?
Which is the largest planet in the Solar System?|Jupiter|Saturn|Neptune|Uranus
Qual é o maior planeta do Sistema Solar?|Júpiter|Saturno|Netuno|Urano
Quelle est la plus grande planète du Système solaire ?|Jupiter|Saturne|Neptune|Uranus
Welcher ist der größte Planet im Sonnensystem?|Jupiter|Saturn|Neptun|Uranus

Quale pianeta è chiamato il pianeta rosso?
Which planet is called the red planet?|Mars|Venus|Jupiter|Mercury
Qual planeta é chamado de planeta vermelho?|Marte|Vênus|Júpiter|Mercúrio
Quelle planète appelle-t-on la planète rouge ?|Mars|Vénus|Jupiter|Mercure
Welchen Planeten nennt man den roten Planeten?|Mars|Venus|Jupiter|Merkur

Quanti pianeti ha il Sistema solare?
How many planets are there in the Solar System?|8|7|9|10
Quantos planetas tem o Sistema Solar?|8|7|9|10
Combien de planètes compte le Système solaire ?|8|7|9|10
Wie viele Planeten hat das Sonnensystem?|8|7|9|10

Che cos'è il Sole?
What is the Sun?|A star|A planet|A satellite|A comet
O que é o Sol?|Uma estrela|Um planeta|Um satélite|Um cometa
Qu'est-ce que le Soleil ?|Une étoile|Une planète|Un satellite|Une comète
Was ist die Sonne?|Ein Stern|Ein Planet|Ein Satellit|Ein Komet

A quanti gradi Celsius bolle l'acqua al livello del mare?
At how many degrees Celsius does water boil at sea level?|100|90|110|120
A quantos graus Celsius a água ferve ao nível do mar?|100|90|110|120
À combien de degrés Celsius l'eau bout-elle au niveau de la mer ?|100|90|110|120
Bei wie viel Grad Celsius siedet Wasser auf Meereshöhe?|100|90|110|120

Qual è il mammifero più grande del mondo?
What is the largest mammal in the world?|Blue whale|African elephant|Sperm whale|Giraffe
Qual é o maior mamífero do mundo?|Baleia-azul|Elefante-africano|Cachalote|Girafa
Quel est le plus grand mammifère du monde ?|Baleine bleue|Éléphant d'Afrique|Cachalot|Girafe
Was ist das größte Säugetier der Welt?|Blauwal|Afrikanischer Elefant|Pottwal|Giraffe

Qual è l'animale terrestre più veloce nello scatto?
Which land animal is the fastest sprinter?|Cheetah|Lion|Antelope|Horse
Qual é o animal terrestre mais rápido na arrancada?|Guepardo|Leão|Antílope|Cavalo
Quel est l'animal terrestre le plus rapide au sprint ?|Guépard|Lion|Antilope|Cheval
Welches Landtier sprintet am schnellsten?|Gepard|Löwe|Antilope|Pferd

Quante zampe ha un ragno?
How many legs does a spider have?|8|6|10|12
Quantas patas tem uma aranha?|8|6|10|12
Combien de pattes a une araignée ?|8|6|10|12
Wie viele Beine hat eine Spinne?|8|6|10|12

Quante zampe ha un insetto?
How many legs does an insect have?|6|4|8|10
Quantas patas tem um inseto?|6|4|8|10
Combien de pattes a un insecte ?|6|4|8|10
Wie viele Beine hat ein Insekt?|6|4|8|10

Quale di questi animali è un mammifero?
Which of these animals is a mammal?|Dolphin|Shark|Tuna|Penguin
Qual destes animais é um mamífero?|Golfinho|Tubarão|Atum|Pinguim
Lequel de ces animaux est un mammifère ?|Dauphin|Requin|Thon|Manchot
Welches dieser Tiere ist ein Säugetier?|Delfin|Hai|Thunfisch|Pinguin

Come si chiama il piccolo della rana?
What is a baby frog called?|Tadpole|Fry|Caterpillar|Chick
Como se chama o filhote da rã?|Girino|Alevino|Lagarta|Pintinho
Comment s'appelle le petit de la grenouille ?|Têtard|Alevin|Chenille|Poussin
Wie heißt der Nachwuchs des Froschs?|Kaulquappe|Jungfisch|Raupe|Küken

Quale uccello non sa volare?
Which bird cannot fly?|Ostrich|Swallow|Seagull|Eagle
Qual ave não voa?|Avestruz|Andorinha|Gaivota|Águia
Quel oiseau ne sait pas voler ?|Autruche|Hirondelle|Mouette|Aigle
Welcher Vogel kann nicht fliegen?|Strauß|Schwalbe|Möwe|Adler

Qual è il minerale più duro della scala di Mohs?
What is the hardest mineral on the Mohs scale?|Diamond|Quartz|Topaz|Corundum
Qual é o mineral mais duro da escala de Mohs?|Diamante|Quartzo|Topázio|Coríndon
Quel est le minéral le plus dur de l'échelle de Mohs ?|Diamant|Quartz|Topaze|Corindon
Welches ist das härteste Mineral der Mohs-Skala?|Diamant|Quarz|Topas|Korund

Chi formulò la teoria della relatività?
Who formulated the theory of relativity?|Albert Einstein|Isaac Newton|Galileo Galilei|Niels Bohr
Quem formulou a teoria da relatividade?|Albert Einstein|Isaac Newton|Galileu Galilei|Niels Bohr
Qui a formulé la théorie de la relativité ?|Albert Einstein|Isaac Newton|Galilée|Niels Bohr
Wer hat die Relativitätstheorie aufgestellt?|Albert Einstein|Isaac Newton|Galileo Galilei|Niels Bohr

Che cosa misura il barometro?
What does a barometer measure?|Air pressure|Temperature|Humidity|Wind speed
O que mede o barômetro?|A pressão atmosférica|A temperatura|A umidade|A velocidade do vento
Que mesure un baromètre ?|La pression atmosphérique|La température|L'humidité|La vitesse du vent
Was misst ein Barometer?|Den Luftdruck|Die Temperatur|Die Luftfeuchtigkeit|Die Windstärke

Quale vitamina produce la pelle con il sole?
Which vitamin does the skin make from sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin B12
Que vitamina a pele produz com o sol?|Vitamina D|Vitamina C|Vitamina A|Vitamina B12
Quelle vitamine la peau fabrique-t-elle au soleil ?|Vitamine D|Vitamine C|Vitamine A|Vitamine B12
Welches Vitamin bildet die Haut durch Sonne?|Vitamin D|Vitamin C|Vitamin A|Vitamin B12

In che anno Cristoforo Colombo arrivò in America?
In what year did Christopher Columbus reach America?|1492|1453|1519|1600
Em que ano Cristóvão Colombo chegou à América?|1492|1453|1519|1600
En quelle année Christophe Colomb est-il arrivé en Amérique ?|1492|1453|1519|1600
In welchem Jahr erreichte Kolumbus Amerika?|1492|1453|1519|1600

In che anno l'Italia è diventata una Repubblica?
In what year did Italy become a republic?|1946|1861|1948|1922
Em que ano a Itália se tornou uma república?|1946|1861|1948|1922
En quelle année l'Italie est-elle devenue une république ?|1946|1861|1948|1922
In welchem Jahr wurde Italien Republik?|1946|1861|1948|1922

In che anno fu proclamato il Regno d'Italia?
In what year was the Kingdom of Italy proclaimed?|1861|1848|1870|1915
Em que ano foi proclamado o Reino da Itália?|1861|1848|1870|1915
En quelle année le royaume d'Italie a-t-il été proclamé ?|1861|1848|1870|1915
In welchem Jahr wurde das Königreich Italien ausgerufen?|1861|1848|1870|1915

In che anno è caduto il muro di Berlino?
In what year did the Berlin Wall fall?|1989|1985|1991|1979
Em que ano caiu o Muro de Berlim?|1989|1985|1991|1979
En quelle année le mur de Berlin est-il tombé ?|1989|1985|1991|1979
In welchem Jahr fiel die Berliner Mauer?|1989|1985|1991|1979

In che anno l'uomo ha camminato per la prima volta sulla Luna?
In what year did people first walk on the Moon?|1969|1959|1972|1965
Em que ano o homem pisou na Lua pela primeira vez?|1969|1959|1972|1965
En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?|1969|1959|1972|1965
In welchem Jahr betrat erstmals ein Mensch den Mond?|1969|1959|1972|1965

In che anno è iniziata la Prima guerra mondiale?
In what year did the First World War begin?|1914|1912|1915|1918
Em que ano começou a Primeira Guerra Mundial?|1914|1912|1915|1918
En quelle année a commencé la Première Guerre mondiale ?|1914|1912|1915|1918
In welchem Jahr begann der Erste Weltkrieg?|1914|1912|1915|1918

In che anno è finita la Seconda guerra mondiale?
In what year did the Second World War end?|1945|1943|1944|1947
Em que ano terminou a Segunda Guerra Mundial?|1945|1943|1944|1947
En quelle année s'est terminée la Seconde Guerre mondiale ?|1945|1943|1944|1947
In welchem Jahr endete der Zweite Weltkrieg?|1945|1943|1944|1947

Chi fu il primo imperatore romano?
Who was the first Roman emperor?|Augustus|Julius Caesar|Nero|Tiberius
Quem foi o primeiro imperador romano?|Augusto|Júlio César|Nero|Tibério
Qui fut le premier empereur romain ?|Auguste|Jules César|Néron|Tibère
Wer war der erste römische Kaiser?|Augustus|Julius Cäsar|Nero|Tiberius

Chi guidò la spedizione dei Mille?
Who led the Expedition of the Thousand to unite Italy?|Giuseppe Garibaldi|Camillo Cavour|Giuseppe Mazzini|Victor Emmanuel II
Quem comandou a Expedição dos Mil na Itália?|Giuseppe Garibaldi|Camillo Cavour|Giuseppe Mazzini|Vítor Emanuel II
Qui mena l'expédition des Mille en Italie ?|Giuseppe Garibaldi|Camillo Cavour|Giuseppe Mazzini|Victor-Emmanuel II
Wer führte den „Zug der Tausend“ in Italien an?|Giuseppe Garibaldi|Camillo Cavour|Giuseppe Mazzini|Viktor Emanuel II.

Quale città fu sepolta dal Vesuvio nel 79 d.C.?
Which city was buried by Vesuvius in AD 79?|Pompeii|Paestum|Ostia|Syracuse
Que cidade foi soterrada pelo Vesúvio em 79 d.C.?|Pompeia|Paestum|Óstia|Siracusa
Quelle ville fut ensevelie par le Vésuve en 79 apr. J.-C. ?|Pompéi|Paestum|Ostie|Syracuse
Welche Stadt begrub der Vesuv im Jahr 79 n. Chr.?|Pompeji|Paestum|Ostia|Syrakus

Chi dipinse la volta della Cappella Sistina?
Who painted the ceiling of the Sistine Chapel?|Michelangelo|Raphael|Leonardo da Vinci|Botticelli
Quem pintou o teto da Capela Sistina?|Michelangelo|Rafael|Leonardo da Vinci|Botticelli
Qui a peint la voûte de la chapelle Sixtine ?|Michel-Ange|Raphaël|Léonard de Vinci|Botticelli
Wer bemalte die Decke der Sixtinischen Kapelle?|Michelangelo|Raffael|Leonardo da Vinci|Botticelli

Chi fu la regina d'Egitto legata a Marco Antonio?
Which queen of Egypt was linked to Mark Antony?|Cleopatra|Nefertiti|Hatshepsut|Dido
Que rainha do Egito se uniu a Marco Antônio?|Cleópatra|Nefertiti|Hatchepsut|Dido
Quelle reine d'Égypte fut liée à Marc Antoine ?|Cléopâtre|Néfertiti|Hatchepsout|Didon
Welche Königin Ägyptens war mit Marcus Antonius liiert?|Kleopatra|Nofretete|Hatschepsut|Dido

Chi ha dipinto la Gioconda?
Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Raphael|Caravaggio
Quem pintou a Mona Lisa?|Leonardo da Vinci|Michelangelo|Rafael|Caravaggio
Qui a peint la Joconde ?|Léonard de Vinci|Michel-Ange|Raphaël|Le Caravage
Wer hat die Mona Lisa gemalt?|Leonardo da Vinci|Michelangelo|Raffael|Caravaggio

Chi ha dipinto la Nascita di Venere?
Who painted The Birth of Venus?|Botticelli|Titian|Giotto|Raphael
Quem pintou O Nascimento de Vênus?|Botticelli|Ticiano|Giotto|Rafael
Qui a peint La Naissance de Vénus ?|Botticelli|Titien|Giotto|Raphaël
Wer hat „Die Geburt der Venus“ gemalt?|Botticelli|Tizian|Giotto|Raffael

Chi ha dipinto Guernica?
Who painted Guernica?|Picasso|Dalí|Miró|Goya
Quem pintou Guernica?|Picasso|Dalí|Miró|Goya
Qui a peint Guernica ?|Picasso|Dalí|Miró|Goya
Wer hat „Guernica“ gemalt?|Picasso|Dalí|Miró|Goya

Chi ha scritto la Divina Commedia?
Who wrote the Divine Comedy?|Dante Alighieri|Petrarch|Boccaccio|Ariosto
Quem escreveu a Divina Comédia?|Dante Alighieri|Francesco Petrarca|Giovanni Boccaccio|Ludovico Ariosto
Qui a écrit la Divine Comédie ?|Dante Alighieri|Pétrarque|Boccace|L'Arioste
Wer schrieb die „Göttliche Komödie“?|Dante Alighieri|Petrarca|Boccaccio|Ariost

Chi ha scritto I promessi sposi?
Who wrote the Italian novel The Betrothed?|Alessandro Manzoni|Giovanni Verga|Ugo Foscolo|Giacomo Leopardi
Quem escreveu o romance italiano Os Noivos?|Alessandro Manzoni|Giovanni Verga|Ugo Foscolo|Giacomo Leopardi
Qui a écrit le roman italien Les Fiancés ?|Alessandro Manzoni|Giovanni Verga|Ugo Foscolo|Giacomo Leopardi
Wer schrieb den italienischen Roman „Die Brautleute“?|Alessandro Manzoni|Giovanni Verga|Ugo Foscolo|Giacomo Leopardi

Chi ha scritto la poesia L'infinito?
Who wrote the Italian poem L'infinito?|Giacomo Leopardi|Giosuè Carducci|Giovanni Pascoli|Ugo Foscolo
Quem escreveu o poema italiano L'infinito?|Giacomo Leopardi|Giosuè Carducci|Giovanni Pascoli|Ugo Foscolo
Qui a écrit le poème italien L'infinito ?|Giacomo Leopardi|Giosuè Carducci|Giovanni Pascoli|Ugo Foscolo
Wer schrieb das italienische Gedicht „L'infinito“?|Giacomo Leopardi|Giosuè Carducci|Giovanni Pascoli|Ugo Foscolo

Chi ha scritto Pinocchio?
Who wrote Pinocchio?|Carlo Collodi|Edmondo De Amicis|Gianni Rodari|Italo Calvino
Quem escreveu Pinóquio?|Carlo Collodi|Edmondo De Amicis|Gianni Rodari|Italo Calvino
Qui a écrit Pinocchio ?|Carlo Collodi|Edmondo De Amicis|Gianni Rodari|Italo Calvino
Wer schrieb „Pinocchio“?|Carlo Collodi|Edmondo De Amicis|Gianni Rodari|Italo Calvino

Chi ha scritto Romeo e Giulietta?
Who wrote Romeo and Juliet?|William Shakespeare|Molière|Carlo Goldoni|Oscar Wilde
Quem escreveu Romeu e Julieta?|William Shakespeare|Molière|Carlo Goldoni|Oscar Wilde
Qui a écrit Roméo et Juliette ?|William Shakespeare|Molière|Carlo Goldoni|Oscar Wilde
Wer schrieb „Romeo und Julia“?|William Shakespeare|Molière|Carlo Goldoni|Oscar Wilde

Chi ha composto Le quattro stagioni?
Who composed The Four Seasons?|Antonio Vivaldi|Giuseppe Verdi|Mozart|Johann Sebastian Bach
Quem compôs As Quatro Estações?|Antonio Vivaldi|Giuseppe Verdi|Mozart|Johann Sebastian Bach
Qui a composé Les Quatre Saisons ?|Antonio Vivaldi|Giuseppe Verdi|Mozart|Jean-Sébastien Bach
Wer komponierte „Die vier Jahreszeiten“?|Antonio Vivaldi|Giuseppe Verdi|Mozart|Johann Sebastian Bach

Chi ha composto l'Aida?
Who composed Aida?|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini|Vincenzo Bellini
Quem compôs a ópera Aida?|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini|Vincenzo Bellini
Qui a composé Aïda ?|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini|Vincenzo Bellini
Wer komponierte „Aida“?|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini|Vincenzo Bellini

Chi ha composto la Turandot?
Who composed Turandot?|Giacomo Puccini|Giuseppe Verdi|Gaetano Donizetti|Pietro Mascagni
Quem compôs a ópera Turandot?|Giacomo Puccini|Giuseppe Verdi|Gaetano Donizetti|Pietro Mascagni
Qui a composé Turandot ?|Giacomo Puccini|Giuseppe Verdi|Gaetano Donizetti|Pietro Mascagni
Wer komponierte „Turandot“?|Giacomo Puccini|Giuseppe Verdi|Gaetano Donizetti|Pietro Mascagni

Quante corde ha di solito una chitarra classica?
How many strings does a classical guitar usually have?|6|4|5|7
Quantas cordas um violão clássico costuma ter?|6|4|5|7
Combien de cordes a en général une guitare classique ?|6|4|5|7
Wie viele Saiten hat eine klassische Gitarre meist?|6|4|5|7

Quante corde ha un violino?
How many strings does a violin have?|4|5|6|3
Quantas cordas tem um violino?|4|5|6|3
Combien de cordes a un violon ?|4|5|6|3
Wie viele Saiten hat eine Geige?|4|5|6|3

Quanti tasti ha un pianoforte moderno?
How many keys does a modern piano have?|88|76|92|100
Quantas teclas tem um piano moderno?|88|76|92|100
Combien de touches a un piano moderne ?|88|76|92|100
Wie viele Tasten hat ein modernes Klavier?|88|76|92|100

Quante sono le note della scala musicale, da do a si?
How many notes are there in the scale from do to ti?|7|6|8|12
Quantas são as notas da escala, de dó a si?|7|6|8|12
Combien de notes y a-t-il de do à si ?|7|6|8|12
Wie viele Stammtöne hat die Tonleiter von C bis H?|7|6|8|12

Di quale città è simbolo la statua della Sirenetta?
The Little Mermaid statue is a symbol of which city?|Copenhagen|Amsterdam|Stockholm|Hamburg
A estátua da Pequena Sereia é símbolo de qual cidade?|Copenhague|Amsterdã|Estocolmo|Hamburgo
La statue de la Petite Sirène est le symbole de quelle ville ?|Copenhague|Amsterdam|Stockholm|Hambourg
Die Statue der kleinen Meerjungfrau ist das Wahrzeichen welcher Stadt?|Kopenhagen|Amsterdam|Stockholm|Hamburg

Quanti giocatori schiera in campo una squadra di calcio?
How many players does a football team have on the pitch?|11|10|9|12
Quantos jogadores um time de futebol tem em campo?|11|10|9|12
Combien de joueurs une équipe de football aligne-t-elle ?|11|10|9|12
Wie viele Spieler hat eine Fußballmannschaft auf dem Platz?|11|10|9|12

Quanti giocatori schiera in campo una squadra di pallavolo?
How many players does a volleyball team have on court?|6|5|7|8
Quantos jogadores um time de vôlei tem em quadra?|6|5|7|8
Combien de joueurs une équipe de volley aligne-t-elle ?|6|5|7|8
Wie viele Spieler hat eine Volleyballmannschaft auf dem Feld?|6|5|7|8

Quanti giocatori schiera in campo una squadra di basket?
How many players does a basketball team have on court?|5|6|7|4
Quantos jogadores um time de basquete tem em quadra?|5|6|7|4
Combien de joueurs une équipe de basket aligne-t-elle ?|5|6|7|4
Wie viele Spieler hat eine Basketballmannschaft auf dem Feld?|5|6|7|4

Ogni quanti anni si tengono le Olimpiadi estive?
Every how many years are the Summer Olympics held?|4|2|3|5
De quantos em quantos anos há Jogos Olímpicos de verão?|4|2|3|5
Tous les combien d'années ont lieu les Jeux olympiques d'été ?|4|2|3|5
Alle wie viele Jahre finden Olympische Sommerspiele statt?|4|2|3|5

Quanti cerchi ci sono nella bandiera olimpica?
How many rings are there on the Olympic flag?|5|4|6|7
Quantos aros há na bandeira olímpica?|5|4|6|7
Combien d'anneaux y a-t-il sur le drapeau olympique ?|5|4|6|7
Wie viele Ringe hat die olympische Flagge?|5|4|6|7

Di che colore è la maglia del leader del Giro d'Italia?
What colour is the leader's jersey in the Giro d'Italia?|Pink|Yellow|Red|Green
De que cor é a camisa do líder do Giro d'Italia?|Rosa|Amarela|Vermelha|Verde
De quelle couleur est le maillot du leader du Tour d'Italie ?|Rose|Jaune|Rouge|Vert
Welche Farbe hat das Führungstrikot beim Giro d'Italia?|Rosa|Gelb|Rot|Grün

Di che colore è la maglia del leader del Tour de France?
What colour is the leader's jersey in the Tour de France?|Yellow|Pink|Green|White
De que cor é a camisa do líder do Tour de France?|Amarela|Rosa|Verde|Branca
De quelle couleur est le maillot du leader du Tour de France ?|Jaune|Rose|Vert|Blanc
Welche Farbe hat das Führungstrikot bei der Tour de France?|Gelb|Rosa|Grün|Weiß

In quale sport si usa il volano?
In which sport is a shuttlecock used?|Badminton|Squash|Cricket|Curling
Em que esporte se usa a peteca?|Badminton|Squash|Críquete|Curling
Dans quel sport utilise-t-on un volant ?|Badminton|Squash|Cricket|Curling
In welcher Sportart spielt man mit einem Federball?|Badminton|Squash|Cricket|Curling

Quanto è lunga la maratona, circa?
About how long is a marathon?|42 km|21 km|30 km|50 km
Qual é mais ou menos a distância de uma maratona?|42 km|21 km|30 km|50 km
Quelle est à peu près la longueur d'un marathon ?|42 km|21 km|30 km|50 km
Wie lang ist ein Marathon ungefähr?|42 km|21 km|30 km|50 km

In quale anno l'Italia ha vinto i Mondiali di calcio in Germania?
In what year did Italy win the World Cup in Germany?|2006|1998|2002|2010
Em que ano a Itália ganhou a Copa do Mundo na Alemanha?|2006|1998|2002|2010
En quelle année l'Italie a-t-elle gagné le Mondial en Allemagne ?|2006|1998|2002|2010
In welchem Jahr wurde Italien in Deutschland Fußballweltmeister?|2006|1998|2002|2010

Qual è l'ingrediente principale del guacamole?
What is the main ingredient of guacamole?|Avocado|Courgette|Peas|Cucumber
Qual é o principal ingrediente do guacamole?|Abacate|Abobrinha|Ervilha|Pepino
Quel est l'ingrédient principal du guacamole ?|Avocat|Courgette|Petits pois|Concombre
Was ist die Hauptzutat von Guacamole?|Avocado|Zucchini|Erbsen|Gurke

Da quale latte si fa la mozzarella di bufala?
Which milk is used for buffalo mozzarella?|Buffalo|Goat|Sheep|Donkey
Com que leite se faz a mozzarella de búfala?|De búfala|De cabra|De ovelha|De jumenta
Avec quel lait fait-on la mozzarella di bufala ?|De bufflonne|De chèvre|De brebis|D'ânesse
Aus welcher Milch wird Büffelmozzarella gemacht?|Büffelmilch|Ziegenmilch|Schafsmilch|Eselsmilch

Quale spezia dà il colore giallo al risotto alla milanese?
Which spice makes Milanese risotto yellow?|Saffron|Turmeric|Curry|Paprika
Que tempero deixa o risoto à milanesa amarelo?|Açafrão|Cúrcuma|Curry|Páprica
Quelle épice colore en jaune le risotto à la milanaise ?|Safran|Curcuma|Curry|Paprika
Welches Gewürz färbt das Risotto alla milanese gelb?|Safran|Kurkuma|Curry|Paprika

Qual è l'ingrediente base dell'hummus?
What is the basic ingredient of hummus?|Chickpeas|Lentils|Beans|Broad beans
Qual é o ingrediente básico do homus?|Grão-de-bico|Lentilha|Feijão|Fava
Quel est l'ingrédient de base du houmous ?|Pois chiches|Lentilles|Haricots|Fèves
Was ist die Grundzutat von Hummus?|Kichererbsen|Linsen|Bohnen|Ackerbohnen

Di quale città è tipico il pesto con il basilico?
Which city is basil pesto from?|Genoa|Naples|Bologna|Palermo
O pesto de manjericão é típico de qual cidade?|Gênova|Nápoles|Bolonha|Palermo
De quelle ville vient le pesto au basilic ?|Gênes|Naples|Bologne|Palerme
Aus welcher Stadt stammt das Basilikumpesto?|Genua|Neapel|Bologna|Palermo

Da quale pianta si ricava il cioccolato?
Which plant does chocolate come from?|Cocoa|Coffee|Carob|Vanilla
De que planta vem o chocolate?|Cacau|Café|Alfarrobeira|Baunilha
De quelle plante vient le chocolat ?|Cacaoyer|Caféier|Caroubier|Vanillier
Aus welcher Pflanze wird Schokolade gewonnen?|Kakao|Kaffee|Johannisbrot|Vanille

Con quale cereale si fa il sakè?
Which grain is sake made from?|Rice|Barley|Wheat|Maize
Com que cereal se faz o saquê?|Arroz|Cevada|Trigo|Milho
Avec quelle céréale fait-on le saké ?|Riz|Orge|Blé|Maïs
Aus welchem Getreide wird Sake gemacht?|Reis|Gerste|Weizen|Mais

Quanti minuti ci sono in un giorno?
How many minutes are there in a day?|1440|1240|1640|3600
Quantos minutos tem um dia?|1440|1240|1640|3600
Combien de minutes y a-t-il dans une journée ?|1440|1240|1640|3600
Wie viele Minuten hat ein Tag?|1440|1240|1640|3600

Quanti giorni ha un anno bisestile?
How many days does a leap year have?|366|364|365|367
Quantos dias tem um ano bissexto?|366|364|365|367
Combien de jours compte une année bissextile ?|366|364|365|367
Wie viele Tage hat ein Schaltjahr?|366|364|365|367

Quanti lati ha un esagono?
How many sides does a hexagon have?|6|5|7|8
Quantos lados tem um hexágono?|6|5|7|8
Combien de côtés a un hexagone ?|6|5|7|8
Wie viele Seiten hat ein Sechseck?|6|5|7|8

Quanti gradi misura un angolo retto?
How many degrees is a right angle?|90|45|180|360
Quantos graus tem um ângulo reto?|90|45|180|360
Combien de degrés mesure un angle droit ?|90|45|180|360
Wie viel Grad hat ein rechter Winkel?|90|45|180|360

Qual è il più piccolo numero primo?
What is the smallest prime number?|2|1|3|0
Qual é o menor número primo?|2|1|3|0
Quel est le plus petit nombre premier ?|2|1|3|0
Was ist die kleinste Primzahl?|2|1|3|0

Quanto fa 7 per 8?
What is 7 times 8?|56|54|48|64
Quanto é 7 vezes 8?|56|54|48|64
Combien font 7 fois 8 ?|56|54|48|64
Wie viel ist 7 mal 8?|56|54|48|64

Come si scrive 50 in numeri romani?
How do you write 50 in Roman numerals?|L|C|D|V
Como se escreve 50 em algarismos romanos?|L|C|D|V
Comment écrit-on 50 en chiffres romains ?|L|C|D|V
Wie schreibt man 50 in römischen Zahlen?|L|C|D|V

Qual è la somma degli angoli interni di un triangolo?
What do the inside angles of a triangle add up to?|180 degrees|90 degrees|270 degrees|360 degrees
Quanto é a soma dos ângulos internos de um triângulo?|180 graus|90 graus|270 graus|360 graus
Quelle est la somme des angles d'un triangle ?|180 degrés|90 degrés|270 degrés|360 degrés
Wie groß ist die Winkelsumme im Dreieck?|180 Grad|90 Grad|270 Grad|360 Grad

Come si chiama il cane di Topolino?
What is Mickey Mouse's dog called?|Pluto|Goofy|Donald|Pete
Como se chama o cachorro do Mickey?|Pluto|Pateta|Donald|Bafo de Onça
Comment s'appelle le chien de Mickey ?|Pluto|Dingo|Donald|Pat Hibulaire
Wie heißt der Hund von Micky Maus?|Pluto|Goofy|Donald|Kater Karlo

Di che cosa è fatto il naso di Pinocchio?
What is Pinocchio's nose made of?|Wood|Wax|Rubber|Papier-mâché
De que é feito o nariz do Pinóquio?|Madeira|Cera|Borracha|Papel machê
En quoi est fait le nez de Pinocchio ?|Bois|Cire|Caoutchouc|Papier mâché
Woraus ist Pinocchios Nase?|Holz|Wachs|Gummi|Pappmaché

Quanti sono i nani di Biancaneve?
How many dwarfs does Snow White have?|7|5|6|8
Quantos são os anões da Branca de Neve?|7|5|6|8
Combien de nains y a-t-il avec Blanche-Neige ?|7|5|6|8
Wie viele Zwerge hat Schneewittchen?|7|5|6|8

Chi diresse il film La dolce vita?
Who directed the film La dolce vita?|Federico Fellini|Vittorio De Sica|Luchino Visconti|Sergio Leone
Quem dirigiu o filme A Doce Vida?|Federico Fellini|Vittorio De Sica|Luchino Visconti|Sergio Leone
Qui a réalisé le film La dolce vita ?|Federico Fellini|Vittorio De Sica|Luchino Visconti|Sergio Leone
Wer führte bei „La dolce vita“ Regie?|Federico Fellini|Vittorio De Sica|Luchino Visconti|Sergio Leone

Quale attore e regista italiano vinse l'Oscar per La vita è bella?
Which Italian actor-director won an Oscar for Life is Beautiful?|Roberto Benigni|Massimo Troisi|Carlo Verdone|Nanni Moretti
Que ator e diretor italiano ganhou o Oscar por A Vida é Bela?|Roberto Benigni|Massimo Troisi|Carlo Verdone|Nanni Moretti
Quel acteur-réalisateur italien a eu l'Oscar pour La vie est belle ?|Roberto Benigni|Massimo Troisi|Carlo Verdone|Nanni Moretti
Welcher italienische Schauspieler und Regisseur bekam den Oscar für „Das Leben ist schön“?|Roberto Benigni|Massimo Troisi|Carlo Verdone|Nanni Moretti

Quale colore si ottiene mescolando i pigmenti blu e giallo?
Which colour do you get by mixing blue and yellow paint?|Green|Purple|Orange|Brown
Que cor se obtém misturando tinta azul e amarela?|Verde|Roxo|Laranja|Marrom
Quelle couleur obtient-on en mélangeant du bleu et du jaune ?|Vert|Violet|Orange|Marron
Welche Farbe entsteht aus blauer und gelber Farbe?|Grün|Violett|Orange|Braun
""")

QUESTIONS = tuple(tuple(map(Tr, row, *_OTHERS[row[0]])) for row in IT)
