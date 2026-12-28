"""Personaggi di «Chi sono?» in cinque lingue: italiano|en|pt|fr|de, ognuno «nome mostrato;altre risposte»."""
from minigames.data import lines
from minigames.data.characters_it import CHARACTERS as IT
from msg import Tr

_OTHERS = lines("""
Leonardo da Vinci|Leonardo da Vinci;Leonardo|Leonardo da Vinci;Leonardo|Léonard de Vinci;Léonard|Leonardo da Vinci;Leonardo
Michelangelo|Michelangelo|Michelangelo|Michel-Ange|Michelangelo
Raffaello|Raphael|Rafael;Rafael Sanzio|Raphaël|Raffael
Caravaggio|Caravaggio|Caravaggio|Le Caravage;Caravage|Caravaggio
Dante Alighieri|Dante Alighieri;Dante|Dante Alighieri;Dante|Dante Alighieri;Dante|Dante Alighieri;Dante
Giulio Cesare|Julius Caesar;Caesar|Júlio César;César|Jules César;César|Julius Cäsar;Cäsar;Caesar
Cleopatra|Cleopatra|Cleópatra|Cléopâtre|Kleopatra
Napoleone|Napoleon;Bonaparte|Napoleão;Napoleão Bonaparte|Napoléon;Napoléon Bonaparte|Napoleon;Napoleon Bonaparte
Cristoforo Colombo|Christopher Columbus;Columbus|Cristóvão Colombo;Colombo|Christophe Colomb;Colomb|Christoph Kolumbus;Kolumbus
Marco Polo|Marco Polo|Marco Polo|Marco Polo|Marco Polo
Galileo Galilei|Galileo Galilei;Galileo|Galileu Galilei;Galileu|Galilée|Galileo Galilei;Galileo
Giuseppe Garibaldi|Giuseppe Garibaldi;Garibaldi|Giuseppe Garibaldi;Garibaldi|Giuseppe Garibaldi;Garibaldi|Giuseppe Garibaldi;Garibaldi
Giuseppe Verdi|Giuseppe Verdi;Verdi|Giuseppe Verdi;Verdi|Giuseppe Verdi;Verdi|Giuseppe Verdi;Verdi
Mozart|Mozart;Wolfgang Amadeus Mozart|Mozart|Mozart|Mozart
Beethoven|Beethoven|Beethoven|Beethoven|Beethoven
Albert Einstein|Albert Einstein;Einstein|Albert Einstein;Einstein|Albert Einstein;Einstein|Albert Einstein;Einstein
Isaac Newton|Isaac Newton;Newton|Isaac Newton;Newton|Isaac Newton;Newton|Isaac Newton;Newton
Cicerone|Cicero|Cícero|Cicéron|Cicero
Nerone|Nero|Nero|Néron|Nero
Romolo|Romulus|Rômulo|Romulus|Romulus
Spartaco|Spartacus|Espártaco;Spartacus|Spartacus|Spartakus;Spartacus
Giovanna d'Arco|Joan of Arc|Joana d'Arc|Jeanne d'Arc|Jeanne d'Arc;Johanna von Orléans
Marie Curie|Marie Curie;Curie|Marie Curie;Curie|Marie Curie;Curie|Marie Curie;Curie
Cavour|Cavour|Cavour|Cavour|Cavour
Giotto|Giotto|Giotto|Giotto|Giotto
Archimede|Archimedes|Arquimedes|Archimède|Archimedes
Pitagora|Pythagoras|Pitágoras|Pythagore|Pythagoras
Socrate|Socrates|Sócrates|Socrate|Sokrates
Alessandro Magno|Alexander the Great;Alexander|Alexandre, o Grande;Alexandre|Alexandre le Grand;Alexandre|Alexander der Große;Alexander
Carlo Magno|Charlemagne|Carlos Magno|Charlemagne|Karl der Große
Attila|Attila|Átila|Attila|Attila
Tutankhamon|Tutankhamun|Tutancâmon|Toutankhamon|Tutanchamun
Maria Antonietta|Marie Antoinette|Maria Antonieta|Marie-Antoinette|Marie Antoinette
Charlie Chaplin|Charlie Chaplin;Chaplin|Charlie Chaplin;Carlitos;Chaplin|Charlie Chaplin;Charlot;Chaplin|Charlie Chaplin;Chaplin
Marilyn Monroe|Marilyn Monroe;Marilyn|Marilyn Monroe;Marilyn|Marilyn Monroe;Marilyn|Marilyn Monroe;Marilyn
Totò|Totò|Totò|Totò|Totò
Sophia Loren|Sophia Loren;Loren|Sophia Loren;Loren|Sophia Loren;Loren|Sophia Loren;Loren
Alberto Sordi|Alberto Sordi;Sordi|Alberto Sordi;Sordi|Alberto Sordi;Sordi|Alberto Sordi;Sordi
Federico Fellini|Federico Fellini;Fellini|Federico Fellini;Fellini|Federico Fellini;Fellini|Federico Fellini;Fellini
Luciano Pavarotti|Luciano Pavarotti;Pavarotti|Luciano Pavarotti;Pavarotti|Luciano Pavarotti;Pavarotti|Luciano Pavarotti;Pavarotti
Elvis Presley|Elvis Presley;Elvis|Elvis Presley;Elvis|Elvis Presley;Elvis|Elvis Presley;Elvis
Michael Jackson|Michael Jackson|Michael Jackson|Michael Jackson|Michael Jackson
William Shakespeare|William Shakespeare;Shakespeare|William Shakespeare;Shakespeare|William Shakespeare;Shakespeare|William Shakespeare;Shakespeare
Alessandro Manzoni|Alessandro Manzoni;Manzoni|Alessandro Manzoni;Manzoni|Alessandro Manzoni;Manzoni|Alessandro Manzoni;Manzoni
Pinocchio|Pinocchio|Pinóquio|Pinocchio|Pinocchio
Geppetto|Geppetto|Gepeto;Geppetto|Geppetto|Geppetto
la Fata Turchina|the Blue Fairy|a Fada Azul|la Fée bleue|die blaue Fee
Cenerentola|Cinderella|Cinderela|Cendrillon|Aschenputtel;Cinderella
Biancaneve|Snow White|Branca de Neve|Blanche-Neige|Schneewittchen
Cappuccetto Rosso|Little Red Riding Hood;Red Riding Hood|Chapeuzinho Vermelho|Le Petit Chaperon rouge|Rotkäppchen
la Bella Addormentata|Sleeping Beauty|a Bela Adormecida|la Belle au bois dormant|Dornröschen
il Gatto con gli stivali|Puss in Boots|o Gato de Botas|le Chat botté|der gestiefelte Kater
Pollicino|Tom Thumb|o Pequeno Polegar;Polegar|le Petit Poucet|der kleine Däumling;Däumling
Raperonzolo|Rapunzel|Rapunzel|Raiponce|Rapunzel
la Sirenetta|the Little Mermaid;Ariel|a Pequena Sereia;Ariel|la Petite Sirène;Ariel|die kleine Meerjungfrau;Arielle
il Principe Azzurro|Prince Charming|o Príncipe Encantado|le Prince charmant|der Märchenprinz;Traumprinz
Aladino|Aladdin|Aladim;Aladdin|Aladdin|Aladin;Aladdin
Peter Pan|Peter Pan|Peter Pan|Peter Pan|Peter Pan
Capitan Uncino|Captain Hook;Hook|Capitão Gancho|le Capitaine Crochet;Crochet|Käpt'n Hook;Captain Hook
Trilli|Tinker Bell;Tinkerbell|Sininho|la Fée Clochette;Clochette|Tinkerbell
Alice|Alice;Alice in Wonderland|Alice|Alice|Alice;Alice im Wunderland
Mary Poppins|Mary Poppins|Mary Poppins|Mary Poppins|Mary Poppins
Pippi Calzelunghe|Pippi Longstocking;Pippi|Píppi Meialonga;Pippi|Fifi Brindacier|Pippi Langstrumpf;Pippi
Babbo Natale|Santa Claus;Santa;Father Christmas|Papai Noel|le Père Noël|der Weihnachtsmann
la Befana|the Befana;Befana|a Befana;Befana|la Befana;Befana|die Befana;Befana
Robin Hood|Robin Hood|Robin Hood|Robin des Bois|Robin Hood
Zorro|Zorro|Zorro|Zorro|Zorro
Sherlock Holmes|Sherlock Holmes;Sherlock;Holmes|Sherlock Holmes;Sherlock|Sherlock Holmes;Sherlock|Sherlock Holmes;Sherlock
Don Chisciotte|Don Quixote|Dom Quixote|Don Quichotte|Don Quijote;Don Quixote
Dracula|Dracula;Count Dracula|Drácula|Dracula|Dracula;Graf Dracula
Frankenstein|Frankenstein|Frankenstein|Frankenstein|Frankenstein
Tarzan|Tarzan|Tarzan|Tarzan|Tarzan
Ulisse|Odysseus;Ulysses|Ulisses;Odisseu|Ulysse|Odysseus
Ercole|Hercules|Hércules|Hercule|Herkules
Achille|Achilles|Aquiles|Achille|Achilles
Zeus|Zeus;Jupiter|Zeus;Júpiter|Zeus;Jupiter|Zeus;Jupiter
Sandokan|Sandokan|Sandokan|Sandokan|Sandokan
Gulliver|Gulliver|Gulliver|Gulliver|Gulliver
Robinson Crusoe|Robinson Crusoe|Robinson Crusoé|Robinson Crusoé|Robinson Crusoe
D'Artagnan|D'Artagnan|D'Artagnan|D'Artagnan|D'Artagnan
il Piccolo Principe|the Little Prince|o Pequeno Príncipe|le Petit Prince|der kleine Prinz
Harry Potter|Harry Potter|Harry Potter|Harry Potter|Harry Potter
Gandalf|Gandalf|Gandalf|Gandalf|Gandalf
Superman|Superman|Super-Homem;Superman|Superman|Superman
Batman|Batman|Batman|Batman|Batman
Spider-Man|Spider-Man;Spiderman|Homem-Aranha;Spider-Man|Spider-Man|Spider-Man;Spiderman
Wonder Woman|Wonder Woman|Mulher-Maravilha;Wonder Woman|Wonder Woman|Wonder Woman
Hulk|Hulk|Hulk|Hulk|Hulk
Topolino|Mickey Mouse;Mickey|Mickey;Mickey Mouse|Mickey;Mickey Mouse|Micky Maus;Micky
Paperino|Donald Duck;Donald|Pato Donald;Donald|Donald Duck;Donald|Donald Duck;Donald
Paperon de' Paperoni|Scrooge McDuck;Scrooge|Tio Patinhas|Picsou|Dagobert Duck;Onkel Dagobert
Pippo|Goofy|Pateta|Dingo|Goofy
Asterix|Asterix|Asterix|Astérix|Asterix
Obelix|Obelix|Obelix|Obélix|Obelix
Tex Willer|Tex Willer;Tex|Tex Willer;Tex|Tex Willer;Tex|Tex Willer;Tex
Diabolik|Diabolik|Diabolik|Diabolik|Diabolik
Lupo Alberto|Lupo Alberto|Lupo Alberto|Lupo Alberto|Lupo Alberto
Braccio di Ferro|Popeye|Popeye|Popeye|Popeye
Snoopy|Snoopy|Snoopy|Snoopy|Snoopy
Lupin|Arsène Lupin;Lupin|Arsène Lupin;Lupin|Arsène Lupin;Lupin|Arsène Lupin;Lupin
Shrek|Shrek|Shrek|Shrek|Shrek
James Bond|James Bond;007;Bond|James Bond;007;Bond|James Bond;007;Bond|James Bond;007;Bond
Indiana Jones|Indiana Jones|Indiana Jones|Indiana Jones|Indiana Jones
Rocky|Rocky;Rocky Balboa|Rocky;Rocky Balboa|Rocky;Rocky Balboa|Rocky;Rocky Balboa
Fantozzi|Fantozzi|Fantozzi|Fantozzi|Fantozzi
King Kong|King Kong|King Kong|King Kong|King Kong
Darth Vader|Darth Vader|Darth Vader|Dark Vador|Darth Vader
Yoda|Yoda|Yoda|Yoda|Yoda
Ponzio Pilato|Pontius Pilate;Pilate|Pôncio Pilatos;Pilatos|Ponce Pilate;Pilate|Pontius Pilatus;Pilatus
Adamo|Adam|Adão|Adam|Adam
Noè|Noah|Noé|Noé|Noah
""")

# famosi quasi solo in Italia: escono quando giocano tutti in italiano
ONLY_IT = ("Cavour", "Totò", "Alberto Sordi", "Alessandro Manzoni", "la Befana", "Sandokan", "Tex Willer",
           "Diabolik", "Lupo Alberto", "Fantozzi")


def _character(names):
    """Il nome da mostrare, in ogni lingua, e poi tutti quelli accettati."""
    others = [o.split(";") for o in _OTHERS[names[0]]]
    shown = Tr(names[0], *(o[0] for o in others))
    accepted = dict.fromkeys([*names[1:], *(n for o in others for n in o)])
    return (shown, *(n for n in accepted if n != names[0]))


CHARACTERS = tuple(map(_character, IT))
