"""Domande del Bugiardo in cinque lingue: la domanda italiana, poi «domanda|risposta» in en, pt, fr, de.
Si gioca in una lingua sola, quindi una voce può cambiare da una lingua all'altra (il 13 al posto del 17)."""
from minigames.data import blocks
from minigames.data.liar_it import QUESTIONS as IT
from msg import Tr

_OTHERS = blocks("""
Di che forma sono gli escrementi del vombato?
What shape is wombat poo?|cube-shaped
De que formato são as fezes do vombate?|em cubinhos
De quelle forme sont les crottes du wombat ?|en cubes
Welche Form hat Wombat-Kot?|würfelförmig

In Svizzera è vietato tenere da solo un animale socievole. Quale?
In Switzerland it's illegal to keep just one of this sociable animal. Which?|the guinea pig
Na Suíça é proibido ter só um deste animal sociável. Qual?|o porquinho-da-índia
En Suisse, interdit d'avoir un seul de cet animal sociable. Lequel ?|le cochon d'Inde
In der Schweiz darf man dieses gesellige Tier nicht einzeln halten. Welches?|das Meerschweinchen

Che cosa usavano gli antichi Romani per lavare le toghe?
What did the ancient Romans use to wash their togas?|urine
O que os romanos antigos usavam para lavar as togas?|urina
Avec quoi les Romains lavaient-ils leurs toges ?|de l'urine
Womit wuschen die alten Römer ihre Togen?|mit Urin

Quale di questi è botanicamente una bacca, anche se non sembra?
Which fruit is botanically a berry, though it doesn't look like one?|the banana
Que fruta é uma baga para a botânica, apesar de não parecer?|a banana
Quel fruit est une baie pour les botanistes, sans en avoir l'air ?|la banane
Welche Frucht ist botanisch eine Beere, obwohl sie nicht so aussieht?|die Banane

Quanti occhi ha un'ape?
How many eyes does a bee have?|five
Quantos olhos tem uma abelha?|cinco
Combien d'yeux a une abeille ?|cinq
Wie viele Augen hat eine Biene?|fünf

Di che colore è la pelle dell'orso polare sotto il pelo?
What colour is a polar bear's skin under its fur?|black
De que cor é a pele do urso-polar por baixo do pelo?|preta
De quelle couleur est la peau de l'ours polaire sous ses poils ?|noire
Welche Farbe hat die Haut des Eisbären unter dem Fell?|schwarz

Di che colore è il tramonto visto da Marte?
What colour is a sunset seen from Mars?|blue
De que cor é o pôr do sol visto de Marte?|azul
De quelle couleur est le coucher de soleil vu de Mars ?|bleu
Welche Farbe hat der Sonnenuntergang auf dem Mars?|blau

Le impronte digitali di quale animale sembrano quelle umane?
Which animal has fingerprints that look like human ones?|the koala
As digitais de qual animal parecem as humanas?|o coala
Quel animal a des empreintes digitales presque humaines ?|le koala
Welches Tier hat Fingerabdrücke wie ein Mensch?|der Koala

Di che cosa è fatto il corno del rinoceronte?
What is a rhino's horn made of?|the same stuff as fingernails
De que é feito o chifre do rinoceronte?|o mesmo que as unhas
De quoi est faite la corne du rhinocéros ?|comme nos ongles
Woraus besteht das Horn eines Nashorns?|wie Fingernägel

Di quanto può crescere d'estate la Torre Eiffel?
How much can the Eiffel Tower grow in summer?|about fifteen centimetres
Quanto a Torre Eiffel pode crescer no verão?|uns quinze centímetros
De combien la tour Eiffel peut-elle grandir en été ?|environ quinze centimètres
Um wie viel kann der Eiffelturm im Sommer wachsen?|etwa fünfzehn Zentimeter

Nel 1932 l'esercito australiano dichiarò guerra a quale animale?
In 1932 the Australian army went to war against which animal?|emus
Em 1932 o exército australiano entrou em guerra contra qual animal?|os emus
En 1932, l'armée australienne a fait la guerre à quel animal ?|les émeus
Gegen welches Tier zog Australiens Armee 1932 in den Krieg?|Emus

Qual è l'animale nazionale della Scozia?
What is Scotland's national animal?|the unicorn
Qual é o animal nacional da Escócia?|o unicórnio
Quel est l'animal national de l'Écosse ?|la licorne
Was ist das Nationaltier Schottlands?|das Einhorn

Di che colore erano molte carote prima di diventare arancioni?
What colour were many carrots before they turned orange?|purple
De que cor eram muitas cenouras antes de serem laranja?|roxas
De quelle couleur étaient beaucoup de carottes avant l'orange ?|violettes
Welche Farbe hatten viele Karotten, bevor sie orange wurden?|violett

Su Venere un giorno dura più di che cosa?
On Venus, a day lasts longer than what?|a year on Venus
Em Vênus, um dia dura mais do que o quê?|um ano de Vênus
Sur Vénus, un jour dure plus longtemps que quoi ?|une année sur Vénus
Auf der Venus dauert ein Tag länger als was?|ein Venusjahr

Quale animale può far ricrescere zampe, cuore e pezzi di cervello?
Which animal can regrow legs, heart and parts of its brain?|the axolotl
Que animal consegue regenerar patas, coração e partes do cérebro?|o axolote
Quel animal peut refaire pattes, cœur et morceaux de cerveau ?|l'axolotl
Welches Tier kann Beine, Herz und Teile des Gehirns nachwachsen lassen?|der Axolotl

Da che cosa deriva la parola «salario»?
Where does the word “salary” come from?|from salt
De onde vem a palavra “salário”?|do sal
D'où vient le mot « salaire » ?|du sel
Woher kommt das Wort „Salär“ für den Lohn?|vom Salz

Il saluto «ciao» nasce da un'espressione veneziana. Che cosa voleva dire?
The greeting “ciao” comes from a Venetian phrase. What did it mean?|I am your slave
O “tchau” vem de uma expressão veneziana. O que ela queria dizer?|sou seu escravo
« Ciao » vient d'une expression vénitienne. Que voulait-elle dire ?|je suis votre esclave
Der Gruß „Ciao“ stammt aus Venedig. Was bedeutete er ursprünglich?|ich bin Ihr Sklave

Qual è stato il primo oggetto venduto su eBay?
What was the first item ever sold on eBay?|a broken laser pointer
Qual foi o primeiro objeto vendido no eBay?|um apontador laser quebrado
Quel fut le premier objet vendu sur eBay ?|un pointeur laser cassé
Was wurde als Erstes auf eBay verkauft?|ein kaputter Laserpointer

Che cosa inquadrava la prima webcam della storia?
What was the very first webcam pointed at?|a coffee pot
O que a primeira webcam da história filmava?|uma cafeteira
Que filmait la toute première webcam ?|une cafetière
Was filmte die allererste Webcam?|eine Kaffeemaschine

Il pluriball fu inventato per essere usato come…
Bubble wrap was invented to be used as…|wallpaper
O plástico-bolha foi inventado para ser usado como…|papel de parede
Le papier bulle a été inventé pour servir de…|papier peint
Luftpolsterfolie wurde erfunden als…|Tapete

Il Didò (Play-Doh) era nato come…
Play-Doh started out as…|a wallpaper cleaner
A massinha Play-Doh nasceu como…|limpador de papel de parede
La pâte Play-Doh était au départ…|un nettoyant pour papier peint
Play-Doh-Knete war ursprünglich ein…|Tapetenreiniger

Che mestiere faceva l'inventore della Coca-Cola?
What was the job of the man who invented Coca-Cola?|pharmacist
Qual era a profissão do inventor da Coca-Cola?|farmacêutico
Quel était le métier de l'inventeur du Coca-Cola ?|pharmacien
Welchen Beruf hatte der Erfinder der Coca-Cola?|Apotheker

Quale organo manca del tutto a una stella marina?
Which organ does a starfish completely lack?|a brain
Que órgão a estrela-do-mar não tem?|o cérebro
Quel organe manque totalement à l'étoile de mer ?|le cerveau
Welches Organ fehlt einem Seestern völlig?|das Gehirn

Qual è l'unico uccello capace di volare all'indietro?
What is the only bird that can fly backwards?|the hummingbird
Qual é a única ave que voa para trás?|o beija-flor
Quel est le seul oiseau capable de voler à reculons ?|le colibri
Welcher Vogel kann als einziger rückwärts fliegen?|der Kolibri

Quale sapore i gatti non riescono a sentire?
Which taste can cats not detect?|sweet
Que sabor os gatos não sentem?|o doce
Quelle saveur les chats ne sentent-ils pas ?|le sucré
Welchen Geschmack können Katzen nicht wahrnehmen?|süß

Come fanno i delfini a dormire senza affogare?
How do dolphins sleep without drowning?|half the brain at a time
Como os golfinhos dormem sem se afogar?|metade do cérebro por vez
Comment les dauphins dorment-ils sans se noyer ?|une moitié du cerveau à la fois
Wie schlafen Delfine, ohne zu ertrinken?|mit einer Gehirnhälfte

Qual è l'unico continente senza formiche?
Which is the only continent without ants?|Antarctica
Qual é o único continente sem formigas?|a Antártida
Quel est le seul continent sans fourmis ?|l'Antarctique
Auf welchem Kontinent gibt es keine Ameisen?|die Antarktis

Quale Paese ha più piramidi dell'Egitto?
Which country has more pyramids than Egypt?|Sudan
Que país tem mais pirâmides que o Egito?|o Sudão
Quel pays a plus de pyramides que l'Égypte ?|le Soudan
Welches Land hat mehr Pyramiden als Ägypten?|der Sudan

Qual è l'unico Paese con la bandiera non rettangolare né quadrata?
Which is the only country whose flag isn't a rectangle or square?|Nepal
Qual é o único país com bandeira nem retangular nem quadrada?|o Nepal
Quel est le seul pays au drapeau ni rectangulaire ni carré ?|le Népal
Welches Land hat als einziges keine rechteckige Flagge?|Nepal

Prima della gomma, con che cosa si cancellava la matita?
Before rubber, what was used to erase pencil?|bread crumbs
Antes da borracha, com o que se apagava o lápis?|miolo de pão
Avant la gomme, avec quoi effaçait-on le crayon ?|de la mie de pain
Womit radierte man Bleistift vor dem Radiergummi aus?|mit Brotkrumen

Di che colore è il sangue del polpo?
What colour is octopus blood?|blue
De que cor é o sangue do polvo?|azul
De quelle couleur est le sang de la pieuvre ?|bleu
Welche Farbe hat das Blut eines Kraken?|blau

Quanti cuori ha un polpo?
How many hearts does an octopus have?|three
Quantos corações tem um polvo?|três
Combien de cœurs a une pieuvre ?|trois
Wie viele Herzen hat ein Krake?|drei

Che cosa colora di rosa i fenicotteri?
What makes flamingos pink?|what they eat
O que deixa os flamingos cor-de-rosa?|o que eles comem
Qu'est-ce qui rend les flamants roses ?|ce qu'ils mangent
Was färbt Flamingos rosa?|ihr Futter

Il wasabi di molti ristoranti in realtà è…
The wasabi in many restaurants is really…|horseradish dyed green
O wasabi de muitos restaurantes na verdade é…|raiz-forte tingida de verde
Le wasabi de beaucoup de restaurants est en réalité…|du raifort coloré en vert
Das Wasabi in vielen Restaurants ist in Wahrheit…|gefärbter Meerrettich

Le arachidi non sono noci. Che cosa sono?
Peanuts aren't nuts. What are they?|legumes
Amendoim não é noz. O que ele é?|uma leguminosa
La cacahuète n'est pas une noix. Qu'est-ce que c'est ?|une légumineuse
Erdnüsse sind keine Nüsse. Was sind sie?|Hülsenfrüchte

Quanto durò circa la guerra più breve della storia?
About how long did the shortest war in history last?|less than an hour
Quanto durou mais ou menos a guerra mais curta da história?|menos de uma hora
Combien de temps a duré la guerre la plus courte de l'histoire ?|moins d'une heure
Wie lange dauerte der kürzeste Krieg der Geschichte?|weniger als eine Stunde

Dove volle essere sepolta una parte delle ceneri dell'inventore del tubo delle Pringles?
Where did the man who designed the Pringles tube want some of his ashes buried?|in a Pringles tube
Onde o inventor do tubo de Pringles quis que parte das cinzas fosse enterrada?|num tubo de Pringles
Où l'inventeur du tube Pringles voulait-il qu'on enterre une partie de ses cendres ?|dans un tube de Pringles
Wo wollte der Erfinder der Pringles-Dose einen Teil seiner Asche begraben haben?|in einer Pringles-Dose

Come si chiama la paura del numero 17?
What is the fear of the number 13 called?|triskaidekaphobia
Como se chama o medo do número 13?|triscaidecafobia
Comment s'appelle la peur du nombre 13 ?|triskaïdékaphobie
Wie heißt die Angst vor der Zahl 13?|Triskaidekaphobie

Quante punte ha la corona della Statua della Libertà?
How many spikes are on the Statue of Liberty's crown?|seven
Quantas pontas tem a coroa da Estátua da Liberdade?|sete
Combien de pointes a la couronne de la statue de la Liberté ?|sept
Wie viele Zacken hat die Krone der Freiheitsstatue?|sieben

L'ippopotamo si protegge dal sole grazie a…
A hippo protects itself from the sun thanks to…|a reddish sweat
O hipopótamo se protege do sol graças a…|um suor avermelhado
L'hippopotame se protège du soleil grâce à…|une sueur rougeâtre
Das Nilpferd schützt sich vor der Sonne durch…|rötlichen Schweiß

Cleopatra visse più vicina alle piramidi di Giza o a che cosa?
Cleopatra lived closer in time to what than to the building of the Giza pyramids?|the Moon landing
Cleópatra viveu mais perto no tempo do quê do que das pirâmides de Gizé?|da chegada à Lua
Cléopâtre est plus proche dans le temps de quoi que des pyramides de Gizeh ?|du premier pas sur la Lune
Kleopatra lebte zeitlich näher an welchem Ereignis als am Bau der Pyramiden?|an der Mondlandung

Il gioco da cui nacque il Monopoli voleva dimostrare che…
The game that led to Monopoly was meant to show that…|monopolies are unfair
O jogo que deu origem ao Banco Imobiliário queria mostrar que…|monopólios são injustos
Le jeu à l'origine du Monopoly voulait montrer que…|les monopoles sont injustes
Der Vorläufer von Monopoly sollte zeigen, dass…|Monopole ungerecht sind

Che forma hanno le pupille delle capre?
What shape are a goat's pupils?|rectangular
Que formato têm as pupilas das cabras?|retangular
Quelle forme ont les pupilles des chèvres ?|rectangulaire
Welche Form haben die Pupillen von Ziegen?|rechteckig

Di che colore è la lingua della giraffa?
What colour is a giraffe's tongue?|dark purple
De que cor é a língua da girafa?|roxo-escura
De quelle couleur est la langue de la girafe ?|violet foncé
Welche Farbe hat die Zunge der Giraffe?|dunkelviolett

Che cosa fanno le lontre mentre dormono per non separarsi?
What do otters do while sleeping so they don't drift apart?|they hold paws
O que as lontras fazem dormindo para não se separarem?|ficam de mãos dadas
Que font les loutres en dormant pour ne pas se séparer ?|elles se tiennent la patte
Was tun Otter im Schlaf, um sich nicht zu verlieren?|sie halten Pfötchen
""")

QUESTIONS = tuple(tuple(map(Tr, pair, *_OTHERS[pair[0]])) for pair in IT)
