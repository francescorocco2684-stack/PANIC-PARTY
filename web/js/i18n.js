// Le lingue del gioco. Ogni voce: [italiano, inglese, portoghese del Brasile, francese, tedesco]; {0} {1} sono i valori.
// Si aggiunge a tappe: quello che non è ancora qui resta in italiano.
import { FRASI } from './frasi.js';

export const LANGS = ['it', 'en', 'pt', 'fr', 'de'];
export const LANG_NAMES = { it: 'Italiano', en: 'English', pt: 'Português (Brasil)', fr: 'Français', de: 'Deutsch' };

export const TEXTS = {
  // ingresso e sala d'attesa
  language: ['Lingua', 'Language', 'Idioma', 'Langue', 'Sprache'],
  close: ['Chiudi', 'Close', 'Fechar', 'Fermer', 'Schließen'],
  cancel: ['Annulla', 'Cancel', 'Cancelar', 'Annuler', 'Abbrechen'],
  namePlaceholder: ['Scrivi il tuo nome', 'Type your name', 'Escreva seu nome', 'Écris ton prénom', 'Gib deinen Namen ein'],
  yourName: ['Il tuo nome', 'Your name', 'Seu nome', 'Ton prénom', 'Dein Name'],
  animal: ['Animaletto', 'Critter', 'Bichinho', 'Animal', 'Tierchen'],
  color: ['Colore', 'Colour', 'Cor', 'Couleur', 'Farbe'],
  colorN: ['Colore {0}', 'Colour {0}', 'Cor {0}', 'Couleur {0}', 'Farbe {0}'],
  join: ['Entra in partita', 'Join the game', 'Entrar no jogo', 'Rejoindre la partie', 'Mitspielen'],
  save: ['Salva', 'Save', 'Salvar', 'Enregistrer', 'Speichern'],
  change: ['Cambia', 'Edit', 'Mudar', 'Modifier', 'Ändern'],
  remove: ['Togli', 'Remove', 'Tirar', 'Retirer', 'Entfernen'],
  removeName: ['Togli {0}', 'Remove {0}', 'Tirar {0}', 'Retirer {0}', '{0} entfernen'],
  removeAsk: ['Togliere {0}?', 'Remove {0}?', 'Tirar {0}?', 'Retirer {0} ?', '{0} entfernen?'],
  removeDetail: ['Può rientrare inquadrando di nuovo il codice.', 'They can rejoin by scanning the code again.', 'Dá para voltar escaneando o código de novo.', 'On peut revenir en scannant à nouveau le code.', 'Zum Zurückkommen einfach den Code nochmal scannen.'],
  removeYes: ['Sì, togli', 'Yes, remove', 'Sim, tirar', 'Oui, retirer', 'Ja, entfernen'],
  waitHost: ["In attesa che l'host avvii la partita…", 'Waiting for the host to start…', 'Esperando o anfitrião começar…', 'En attente que l’hôte lance la partie…', 'Warte, bis der Host das Spiel startet …'],
  start: ['Inizia la partita', 'Start the game', 'Começar a partida', 'Lancer la partie', 'Spiel starten'],
  go: ['Inizia!', 'Start!', 'Começar!', 'C’est parti !', 'Los geht’s!'],
  whoPlays: ['Chi gioca?', 'Who’s playing?', 'Quem vai jogar?', 'Qui joue ?', 'Wer spielt mit?'],
  whoMissing: ['Chi manca?', 'Who’s missing?', 'Quem falta?', 'Qui manque ?', 'Wer fehlt noch?'],
  allHere: ['Ci siamo tutti', 'Full house', 'Sala cheia', 'On est au complet', 'Alle da'],
  count1: ['{0} giocatore su 10', '{0} of 10 players', '{0} de 10 jogadores', '{0} joueur sur 10', '{0} von 10 Spielern'],
  count: ['{0} giocatori su 10', '{0} of 10 players', '{0} de 10 jogadores', '{0} joueurs sur 10', '{0} von 10 Spielern'],
  free: ['libero', 'free', 'vago', 'libre', 'frei'],
  scan: ['Inquadra per entrare', 'Scan to join', 'Escaneie para entrar', 'Scanne pour rejoindre', 'Scannen und mitspielen'],
  hostStarts: ['La partita si avvia dal PC o dal primo telefono entrato.', 'The game is started from the PC or the first phone that joined.', 'A partida começa pelo PC ou pelo primeiro celular que entrou.', 'La partie se lance depuis le PC ou le premier téléphone arrivé.', 'Gestartet wird am PC oder am ersten Handy.'],
  sound: ['Attiva audio', 'Turn sound on', 'Ativar som', 'Activer le son', 'Ton einschalten'],
  // errori e motivi per cui non si parte
  errStarted: ['La partita è già iniziata.', 'The game has already started.', 'A partida já começou.', 'La partie a déjà commencé.', 'Das Spiel läuft schon.'],
  errName: ['Scrivi un nome.', 'Type a name.', 'Escreva um nome.', 'Écris un prénom.', 'Gib einen Namen ein.'],
  errChoose: ['Scegli animaletto e colore.', 'Pick a critter and a colour.', 'Escolha um bichinho e uma cor.', 'Choisis un animal et une couleur.', 'Wähle ein Tierchen und eine Farbe.'],
  errNameTaken: ['Nome già preso.', 'That name is taken.', 'Esse nome já foi usado.', 'Ce prénom est déjà pris.', 'Der Name ist schon vergeben.'],
  errAnimalTaken: ['Animaletto già preso.', 'That critter is taken.', 'Esse bichinho já foi escolhido.', 'Cet animal est déjà pris.', 'Das Tierchen ist schon vergeben.'],
  errColorTaken: ['Colore già preso.', 'That colour is taken.', 'Essa cor já foi escolhida.', 'Cette couleur est déjà prise.', 'Die Farbe ist schon vergeben.'],
  errFull: ['La partita è piena.', 'The game is full.', 'A partida está cheia.', 'La partie est complète.', 'Das Spiel ist voll.'],
  needPlayers: ['Servono {0} giocatori', '{0} players needed', 'São precisos {0} jogadores', 'Il faut {0} joueurs', 'Es braucht {0} Spieler'],
  needGame: ['Scegli almeno un minigioco', 'Pick at least one minigame', 'Escolha pelo menos um minijogo', 'Choisis au moins un mini-jeu', 'Wähle mindestens ein Minispiel'],
  needMore: ['I minigiochi scelti vogliono {0} giocatori', 'The chosen minigames need {0} players', 'Os minijogos escolhidos pedem {0} jogadores', 'Les mini-jeux choisis demandent {0} joueurs', 'Die gewählten Minispiele brauchen {0} Spieler'],
  // impostazioni e riassunto
  settings: ['Impostazioni', 'Settings', 'Configurações', 'Réglages', 'Einstellungen'],
  matchSettings: ['Impostazioni partita', 'Game settings', 'Configurações da partida', 'Réglages de la partie', 'Spieleinstellungen'],
  done: ['Fatto', 'Done', 'Pronto', 'OK', 'Fertig'],
  mode: ['Modalità', 'Mode', 'Modo', 'Mode', 'Spielart'],
  tvLang: ['Lingua della TV', 'TV language', 'Idioma da TV', 'Langue de la télé', 'Sprache am Fernseher'],
  board: ['Tabellone', 'Board game', 'Tabuleiro', 'Plateau', 'Spielbrett'],
  solo: ['Solo minigiochi', 'Minigames only', 'Só minijogos', 'Mini-jeux seulement', 'Nur Minispiele'],
  howMany: ['Quanti minigiochi', 'How many minigames', 'Quantos minijogos', 'Combien de mini-jeux', 'Wie viele Minispiele'],
  eachN: ['Uno per tipo ({0})', 'One of each ({0})', 'Um de cada ({0})', 'Un de chaque ({0})', 'Jedes einmal ({0})'],
  theme: ['Ambientazione', 'Setting', 'Cenário', 'Décor', 'Schauplatz'],
  map: ['Mappa', 'Map', 'Mapa', 'Carte', 'Karte'],
  squares: ['{0} caselle', '{0} spaces', '{0} casas', '{0} cases', '{0} Felder'],
  byRounds: ['A turni (round)', 'By rounds', 'Por rodadas', 'En manches', 'Nach Runden'],
  byTrophies: ['A trofei', 'By trophies', 'Por troféus', 'Aux trophées', 'Nach Pokalen'],
  chosen: ['scelta', 'selected', 'escolhido', 'choisi', 'gewählt'],
  oneLess: ['{0}: uno in meno', '{0}: one less', '{0}: um a menos', '{0} : un de moins', '{0}: einer weniger'],
  oneMore: ['{0}: uno in più', '{0}: one more', '{0}: um a mais', '{0} : un de plus', '{0}: einer mehr'],
  minigames: ['Minigiochi', 'Minigames', 'Minijogos', 'Mini-jeux', 'Minispiele'],
  noMotion: ['Escludi giochi di movimento', 'Skip motion games', 'Sem jogos de movimento', 'Sans jeux de mouvement', 'Ohne Bewegungsspiele'],
  all: ['Tutti', 'All', 'Todos', 'Tous', 'Alle'],
  none: ['Nessuno', 'None', 'Nenhum', 'Aucun', 'Keine'],
  needs: ['servono {0}', 'needs {0}', 'precisa de {0}', 'il en faut {0}', 'ab {0}'],
  maxHp: ['HP', 'HP', 'HP', 'PV', 'LP'],
  startCoins: ['Monete iniziali', 'Starting coins', 'Moedas iniciais', 'Pièces de départ', 'Startmünzen'],
  chests: ['Forzieri', 'Chests', 'Baús', 'Coffres', 'Truhen'],
  chestCost: ['Costo del forziere', 'Chest price', 'Preço do baú', 'Prix du coffre', 'Truhenpreis'],
  turnTimeout: ['Secondi per turno', 'Seconds per turn', 'Segundos por turno', 'Secondes par tour', 'Sekunden pro Zug'],
  items: ['Oggetti attivi', 'Active items', 'Itens ativos', 'Objets actifs', 'Aktive Gegenstände'],
  tvVolumes: ['Volumi della TV', 'TV volume', 'Volume da TV', 'Volume de la télé', 'TV-Lautstärke'],
  music: ['Musica', 'Music', 'Música', 'Musique', 'Musik'],
  effects: ['Effetti', 'Effects', 'Efeitos', 'Effets', 'Effekte'],
  otherSounds: ['Altri suoni', 'Other sounds', 'Outros sons', 'Autres sons', 'Andere Töne'],
  soloSummary: ['Solo minigiochi · {0} sfide', 'Minigames only · {0} challenges', 'Só minijogos · {0} desafios', 'Mini-jeux · {0} défis', 'Nur Minispiele · {0} Runden'],
  soloEach: ['Solo minigiochi · uno per tipo ({0})', 'Minigames only · one of each ({0})', 'Só minijogos · um de cada ({0})', 'Mini-jeux · un de chaque ({0})', 'Nur Minispiele · jedes einmal ({0})'],
  noBoard: ['Niente tabellone: si vince a punti', 'No board: most points wins', 'Sem tabuleiro: ganha quem fizer mais pontos', 'Sans plateau : on gagne aux points', 'Ohne Spielbrett: Punkte entscheiden'],
  gamesCount: ['{0} minigiochi su {1}', '{0} of {1} minigames', '{0} de {1} minijogos', '{0} mini-jeux sur {1}', '{0} von {1} Minispielen'],
  withoutMotion: ['senza movimento', 'no motion games', 'sem movimento', 'sans mouvement', 'ohne Bewegung'],
  quiet: ['senza suoni', 'sound off', 'sem som', 'sans son', 'ohne Ton'],
  withMusic: ['musica e suoni', 'music and sounds', 'música e sons', 'musique et sons', 'Musik und Töne'],
  noMusic: ['senza musica', 'no music', 'sem música', 'sans musique', 'ohne Musik'],
  themeMap: ['{0} · mappa {1}, {2} caselle', '{0} · {1} map, {2} spaces', '{0} · mapa {1}, {2} casas', '{0} · carte {1}, {2} cases', '{0} · Karte {1}, {2} Felder'],
  winRounds: ['{0} round: vince chi ha più trofei', '{0} rounds: most trophies wins', '{0} rodadas: ganha quem tiver mais troféus', '{0} manches : le plus de trophées gagne', '{0} Runden: Die meisten Pokale gewinnen'],
  winTrophy: ['Vince chi arriva a 1 trofeo', 'First to 1 trophy wins', 'Ganha quem chegar a 1 troféu', 'Le premier à 1 trophée gagne', 'Wer zuerst 1 Pokal hat, gewinnt'],
  winTrophies: ['Vince chi arriva a {0} trofei', 'First to {0} trophies wins', 'Ganha quem chegar a {0} troféus', 'Le premier à {0} trophées gagne', 'Wer zuerst {0} Pokale hat, gewinnt'],
  economy1: ['{0} HP · {1} monete · 1 forziere da {2}', '{0} HP · {1} coins · 1 chest for {2}', '{0} HP · {1} moedas · 1 baú de {2}', '{0} PV · {1} pièces · 1 coffre à {2}', '{0} LP · {1} Münzen · 1 Truhe für {2}'],
  economy: ['{0} HP · {1} monete · {3} forzieri da {2}', '{0} HP · {1} coins · {3} chests for {2}', '{0} HP · {1} moedas · {3} baús de {2}', '{0} PV · {1} pièces · {3} coffres à {2}', '{0} LP · {1} Münzen · {3} Truhen für {2}'],
  turnLine: ['{0} s per turno · {1} oggetti su {2} · {3}', '{0} s per turn · {1} of {2} items · {3}', '{0} s por turno · {1} de {2} itens · {3}', '{0} s par tour · {1} objets sur {2} · {3}', '{0} s pro Zug · {1} von {2} Gegenständen · {3}'],
  // nomi: minigiochi
  'mg.tap_race': ['Gara di tap', 'Tap race', 'Corrida de toques', 'Course de clics', 'Tipp-Rennen'],
  'mg.reflex': ['Riflessi', 'Reflexes', 'Reflexos', 'Réflexes', 'Reflexe'],
  'mg.tilt_ball': ['Labirinto', 'Maze', 'Labirinto', 'Labyrinthe', 'Labyrinth'],
  'mg.quiz': ['Quiz lampo', 'Quick quiz', 'Quiz relâmpago', 'Quiz éclair', 'Blitzquiz'],
  'mg.trap_doors': ['Porte trappola', 'Trap doors', 'Portas-armadilha', 'Portes piégées', 'Falltüren'],
  'mg.hot_potato': ['Patata bollente', 'Hot potato', 'Batata quente', 'Patate chaude', 'Heiße Kartoffel'],
  'mg.draw_guess': ['Disegna e indovina', 'Draw and guess', 'Desenhe e adivinhe', 'Dessine et devine', 'Malen und Raten'],
  'mg.memory': ['Memoria', 'Memory', 'Memória', 'Mémoire', 'Merkspiel'],
  'mg.tug_of_war': ['Tiro alla fune', 'Tug of war', 'Cabo de guerra', 'Tir à la corde', 'Tauziehen'],
  'mg.shake_bottle': ['Scuoti la bottiglia', 'Shake the bottle', 'Agite a garrafa', 'Secoue la bouteille', 'Schüttel die Flasche'],
  'mg.dragon': ['Contrattacco del drago', 'Dragon fight-back', 'Contra-ataque ao dragão', 'Contre-attaque du dragon', 'Drachen-Gegenangriff'],
  'mg.estimate': ['A occhio e croce', 'Best guess', 'No olhômetro', 'Au pifomètre', 'Pi mal Daumen'],
  'mg.liar': ['Bugiardo', 'Liar', 'Mentiroso', 'Menteur', 'Lügner'],
  'mg.sumo': ['Sumo sul ghiaccio', 'Ice sumo', 'Sumô no gelo', 'Sumo sur glace', 'Eis-Sumo'],
  'mg.tower': ['La torre', 'The tower', 'A torre', 'La tour', 'Der Turm'],
  'mg.lonely': ['Il numero solitario', 'The lonely number', 'O número solitário', 'Le nombre solitaire', 'Die einsame Zahl'],
  'mg.photo': ['La foto di gruppo', 'The group photo', 'A foto da turma', 'La photo de groupe', 'Das Gruppenfoto'],
  'mg.orchestra': ["L'orchestra", 'The orchestra', 'A orquestra', 'L’orchestre', 'Das Orchester'],
  'mg.impostor': ["L'impostore", 'The impostor', 'O impostor', 'L’imposteur', 'Der Hochstapler'],
  'mg.statues': ['Un, due, tre, stella!', 'Red light, green light', 'Estátua!', 'Un, deux, trois, soleil !', 'Ochs am Berg'],
  'mg.intruder': ["Trova l'intruso", 'Odd one out', 'Ache o intruso', 'Trouve l’intrus', 'Finde den Eindringling'],
  'mg.mime': ['Il mimo', 'Charades', 'Mímica', 'Le mime', 'Pantomime'],
  'mg.emotion': ['Dillo con emozione', 'Say it with feeling', 'Diga com emoção', 'Dis-le avec émotion', 'Sag es mit Gefühl'],
  'mg.forbidden': ['Parola proibita', 'Forbidden words', 'Palavra proibida', 'Mot interdit', 'Verbotene Wörter'],
  'mg.who_am_i': ['Chi sono?', 'Who am I?', 'Quem sou eu?', 'Qui suis-je ?', 'Wer bin ich?'],
  'mg.escape': ['Fuga a ostacoli', 'Obstacle escape', 'Fuga com obstáculos', 'La fuite à obstacles', 'Hindernisflucht'],
  // oggetti
  'item.trap': ['Trappola', 'Trap', 'Armadilha', 'Piège', 'Falle'],
  'item.ice': ['Ghiaccio', 'Ice', 'Gelo', 'Glace', 'Eis'],
  'item.magnet': ['Calamita', 'Magnet', 'Ímã', 'Aimant', 'Magnet'],
  'item.rocket': ['Razzo', 'Rocket', 'Foguete', 'Fusée', 'Rakete'],
  'item.swap': ['Scambio', 'Swap', 'Troca', 'Échange', 'Tausch'],
  'item.chest_teleport': ['Teletrasporto del forziere', 'Chest teleport', 'Teletransporte do baú', 'Téléportation du coffre', 'Truhen-Teleport'],
  'item.double_die': ['Dado doppio', 'Double die', 'Dado duplo', 'Double dé', 'Doppelwürfel'],
  'item.shield': ['Scudo', 'Shield', 'Escudo', 'Bouclier', 'Schild'],
  'item.potion': ['Pozione', 'Potion', 'Poção', 'Potion', 'Trank'],
  'item.bomb': ['Bomba', 'Bomb', 'Bomba', 'Bombe', 'Bombe'],
  'item.ghost': ['Fantasma', 'Ghost', 'Fantasma', 'Fantôme', 'Geist'],
  'item.thief': ['Ladro di oggetti', 'Item thief', 'Ladrão de itens', 'Voleur d’objets', 'Gegenstandsdieb'],
  'item.tornado': ['Tornado', 'Tornado', 'Tornado', 'Tornade', 'Tornado'],
  'item.rigged_die': ['Dado truccato', 'Loaded die', 'Dado viciado', 'Dé pipé', 'Gezinkter Würfel'],
  'item.curse': ['Maledizione', 'Curse', 'Maldição', 'Malédiction', 'Fluch'],
  // mappe e ambientazioni
  'map.classic': ['Classica', 'Classic', 'Clássico', 'Classique', 'Klassisch'],
  'map.large': ['Grande', 'Large', 'Grande', 'Grande', 'Groß'],
  'theme.garden': ['Giardino', 'Garden', 'Jardim', 'Jardin', 'Garten'],
  'theme.desert': ['Deserto', 'Desert', 'Deserto', 'Désert', 'Wüste'],
  'theme.pixel': ['Pixel', 'Pixel', 'Pixel', 'Pixel', 'Pixel'],
  'theme.pirates': ['Pirati', 'Pirates', 'Piratas', 'Pirates', 'Piraten'],
  'theme.castle': ['Castello', 'Castle', 'Castelo', 'Château', 'Schloss'],
  'theme.glacier': ['Ghiacciaio', 'Glacier', 'Geleira', 'Glacier', 'Gletscher'],
  'theme.volcano': ['Vulcano', 'Volcano', 'Vulcão', 'Volcan', 'Vulkan'],
  'theme.space': ['Spazio', 'Space', 'Espaço', 'Espace', 'Weltraum'],
  'label.garden': ['Pianta magica', 'Magic plant', 'Planta mágica', 'Plante magique', 'Zauberpflanze'],
  'special.garden': ['Scegli un oggetto fra quelli che offre.', 'Pick one of the items it offers.', 'Escolha um dos itens que ela oferece.', 'Choisis un des objets qu’elle propose.', 'Such dir einen ihrer Gegenstände aus.'],
  'label.desert': ['Cannone', 'Cannon', 'Canhão', 'Canon', 'Kanone'],
  'special.desert': ['Spari a un avversario, che perde {0} HP e {1} monete.', 'Shoot a rival: they lose {0} HP and {1} coins.', 'Atire num rival, que perde {0} HP e {1} moedas.', 'Tire sur un adversaire : il perd {0} PV et {1} pièces.', 'Schieß auf einen Gegner: Er verliert {0} LP und {1} Münzen.'],
  'label.pixel': ['Glitch', 'Glitch', 'Glitch', 'Glitch', 'Glitch'],
  'special.pixel': ['Finisci in un punto a caso del tabellone.', 'You land on a random space of the board.', 'Você vai parar num ponto qualquer do tabuleiro.', 'Tu atterris sur une case au hasard.', 'Du landest auf einem zufälligen Feld.'],
  'label.pirates': ['Tesoro sepolto', 'Buried treasure', 'Tesouro enterrado', 'Trésor enfoui', 'Vergrabener Schatz'],
  'special.pirates': ['Scavi: di solito trovi {0} monete, ma a volte un granchio ti pizzica (-{1} HP).', 'You dig: usually {0} coins, but sometimes a crab pinches you (-{1} HP).', 'Você cava: em geral acha {0} moedas, mas às vezes um caranguejo te belisca (-{1} HP).', 'Tu creuses : souvent {0} pièces, mais parfois un crabe te pince (-{1} PV).', 'Du gräbst: meist {0} Münzen, aber manchmal zwickt dich eine Krabbe (-{1} LP).'],
  'label.castle': ['Porta girevole', 'Revolving door', 'Porta giratória', 'Porte tournante', 'Drehtür'],
  'special.castle': ['Ti sbatte avanti o indietro di {0}-{1} caselle.', 'It flings you {0}-{1} spaces forward or back.', 'Ela te joga {0}-{1} casas para a frente ou para trás.', 'Elle te projette de {0} à {1} cases en avant ou en arrière.', 'Sie schleudert dich {0}-{1} Felder vor oder zurück.'],
  'label.gate': ['Cancello', 'Gate', 'Portão', 'Grille', 'Gittertor'],
  'special.gate': ["Scegli una strada a un bivio e la chiudi: fino al tuo prossimo turno gli altri devono passare dall'altra.", 'Close one path at a fork: until your next turn everyone else must take the other one.', 'Feche um caminho numa bifurcação: até o seu próximo turno os outros têm que ir pelo outro.', 'Ferme un chemin à un embranchement : jusqu’à ton prochain tour, les autres prennent l’autre.', 'Sperre einen Weg an einer Gabelung: Bis zu deinem nächsten Zug müssen alle den anderen nehmen.'],
  'label.glacier': ['Lastra scivolosa', 'Slippery ice', 'Placa escorregadia', 'Plaque glissante', 'Glatteisplatte'],
  'special.glacier': ['Scivoli finché non sbatti contro un giocatore, un bivio, il forziere o una trappola.', 'You slide until you hit a player, a fork, the chest or a trap.', 'Você escorrega até bater num jogador, numa bifurcação, no baú ou numa armadilha.', 'Tu glisses jusqu’à heurter un joueur, un embranchement, le coffre ou un piège.', 'Du rutschst, bis du auf einen Spieler, eine Gabelung, die Truhe oder eine Falle triffst.'],
  'label.volcano': ['Cratere', 'Crater', 'Cratera', 'Cratère', 'Krater'],
  'special.volcano': ['Fa eruttare il vulcano: per un giro la lava copre alcune caselle, e chi ci si ferma perde {0} HP. Erutta anche da solo, ogni {1} round.', 'The volcano erupts: for one round lava covers some spaces, and stopping there costs {0} HP. It also erupts by itself every {1} rounds.', 'O vulcão entra em erupção: por uma volta a lava cobre algumas casas, e quem parar nelas perde {0} HP. Ele também explode sozinho a cada {1} rodadas.', 'Le volcan entre en éruption : pendant un tour, la lave couvre des cases et s’y arrêter coûte {0} PV. Il explose aussi tout seul toutes les {1} manches.', 'Der Vulkan bricht aus: Eine Runde lang bedeckt Lava einige Felder, wer dort stoppt, verliert {0} LP. Er bricht auch alle {1} Runden von selbst aus.'],
  'label.space': ['Buco nero', 'Black hole', 'Buraco negro', 'Trou noir', 'Schwarzes Loch'],
  'special.space': ['Ti risucchia sulla casella di un altro giocatore.', 'It sucks you onto another player’s space.', 'Ele te suga para a casa de outro jogador.', 'Il t’aspire sur la case d’un autre joueur.', 'Es saugt dich auf das Feld eines anderen Spielers.'],
  // le parole del duello western (la scena le riceve in italiano dal server)
  'west.FUOCO!': ['FUOCO!', 'FIRE!', 'FOGO!', 'FEU !', 'FEUER!'],
  'west.FIENO!': ['FIENO!', 'FISH!', 'FOFO!', 'FOU !', 'FEIER!'],
  'west.FUMO!': ['FUMO!', 'FIVE!', 'FOME!', 'FÉE !', 'FEDER!'],
  'west.FERMI!': ['FERMI!', 'FINE!', 'FOCA!', 'FIL !', 'FEILE!'],
  'west.FORNO!': ['FORNO!', 'FILE!', 'FOTO!', 'FOUR !', 'FERKEL!'],
  'west.FUORI!': ['FUORI!', 'FIG!', 'FORA!', 'FEUTRE !', 'FEUCHT!'],
  'west.FUNGO!': ['FUNGO!', 'FORK!', 'FOGÃO!', 'FEUILLE !', 'EULE!'],
};

// Pulsante e scelta della TV restano nascosti finché non è tradotto tutto il gioco (tappa 4).
// Per provarli prima: localStorage 'party-lingue-prova' = '1'.
const READY = false;
export function languagesOn() {
  if (READY) return true;
  try { return localStorage.getItem('party-lingue-prova') === '1'; } catch { return false; }
}
const known = l => LANGS.includes(l) ? l : null;
// la lingua dei contenuti arrivati dal server: quando cambia, le schermate si rifanno (keyed, in dom.js)
let content = 'it';
export const getContentLang = () => content;
export const setContentLang = value => { content = value || 'it'; };
let lang = 'it';
export const getLang = () => lang;
export function setLang(value) {
  if (!known(value) || !languagesOn()) return;
  lang = value;
  document.documentElement.lang = value === 'pt' ? 'pt-BR' : value;
}
// la prima volta: la lingua scelta su questo telefono, o la prima del telefono che conosciamo, o l'italiano
export function initPhoneLang() {
  let saved = null;
  try { saved = localStorage.getItem('party-lang'); } catch { /* navigazione privata */ }
  setLang(known(saved) || (navigator.languages || [navigator.language || '']).map(l => known(l.slice(0, 2))).find(Boolean) || 'it');
}
export function saveLang(value) {
  setLang(value);
  try { localStorage.setItem('party-lang', value); } catch { /* navigazione privata */ }
}
const put = (text, values) => text.replace(/\{(\d)\}/g, (_, i) => values[i]);
export const tr = (key, ...values) => put(TEXTS[key]?.[LANGS.indexOf(lang)] ?? key, values);
// i nomi (giochi, oggetti) stanno in TEXTS: si ritrovano anche dalla scritta italiana
const byItalian = Object.fromEntries(Object.values(TEXTS).map(v => [v[0], v]));
export const T = (italian, ...values) => put(lang === 'it' ? italian : FRASI[italian]?.[LANGS.indexOf(lang) - 1] ?? byItalian[italian]?.[LANGS.indexOf(lang)] ?? italian, values);
// una frase arrivata dal server: la stringa italiana, o [modello, valori]
export const say = v => Array.isArray(v) ? T(v[0], ...v[1].map(a => Array.isArray(a) ? say(a) : a)) : v ? T(v) : v;
// segna una frase da tradurre dove è scritta; la traduce poi T
export const N = italian => italian;
export const errorText = msg => msg.k ? tr(msg.k, msg.n).replace(/\.?$/, '.') : T(msg.m);
// 1° · 1st · 1º · 1re · 1.
export function ord(n) {
  if (lang === 'en') return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
  return n + { it: '°', pt: 'º', fr: n === 1 ? 're' : 'e', de: '.' }[lang];
}
const ONE = { '{0} punti': ['1 point', '1 ponto', '1 point', '1 Punkt'], '+{0} punti': ['+1 point', '+1 ponto', '+1 point', '+1 Punkt'] };
export const points = (n, text = '{0} punti') => n === 1 && lang !== 'it' ? ONE[text][LANGS.indexOf(lang) - 1] : T(text, n);
// per i nomi che il server manda già in italiano: se la voce manca si tiene quello
export const trn = (key, fallback, ...values) => TEXTS[key] ? tr(key, ...values) : fallback;
