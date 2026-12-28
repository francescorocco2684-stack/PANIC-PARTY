"""Domande della foto di gruppo in cinque lingue: la chiave è la domanda italiana, poi en, pt, fr, de."""
from minigames.data import blocks
from minigames.data.photo_it import QUESTIONS as IT
from msg import Tr

_OTHERS = blocks("""
Chi si perderebbe anche col navigatore?
Who would get lost even with a satnav?
Quem se perderia até usando GPS?
Qui se perdrait même avec un GPS ?
Wer würde sich sogar mit Navi verfahren?

Chi arriverebbe in ritardo al proprio matrimonio?
Who would be late to their own wedding?
Quem chegaria atrasado no próprio casamento?
Qui arriverait en retard à son propre mariage ?
Wer käme zur eigenen Hochzeit zu spät?

Chi parla con le piante di nascosto?
Who secretly talks to plants?
Quem conversa com as plantas escondido?
Qui parle aux plantes en cachette ?
Wer redet heimlich mit Pflanzen?

Chi riderebbe nel momento meno adatto?
Who would laugh at the worst possible moment?
Quem riria na pior hora possível?
Qui rirait au pire moment ?
Wer würde im unpassendsten Moment lachen?

Chi comprerebbe una cosa inutile solo perché è in sconto?
Who would buy something useless just because it's on sale?
Quem compraria algo inútil só porque está em promoção?
Qui achèterait un truc inutile juste parce qu'il est en solde ?
Wer würde Unnützes kaufen, nur weil es im Angebot ist?

Chi finirebbe tutte le patatine prima dell'antipasto?
Who would finish all the crisps before the starter?
Quem acabaria com as batatinhas antes da entrada?
Qui finirait toutes les chips avant l'entrée ?
Wer würde vor der Vorspeise alle Chips wegessen?

Chi sopravvivrebbe meglio su un'isola deserta?
Who would survive best on a desert island?
Quem sobreviveria melhor numa ilha deserta?
Qui survivrait le mieux sur une île déserte ?
Wer würde auf einer einsamen Insel am besten überleben?

Chi canterebbe più forte al karaoke?
Who would sing loudest at karaoke?
Quem cantaria mais alto no karaokê?
Qui chanterait le plus fort au karaoké ?
Wer würde beim Karaoke am lautesten singen?

Chi si addormenterebbe al cinema?
Who would fall asleep at the cinema?
Quem dormiria no cinema?
Qui s'endormirait au cinéma ?
Wer würde im Kino einschlafen?

Chi vincerebbe una gara di ballo?
Who would win a dance contest?
Quem ganharia um concurso de dança?
Qui gagnerait un concours de danse ?
Wer würde einen Tanzwettbewerb gewinnen?

Chi adotterebbe dieci gatti?
Who would adopt ten cats?
Quem adotaria dez gatos?
Qui adopterait dix chats ?
Wer würde zehn Katzen adoptieren?

Chi si dimenticherebbe le chiavi in frigo?
Who would forget their keys in the fridge?
Quem esqueceria as chaves na geladeira?
Qui oublierait ses clés dans le frigo ?
Wer würde die Schlüssel im Kühlschrank vergessen?

Chi farebbe amicizia con un alieno?
Who would make friends with an alien?
Quem faria amizade com um alienígena?
Qui deviendrait ami avec un extraterrestre ?
Wer würde sich mit einem Alien anfreunden?

Chi si commuove con le pubblicità?
Who tears up at adverts?
Quem chora com propaganda?
Qui est ému par les pubs ?
Wer wird bei Werbung gerührt?

Chi diventerebbe famoso per sbaglio?
Who would become famous by accident?
Quem ficaria famoso sem querer?
Qui deviendrait célèbre par erreur ?
Wer würde aus Versehen berühmt werden?

Chi ordinerebbe la pizza più strana?
Who would order the weirdest pizza?
Quem pediria a pizza mais estranha?
Qui commanderait la pizza la plus bizarre ?
Wer würde die seltsamste Pizza bestellen?

Chi scapperebbe per primo da una casa stregata?
Who would run out of a haunted house first?
Quem fugiria primeiro de uma casa mal-assombrada?
Qui fuirait le premier d'une maison hantée ?
Wer würde als Erster aus einem Spukhaus rennen?

Chi vincerebbe un quiz in televisione?
Who would win a TV quiz show?
Quem ganharia um quiz na televisão?
Qui gagnerait un jeu télévisé ?
Wer würde eine Quizshow im Fernsehen gewinnen?

Chi racconta le barzellette peggiori?
Who tells the worst jokes?
Quem conta as piores piadas?
Qui raconte les pires blagues ?
Wer erzählt die schlechtesten Witze?

Chi risponde ai messaggi dopo tre giorni?
Who replies to messages three days later?
Quem responde mensagens três dias depois?
Qui répond aux messages trois jours après ?
Wer antwortet erst nach drei Tagen?

Chi porterebbe tre valigie per un fine settimana?
Who would pack three suitcases for a weekend?
Quem levaria três malas para um fim de semana?
Qui emporterait trois valises pour un week-end ?
Wer nimmt fürs Wochenende drei Koffer mit?

Chi guiderebbe meglio un'astronave?
Who would fly a spaceship best?
Quem pilotaria melhor uma nave espacial?
Qui piloterait le mieux un vaisseau spatial ?
Wer würde am besten ein Raumschiff steuern?

Chi farebbe scattare l'allarme in un museo?
Who would set off the alarm in a museum?
Quem dispararia o alarme num museu?
Qui déclencherait l'alarme dans un musée ?
Wer würde im Museum den Alarm auslösen?

Chi convincerebbe un pinguino a comprare un frigorifero?
Who could sell a fridge to a penguin?
Quem venderia uma geladeira a um pinguim?
Qui vendrait un frigo à un manchot ?
Wer könnte einem Pinguin einen Kühlschrank verkaufen?

Chi si presenterebbe in ciabatte a una cena elegante?
Who would show up to a fancy dinner in slippers?
Quem iria de chinelo a um jantar chique?
Qui viendrait en pantoufles à un dîner chic ?
Wer käme in Hausschuhen zu einem feinen Essen?

Chi sarebbe il miglior detective?
Who would make the best detective?
Quem seria o melhor detetive?
Qui serait le meilleur détective ?
Wer wäre der beste Detektiv?

Chi manderebbe il messaggio alla persona sbagliata?
Who would send the message to the wrong person?
Quem mandaria a mensagem para a pessoa errada?
Qui enverrait le message à la mauvaise personne ?
Wer würde die Nachricht an die falsche Person schicken?

Chi mangerebbe il gelato anche a gennaio?
Who would eat ice cream in the dead of winter?
Quem tomaria sorvete até no frio?
Qui mangerait une glace même en janvier ?
Wer isst sogar im Januar Eis?

Chi sarebbe il capo di una banda di pirati?
Who would lead a pirate crew?
Quem seria o chefe de um bando de piratas?
Qui serait le chef d'une bande de pirates ?
Wer wäre Anführer einer Piratenbande?

Chi si scatterebbe un selfie con un orso?
Who would take a selfie with a bear?
Quem tiraria uma selfie com um urso?
Qui ferait un selfie avec un ours ?
Wer würde ein Selfie mit einem Bären machen?

Chi leggerebbe le istruzioni fino in fondo?
Who would read the instructions to the end?
Quem leria o manual até o fim?
Qui lirait le mode d'emploi jusqu'au bout ?
Wer würde die Anleitung bis zum Ende lesen?

Chi perderebbe a nascondino per colpa di una risata?
Who would lose at hide-and-seek by giggling?
Quem perderia no esconde-esconde por rir?
Qui perdrait à cache-cache à cause d'un fou rire ?
Wer verliert beim Verstecken, weil er lachen muss?

Chi si farebbe rubare il panino da un gabbiano?
Who would get their sandwich stolen by a seagull?
Quem teria o lanche roubado por uma gaivota?
Qui se ferait voler son sandwich par une mouette ?
Wem würde eine Möwe das Brötchen klauen?

Chi inventerebbe una scusa geniale all'ultimo secondo?
Who would invent a brilliant excuse at the last second?
Quem inventaria uma desculpa genial na última hora?
Qui trouverait une excuse géniale à la dernière seconde ?
Wer erfindet in letzter Sekunde eine geniale Ausrede?

Chi terrebbe un segreto per tutta la vita?
Who would keep a secret for life?
Quem guardaria um segredo a vida toda?
Qui garderait un secret toute sa vie ?
Wer würde ein Geheimnis ein Leben lang hüten?

Chi si lancerebbe col paracadute senza pensarci?
Who would skydive without a second thought?
Quem saltaria de paraquedas sem pensar duas vezes?
Qui sauterait en parachute sans réfléchir ?
Wer würde ohne Zögern mit dem Fallschirm springen?

Chi organizzerebbe la festa più bella?
Who would throw the best party?
Quem organizaria a melhor festa?
Qui organiserait la plus belle fête ?
Wer würde die beste Party schmeißen?

Chi userebbe un ombrello con il sole?
Who would use an umbrella on a sunny day?
Quem usaria guarda-chuva num dia de sol?
Qui sortirait un parapluie en plein soleil ?
Wer würde bei Sonne einen Regenschirm benutzen?

Chi resterebbe sveglio fino all'alba?
Who would stay up until sunrise?
Quem ficaria acordado até o amanhecer?
Qui resterait debout jusqu'à l'aube ?
Wer bleibt bis zum Sonnenaufgang wach?

Chi diventerebbe amico del cattivo del film?
Who would befriend the movie villain?
Quem ficaria amigo do vilão do filme?
Qui deviendrait ami avec le méchant du film ?
Wer würde sich mit dem Filmschurken anfreunden?
""")

QUESTIONS = [Tr(q, *(row[0] for row in _OTHERS[q])) for q in IT]
