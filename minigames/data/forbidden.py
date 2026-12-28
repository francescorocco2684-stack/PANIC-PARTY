"""Carte di «Parola proibita» in cinque lingue: italiano|en|pt|fr|de, ognuna «parola:le quattro da non dire»."""
from minigames.data import lines
from minigames.data.forbidden_it import CARDS as IT
from msg import Tr

_OTHERS = lines("""
spiaggia|beach:sea,sand,umbrella,summer|praia:mar,areia,guarda-sol,verão|plage:mer,sable,parasol,été|Strand:Meer,Sand,Sonnenschirm,Sommer
frigorifero|fridge:cold,food,kitchen,ice|geladeira:frio,comida,cozinha,gelo|frigo:froid,nourriture,cuisine,glace|Kühlschrank:kalt,Essen,Küche,Eis
compleanno|birthday:cake,candles,present,wishes|aniversário:bolo,velas,presente,parabéns|anniversaire:gâteau,bougies,cadeau,fête|Geburtstag:Torte,Kerzen,Geschenk,Feier
dentista|dentist:teeth,drill,cavity,surgery|dentista:dentes,broca,cárie,consultório|dentiste:dents,roulette,carie,cabinet|Zahnarzt:Zähne,Bohrer,Karies,Praxis
bicicletta|bicycle:pedals,wheels,handlebars,chain|bicicleta:pedais,rodas,guidão,corrente|vélo:pédales,roues,guidon,chaîne|Fahrrad:Pedale,Räder,Lenker,Kette
pinguino|penguin:ice,bird,pole,white|pinguim:gelo,ave,polo,branco|manchot:glace,oiseau,pôle,blanc|Pinguin:Eis,Vogel,Südpol,weiß
semaforo|traffic light:red,green,road,crossing|semáforo:vermelho,verde,rua,cruzamento|feu tricolore:rouge,vert,route,carrefour|Ampel:rot,grün,Straße,Kreuzung
ombrello|umbrella:rain,wet,open,water|guarda-chuva:chuva,molhar,abrir,água|parapluie:pluie,mouillé,ouvrir,eau|Regenschirm:Regen,nass,aufspannen,Wasser
biblioteca|library:books,read,quiet,borrow|biblioteca:livros,ler,silêncio,empréstimo|bibliothèque:livres,lire,silence,emprunter|Bibliothek:Bücher,lesen,leise,ausleihen
vulcano|volcano:lava,mountain,eruption,fire|vulcão:lava,montanha,erupção,fogo|volcan:lave,montagne,éruption,feu|Vulkan:Lava,Berg,Ausbruch,Feuer
cuscino|pillow:bed,head,sleep,soft|travesseiro:cama,cabeça,dormir,macio|oreiller:lit,tête,dormir,moelleux|Kissen:Bett,Kopf,schlafen,weich
palloncino|balloon:air,blow,party,helium|balão:ar,encher,festa,hélio|ballon:air,gonfler,fête,hélium|Luftballon:Luft,aufblasen,Party,Helium
pizza|pizza:tomato,mozzarella,oven,Naples|pizza:tomate,mussarela,forno,Nápoles|pizza:tomate,mozzarella,four,Naples|Pizza:Tomate,Mozzarella,Ofen,Neapel
gelato|ice cream:cone,cold,flavour,summer|sorvete:casquinha,gelado,sabor,verão|glace:cornet,froid,parfum,été|Eis:Waffel,kalt,Sorte,Sommer
chitarra|guitar:strings,play,music,pick|violão:cordas,tocar,música,palheta|guitare:cordes,jouer,musique,médiator|Gitarre:Saiten,spielen,Musik,Plektrum
calcio|football:ball,goal,team,score|futebol:bola,gol,time,trave|football:ballon,but,équipe,terrain|Fußball:Ball,Tor,Mannschaft,Stadion
treno|train:tracks,station,carriage,journey|trem:trilhos,estação,vagão,viagem|train:rails,gare,wagon,voyage|Zug:Gleise,Bahnhof,Waggon,Reise
aereo|airplane:fly,wings,pilot,sky|avião:voar,asas,piloto,céu|avion:voler,ailes,pilote,ciel|Flugzeug:fliegen,Flügel,Pilot,Himmel
ospedale|hospital:doctor,sick,bed,nurse|hospital:médico,doente,leito,enfermeira|hôpital:médecin,malade,lit,infirmière|Krankenhaus:Arzt,krank,Bett,Pflege
scuola|school:teacher,class,study,desk|escola:professora,turma,estudar,carteira|école:maître,classe,étudier,bureau|Schule:Lehrer,Klasse,lernen,Bank
televisione|television:screen,remote,channel,watch|televisão:tela,controle,canal,assistir|télévision:écran,télécommande,chaîne,regarder|Fernseher:Bildschirm,Fernbedienung,Sender,gucken
telefono|phone:call,mobile,talk,number|telefone:ligar,celular,falar,número|téléphone:appeler,portable,parler,numéro|Telefon:anrufen,Handy,reden,Nummer
natale|Christmas:tree,presents,December,Santa|Natal:árvore,presentes,dezembro,Noel|Noël:sapin,cadeaux,décembre,père|Weihnachten:Baum,Geschenke,Dezember,Christkind
neve|snow:white,cold,winter,ski|neve:branca,frio,inverno,esquiar|neige:blanche,froid,hiver,ski|Schnee:weiß,kalt,Winter,Ski
sole|sun:hot,day,yellow,sky|sol:calor,dia,amarelo,céu|soleil:chaud,jour,jaune,ciel|Sonne:heiß,Tag,gelb,Himmel
luna|moon:night,sky,full,astronaut|lua:noite,céu,cheia,astronauta|lune:nuit,ciel,pleine,astronaute|Mond:Nacht,Himmel,rund,Astronaut
gatto|cat:meow,feline,whiskers,mouse|gato:miar,felino,bigodes,rato|chat:miauler,félin,moustaches,souris|Katze:miauen,Kater,Schnurrhaare,Maus
cane|dog:bark,lead,bone,kennel|cachorro:latir,coleira,osso,casinha|chien:aboyer,laisse,os,niche|Hund:bellen,Leine,Knochen,Hütte
elefante|elephant:trunk,big,grey,tusks|elefante:tromba,grande,cinza,presas|éléphant:trompe,gros,gris,défenses|Elefant:Rüssel,groß,grau,Stoßzähne
giraffa|giraffe:neck,tall,spots,Africa|girafa:pescoço,alta,manchas,África|girafe:cou,grande,taches,Afrique|Giraffe:Hals,groß,Flecken,Afrika
ape|bee:honey,sting,hive,flowers|abelha:mel,picar,colmeia,flores|abeille:miel,piquer,ruche,fleurs|Biene:Honig,stechen,Stock,Blumen
ragno|spider:web,legs,insect,scary|aranha:teia,patas,inseto,medo|araignée:toile,pattes,insecte,peur|Spinne:Netz,Beine,Insekt,Angst
squalo|shark:fin,sea,teeth,fish|tubarão:barbatana,mar,dentes,peixe|requin:aileron,mer,dents,poisson|Hai:Flosse,Meer,Zähne,Fisch
cavallo|horse:saddle,jockey,gallop,mane|cavalo:sela,jóquei,galope,crina|cheval:selle,jockey,galop,crinière|Pferd:Sattel,reiten,Galopp,Mähne
mucca|cow:milk,farm,moo,barn|vaca:leite,fazenda,mugir,curral|vache:lait,ferme,meugler,étable|Kuh:Milch,Bauernhof,muhen,Stall
farfalla|butterfly:wings,caterpillar,colours,fly|borboleta:asas,lagarta,cores,voar|papillon:ailes,chenille,couleurs,voler|Schmetterling:Flügel,Raupe,bunt,fliegen
rana|frog:jump,pond,green,tadpole|sapo:pular,lagoa,verde,girino|grenouille:sauter,mare,verte,têtard|Frosch:hüpfen,Teich,grün,Kaulquappe
banana|banana:yellow,monkey,peel,fruit|banana:amarela,macaco,casca,fruta|banane:jaune,singe,peau,fruit|Banane:gelb,Affe,Schale,Obst
fragola|strawberry:red,fruit,cream,seeds|morango:vermelho,fruta,chantilly,sementes|fraise:rouge,fruit,chantilly,graines|Erdbeere:rot,Frucht,Sahne,Kerne
limone|lemon:yellow,sour,juice,citrus|limão:verde,azedo,suco,cítrico|citron:jaune,acide,jus,agrume|Zitrone:gelb,sauer,Saft,Frucht
cipolla|onion:cry,chop,fry,layers|cebola:chorar,cortar,refogar,camadas|oignon:pleurer,couper,frire,couches|Zwiebel:weinen,schneiden,braten,Schichten
pane|bread:oven,flour,baker,crumb|pão:forno,farinha,padeiro,miolo|pain:four,farine,boulanger,mie|Brot:Ofen,Mehl,Bäcker,Kruste
formaggio|cheese:milk,holes,mouse,grated|queijo:leite,buracos,rato,ralado|fromage:lait,trous,souris,râpé|Käse:Milch,Löcher,Maus,gerieben
cioccolato|chocolate:cocoa,sweet,dark,bar|chocolate:cacau,doce,amargo,barra|chocolat:cacao,sucré,noir,tablette|Schokolade:Kakao,süß,dunkel,Tafel
caffè|coffee:cup,morning,espresso,wake|café:xícara,manhã,coador,acordar|café:tasse,matin,expresso,réveil|Kaffee:Tasse,Morgen,Bohne,wach
spaghetti|spaghetti:pasta,fork,sauce,long|espaguete:macarrão,garfo,molho,comprido|spaghettis:pâtes,fourchette,sauce,longs|Spaghetti:Nudeln,Gabel,Soße,lang
uovo|egg:hen,shell,omelette,yolk|ovo:galinha,casca,omelete,gema|œuf:poule,coquille,omelette,jaune|Ei:Huhn,Schale,Omelett,Dotter
torta|cake:sweet,oven,slice,party|bolo:doce,forno,fatia,festa|gâteau:sucré,four,part,fête|Kuchen:süß,Ofen,Stück,Fest
martello|hammer:nail,hit,tool,carpenter|martelo:prego,bater,ferramenta,marceneiro|marteau:clou,taper,outil,menuisier|Hammer:Nagel,schlagen,Werkzeug,Schreiner
forbici|scissors:cut,paper,blades,hairdresser|tesoura:cortar,papel,lâminas,cabeleireiro|ciseaux:couper,papier,lames,coiffeur|Schere:schneiden,Papier,Klingen,Friseur
chiave|key:door,lock,open,bunch|chave:porta,fechadura,abrir,molho|clé:porte,serrure,ouvrir,trousseau|Schlüssel:Tür,Schloss,öffnen,Bund
orologio|watch:hour,time,wrist,hands|relógio:hora,tempo,pulso,ponteiros|montre:heure,temps,poignet,aiguilles|Uhr:Stunde,Zeit,Handgelenk,Zeiger
occhiali|glasses:see,lenses,nose,sight|óculos:ver,lentes,nariz,vista|lunettes:voir,verres,nez,vue|Brille:sehen,Gläser,Nase,Augen
scarpe|shoes:feet,laces,walk,sole|sapatos:pés,cadarço,andar,sola|chaussures:pieds,lacets,marcher,semelle|Schuhe:Füße,Schnürsenkel,laufen,Sohle
cappello|hat:head,sun,wear,brim|chapéu:cabeça,sol,usar,aba|chapeau:tête,soleil,porter,visière|Hut:Kopf,Sonne,tragen,Mütze
guanti|gloves:hands,fingers,cold,wool|luvas:mãos,dedos,frio,lã|gants:mains,doigts,froid,laine|Handschuhe:Hände,Finger,kalt,Wolle
zaino|backpack:shoulders,school,bag,books|mochila:costas,escola,bolsa,livros|sac à dos:épaules,école,porter,livres|Rucksack:Schultern,Schule,Tasche,Bücher
valigia|suitcase:trip,clothes,leave,airport|mala:viagem,roupas,partir,aeroporto|valise:voyage,vêtements,partir,aéroport|Koffer:Reise,Kleidung,packen,Flughafen
letto|bed:sleep,mattress,night,sheets|cama:dormir,colchão,quarto,lençol|lit:dormir,matelas,chambre,draps|Bett:schlafen,Matratze,Schlafzimmer,Laken
sedia|chair:sit,legs,table,back|cadeira:sentar,pernas,mesa,encosto|chaise:asseoir,pieds,table,dossier|Stuhl:sitzen,Beine,Tisch,Lehne
specchio|mirror:reflection,look,glass,bathroom|espelho:reflexo,olhar,vidro,banheiro|miroir:reflet,regarder,verre,salle de bain|Spiegel:Reflexion,ansehen,Glas,Bad
finestra|window:glass,house,open,curtains|janela:vidro,casa,abrir,cortina|fenêtre:vitre,maison,ouvrir,rideaux|Fenster:Glas,Haus,öffnen,Vorhang
scala|ladder:steps,climb,floors,rungs|escada:degraus,subir,andares,corrimão|échelle:barreaux,monter,grimper,échafaudage|Leiter:Sprossen,steigen,klettern,hoch
ascensore|lift:floors,up,button,building|elevador:andares,subir,botão,prédio|ascenseur:étages,monter,bouton,immeuble|Aufzug:Stockwerk,fahren,Knopf,Gebäude
ponte|bridge:river,cross,road,arch|ponte:rio,atravessar,estrada,arco|pont:rivière,traverser,route,arche|Brücke:Fluss,überqueren,Straße,Bogen
castello|castle:king,tower,princess,walls|castelo:rei,torre,princesa,muralha|château:roi,tour,princesse,remparts|Schloss:König,Turm,Prinzessin,Mauern
chiesa|church:mass,bell tower,priest,pray|igreja:missa,sino,padre,rezar|église:messe,clocher,prêtre,prier|Kirche:Messe,Turm,Pfarrer,beten
museo|museum:paintings,art,visit,exhibition|museu:quadros,obras,visitar,exposição|musée:tableaux,œuvres,visiter,exposition|Museum:Bilder,Kunst,besuchen,Ausstellung
cinema|cinema:film,screen,popcorn,seats|cinema:filme,tela,pipoca,sala|cinéma:film,écran,pop-corn,salle|Kino:Film,Leinwand,Popcorn,Saal
teatro|theatre:stage,actors,curtain,play|teatro:palco,atores,cortina,peça|théâtre:scène,acteurs,rideau,spectacle|Theater:Bühne,Schauspieler,Vorhang,Stück
circo|circus:clown,tent,acrobat,lion|circo:palhaço,lona,acrobata,leão|cirque:clown,chapiteau,acrobate,lion|Zirkus:Clown,Zelt,Akrobat,Löwe
parco|park:trees,games,bench,green|parque:árvores,brinquedos,banco,verde|parc:arbres,jeux,banc,vert|Park:Bäume,Spielplatz,Bank,grün
piscina|swimming pool:swim,water,dive,chlorine|piscina:nadar,água,mergulho,cloro|piscine:nager,eau,plongeon,chlore|Schwimmbad:schwimmen,Wasser,springen,Chlor
montagna|mountain:high,peak,snow,climb|montanha:alta,cume,neve,escalar|montagne:haute,sommet,neige,escalader|Berg:hoch,Gipfel,Schnee,wandern
deserto|desert:sand,hot,camel,dunes|deserto:areia,calor,camelo,dunas|désert:sable,chaud,chameau,dunes|Wüste:Sand,heiß,Kamel,Dünen
isola|island:sea,water,surrounded,castaway|ilha:mar,água,cercada,náufrago|île:mer,eau,entourée,naufragé|Insel:Meer,Wasser,umgeben,Palme
fiume|river:water,flow,bridge,fish|rio:água,correr,ponte,peixes|rivière:eau,couler,pont,poissons|Fluss:Wasser,fließen,Brücke,Fische
arcobaleno|rainbow:colours,rain,sun,seven|arco-íris:cores,chuva,sol,sete|arc-en-ciel:couleurs,pluie,soleil,sept|Regenbogen:Farben,Regen,Sonne,sieben
fulmine|lightning:thunder,storm,flash,sky|raio:trovão,tempestade,luz,céu|éclair:tonnerre,orage,lumière,ciel|Blitz:Donner,Gewitter,Licht,Himmel
nuvola|cloud:sky,rain,white,fluffy|nuvem:céu,chuva,branca,fofa|nuage:ciel,pluie,blanc,coton|Wolke:Himmel,Regen,weiß,weich
stella|star:sky,night,shine,shooting|estrela:céu,noite,brilha,cadente|étoile:ciel,nuit,briller,filante|Stern:Himmel,Nacht,leuchten,Schnuppe
razzo|rocket:space,launch,astronaut,moon|foguete:espaço,lançamento,astronauta,lua|fusée:espace,lancement,astronaute,lune|Rakete:Weltraum,Start,Astronaut,Mond
nave|ship:sea,captain,port,float|navio:mar,capitão,porto,flutuar|navire:mer,capitaine,port,flotter|Schiff:Meer,Kapitän,Hafen,schwimmen
sottomarino|submarine:water,underwater,periscope,deep|submarino:água,submerso,periscópio,profundidade|sous-marin:eau,plonger,périscope,profondeur|U-Boot:Wasser,tauchen,Periskop,tief
elicottero|helicopter:propeller,fly,blades,land|helicóptero:hélice,voar,piloto,pousar|hélicoptère:hélice,voler,pales,atterrir|Hubschrauber:Rotor,fliegen,Pilot,landen
ambulanza|ambulance:siren,hospital,emergency,rescue|ambulância:sirene,hospital,urgência,socorro|ambulance:sirène,hôpital,urgence,secours|Krankenwagen:Sirene,Klinik,Notfall,Rettung
pompiere|firefighter:fire,blaze,engine,extinguish|bombeiro:fogo,incêndio,caminhão,apagar|pompier:feu,incendie,camion,éteindre|Feuerwehrmann:Feuer,Brand,Wagen,löschen
cuoco|chef:kitchen,restaurant,hat,dishes|cozinheiro:cozinha,restaurante,chapéu,pratos|cuisinier:cuisine,restaurant,toque,plats|Koch:Küche,Restaurant,Mütze,Gerichte
contadino|farmer:field,tractor,grow,farm|agricultor:campo,trator,plantar,fazenda|fermier:champ,tracteur,cultiver,ferme|Bauer:Feld,Traktor,anbauen,Hof
pirata|pirate:ship,treasure,eyepatch,parrot|pirata:navio,tesouro,tapa-olho,papagaio|pirate:bateau,trésor,bandeau,perroquet|Pirat:Schiff,Schatz,Augenklappe,Papagei
mago|magician:wand,magic,rabbit,trick|mágico:varinha,magia,coelho,truque|magicien:baguette,magie,lapin,tour|Zauberer:Stab,Magie,Hase,Trick
strega|witch:broom,potion,spell,black|bruxa:vassoura,poção,feitiço,preta|sorcière:balai,potion,sort,noire|Hexe:Besen,Trank,zaubern,schwarz
fantasma|ghost:sheet,scary,spirit,castle|fantasma:lençol,medo,espírito,castelo|fantôme:drap,peur,esprit,château|Gespenst:Laken,Angst,Geist,Schloss
drago|dragon:fire,wings,knight,fairy tale|dragão:fogo,asas,cavaleiro,fábula|dragon:feu,ailes,chevalier,conte|Drache:Feuer,Flügel,Ritter,Märchen
sirena|mermaid:tail,sea,fish,sing|sereia:cauda,mar,peixe,cantar|sirène:queue,mer,poisson,chanter|Meerjungfrau:Flosse,Meer,Fisch,singen
robot|robot:machine,metal,android,science fiction|robô:máquina,metal,androide,ficção|robot:machine,métal,androïde,science-fiction|Roboter:Maschine,Metall,Android,Zukunft
matrimonio|wedding:bride,ring,church,confetti|casamento:noivos,aliança,igreja,arroz|mariage:mariés,alliance,église,dragées|Hochzeit:Braut,Ring,Kirche,Torte
vacanza|holiday:break,trip,summer,rest|férias:folga,viagem,verão,descanso|vacances:congé,voyage,été,repos|Urlaub:frei,Reise,Sommer,Erholung
sciarpa|scarf:neck,wool,winter,cold|cachecol:pescoço,lã,inverno,frio|écharpe:cou,laine,hiver,froid|Schal:Hals,Wolle,Winter,kalt
termometro|thermometer:fever,temperature,degrees,mercury|termômetro:febre,temperatura,graus,mercúrio|thermomètre:fièvre,température,degrés,mercure|Thermometer:Fieber,Temperatur,Grad,Quecksilber
sapone|soap:wash,hands,foam,bath|sabonete:lavar,mãos,espuma,banho|savon:laver,mains,mousse,bain|Seife:waschen,Hände,Schaum,Bad
spazzolino|toothbrush:teeth,toothpaste,clean,bristles|escova de dentes:boca,pasta,limpar,cerdas|brosse à dents:bouche,dentifrice,laver,poils|Zahnbürste:Mund,Zahnpasta,putzen,Borsten
asciugamano|towel:bathroom,dry,shower,cloth|toalha:banheiro,secar,chuveiro,pano|serviette:salle de bain,sécher,douche,éponge|Handtuch:Bad,trocknen,Dusche,Stoff
lavatrice|washing machine:clothes,wash,detergent,spin|máquina de lavar:roupa,limpar,sabão,centrifugar|machine à laver:linge,nettoyer,lessive,essorage|Waschmaschine:Wäsche,sauber,Waschmittel,schleudern
forno|oven:bake,hot,kitchen,tray|forno:assar,quente,cozinha,forma|four:cuire,chaud,cuisine,plaque|Ofen:backen,heiß,Küche,Blech
pentola|pot:cook,lid,stove,water|panela:cozinhar,tampa,fogão,água|casserole:cuisiner,couvercle,feu,eau|Topf:kochen,Deckel,Herd,Wasser
bicchiere|glass:drink,water,clear,wine|copo:beber,água,vidro,vinho|verre:boire,eau,vitre,vin|Glas:trinken,Wasser,durchsichtig,Wein
forchetta|fork:eat,cutlery,prongs,knife|garfo:comer,talher,dentes,faca|fourchette:manger,couvert,dents,couteau|Gabel:essen,Besteck,Zinken,Messer
candela|candle:wax,flame,light,wick|vela:cera,chama,luz,pavio|bougie:cire,flamme,lumière,mèche|Kerze:Wachs,Flamme,Licht,Docht
lampadina|light bulb:light,switch,electricity,idea|lâmpada:luz,acender,eletricidade,ideia|ampoule:lumière,allumer,électricité,idée|Glühbirne:Licht,einschalten,Strom,Idee
computer|computer:keyboard,screen,mouse,internet|computador:teclado,tela,mouse,internet|ordinateur:clavier,écran,souris,internet|Computer:Tastatur,Bildschirm,Maus,Internet
fotografia|photograph:shoot,camera,picture,memory|fotografia:tirar,câmera,imagem,lembrança|photographie:prendre,appareil,image,souvenir|Foto:knipsen,Kamera,Bild,Erinnerung
giornale|newspaper:news,kiosk,read,paper|jornal:notícias,banca,ler,papel|journal:nouvelles,kiosque,lire,papier|Zeitung:Nachrichten,Kiosk,lesen,Papier
lettera|letter:envelope,stamp,postman,write|carta:envelope,selo,carteiro,escrever|lettre:enveloppe,timbre,facteur,écrire|Brief:Umschlag,Marke,Post,schreiben
matita|pencil:write,sharpen,lead,rubber|lápis:escrever,apontar,grafite,borracha|crayon:écrire,tailler,mine,gomme|Bleistift:schreiben,spitzen,Mine,Radiergummi
quadro|painting:painter,hang,frame,brush|quadro:pintor,pendurar,moldura,pintar|tableau:peintre,accrocher,cadre,peindre|Gemälde:Maler,hängen,Rahmen,malen
tamburo|drum:sticks,rhythm,play,band|tambor:baquetas,ritmo,tocar,bateria|tambour:baguettes,rythme,jouer,batterie|Trommel:Stöcke,Rhythmus,spielen,Schlagzeug
pianoforte|piano:keys,music,play,grand|piano:teclas,música,tocar,cauda|piano:touches,musique,jouer,queue|Klavier:Tasten,Musik,spielen,Flügel
microfono|microphone:voice,sing,stage,loud|microfone:voz,cantar,palco,amplificar|micro:voix,chanter,scène,amplifier|Mikrofon:Stimme,singen,Bühne,laut
aquilone|kite:wind,string,fly,sky|pipa:vento,linha,voar,céu|cerf-volant:vent,fil,voler,ciel|Drachen:Wind,Schnur,fliegen,Himmel
altalena|swing:park,rock,children,ropes|balanço:parque,balançar,crianças,cordas|balançoire:parc,balancer,enfants,cordes|Schaukel:Spielplatz,schwingen,Kinder,Seile
puzzle|puzzle:pieces,fit,assemble,picture|quebra-cabeça:peças,encaixe,montar,figura|puzzle:pièces,emboîter,assembler,image|Puzzle:Teile,stecken,zusammensetzen,Bild
dado|die:six,numbers,roll,game|dado:seis,números,jogar,jogo|dé:six,chiffres,lancer,jeu|Würfel:sechs,Zahlen,werfen,Spiel
tesoro|treasure:pirate,gold,map,chest|tesouro:pirata,ouro,mapa,baú|trésor:pirate,or,carte,coffre|Schatz:Pirat,Gold,Karte,Truhe
fungo|mushroom:forest,toadstool,poisonous,cap|cogumelo:bosque,champignon,venenoso,chapéu|champignon:forêt,cèpe,vénéneux,chapeau|Pilz:Wald,Champignon,giftig,Hut
cactus|cactus:spikes,desert,plant,water|cacto:espinhos,deserto,planta,água|cactus:épines,désert,plante,eau|Kaktus:Stacheln,Wüste,Pflanze,Wasser
campeggio|camping:tent,fire,sleeping bag,woods|acampamento:barraca,fogueira,saco,mata|camping:tente,feu,duvet,forêt|Camping:Zelt,Feuer,Schlafsack,Wald
palestra|gym:weights,training,muscles,sport|academia:pesos,treino,músculos,esporte|salle de sport:poids,entraînement,muscles,exercice|Fitnessstudio:Gewichte,Training,Muskeln,Sport
""")


def _card(word, banned):
    cards = [(c.split(":")[0], c.split(":")[1].split(",")) for c in _OTHERS[word]]
    return (Tr(word, *(w for w, _ in cards)),
            tuple(Tr(b, *(others[i] for _, others in cards)) for i, b in enumerate(banned)))


CARDS = tuple(_card(*c) for c in IT)
