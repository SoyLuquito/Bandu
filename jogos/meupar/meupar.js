// Rally - Quem é meu par? (Party Game)
// Modo Juntos (1 dispositivo, SEM votação) + Modo Online (com votação)

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import {
    getFirestore, doc, setDoc, getDoc, updateDoc, deleteDoc,
    onSnapshot, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
import {
    getAuth, signInAnonymously, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";

// ============================================================
// FIREBASE
// ============================================================
const firebaseConfig = {
    apiKey: "AIzaSyBtTEr0O_CY1fwINvPyDAR0XxC2Y8P-abU",
    authDomain: "rally-ae562.firebaseapp.com",
    projectId: "rally-ae562",
    storageBucket: "rally-ae562.firebasestorage.app",
    messagingSenderId: "901583949711",
    appId: "1:901583949711:web:55361fdf42a828bf6305fa",
    measurementId: "G-NELGBWXQ81"
};

const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp);
const auth = getAuth(fbApp);

// ============================================================
// BANCO DE PALAVRAS
// ============================================================
const HINT_GROUPS = {
    animais: {
        "Animal do frio": ["Foca","Morsa","Urso-polar","Pinguim","Orca","Leopardo-das-neves","Rena","Lobo-do-ártico","Lebre-ártica","Narval"],
        "Animal peludo": ["Ovelha","Macaco","Cavalo","Porquinho-da-índia","Hamster","Morcego","Gambá","Canguru","Lhama","Doninha"],
        "Animal voador": ["Andorinha","Beija-flor","Pombo","Gaivota","Cegonha","Gavião","Mariposa","Libélula","Mosca","Vespa"],
        "Animal marinho": ["Estrela-do-mar","Água-viva","Cavalo-marinho","Tartaruga-marinha","Lontra","Foca","Mexilhão","Ouriço-do-mar","Peixe-palhaço","Arraia"],
        "Animal grande": ["Boi","Alce","Crocodilo","Canguru","Avestruz","Leão-marinho","Baleia-azul","Orangotango","Javali"],
        "Animal pequeno": ["Pulga","Cupim","Grilo","Besouro","Lagartixa","Rato","Sapo","Pintinho","Pardal","Percevejo"],
        "Animal da selva": ["Guepardo","Hiena","Rinoceronte","Zebra","Hipopótamo","Babuíno","Anta","Jaguatirica","Arara","Bicho-preguiça"],
        "Animal com pena": ["Pinguim","Pombo","Canário","Peru","Ganso","Cisne","Urubu","Falcão","Arara","Avestruz","Ema","Pavão"],
        "Animal com chifre": ["Vaca","Cabra","Antílope","Boi","Veado","Cervo","Rena","Alce","Búfalo"]
    },
    profissoes: {
        "Profissão da saúde": ["Médico","Enfermeiro","Dentista","Veterinário","Psicólogo","Fisioterapeuta","Farmacêutico","Nutricionista","Cuidador"],
        "Profissão de risco": ["Bombeiro","Policial","Soldado","Segurança","Piloto","Soldador","Eletricista","Mergulhador"],
        "Profissão da construção": ["Pedreiro","Pintor","Eletricista","Encanador","Marceneiro","Arquiteto","Engenheiro","Soldador","Mestre de obras","Carpinteiro"],
        "Profissão da cozinha": ["Padeiro","Confeiteiro","Cozinheiro","Garçom","Barista","Churrasqueiro","Sushiman","Sommelier","Açougueiro","Pizzaiolo"],
        "Profissão do transporte": ["Motorista","Piloto","Taxista","Entregador","Caminhoneiro","Maquinista","Marinheiro","Comissário","Motoboy"],
        "Profissão artística": ["Ator","Cantor","Dançarino","Palhaço","Mágico","Dublador","Fotógrafo","Escultor"],
        "Profissão da beleza": ["Cabeleireiro","Barbeiro","Maquiador","Tatuador","Costureiro","Manicure","Designer de sobrancelhas","Modelo"],
        "Profissão da tecnologia": ["Programador","Técnico de informática","Engenheiro"],
        "Profissão do esporte": ["Treinador","Árbitro","Personal trainer","Jogador","Nadador","Atleta","Ginasta","Ciclista","Instrutor"],
        "Profissão de atendimento": ["Vendedor","Garçom","Recepcionista","Comissário","Guia","Corretor"],
        "Profissão noturna": ["Segurança","Porteiro","Vigia","DJ","Motorista","Frentista"]
    },
    objetos: {
        "Objeto Quente": ["Fogueira","Fogão","Vela","Fósforo","Churrasqueira","Chaleira","Torradeira","Secador de Cabelo","Ferro de Passar","Aquecedor","Lareira","Forno"],
        "Eletrônico": ["Celular","Televisão","Computador","Notebook","Tablet","Caixa de Som","Microfone","Fone de Ouvido"],
        "Objeto de Bolso": ["Celular","Moeda","Chave","Carteira","Clipe de Papel","Chaveiro","Isqueiro","Cartão de Crédito","Fone de Ouvido","Pen Drive"],
        "Objeto de Limpeza": ["Vassoura","Rodo","Balde","Aspirador de Pó","Detergente","Sabão","Esponja","Pano de Chão","Luva de Borracha","Rodo de Pia","Escova de Limpeza","Desinfetante"],
        "Objeto de Cozinha": ["Panela","Frigideira","Micro-ondas","Liquidificador","Fogão","Saca-rolhas","Tábua de Corte","Colher de Pau","Espátula","Ralador","Faca","Garfo","Concha","Peneira","Batedeira","Cafeteira","Chaleira","Torradeira"],
        "Eletrodoméstico": ["Geladeira","Televisão","Computador","Ventilador","Liquidificador","Micro-ondas","Máquina de Lavar","Aspirador de Pó","Fogão"],
        "Banheiro": ["Sabonete","Toalha","Escova de Dentes","Pente","Secador de Cabelo","Espelho","Batom","Shampoo","Condicionador","Papel Higiênico","Desodorante","Pasta de dente","Toalha de Rosto"]
    },
    comidas: {
        "Comida Doce": ["Brigadeiro","Pudim","Sorvete","Açaí","Bolo de Chocolate","Torta de Limão","Donut","Churros","Chocolate","Bala","Pirulito","Biscoito","Gelatina","Goiabada","Doce de Leite","Cocada","Pé de Moleque","Milk-shake"],
        "Comida Salgada": ["Pizza","Hambúrguer","Batata Frita","Cachorro-quente","Pastel","Coxinha","Pão de Queijo","Empada","Kibe","Churrasco","Frango Assado","Peixe Frito","Salgadinho","Amendoim","Castanha"],
        "Comida Gelada": ["Sorvete","Açaí","Milk-shake","Refrigerante","Cerveja","Limonada","Iogurte"],
        "Comida Brasileira": ["Feijoada","Brigadeiro","Coxinha","Pão de Queijo","Pamonha","Canjica","Cocada","Pé de Moleque","Goiabada","Açaí","Tapioca","Farofa","Caipirinha"],
        "Fruta": ["Maçã","Banana","Laranja","Morango","Uva","Melancia","Melão","Abacaxi","Manga","Maracujá","Limão","Pêssego","Coco","Mexerica","Kiwi","Cereja","Goiaba","Mamão"],
        "Bebida": ["Café","Chá","Refrigerante","Milk-shake","Vinho","Cerveja","Água de Coco","Limonada","Suco de Laranja"],
        "Comida de Festa": ["Brigadeiro","Pipoca","Bolo","Coxinha","Pastel","Salgadinho","Pirulito","Bala"]
    },
    filmes: {
        "Super-Herói": ["Homem-Aranha","Batman","Superman","Homem de Ferro","Vingadores","Pantera Negra","Coringa","Thor","Capitão América","Doutor Estranho","Guardiões da Galáxia","Mulher-Maravilha","Flash","Aquaman","Lanterna Verde","Deadpool","Wolverine","Hulk","Viúva Negra","Homem-Formiga","Cyborg","Demolidor","Motoqueiro Fantasma","Surfista Prateado"],
        "Animação": ["O Rei Leão","Toy Story","Shrek","Procurando Nemo","Os Incríveis","Frozen","Moana","Detona Ralph","Monstros S.A.","Carros","Divertida Mente","Encanto","Kung Fu Panda","Madagascar","Meu Malvado Favorito","A Era do Gelo","Aladdin","A Bela e a Fera","Cinderela","A Pequena Sereia","Mulan","Pocahontas","Hercules","Tarzan","Up - Altas Aventuras","WALL-E","Ratatouille","Coraline"],
        "Série": ["Stranger Things","Round 6","Game of Thrones","Breaking Bad","La Casa de Papel","The Walking Dead","Friends","The Office","Os Simpsons","Chaves"],
        "Filme de Terror": ["Pânico","A Hora do Pesadelo","Sexta-Feira 13","O Iluminado","It - A Coisa","Atividade Paranormal","Invocação do Mal","Coraline","O Exorcista","O Massacre da Serra Elétrica","Annabelle","O Chamado","O Grito"],
        "Filme de Ficção": ["Star Wars","Matrix","Avatar","Jurassic Park","De Volta para o Futuro","Transformers","Interestelar","Harry Potter","Jogos Vorazes","Divergente","O Senhor dos Anéis"],
        "Filme de Comédia": ["Shrek","As Branquelas","Se Beber, Não Case!","O Máskara","Debi & Lóide","Todo Mundo em Pânico","Superbad","Esqueceram de Mim"]
    },
    futebol: {
        "Brasileiro em atividade": ["Neymar","Vinícius Júnior","Rodrygo","Raphinha","Richarlison","Endrick","Gabriel Jesus","Bruno Guimarães","Alisson","Ederson","Thiago Silva","Marquinhos","Lucas Paquetá","Philippe Coutinho","Hulk","Éder Militão","Gabriel Martinelli","Casemiro"],
        "Brasileiro aposentado": ["Pelé","Ronaldo Fenômeno","Ronaldinho Gaúcho","Romário","Kaká","Rivaldo","Zico","Sócrates","Garrincha","Roberto Carlos","Cafu","Dida","Bebeto","Adriano Imperador","Juninho Pernambucano","Marcos","Rogério Ceni","Taffarel","Denílson"],
        "Jogador sul-americano em atividade": ["Lionel Messi","Ángel Di María","Lautaro Martínez","Julián Álvarez","Enzo Fernández","Rodrigo De Paul","Paulo Dybala","Luis Suárez","Federico Valverde","Darwin Núñez","James Rodríguez","Luis Díaz","Arturo Vidal","Alexis Sánchez","Vinícius Júnior","Rodrygo","Raphinha","Richarlison","Endrick","Gabriel Jesus","Bruno Guimarães","Casemiro"],
        "Jogador sul-americano aposentado": ["Diego Maradona","Sergio Agüero","Carlos Valderrama","Paolo Guerrero","Carlos Tévez","Pelé","Ronaldo Fenômeno","Ronaldinho Gaúcho","Romário","Kaká","Rivaldo","Zico","Sócrates","Garrincha","Roberto Carlos","Cafu","Bebeto","Adriano Imperador"],
        "Jogador europeu em atividade": ["Cristiano Ronaldo","Kylian Mbappé","Antoine Griezmann","Lamine Yamal","Rodri","Harry Kane","Jude Bellingham","Bukayo Saka","Phil Foden","Manuel Neuer","Jamal Musiala","Virgil van Dijk","Erling Haaland","Robert Lewandowski","Rafael Leão","Kevin De Bruyne","Romelu Lukaku","Declan Rice","Cole Palmer","Pedri","Gavi","Luka Modrić","Bruno Fernandes","Bernardo Silva","Alexander Isak","Martin Ødegaard","Desirré Doué","Khvicha Kvaratskhelia"],
        "Jogador europeu aposentado": ["Zinedine Zidane","Thierry Henry","Karim Benzema","Xavi","Andrés Iniesta","Sergio Ramos","Iker Casillas","Carles Puyol","David Beckham","Franz Beckenbauer","Toni Kroos","Paolo Maldini","Gianluigi Buffon","Johan Cruyff","Ruud Gullit","Gareth Bale","Zlatan Ibrahimović","Eusébio","Petr Čech","Eden Hazard","Clarence Seedorf","Wayne Rooney"],
        "Time brasileiro": ["Corinthians","Palmeiras","São Paulo","Santos","Flamengo","Fluminense","Botafogo","Vasco da Gama","Grêmio","Internacional","Atlético Mineiro","Cruzeiro","Bahia","Vitória","Sport Recife","Fortaleza","Ceará","Athletico Paranaense","Coritiba","Goiás","Cuiabá","Red Bull Bragantino","América Mineiro","Chapecoense","Ponte Preta","Guarani","Portuguesa","Juventude","Avaí","Náutico","Santa Cruz","Paysandu","Remo","Atlético Goianiense","Criciúma","Mirassol","São Bernardo","Ituano","Novorizontino","Ferroviária"],
        "Time europeu": ["Real Madrid","Barcelona","Atlético de Madrid","Manchester United","Manchester City","Liverpool","Arsenal","Chelsea","Tottenham","Bayern de Munique","Borussia Dortmund","Bayer Leverkusen","RB Leipzig","Juventus","Milan","Inter de Milão","Napoli","Roma","Lazio","Paris Saint-Germain","Olympique de Marseille","Lyon","Monaco","Ajax","Benfica","Porto","Sporting","Celtic","Rangers","Galatasaray","Fenerbahçe","Real Sociedad","Olympiacos"],
        "Seleção": ["Brasil","Argentina","Uruguai","Colômbia","Chile","Paraguai","Peru","Bolívia","México","Estados Unidos","Inglaterra","França","Alemanha","Espanha","Portugal","Itália","Holanda","Bélgica","Croácia","Dinamarca","Noruega","Japão","Coreia do Sul","Austrália","Arábia Saudita","Marrocos","Egito","Costa do Marfim","África do Sul","Catar","Turquia","País de Gales"],
        "Técnico de futebol": ["Carlo Ancelotti","Pep Guardiola","José Mourinho","Jürgen Klopp","Abel Ferreira","Dorival Júnior","Tite","Felipão","Pofexô Luxemburgo","Zagallo","Fernando Diniz","Rogério Ceni","Renato Gaúcho","Jorge Jesus","Mano Menezes","Zinedine Zidane","Diego Simeone","Luis Enrique"],
        "Posição do futebol": ["Goleiro","Zagueiro","Lateral-direito","Lateral-esquerdo","Ala","Primeiro volante","Segundo volante","Meia central","Meia ofensivo","Armador","Ponta-direita","Ponta-esquerda","Centroavante","Segundo atacante","Falso nove"],
        "Campeonato brasileiro": ["Brasileirão","Copa do Brasil","Supercopa do Brasil","Libertadores","Copa Sul-Americana","Recopa Sul-Americana","Copinha","Campeonato Paulista","Campeonato Carioca","Campeonato Mineiro","Campeonato Gaúcho","Campeonato Baiano","Copa do Nordeste"],
        "Campeonato de seleções": ["Copa do Mundo","Copa América","Eurocopa","Jogos Olímpicos","Copa Africana de Nações","Liga das Nações","Copa das Confederações","Finalíssima"],
        "Campeonato europeu": ["Liga dos Campeões","Liga Europa","Conference League","Mundial de Clubes","Intercontinental","Premier League","La Liga","Serie A italiana","Bundesliga","Ligue 1","Eredivisie (Liga da Holanda)","Primeira Liga (Portugal)","Copa da Inglaterra","Copa do Rei (Espanha)"]
    },
    marvelDC: {
        "Herói da Marvel": ["Homem-Aranha","Homem de Ferro","Capitão América","Thor","Hulk","Doutor Estranho","Pantera Negra","Wolverine","Deadpool","Demolidor","Capitã Marvel","Feiticeira Escarlate","Visão","Homem-Formiga","Gavião Arqueiro","Viúva Negra","Senhor das Estrelas","Groot","Falcão","Motoqueiro Fantasma"],
        "Herói da DC": ["Batman","Superman","Mulher-Maravilha","Flash","Aquaman","Lanterna Verde","Ciborgue","Shazam","Supergirl","Robin","Asa Noturna","Batgirl","Besouro Azul","Arqueiro Verde","Caçador de Marte","Ravena","Estelar","Mutano","Canário Negro","Zatanna"],
        "Vilão da Marvel": ["Thanos","Loki","Duende Verde","Doutor Destino","Magneto","Venom","Ultron","Kang","Caveira Vermelha","Hela","Killmonger","Mysterio","Abutre","Rei do Crime","Dormammu","Apocalipse","Galactus","Duende Macabro","Dentes-de-Sabre","Mandarim"],
        "Vilão da DC": ["Coringa","Lex Luthor","Darkseid","Arlequina","Charada","Pinguim","Duas-Caras","Bane","Espantalho","Exterminador","Sinestro","Brainiac","General Zod","Mulher-Leopardo","Adão Negro","Sr. Frio","Gorila Grodd","Ares"],
        "Filme do MCU": ["Homem de Ferro","Os Vingadores","Thor: Ragnarok","Pantera Negra","Capitão América: Guerra Civil","Doutor Estranho","Guardiões da Galáxia","Homem-Aranha: Sem Volta para Casa","Vingadores: Ultimato","Vingadores: Guerra Infinita","Capitã Marvel","Homem-Formiga","Shang-Chi","Eternos","Viúva Negra","Thor: Amor e Trovão","Deadpool & Wolverine","Homem-Aranha: De Volta ao Lar","Pantera Negra: Wakanda Para Sempre","As Marvels"],
        "Equipe de heróis": ["Vingadores","X-Men","Quarteto Fantástico","Guardiões da Galáxia","Liga da Justiça","Jovens Titãs","Esquadrão Suicida","Sociedade da Justiça","Defensores","Inumanos","Aves de Rapina","Thunderbolts"],
        "Identidade secreta de herói": ["Peter Parker","Bruce Wayne","Clark Kent","Tony Stark","Matt Murdock","Barry Allen","Steve Rogers","Dick Grayson","T'Challa","Oliver Queen","Wade Wilson","Bruce Banner","Natasha Romanoff"],
        "Personagem dos X-Men": ["Wolverine","Professor Xavier","Magneto","Tempestade","Ciclope","Jean Grey","Mística","Noturno","Fera","Gambit","Vampira","Colossus"]
    },
    disney: {
        "Filme da Disney": [
            "Branca de Neve e os Sete Anões","Pinóquio","Dumbo","Bambi","Cinderela","Alice no País das Maravilhas","Peter Pan","A Dama e o Vagabundo","A Bela Adormecida","101 Dálmatas","A Espada Era a Lei","Mogli: O Menino Lobo","Os Aristogatas","Robin Hood","Bernardo e Bianca","O Cão e a Raposa","O Caldeirão Mágico","A Pequena Sereia","A Bela e a Fera","Aladdin","O Rei Leão","Pocahontas","O Corcunda de Notre Dame","Hércules","Mulan","Tarzan","Dinossauro","A Nova Onda do Imperador","Atlantis: O Reino Perdido","Lilo & Stitch","Planeta do Tesouro","Irmão Urso","Nem que a Vaca Tussa","O Galinho Chicken Little","A Família do Futuro","Bolt: Supercão","A Princesa e o Sapo","Enrolados","O Ursinho Pooh","Detona Ralph","Frozen: Uma Aventura Congelante","Operação Big Hero","Zootopia","Moana","WiFi Ralph","Frozen 2","Raya e o Último Dragão","Encanto","Moana 2","Zootopia 2",
            "Toy Story","Vida de Inseto","Toy Story 2","Monstros S.A.","Procurando Nemo","Os Incríveis","Carros","Ratatouille","WALL-E","Up: Altas Aventuras","Toy Story 3","Carros 2","Valente","Universidade Monstros","Divertida Mente","O Bom Dinossauro","Procurando Dory","Carros 3","Viva: A Vida é uma Festa","Os Incríveis 2","Toy Story 4","Dois Irmãos","Soul","Luca","Red: Crescer é uma Fera","Lightyear","Elementos","Divertida Mente 2","Elio","Toy Story 5",
            "Piratas do Caribe","Abracadabra","Mary Poppins","Se Meu Fusca Falasse","Tron: O Legado","Sexta-Feira Muito Louca","Operação Babá","A Montanha Enfeitiçada","O Aprendiz de Feiticeiro","O Diário de um Banana"
        ],
        "Princesa da Disney": [
            "Branca de Neve","Cinderela","Aurora","Ariel","Bela","Jasmine","Pocahontas","Mulan","Tiana","Rapunzel","Merida","Elsa","Anna","Moana","Vanellope","Megara","Esmeralda"
        ],
        "Personagem da Disney": [
            "Mickey Mouse","Minnie Mouse","Pato Donald","Pateta","Pluto","Tio Patinhas","Margarida","Stitch","Lilo","Nani","Simba","Nala","Timão","Pumba","Mufasa","Zazu","Rafiki","Ariel","Sebastião","Linguado","Rapunzel","Flynn Rider","Pascal","Elsa","Anna","Olaf","Kristoff","Sven","Bela","Fera","Lumière","Horloge","Gaston","Aladdin","Gênio","Abu","Jasmine","Rajah","Mulan","Mushu","Hércules","Megara","Hades","Tarzan","Jane","Pocahontas","Moana","Maui","Tiana","Naveen","Louis","Baymax","Hiro","Ralph","Vanellope","Conserta Felix","Judy Hopps","Nick Wilde","Balu","Mogli","Bagheera","Robin Hood","Dumbo","Bambi","Pinóquio","Gepeto","Grilo Falante","Peter Pan","Wendy","Sininho","Capitão Gancho","Alice","Chapeleiro Maluco","Coelho Branco","Gato de Cheshire","Ursinho Pooh","Leitão","Tigrão","Bolt","Chicken Little","Kuzco","Pacha","Kronk","Woody","Buzz Lightyear","Jessie","Rex","Slinky","Porquinho","Lotso","Senhor Cabeça de Batata","Forky","Relâmpago McQueen","Mate","Sally","Doc Hudson","Mike Wazowski","Sulley","Boo","Nemo","Dory","Marlin","Remy","Linguini","WALL-E","Eva","Carl Fredricksen","Russell","Alegria","Tristeza","Raiva","Medo","Nojinho","Ansiedade","Riley","Miguel Rivera","Héctor","Ernesto de la Cruz","Merida","Luca","Alberto"
        ],
        "Vilão da Disney": [
            "Rainha Má","Malévola","Capitão Gancho","Cruella de Vil","Úrsula","Jafar","Scar","Hades","Frollo","Gaston","Yzma","Dr. Facilier","Mãe Gothel","Hans","Tamatoa","Rei Doce","Síndrome","Zurg","Davy Jones","Ernesto de la Cruz"
        ]
    },
    teatroMusical: {
        "Protagonista de Teatro Musical": [
            "Elphaba (Wicked)","Glinda (Wicked)","Alexander Hamilton (Hamilton)","Eliza Hamilton (Hamilton)","Jean Valjean (Les Misérables)","Fantine (Les Misérables)","Cosette (Les Misérables)","Éponine (Les Misérables)","O Fantasma (O Fantasma da Ópera)","Christine Daaé (O Fantasma da Ópera)","Sweeney Todd (Sweeney Todd)","Maria (West Side Story)","Tony (West Side Story)","Danny Zuko (Grease)","Sandy (Grease)","Elle Woods (Legalmente Loira)","Regina George (Meninas Malvadas)","Cady Heron (Meninas Malvadas)","Lydia Deetz (Beetlejuice)","Beetlejuice (Beetlejuice)","Wandinha Addams (A Família Addams)","Mary Poppins (Mary Poppins)","Matilda (Matilda)","Billy Elliot (Billy Elliot)","Shrek (Shrek: O Musical)","Fiona (Shrek: O Musical)","Donna Sheridan (Mamma Mia!)","Sophie Sheridan (Mamma Mia!)","Simba (O Rei Leão)","Ariel (A Pequena Sereia)","Aladdin (Aladdin)","Bela (A Bela e a Fera)","Elsa (Frozen)","Anna (Frozen)","Lola (Kinky Boots)","Charlie Price (Kinky Boots)","Jenna (Waitress)","Evan Hansen (Dear Evan Hansen)","Veronica Sawyer (Heathers)","Eurydice (Hadestown)","Orpheus (Hadestown)","Eva Perón (Evita)","Maria Rainer (A Noviça Rebelde)","Velma Kelly (Chicago)","Roxie Hart (Chicago)","Effie White (Dreamgirls)","Deena Jones (Dreamgirls)","Celie (A Cor Púrpura)","Frankie Valli (Jersey Boys)","Tracy Turnblad (Hairspray)","Sally Bowles (Cabaret)","Zach (A Chorus Line)","Fanny Brice (Funny Girl)","Dorothy Gale (O Mágico de Oz)"
        ],
        "Coadjuvante de Teatro Musical": [
            "Fiyero (Wicked)","Nessarose (Wicked)","Aaron Burr (Hamilton)","Angelica Schuyler (Hamilton)","George Washington (Hamilton)","Lafayette (Hamilton)","Javert (Les Misérables)","Marius (Les Misérables)","Enjolras (Les Misérables)","Raoul (O Fantasma da Ópera)","Sra. Lovett (Sweeney Todd)","Johanna (Sweeney Todd)","Anita (West Side Story)","Riff (West Side Story)","Rizzo (Grease)","Kenickie (Grease)","Sonny (Grease)","Emmett (Legalmente Loira)","Vivian Kensington (Legalmente Loira)","Professor Callahan (Legalmente Loira)","Paulette Bonafonté (Legalmente Loira)","Warner Huntington III (Legalmente Loira)","Aaron Samuels (Meninas Malvadas)","Janis (Meninas Malvadas)","Damian (Meninas Malvadas)","Gretchen Wieners (Meninas Malvadas)","Karen Smith (Meninas Malvadas)","Barbara Maitland (Beetlejuice)","Adam Maitland (Beetlejuice)","Morticia Addams (A Família Addams)","Gomez Addams (A Família Addams)","Fester Addams (A Família Addams)","Tropeço (A Família Addams)","Bert (Mary Poppins)","Srta. Honey (Matilda)","Sr. Wormwood (Matilda)","Sra. Wormwood (Matilda)","Sra. Wilkinson (Billy Elliot)","Burro (Shrek: O Musical)","Tanya (Mamma Mia!)","Rosie (Mamma Mia!)","Sam Charmichael (Mamma Mia!)","Harry Bright (Mamma Mia!)","Bill Austin (Mamma Mia!)","Timão (O Rei Leão)","Pumba (O Rei Leão)","Mufasa (O Rei Leão)","Nala (O Rei Leão)","Príncipe Eric (A Pequena Sereia)","Rei Tritão (A Pequena Sereia)","Linguado (A Pequena Sereia)","Sebastião (A Pequena Sereia)","Jasmine (Aladdin)","Gênio (Aladdin)","Fera (A Bela e a Fera)","Lefou (A Bela e a Fera)","Lumiere (A Bela e a Fera)","Srta. Potts (A Bela e a Fera)","Madame de la Grande Bouché (A Bela e a Fera)","Babette (A Bela e a Fera)","Olaf (Frozen)","Dmitry (Anastasia)","Dr. Pomatter (Waitress)","Connor Murphy (Dear Evan Hansen)","Heather McNamara (Heathers)","Heather Duke (Heathers)","Martha Dunnstock (Heathers)","Kurt Kelly (Heathers)","Ram Sweeney (Heathers)","Persephone (Hadestown)","Hermes (Hadestown)","A Rainha (Six)","Catarina de Aragão (Six)","Ana Bolena (Six)","Jane Seymour (Six)","Capitão von Trapp (A Noviça Rebelde)","Billy Flynn (Chicago)","Lorrel Robinson (Dreamgirls)","Curtis Taylor Jr. (Dreamgirls)","C.C. White (Dreamgirls)","Nettie (A Cor Púrpura)","Albert Mister (A Cor Púrpura)","Shug Avery (A Cor Púrpura)","Sofia (A Cor Púrpura)","Harpo (A Cor Púrpura)","Squeak Gralha (A Cor Púrpura)","Edna Turnblad (Hairspray)","Wilbur Turnblad (Hairspray)","Corny Collins (Hairspray)","Penny Pingleton (Hairspray)","Link Larkin (Hairspray)","Amber Von Tussle (Hairspray)","Maybelle (Hairspray)","Seaweed (Hairspray)","The Emcee (Cabaret)","Cliff Bradshaw (Cabaret)","Cassie (A Chorus Line)","Larry (A Chorus Line)","Bobby Mills (A Chorus Line)","Mike Costa (A Chorus Line)","Sheila Bryant (A Chorus Line)","Judy Turner (A Chorus Line)","Nicky Arnstein (Funny Girl)","Chapeuzinho Vermelho (Into the Woods)","Cinderella (Into the Woods)","O Padeiro (Into the Woods)","Espantalho (O Mágico de Oz)","Homem de Lata (O Mágico de Oz)","Leão Covarde (O Mágico de Oz)","Sininho (Peter Pan)"
        ],
        "Vilão de Teatro Musical": [
            "O Mágico de Oz (Wicked)","Madame Morrible (Wicked)","Javert (Les Misérables)","Callahan (Legalmente Loira)","Regina George (Meninas Malvadas)","Miss Hannigan (Annie)","Diretora Trunchbull (Matilda)","Lord Farquaad (Shrek: O Musical)","Scar (O Rei Leão)","Úrsula (A Pequena Sereia)","Gaston (A Bela e a Fera)","Heather Chandler (Heathers)","J.D. (Heathers)","Hades (Hadestown)","Curtis Taylor Jr. (Dreamgirls)","Velma Von Tussle (Hairspray)","A Bruxa (Into the Woods)","Capitão Gancho (Peter Pan)"
        ],
        "Musical da Broadway": [
            "Wicked","Hamilton","Les Misérables","O Fantasma da Ópera","Sweeney Todd","West Side Story","Grease","Legalmente Loira","Meninas Malvadas","Beetlejuice","A Família Addams","Mary Poppins","Annie","Matilda","Billy Elliot","Shrek: O Musical","Mamma Mia!","O Rei Leão","A Pequena Sereia","Aladdin","A Bela e a Fera","Frozen","Anastasia","Kinky Boots","Waitress","Dear Evan Hansen","Heathers","Hadestown","Pippin","Six","Evita","O Homem de La Mancha","A Noviça Rebelde","Chicago","Dreamgirls","A Cor Púrpura","Jersey Boys","MJ: O Musical","Tina: The Tina Turner Musical","Hairspray","Cabaret","A Chorus Line","Funny Girl","Into the Woods","Peter Pan","O Mágico de Oz","O Livro de Mórmon","O Despertar da Primavera","Rent","Once","Moulin Rouge!","A Pequena Loja dos Horrores","Cats","Natasha, Pierre & The Great Comet of 1812","Rocky: O Musical","O Guarda-Costas","O Rei do Show","O Jovem Frankenstein","O Corcunda de Notre Dame","Charlie e a Fábrica de Chocolate","A Escola de Rock"
        ],
        "Musical que tem filme": [
            "Les Misérables","O Fantasma da Ópera","Sweeney Todd","West Side Story","Grease","Legalmente Loira","Meninas Malvadas","Beetlejuice","A Família Addams","Mary Poppins","Annie","Matilda","Billy Elliot","Shrek: O Musical","Mamma Mia!","O Rei Leão","A Pequena Sereia","Aladdin","A Bela e a Fera","Frozen","Anastasia","Dear Evan Hansen","A Noviça Rebelde","Chicago","Dreamgirls","A Cor Púrpura","Jersey Boys","Hairspray","Cabaret","Funny Girl","Into the Woods","Peter Pan","O Mágico de Oz","Rent","Once","Moulin Rouge!","A Pequena Loja dos Horrores","Cats","O Guarda-Costas","O Rei do Show","O Corcunda de Notre Dame","Charlie e a Fábrica de Chocolate","A Escola de Rock","Lala land"
        ]
    }
};

const THEME_LABELS = {
    animais: 'Animais',
    profissoes: 'Profissões',
    objetos: 'Objetos',
    comidas: 'Comidas',
    filmes: 'Filmes & Séries',
    futebol: 'Futebol',
    marvelDC: 'Marvel & DC',
    disney: 'Disney',
    teatroMusical: 'Teatro Musical'
};

// ============================================================
// CONSTANTES
// ============================================================
const MAX_PLAYERS = 14;
const MIN_PLAYERS = 5;
const CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 6;
const REVEAL_GRACE_MS = 3000;

// ============================================================
// ESTADO
// ============================================================
const state = {
    gameMode: null,
    local: {
        players: [],
        impostorCount: 1,
        impostorMode: 'blind',
        selectedThemes: new Set(),
        pairs: [],
        playerPairInfo: {},
        impostorPairInfo: {},
        currentHint: '',
        impostorNames: [],
        revealIndex: 0,
        revealOrder: [],
        firstSpeaker: null,
        isRolling: false,
        isTransitioning: false,
        inGame: false
    },
    online: {
        uid: null,
        playerName: null,
        roomCode: null,
        roomRef: null,
        roomData: null,
        unsubscribeRoom: null,
        isHost: false,
        roleConfirmed: false,
        roleRevealed: false,
        myVote: null,
        voteSubmitted: false,
        revealedCardUid: null,
        writeTimerInterval: null,
        lastPhaseKey: null,
        lastPlayerOnTurn: null,
        pendingAction: null,
        roomCodeVisible: false
    }
};

// ============================================================
// HELPERS
// ============================================================
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function generateRoomCode() {
    let code = '';
    for (let i = 0; i < CODE_LENGTH; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return code;
}
function getImpostorRules(numPlayers) {
    const map = {
        5: { fixed: 1, options: [1] },
        6: { fixed: 2, options: [2] },
        7: { fixed: null, options: [1, 3] },
        8: { fixed: 2, options: [2] },
        9: { fixed: 3, options: [3] },
        10: { fixed: null, options: [2, 4] },
        11: { fixed: null, options: [3, 5] },
        12: { fixed: null, options: [2, 4] },
        13: { fixed: null, options: [3, 5] },
        14: { fixed: null, options: [2, 4] }
    };
    return map[numPlayers] || null;
}
function getHintGroupsForThemes(themeSet) {
    const result = [];
    Array.from(themeSet).forEach(cat => {
        const groups = HINT_GROUPS[cat];
        if (!groups) return;
        Object.keys(groups).forEach(hint => {
            const words = groups[hint].map(word => ({ word, hint }));
            result.push({ hint, words });
        });
    });
    return result;
}
function getPlayersArray(roomData) {
    if (!roomData || !roomData.jogadores) return [];
    return Object.entries(roomData.jogadores).map(([uid, p]) => ({ uid, ...p }));
}
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[c]));
}

// ============================================================
// DOM
// ============================================================
const screens = {
    home: document.getElementById('homeScreen'),
    config: document.getElementById('configScreen'),
    reveal: document.getElementById('revealScreen'),
    sort: document.getElementById('sortScreen'),
    playing: document.getElementById('playingScreen'),
    vote: document.getElementById('voteScreen'), // só usada pelo online, se precisar
    result: document.getElementById('resultScreen'),
    onlineMenu: document.getElementById('onlineMenuScreen'),
    lobby: document.getElementById('lobbyScreen'),
    onlineReveal: document.getElementById('onlineRevealScreen'),
    onlineWrite: document.getElementById('onlineWriteScreen'),
    onlineVote: document.getElementById('onlineVoteScreen'),
    onlineResult: document.getElementById('onlineResultScreen')
};

const exitModal = document.getElementById('exitModal');
const nameModal = document.getElementById('nameModal');
const nameInput = document.getElementById('nameInput');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText = document.getElementById('loadingText');

function showScreen(key) {
    Object.keys(screens).forEach(k => {
        if (k === key) screens[k].classList.remove('hidden');
        else screens[k].classList.add('hidden');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
function showLoading(text = 'Carregando...') {
    loadingText.innerText = text;
    loadingOverlay.classList.remove('hidden');
}
function hideLoading() { loadingOverlay.classList.add('hidden'); }

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();
});

// ============================================================
// MODAL NOME
// ============================================================
function askName(callback) {
    nameInput.value = '';
    nameModal.classList.remove('hidden');
    setTimeout(() => nameInput.focus(), 100);
    const cleanup = () => {
        nameModal.classList.add('hidden');
        nameInput.removeEventListener('keydown', onKey);
        document.getElementById('confirmNameBtn').removeEventListener('click', onConfirm);
        document.getElementById('cancelNameBtn').removeEventListener('click', onCancel);
    };
    const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); onConfirm(); } };
    const onConfirm = () => {
        const v = nameInput.value.trim();
        if (!v) { nameInput.focus(); return; }
        cleanup(); callback(v);
    };
    const onCancel = () => { cleanup(); callback(null); };
    nameInput.addEventListener('keydown', onKey);
    document.getElementById('confirmNameBtn').addEventListener('click', onConfirm);
    document.getElementById('cancelNameBtn').addEventListener('click', onCancel);
}

// ============================================================
// NAVEGAÇÃO EM CASCATA
// ============================================================
document.querySelectorAll('[data-back-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
        const level = btn.dataset.backLevel;

        if (level === 'home') {
            exitModal.classList.remove('hidden');
            return;
        }

        if (level === 'config') {
            if (state.local.inGame) {
                exitModal.classList.remove('hidden');
            } else {
                showScreen('home');
            }
            return;
        }

        if (level === 'game') {
            if (state.gameMode === 'local') {
                state.local.inGame = false;
                renderLocalConfig();
                showScreen('config');
            } else {
                if (state.online.roomCode) {
                    renderLobby();
                    showScreen('lobby');
                } else {
                    showScreen('onlineMenu');
                }
            }
            return;
        }

        if (level === 'onlineMenu') {
            showScreen('home');
            return;
        }
    });
});

// ============================================================
// MENU DE MODOS
// ============================================================
document.getElementById('modeLocalBtn').addEventListener('click', () => {
    state.gameMode = 'local';
    state.local.inGame = false;
    renderLocalConfig();
    showScreen('config');
});

document.getElementById('modeOnlineBtn').addEventListener('click', async () => {
    state.gameMode = 'online';
    state.online.roomCodeVisible = false;
    showScreen('onlineMenu');
    const ok = await ensureAuth();
    if (!ok) { showScreen('home'); }
});

// ============================================================
// ============== MODO LOCAL (SEM VOTAÇÃO) ====================
// ============================================================
const localInputs = { player: document.getElementById('playerInput') };
const localLists = { player: document.getElementById('playerList') };

function refreshLocalPlayerList() {
    localLists.player.innerHTML = '';
    state.local.players.forEach((name, i) => {
        const li = document.createElement('li');
        li.className = 'tag-item';
        li.innerHTML = `<span>${name}</span><button type="button" aria-label="Remover">&times;</button>`;
        li.querySelector('button').addEventListener('click', () => {
            state.local.players.splice(i, 1);
            refreshLocalPlayerList();
            updateImpostorDisplay();
        });
        localLists.player.appendChild(li);
    });
}

function addLocalPlayer() {
    const val = localInputs.player.value.trim();
    if (!val) { localInputs.player.focus(); return; }
    if (state.local.players.includes(val)) { alert('Esse nome já foi adicionado!'); localInputs.player.focus(); return; }
    if (state.local.players.length >= MAX_PLAYERS) { alert(`Máximo de ${MAX_PLAYERS} jogadores!`); return; }
    state.local.players.push(val);
    localInputs.player.value = '';
    refreshLocalPlayerList();
    updateImpostorDisplay();
    localInputs.player.focus();
}

function updateImpostorDisplay() {
    const group = document.getElementById('impostorCountGroup');
    const hint = document.getElementById('impostorHint');
    const total = state.local.players.length;
    const rules = getImpostorRules(total);

    group.innerHTML = '';

    if (!rules) {
        hint.style.display = 'block';
        hint.innerText = total < MIN_PLAYERS
            ? `Mínimo de ${MIN_PLAYERS} jogadores para jogar`
            : `Máximo de ${MAX_PLAYERS} jogadores`;
        group.style.display = 'none';
        return;
    }

    hint.style.display = 'none';
    group.style.display = 'flex';

    if (rules.fixed !== null) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-btn active';
        btn.innerText = `${rules.fixed}`;
        btn.style.cursor = 'default';
        group.appendChild(btn);
        state.local.impostorCount = rules.fixed;
    } else {
        rules.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip-btn' + (idx === 0 ? ' active' : '');
            btn.dataset.value = String(opt);
            btn.innerText = `${opt}`;
            btn.addEventListener('click', () => {
                group.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.local.impostorCount = opt;
            });
            group.appendChild(btn);
        });
        state.local.impostorCount = rules.options[0];
    }
}

function renderLocalConfig() {
    state.local.players = [];
    state.local.impostorCount = 1;
    state.local.impostorMode = 'blind';
    state.local.selectedThemes = new Set();
    state.local.inGame = false;
    refreshLocalPlayerList();
    updateImpostorDisplay();
    document.querySelectorAll('.segment-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === 'blind');
    });
    document.getElementById('modeDesc').textContent = MODE_DESCRIPTIONS.blind;
    document.querySelectorAll('#themeGrid .theme-toggle').forEach(b => b.classList.remove('active'));
    localInputs.player.value = '';
    if (window.lucide) lucide.createIcons();
}

document.getElementById('addPlayerBtn').addEventListener('click', addLocalPlayer);
localInputs.player.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addLocalPlayer(); }
});

const MODE_DESCRIPTIONS = {
    blind: 'O impostor não recebe nenhuma informação — precisa blefar do zero.',
    infiltrated: 'O impostor recebe outra palavra do mesmo tema e nem sabe que é o impostor.',
    hint: 'O impostor recebe apenas uma dica vaga sobre a palavra.'
};
document.querySelectorAll('.segment-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.segment-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.local.impostorMode = btn.dataset.mode;
        document.getElementById('modeDesc').textContent = MODE_DESCRIPTIONS[btn.dataset.mode] || '';
    });
});
document.querySelectorAll('#themeGrid .theme-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        if (state.local.selectedThemes.has(theme)) {
            state.local.selectedThemes.delete(theme);
            btn.classList.remove('active');
        } else {
            state.local.selectedThemes.add(theme);
            btn.classList.add('active');
        }
    });
});

document.getElementById('startGameBtn').addEventListener('click', () => {
    if (state.local.players.length < MIN_PLAYERS) { alert(`Adicione pelo menos ${MIN_PLAYERS} jogadores!`); return; }
    if (state.local.players.length > MAX_PLAYERS) { alert(`Máximo de ${MAX_PLAYERS} jogadores!`); return; }
    const rules = getImpostorRules(state.local.players.length);
    if (!rules) { alert('Número de jogadores inválido.'); return; }
    if (state.local.selectedThemes.size === 0) { alert('Selecione pelo menos um tema!'); return; }
    const nonImpostors = state.local.players.length - state.local.impostorCount;
    if (nonImpostors % 2 !== 0) {
        alert('Com essa quantidade de impostores, sobra um número ímpar de jogadores normais. Escolha outra opção.');
        return;
    }
    state.local.revealIndex = 0;
    state.local.inGame = true;
    setupLocalRound();
});

// ---------------- SETUP ROUND LOCAL ----------------
function setupLocalRound() {
    state.local.isTransitioning = false;
    state.local.isRolling = false;

    const shuffledPlayers = shuffle([...state.local.players]);
    state.local.impostorNames = shuffledPlayers.slice(0, state.local.impostorCount);
    const nonImpostors = state.local.players.filter(p => !state.local.impostorNames.includes(p));
    const shuffledNon = shuffle([...nonImpostors]);
    const numPairs = Math.floor(shuffledNon.length / 2);

    const hintPool = getHintGroupsForThemes(state.local.selectedThemes);
    const requiredWords = numPairs + (state.local.impostorMode === 'infiltrated' ? state.local.impostorCount : 0);
    const eligibleHints = hintPool.filter(h => h.words.length >= requiredWords);

    if (eligibleHints.length === 0) {
        alert('Não há dicas suficientes para essa quantidade de duplas. Tente outro tema ou menos jogadores.');
        state.local.inGame = false;
        showScreen('config');
        return;
    }

    const chosenHint = eligibleHints[Math.floor(Math.random() * eligibleHints.length)];
    const shuffledWords = shuffle(chosenHint.words);
    const wordsForThisRound = shuffledWords.slice(0, numPairs);
    const wordsForImpostors = shuffledWords.slice(numPairs, numPairs + state.local.impostorCount);

    state.local.pairs = [];
    state.local.playerPairInfo = {};
    state.local.impostorPairInfo = {};
    for (let i = 0; i < numPairs; i++) {
        const pairPlayers = [shuffledNon[i * 2], shuffledNon[i * 2 + 1]];
        const wordObj = wordsForThisRound[i];
        state.local.pairs.push({ word: wordObj.word, hint: wordObj.hint, players: pairPlayers });
        pairPlayers.forEach(name => {
            state.local.playerPairInfo[name] = { word: wordObj.word, hint: wordObj.hint, pairIndex: i };
        });
    }
    if (state.local.impostorMode === 'infiltrated') {
        state.local.impostorNames.forEach((name, i) => {
            state.local.impostorPairInfo[name] = wordsForImpostors[i] || wordsForThisRound[0];
        });
    }
    state.local.currentHint = chosenHint.hint;
    state.local.revealOrder = shuffle([...state.local.players]);
    state.local.revealIndex = 0;
    state.local.firstSpeaker = null;

    renderLocalReveal();
    showScreen('reveal');
}

// ---------------- REVELAÇÃO LOCAL ----------------
function renderLocalReveal() {
    const actorName = state.local.revealOrder[state.local.revealIndex];
    const isLast = state.local.revealIndex === state.local.revealOrder.length - 1;

    document.getElementById('revealActorName').innerText = actorName;
    document.getElementById('revealSub').innerText = isLast ? 'Última pessoa a ver!' : 'Passe o celular para ele(a)';

    const cardSecret = document.getElementById('cardSecret');
    cardSecret.classList.remove('flipped', 'animating');

    const secretLabel = document.getElementById('secretLabel');
    const secretContent = document.getElementById('secretContent');
    const cardBack = document.getElementById('localCardBack');
    const nextBtn = document.getElementById('nextPlayerBtn');

    const oldHint = cardBack.querySelector('.card-back-hint');
    if (oldHint) oldHint.remove();

    cardBack.classList.remove('is-impostor');
    secretContent.classList.remove('is-impostor-text');

    const isImpostor = state.local.impostorNames.includes(actorName);
    if (isImpostor) {
        if (state.local.impostorMode === 'infiltrated') {
            const info = state.local.impostorPairInfo[actorName];
            secretLabel.innerText = 'Sua palavra';
            secretContent.innerText = info.word;
        } else {
            cardBack.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            secretContent.innerText = 'IMPOSTOR';
            if (state.local.impostorMode === 'hint') {
                const hintEl = document.createElement('p');
                hintEl.className = 'card-back-hint';
                hintEl.innerText = `Dica: ${state.local.currentHint}`;
                cardBack.appendChild(hintEl);
            }
        }
    } else {
        const info = state.local.playerPairInfo[actorName];
        secretLabel.innerText = 'Sua palavra';
        secretContent.innerText = info.word;
    }

    nextBtn.classList.add('hidden');
    nextBtn.innerHTML = isLast
        ? '<i data-lucide="arrow-right"></i> Sortear quem começa'
        : '<i data-lucide="arrow-right"></i> Passar';
    if (window.lucide) lucide.createIcons();
}

const cardSecret = document.getElementById('cardSecret');
const CARD_FLIP_MS = 600;

cardSecret.addEventListener('click', () => {
    if (cardSecret.classList.contains('flipped')) return;
    cardSecret.classList.add('flipped');
    document.getElementById('nextPlayerBtn').classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
});

document.getElementById('nextPlayerBtn').addEventListener('click', () => {
    if (state.local.isTransitioning) return;
    state.local.isTransitioning = true;
    document.getElementById('nextPlayerBtn').classList.add('hidden');
    cardSecret.classList.remove('flipped');
    cardSecret.classList.add('animating');
    setTimeout(() => {
        state.local.revealIndex++;
        if (state.local.revealIndex >= state.local.revealOrder.length) {
            state.local.isTransitioning = false;
            startLocalSort();
        } else {
            renderLocalReveal();
            cardSecret.classList.remove('animating');
            state.local.isTransitioning = false;
        }
    }, CARD_FLIP_MS);
});

// ---------------- SORTEIO LOCAL ----------------
function startLocalSort() {
    showScreen('sort');
    const sortNameEl = document.getElementById('sortName');
    const startRoundBtn = document.getElementById('startRoundBtn');
    startRoundBtn.classList.add('hidden');
    sortNameEl.classList.remove('picked');
    sortNameEl.classList.add('rolling');
    sortNameEl.innerText = '...';
    state.local.isRolling = true;

    const totalDuration = 2500;
    const startTime = Date.now();
    let lastChange = 0;

    function roll() {
        const elapsed = Date.now() - startTime;
        if (elapsed >= totalDuration) {
            const picked = state.local.players[Math.floor(Math.random() * state.local.players.length)];
            state.local.firstSpeaker = picked;
            sortNameEl.classList.remove('rolling');
            sortNameEl.classList.add('picked');
            sortNameEl.innerText = picked;
            startRoundBtn.classList.remove('hidden');
            state.local.isRolling = false;
            if (window.confetti) confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
            return;
        }
        const remaining = totalDuration - elapsed;
        const interval = remaining < 500 ? 200 : (remaining < 1200 ? 130 : 80);
        if (Date.now() - lastChange >= interval) {
            const randomName = state.local.players[Math.floor(Math.random() * state.local.players.length)];
            sortNameEl.innerText = randomName;
            lastChange = Date.now();
        }
        requestAnimationFrame(roll);
    }
    roll();
}

document.getElementById('startRoundBtn').addEventListener('click', () => {
    document.getElementById('firstSpeakerName').innerText = state.local.firstSpeaker;
    showScreen('playing');
});

// ---------------- RODADA FINALIZADA → RESULTADO DIRETO ----------------
document.getElementById('endRoundBtn').addEventListener('click', () => {
    // NO MODO LOCAL: vai direto pro resultado (SEM votação)
    renderLocalResult();
    showScreen('result');
});

function renderLocalResult() {
    const reveal = document.getElementById('resultReveal');
    reveal.innerHTML = '';

    // Dica da rodada
    const hintRow = document.createElement('div');
    hintRow.className = 'result-pair-row';
    hintRow.innerHTML = `
        <span class="result-pair-badge par-a">Dica da rodada</span>
        <div class="result-pair-names"><strong>${state.local.currentHint}</strong></div>
    `;
    reveal.appendChild(hintRow);

    // Cada dupla secreta (gabarito)
    state.local.pairs.forEach((pair, idx) => {
        const row = document.createElement('div');
        row.className = 'result-pair-row';
        row.innerHTML = `
            <span class="result-pair-badge par-b">Dupla ${idx + 1}</span>
            <div class="result-pair-names">${pair.players.map(n => `<strong>${n}</strong>`).join('')}</div>
            <div class="result-pair-word"><span class="word-label">Palavra:</span>${pair.word}</div>
        `;
        reveal.appendChild(row);
    });

    // Impostores
    const impRow = document.createElement('div');
    impRow.className = 'result-pair-row';
    if (state.local.impostorMode === 'infiltrated') {
        impRow.innerHTML = `
            <span class="result-pair-badge par-infiltrado">Infiltrado(s)</span>
            <div class="result-pair-names">${state.local.impostorNames.map(n => `<strong>${n}</strong>`).join('')}</div>
            <div class="result-pair-word"><span class="word-label">Palavra infiltrada:</span>${state.local.impostorNames.map(n => state.local.impostorPairInfo[n].word).join(', ')}</div>
        `;
    } else {
        impRow.innerHTML = `
            <span class="result-pair-badge impostor">Impostor(es)</span>
            <div class="result-pair-names">${state.local.impostorNames.map(n => `<strong>${n}</strong>`).join('')}</div>
        `;
    }
    reveal.appendChild(impRow);

    document.getElementById('resultTitle').innerText = 'Resultado da rodada';
    document.getElementById('resultSub').innerText = 'Agora discutam em voz alta e descubram suas duplas!';

    if (window.lucide) lucide.createIcons();
}

document.getElementById('nextRoundBtn').addEventListener('click', () => setupLocalRound());
document.getElementById('backToConfigBtn').addEventListener('click', () => {
    state.local.inGame = false;
    renderLocalConfig();
    showScreen('config');
});

// ============================================================
// ============== MODO ONLINE (COM VOTAÇÃO) ===================
// ============================================================
onAuthStateChanged(auth, (user) => {
    if (user) {
        state.online.uid = user.uid;
        if (state.online.pendingAction) {
            const act = state.online.pendingAction;
            state.online.pendingAction = null;
            if (act.type === 'create') doCreateRoom(act.name);
            else if (act.type === 'join') doJoinRoom(act.code, act.name);
        }
    }
});

async function ensureAuth() {
    if (auth.currentUser) { state.online.uid = auth.currentUser.uid; return true; }
    try {
        const cred = await signInAnonymously(auth);
        state.online.uid = cred.user.uid;
        return true;
    } catch (e) {
        alert('Erro de autenticação. Verifique se o login anônimo está ativado no Firebase.');
        console.error(e);
        return false;
    }
}

document.getElementById('createRoomBtn').addEventListener('click', () => {
    if (state.gameMode !== 'online') return;
    askName(async (name) => {
        if (!name) return;
        const ok = await ensureAuth();
        if (!ok) return;
        if (auth.currentUser) doCreateRoom(name);
        else state.online.pendingAction = { type: 'create', name };
    });
});

async function doCreateRoom(name) {
    showLoading('Criando sala...');
    try {
        state.online.playerName = name.slice(0, 15);
        let code, exists = true, tries = 0;
        while (exists && tries < 10) {
            code = generateRoomCode();
            const check = await getDoc(doc(db, 'meupar_rooms', code));
            exists = check.exists();
            tries++;
        }
        if (exists) { hideLoading(); alert('Não foi possível gerar um código único.'); return; }
        const roomRef = doc(db, 'meupar_rooms', code);
        await setDoc(roomRef, {
            codigo: code,
            criadorId: state.online.uid,
            criadoEm: serverTimestamp(),
            status: 'lobby',
            config: { tempo: 30, impostorMode: 'blind', temas: ['animais'] },
            jogadores: {
                [state.online.uid]: { nome: state.online.playerName, pronto: false }
            },
            jogo: null
        });
        state.online.roomCode = code;
        state.online.roomRef = roomRef;
        state.online.isHost = true;
        state.online.roomCodeVisible = false;
        hideLoading();
        listenToRoom(code);
    } catch (err) {
        hideLoading();
        console.error(err);
        alert('Erro ao criar sala: ' + err.message);
    }
}

document.getElementById('joinRoomBtn').addEventListener('click', () => {
    if (state.gameMode !== 'online') return;
    const code = document.getElementById('joinCodeInput').value.trim().toUpperCase();
    if (code.length !== CODE_LENGTH) { alert('Digite um código de 6 caracteres'); return; }
    askName(async (name) => {
        if (!name) return;
        const ok = await ensureAuth();
        if (!ok) return;
        if (auth.currentUser) doJoinRoom(code, name);
        else state.online.pendingAction = { type: 'join', code, name };
    });
});

async function doJoinRoom(code, name) {
    showLoading('Entrando na sala...');
    try {
        state.online.playerName = name.slice(0, 15);
        const roomRef = doc(db, 'meupar_rooms', code);
        const snap = await getDoc(roomRef);
        if (!snap.exists()) { hideLoading(); alert('Sala não encontrada'); return; }
        const roomData = snap.data();
        if (roomData.status !== 'lobby') { hideLoading(); alert('A partida já começou'); return; }
        const players = Object.values(roomData.jogadores || {});
        if (players.length >= MAX_PLAYERS) { hideLoading(); alert('Sala cheia'); return; }
        const meuNome = state.online.playerName.toLowerCase();
        const nomeDuplicado = players.some(p => p.nome && p.nome.toLowerCase() === meuNome);
        if (nomeDuplicado) { hideLoading(); alert('Já tem alguém com esse nome'); return; }
        await updateDoc(roomRef, {
            [`jogadores.${state.online.uid}`]: { nome: state.online.playerName, pronto: false }
        });
        state.online.roomCode = code;
        state.online.roomRef = roomRef;
        state.online.isHost = false;
        state.online.roomCodeVisible = false;
        hideLoading();
        listenToRoom(code);
    } catch (err) {
        hideLoading();
        console.error(err);
        alert('Erro ao entrar: ' + err.message);
    }
}

function listenToRoom(code) {
    if (state.online.unsubscribeRoom) state.online.unsubscribeRoom();
    const roomRef = doc(db, 'meupar_rooms', code);
    state.online.roomRef = roomRef;
    state.online.unsubscribeRoom = onSnapshot(roomRef, (snap) => {
        if (state.gameMode !== 'online') return;
        if (!snap.exists()) {
            alert('A sala foi encerrada');
            cleanupAndHome();
            return;
        }
        state.online.roomData = snap.data();
        state.online.isHost = state.online.roomData.criadorId === state.online.uid;
        if (!state.online.roomData.jogadores || !state.online.roomData.jogadores[state.online.uid]) {
            alert('Você foi removido da sala');
            cleanupAndHome();
            return;
        }
        const status = state.online.roomData.status;
        if (status === 'lobby') renderLobby();
        else if (status === 'revelacao') renderOnlineReveal();
        else if (status === 'escrita') renderOnlineWrite();
        else if (status === 'votacao') renderOnlineVote();
        else if (status === 'resultado') renderOnlineResult();
        if (state.online.isHost) maybeAdvancePhase(status);
    }, (err) => { console.error('Listener error:', err); });
}

function cleanupAndHome() {
    if (state.online.unsubscribeRoom) state.online.unsubscribeRoom();
    if (state.online.writeTimerInterval) clearInterval(state.online.writeTimerInterval);
    state.online.playerName = null;
    state.online.roomCode = null;
    state.online.roomRef = null;
    state.online.roomData = null;
    state.online.unsubscribeRoom = null;
    state.online.isHost = false;
    state.online.roleConfirmed = false;
    state.online.roleRevealed = false;
    state.online.myVote = null;
    state.online.voteSubmitted = false;
    state.online.revealedCardUid = null;
    state.online.writeTimerInterval = null;
    state.online.lastPhaseKey = null;
    state.online.lastPlayerOnTurn = null;
    state.online.pendingAction = null;
    state.online.roomCodeVisible = false;
    state.gameMode = null;
    showScreen('home');
}

async function maybeAdvancePhase(status) {
    if (!state.online.isHost) return;
    const room = state.online.roomData;
    if (!room) return;

    if (status === 'revelacao') {
        const players = getPlayersArray(room);
        if (players.length > 0 && players.every(p => p.viuPapel)) {
            const key = 'revelacao';
            if (state.online.lastPhaseKey === key) return;
            state.online.lastPhaseKey = key;
            await new Promise(r => setTimeout(r, REVEAL_GRACE_MS));
            const fresh = await getDoc(state.online.roomRef);
            if (!fresh.exists()) return;
            const freshPlayers = getPlayersArray(fresh.data());
            if (freshPlayers.length > 0 && freshPlayers.every(p => p.viuPapel)) {
                await updateDoc(state.online.roomRef, { status: 'escrita' });
            } else {
                state.online.lastPhaseKey = null;
            }
        }
    } else if (status === 'escrita') {
        const players = getPlayersArray(room);
        const palavras = room.jogo?.palavras || {};
        const allSent = players.length > 0 && players.every(p => {
            const arr = palavras[p.uid];
            return Array.isArray(arr) && arr.length >= 1;
        });
        if (allSent) {
            const key = 'escrita';
            if (state.online.lastPhaseKey === key) return;
            state.online.lastPhaseKey = key;
            await updateDoc(state.online.roomRef, {
                status: 'votacao',
                'jogo.votos': {}
            });
        }
    } else if (status === 'votacao') {
        const players = getPlayersArray(room);
        const votos = room.jogo?.votos || {};
        const allVoted = players.every(p => votos[p.uid] !== undefined);
        if (allVoted && players.length > 0) {
            const key = 'votacao';
            if (state.online.lastPhaseKey === key) return;
            state.online.lastPhaseKey = key;
            await resolveOnlineRound();
        }
    }
}

// ---------------- LOBBY ----------------
function renderLobby() {
    showScreen('lobby');
    const room = state.online.roomData;
    const codeEl = document.getElementById('lobbyRoomCode');
    codeEl.innerText = state.online.roomCode;
    codeEl.classList.toggle('masked', !state.online.roomCodeVisible);
    const toggleBtn = document.getElementById('roomCodeToggle');
    toggleBtn.innerHTML = state.online.roomCodeVisible
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';
    toggleBtn.setAttribute('aria-label', state.online.roomCodeVisible ? 'Esconder código' : 'Mostrar código');

    const hostConfig = document.getElementById('hostConfig');
    if (state.online.isHost) {
        hostConfig.classList.remove('hidden');
        document.querySelectorAll('#timeGroup .chip-btn').forEach(b => {
            b.classList.toggle('active', parseInt(b.dataset.value,10) === room.config.tempo);
        });
        document.querySelectorAll('#hostConfig .segment-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.mode === room.config.impostorMode);
        });
        document.querySelectorAll('#onlineThemeGrid .theme-toggle').forEach(b => {
            b.classList.toggle('active', (room.config.temas || []).includes(b.dataset.theme));
        });
        const modeDescEl = document.getElementById('onlineModeDesc');
        if (modeDescEl) modeDescEl.textContent = MODE_DESCRIPTIONS[room.config.impostorMode] || MODE_DESCRIPTIONS.blind;
    } else {
        hostConfig.classList.add('hidden');
    }

    const players = getPlayersArray(room);
    document.getElementById('playerCount').innerText = `${players.length} / ${MAX_PLAYERS}`;
    const list = document.getElementById('playersList');
    list.innerHTML = '';
    players.forEach(p => {
        const li = document.createElement('li');
        li.className = 'player-item' + (p.uid === room.criadorId ? ' host' : '');
        li.innerHTML = `
            <span>${p.nome}${p.uid === room.criadorId ? ' 👑' : ''}</span>
            <span class="player-ready ${p.pronto ? 'ready' : 'not-ready'}">${p.pronto ? 'Pronto' : 'Aguardando'}</span>
        `;
        list.appendChild(li);
    });

    const startBtn = document.getElementById('startGameOnlineBtn');
    const readyBtn = document.getElementById('readyBtn');
    const me = room.jogadores[state.online.uid];
    if (state.online.isHost) {
        startBtn.classList.remove('hidden');
        readyBtn.classList.add('hidden');
        const convidados = players.filter(p => p.uid !== state.online.uid);
        const todosProntos = convidados.every(p => p.pronto);
        const temGenteSuficiente = players.length >= MIN_PLAYERS;
        const rules = getImpostorRules(players.length);
        let impostoresValidos = true;
        if (rules) {
            const impCount = rules.fixed !== null ? rules.fixed : rules.options[0];
            const nonImp = players.length - impCount;
            if (nonImp % 2 !== 0 || impCount >= players.length) impostoresValidos = false;
        } else {
            impostoresValidos = false;
        }
        startBtn.disabled = !(todosProntos && temGenteSuficiente && impostoresValidos);
    } else {
        startBtn.classList.add('hidden');
        readyBtn.classList.remove('hidden');
        if (me && me.pronto) {
            readyBtn.innerHTML = '<i data-lucide="x"></i> Cancelar Pronto';
            readyBtn.className = 'btn btn-secondary btn-block';
        } else {
            readyBtn.innerHTML = '<i data-lucide="check"></i> Estou Pronto';
            readyBtn.className = 'btn btn-primary btn-block';
        }
    }
    if (window.lucide) lucide.createIcons();
}

document.getElementById('roomCodeToggle').addEventListener('click', () => {
    state.online.roomCodeVisible = !state.online.roomCodeVisible;
    const codeEl = document.getElementById('lobbyRoomCode');
    codeEl.classList.toggle('masked', !state.online.roomCodeVisible);
    const toggleBtn = document.getElementById('roomCodeToggle');
    toggleBtn.innerHTML = state.online.roomCodeVisible
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';
    toggleBtn.setAttribute('aria-label', state.online.roomCodeVisible ? 'Esconder código' : 'Mostrar código');
    if (window.lucide) lucide.createIcons();
});

document.querySelectorAll('#timeGroup .chip-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        if (!state.online.isHost) return;
        const config = { ...state.online.roomData.config, tempo: parseInt(btn.dataset.value, 10) };
        await updateDoc(state.online.roomRef, { config });
    });
});
document.querySelectorAll('#hostConfig .segment-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        if (!state.online.isHost) return;
        const config = { ...state.online.roomData.config, impostorMode: btn.dataset.mode };
        await updateDoc(state.online.roomRef, { config });
        const modeDescEl = document.getElementById('onlineModeDesc');
        if (modeDescEl) modeDescEl.textContent = MODE_DESCRIPTIONS[btn.dataset.mode] || '';
    });
});
document.querySelectorAll('#onlineThemeGrid .theme-toggle').forEach(btn => {
    btn.addEventListener('click', async () => {
        if (!state.online.isHost) return;
        const theme = btn.dataset.theme;
        const temas = [...(state.online.roomData.config.temas || [])];
        const idx = temas.indexOf(theme);
        if (idx >= 0) temas.splice(idx, 1);
        else temas.push(theme);
        if (temas.length === 0) { alert('Selecione pelo menos um tema!'); return; }
        await updateDoc(state.online.roomRef, { config: { ...state.online.roomData.config, temas } });
    });
});
document.getElementById('readyBtn').addEventListener('click', async () => {
    const me = state.online.roomData.jogadores[state.online.uid];
    if (!me) return;
    await updateDoc(state.online.roomRef, { [`jogadores.${state.online.uid}.pronto`]: !me.pronto });
});

document.getElementById('startGameOnlineBtn').addEventListener('click', async () => {
    if (!state.online.isHost) return;
    const players = getPlayersArray(state.online.roomData);
    if (players.length < MIN_PLAYERS) { alert(`Precisa de pelo menos ${MIN_PLAYERS} jogadores`); return; }
    showLoading('Iniciando partida...');
    try { await startOnlineRound(); } finally { hideLoading(); }
});

// ---------------- INICIAR PARTIDA ONLINE ----------------
async function startOnlineRound() {
    if (!state.online.isHost) return;
    const room = state.online.roomData;
    const players = getPlayersArray(room);
    const config = room.config;

    const rules = getImpostorRules(players.length);
    let impostorCount;
    if (!rules) return;
    if (rules.fixed !== null) impostorCount = rules.fixed;
    else impostorCount = rules.options[0];

    const shuffled = shuffle(players.map(p => p.uid));
    const impostorIds = shuffled.slice(0, impostorCount);
    const nonImpostors = shuffled.slice(impostorCount);

    const numPairs = Math.floor(nonImpostors.length / 2);
    const hintPool = getHintGroupsForThemes(new Set(config.temas));
    const requiredWords = numPairs + (config.impostorMode === 'infiltrated' ? impostorCount : 0);
    const eligibleHints = hintPool.filter(h => h.words.length >= requiredWords);
    if (eligibleHints.length === 0) { alert('Não há dicas suficientes.'); return; }

    const chosenHint = eligibleHints[Math.floor(Math.random() * eligibleHints.length)];
    const shuffledWords = shuffle(chosenHint.words);
    const wordsForPairs = shuffledWords.slice(0, numPairs);
    const wordsForImpostors = shuffledWords.slice(numPairs, numPairs + impostorCount);

    const pairs = [];
    const uidPairInfo = {};
    const uidImpostorInfo = {};

    for (let i = 0; i < numPairs; i++) {
        const pairUids = [nonImpostors[i * 2], nonImpostors[i * 2 + 1]];
        const wordObj = wordsForPairs[i];
        pairs.push({ word: wordObj.word, hint: wordObj.hint, uids: pairUids });
        pairUids.forEach(uid => {
            uidPairInfo[uid] = { word: wordObj.word, hint: wordObj.hint, pairIndex: i };
        });
    }
    if (config.impostorMode === 'infiltrated') {
        impostorIds.forEach((uid, i) => {
            uidImpostorInfo[uid] = wordsForImpostors[i] || wordsForPairs[0];
        });
    }

    const ordemEscrita = shuffle(players.map(p => p.uid));
    const palavrasIniciais = {};
    players.forEach(p => { palavrasIniciais[p.uid] = []; });

    const jogadoresAtualizados = {};
    players.forEach(p => {
        const isImpostor = impostorIds.includes(p.uid);
        let palavra;
        if (isImpostor) {
            if (config.impostorMode === 'infiltrated') palavra = uidImpostorInfo[p.uid].word;
            else if (config.impostorMode === 'hint') palavra = `Dica: ${chosenHint.hint}`;
            else palavra = 'IMPOSTOR';
        } else {
            palavra = uidPairInfo[p.uid].word;
        }
        jogadoresAtualizados[p.uid] = {
            nome: p.nome,
            pronto: true,
            papel: isImpostor ? 'impostor' : 'jogador',
            palavra: palavra,
            viuPapel: false
        };
    });

    state.online.lastPhaseKey = null;
    state.online.roleConfirmed = false;
    state.online.roleRevealed = false;
    state.online.myVote = null;
    state.online.voteSubmitted = false;
    state.online.revealedCardUid = null;
    state.online.lastPlayerOnTurn = null;

    await updateDoc(state.online.roomRef, {
        status: 'revelacao',
        jogadores: jogadoresAtualizados,
        jogo: {
            dica: chosenHint.hint,
            impostorIds,
            impostorMode: config.impostorMode,
            uidPairInfo,
            uidImpostorInfo,
            impostorCount,
            ordemEscrita,
            palavras: palavrasIniciais,
            votos: {},
            escritaInicio: null,
            resultadoRodada: null
        }
    });
}

// ---------------- REVELAÇÃO ONLINE ----------------
function renderOnlineReveal() {
    showScreen('onlineReveal');
    const room = state.online.roomData;
    const me = room.jogadores[state.online.uid];
    if (!me) return;

    document.getElementById('onlineRevealTitle').innerText = me.nome;
    document.getElementById('onlineRevealSub').innerText = 'Toque para revelar';

    const cardSecret = document.getElementById('onlineCardSecret');
    cardSecret.classList.remove('flipped');
    const back = document.getElementById('onlineCardBack');
    back.classList.remove('is-impostor');
    const secretContent = document.getElementById('onlineSecretContent');
    secretContent.classList.remove('is-impostor-text');
    const secretLabel = document.getElementById('onlineSecretLabel');
    const oldHint = back.querySelector('.card-back-hint');
    if (oldHint) oldHint.remove();

    const mode = room.jogo?.impostorMode || 'blind';
    if (me.papel === 'impostor') {
        if (mode === 'infiltrated') {
            secretLabel.innerText = 'Sua palavra';
            secretContent.innerText = me.palavra;
        } else {
            back.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            secretContent.innerText = 'IMPOSTOR';
            if (mode === 'hint') {
                const hintEl = document.createElement('p');
                hintEl.className = 'card-back-hint';
                hintEl.innerText = me.palavra;
                back.appendChild(hintEl);
            }
        }
    } else {
        secretLabel.innerText = 'Sua palavra';
        secretContent.innerText = me.palavra;
    }

    const newCard = cardSecret.cloneNode(true);
    cardSecret.parentNode.replaceChild(newCard, cardSecret);
    newCard.addEventListener('click', () => {
        if (newCard.classList.contains('flipped')) return;
        newCard.classList.add('flipped');
        state.online.roleRevealed = true;
        document.getElementById('onlineRevealConfirmBtn').classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    });

    const confirmBtn = document.getElementById('onlineRevealConfirmBtn');
    const newConfirm = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);

    if (me.viuPapel) {
        newConfirm.classList.add('hidden');
        document.getElementById('onlineWaitReveal').classList.remove('hidden');
        newCard.classList.add('flipped');
    } else {
        newConfirm.classList.toggle('hidden', !state.online.roleRevealed);
        document.getElementById('onlineWaitReveal').classList.add('hidden');
        newConfirm.addEventListener('click', async () => {
            newConfirm.classList.add('hidden');
            document.getElementById('onlineWaitReveal').classList.remove('hidden');
            await updateDoc(state.online.roomRef, { [`jogadores.${state.online.uid}.viuPapel`]: true });
        });
    }
    if (window.lucide) lucide.createIcons();
}

// ---------------- ESCRITA ONLINE (dicas) ----------------
function renderOnlineWrite() {
    showScreen('onlineWrite');
    const room = state.online.roomData;
    const me = room.jogadores[state.online.uid];
    if (!me) return;
    const jogo = room.jogo || {};
    const players = getPlayersArray(room);
    const ordem = jogo.ordemEscrita || [];
    const palavras = jogo.palavras || {};

    let jogadorDaVez = null;
    for (const uid of ordem) {
        const arr = palavras[uid] || [];
        if (!Array.isArray(arr) || arr.length < 1) {
            jogadorDaVez = uid;
            break;
        }
    }

    renderWriteRounds(room, 'onlineWriteRounds', 'onlineWriteBadge');
    updateWriteBar(room, me, jogadorDaVez, players);
    if (window.lucide) lucide.createIcons();
}

function renderWriteRounds(room, containerId, badgeId) {
    const jogo = room.jogo || {};
    const players = getPlayersArray(room);
    const ordem = jogo.ordemEscrita || [];
    const palavras = jogo.palavras || {};
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    const badge = document.getElementById(badgeId);
    if (badge) badge.innerText = 'Dicas';

    const bloco = document.createElement('div');
    bloco.className = 'write-round-block active-round';
    bloco.innerHTML = `<h3 class="write-round-title">Dicas da rodada</h3>`;
    const list = document.createElement('ol');
    list.className = 'write-round-list';
    ordem.forEach((uid, idx) => {
        const p = players.find(x => x.uid === uid);
        if (!p) return;
        const arr = palavras[uid] || [];
        const word = Array.isArray(arr) && arr[0] ? arr[0] : '';
        const li = document.createElement('li');
        li.className = 'write-round-item' + (word ? ' filled' : '');
        li.innerHTML = `
            <span class="write-round-pos">${idx + 1}.</span>
            <span class="write-round-name">${p.nome}</span>
            <span class="write-round-word">${word ? escapeHtml(word) : '—'}</span>
        `;
        list.appendChild(li);
    });
    bloco.appendChild(list);
    container.appendChild(bloco);
}

function updateWriteBar(room, me, jogadorDaVez, players) {
    const bar = document.getElementById('onlineWriteBar');
    const info = document.getElementById('onlineWriteBarInfo');
    const inputWrap = document.getElementById('onlineWordInputWrap');
    const input = document.getElementById('onlineWordInput');
    const sendBtn = document.getElementById('onlineSendWordBtn');
    const timerEl = document.getElementById('onlineWriteTimer');
    const waitEl = document.getElementById('onlineWriteWait');

    if (jogadorDaVez === null) {
        bar.classList.add('hidden');
        if (state.online.writeTimerInterval) {
            clearInterval(state.online.writeTimerInterval);
            state.online.writeTimerInterval = null;
        }
        return;
    }

    bar.classList.remove('hidden');
    const jogador = players.find(p => p.uid === jogadorDaVez);
    const isMeuTurno = jogadorDaVez === state.online.uid;

    info.innerHTML = `Vez de <strong>${jogador?.nome || '?'}</strong>`;

    if (isMeuTurno) {
        inputWrap.classList.remove('hidden');
        sendBtn.classList.remove('hidden');
        waitEl.classList.add('hidden');
        startWriteTimer(room);
        const key = `${jogadorDaVez}`;
        if (state.online.lastPlayerOnTurn !== key) {
            input.value = '';
            state.online.lastPlayerOnTurn = key;
        }
    } else {
        inputWrap.classList.add('hidden');
        sendBtn.classList.add('hidden');
        waitEl.classList.remove('hidden');
        if (state.online.writeTimerInterval) {
            clearInterval(state.online.writeTimerInterval);
            state.online.writeTimerInterval = null;
        }
        timerEl.innerText = '—';
        timerEl.classList.remove('urgent');
    }
}

function startWriteTimer(room) {
    if (state.online.writeTimerInterval) clearInterval(state.online.writeTimerInterval);
    const tempo = room.config.tempo || 30;
    const inicio = room.jogo?.escritaInicio || Date.now();
    const timerEl = document.getElementById('onlineWriteTimer');
    if (!room.jogo?.escritaInicio) {
        updateDoc(state.online.roomRef, { 'jogo.escritaInicio': Date.now() }).catch(() => {});
    }
    const update = () => {
        const elapsed = Math.floor((Date.now() - inicio) / 1000);
        const restante = Math.max(0, tempo - elapsed);
        timerEl.innerText = `${restante}s`;
        timerEl.classList.toggle('urgent', restante <= 10);
        if (restante <= 0) {
            clearInterval(state.online.writeTimerInterval);
            state.online.writeTimerInterval = null;
            sendOnlineWord(true);
        }
    };
    update();
    state.online.writeTimerInterval = setInterval(update, 500);
}

async function sendOnlineWord(auto = false) {
    if (!state.online.roomData) return;
    const room = state.online.roomData;
    const jogo = room.jogo || {};
    const players = getPlayersArray(room);
    const ordem = jogo.ordemEscrita || [];
    const palavras = jogo.palavras || {};

    let jogadorDaVez = null;
    for (const uid of ordem) {
        const arr = palavras[uid] || [];
        if (!Array.isArray(arr) || arr.length < 1) { jogadorDaVez = uid; break; }
    }
    if (jogadorDaVez !== state.online.uid) return;

    const input = document.getElementById('onlineWordInput');
    const word = auto ? '...' : (input?.value.trim() || '');
    if (!word) { alert('Digite uma palavra!'); return; }

    const minhasPalavras = [word];

    if (state.online.writeTimerInterval) {
        clearInterval(state.online.writeTimerInterval);
        state.online.writeTimerInterval = null;
    }
    if (input) input.value = '';
    state.online.lastPlayerOnTurn = null;

    await updateDoc(state.online.roomRef, {
        [`jogo.palavras.${state.online.uid}`]: minhasPalavras,
        'jogo.escritaInicio': Date.now()
    });
}

document.getElementById('onlineSendWordBtn').addEventListener('click', () => sendOnlineWord(false));
document.getElementById('onlineWordInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); sendOnlineWord(false); }
});

// ---------------- VOTAÇÃO ONLINE ----------------
function renderOnlineVote() {
    showScreen('onlineVote');
    const room = state.online.roomData;
    const me = room.jogadores[state.online.uid];
    if (!me) return;

    document.getElementById('onlineVoteTitle').innerText = 'Quem é seu par?';
    document.getElementById('onlineVoteTimer').innerText = 'Discutam e votem quando quiserem';

    renderWriteRounds(room, 'onlineVoteRounds', null);

    const players = getPlayersArray(room);
    const grid = document.getElementById('onlineVoteGrid');
    grid.innerHTML = '';
    const votos = room.jogo?.votos || {};
    const jaVotou = votos[state.online.uid] !== undefined;
    state.online.myVote = votos[state.online.uid] || null;

    players.forEach(p => {
        if (p.uid === state.online.uid) return;
        const btn = document.createElement('button');
        btn.className = 'vote-btn';
        btn.innerText = p.nome;
        if (state.online.myVote === p.uid) btn.classList.add('selected');
        if (jaVotou) btn.disabled = true;
        btn.addEventListener('click', async () => {
            if (jaVotou) return;
            grid.querySelectorAll('.vote-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            grid.querySelectorAll('.vote-btn').forEach(b => b.disabled = true);
            document.getElementById('onlineVoteStatus').classList.remove('hidden');
            state.online.myVote = p.uid;
            await updateDoc(state.online.roomRef, { [`jogo.votos.${state.online.uid}`]: p.uid });
        });
        grid.appendChild(btn);
    });

    document.getElementById('onlineVoteStatus').classList.toggle('hidden', !jaVotou);
    if (window.lucide) lucide.createIcons();
}

// ---------------- RESOLVER ONLINE ----------------
async function resolveOnlineRound() {
    if (!state.online.isHost) return;
    const room = state.online.roomData;
    const votos = room.jogo?.votos || {};
    const impostorIds = room.jogo?.impostorIds || [];
    const uidPairInfo = room.jogo?.uidPairInfo || {};
    const players = getPlayersArray(room);

    const uidName = {};
    players.forEach(p => { uidName[p.uid] = p.nome; });

    const closed = [];
    const used = new Set();
    const uids = Object.keys(votos);
    uids.forEach(a => {
        const b = votos[a];
        if (!b || used.has(a) || used.has(b)) return;
        if (votos[b] === a) {
            const aIsImp = impostorIds.includes(a);
            const bIsImp = impostorIds.includes(b);
            let type;
            if (!aIsImp && !bIsImp) {
                const aInfo = uidPairInfo[a];
                const bInfo = uidPairInfo[b];
                type = (aInfo && bInfo && aInfo.word === bInfo.word) ? 'par' : 'par-errado';
            } else if (aIsImp && bIsImp) {
                type = 'impostor-impostor';
            } else {
                type = 'impostor';
            }
            closed.push({ a, b, type });
            used.add(a);
            used.add(b);
        }
    });
    const loose = uids.filter(u => !used.has(u));

    await updateDoc(state.online.roomRef, {
        status: 'resultado',
        'jogo.resultadoRodada': { pairs: closed, loose }
    });
}

// ---------------- RESULTADO ONLINE ----------------
function renderOnlineResult() {
    showScreen('onlineResult');
    const room = state.online.roomData;
    const jogo = room.jogo || {};
    const res = jogo.resultadoRodada || {};
    const uidPairInfo = jogo.uidPairInfo || {};
    const players = getPlayersArray(room);
    const uidName = {};
    players.forEach(p => { uidName[p.uid] = p.nome; });

    const reveal = document.getElementById('onlineResultReveal');
    reveal.innerHTML = '';

    const hintRow = document.createElement('div');
    hintRow.className = 'result-pair-row';
    hintRow.innerHTML = `
        <span class="result-pair-badge par-a">Dica</span>
        <div class="result-pair-names"><strong>${jogo.dica || '—'}</strong></div>
    `;
    reveal.appendChild(hintRow);

    const pairGroups = {};
    Object.entries(uidPairInfo).forEach(([uid, info]) => {
        if (!pairGroups[info.pairIndex]) pairGroups[info.pairIndex] = { word: info.word, uids: [] };
        pairGroups[info.pairIndex].uids.push(uid);
    });
    Object.entries(pairGroups).forEach(([idx, g]) => {
        const row = document.createElement('div');
        row.className = 'result-pair-row';
        row.innerHTML = `
            <span class="result-pair-badge par-b">Dupla ${parseInt(idx)+1}</span>
            <div class="result-pair-names">${g.uids.map(u => `<strong>${uidName[u]}</strong>`).join('')}</div>
            <div class="result-pair-word"><span class="word-label">Palavra:</span>${g.word}</div>
        `;
        reveal.appendChild(row);
    });

    const impRow = document.createElement('div');
    impRow.className = 'result-pair-row';
    const impostorIds = jogo.impostorIds || [];
    if (jogo.impostorMode === 'infiltrated') {
        const uidImpInfo = jogo.uidImpostorInfo || {};
        impRow.innerHTML = `
            <span class="result-pair-badge par-infiltrado">Infiltrado(s)</span>
            <div class="result-pair-names">${impostorIds.map(u => `<strong>${uidName[u]}</strong>`).join('')}</div>
            <div class="result-pair-word"><span class="word-label">Palavras infiltradas:</span>${impostorIds.map(u => uidImpInfo[u]?.word || '?').join(', ')}</div>
        `;
    } else {
        impRow.innerHTML = `
            <span class="result-pair-badge impostor">Impostor(es)</span>
            <div class="result-pair-names">${impostorIds.map(u => `<strong>${uidName[u]}</strong>`).join('')}</div>
        `;
    }
    reveal.appendChild(impRow);

    const closed = res.pairs || [];
    if (closed.length === 0) {
        const row = document.createElement('div');
        row.className = 'result-pair-row';
        row.innerHTML = `
            <span class="result-pair-badge par-derrota">Nenhuma dupla fechada</span>
            <div class="result-pair-names">Ninguém votou em quem votou de volta.</div>
        `;
        reveal.appendChild(row);
    } else {
        closed.forEach(pair => {
            const row = document.createElement('div');
            row.className = 'result-pair-row';
            let badgeClass, badgeLabel;
            if (pair.type === 'par') { badgeClass = 'par-vitoria'; badgeLabel = 'Dupla verdadeira ✓'; }
            else if (pair.type === 'impostor') { badgeClass = 'par-derrota'; badgeLabel = 'Par + Impostor'; }
            else if (pair.type === 'impostor-impostor') { badgeClass = 'par-derrota'; badgeLabel = 'Impostor + Impostor'; }
            else { badgeClass = 'par-derrota'; badgeLabel = 'Par errado'; }
            row.innerHTML = `
                <span class="result-pair-badge ${badgeClass}">${badgeLabel}</span>
                <div class="result-pair-names"><strong>${uidName[pair.a]}</strong> + <strong>${uidName[pair.b]}</strong></div>
            `;
            reveal.appendChild(row);
        });
    }

    if (res.loose && res.loose.length > 0) {
        const row = document.createElement('div');
        row.className = 'result-pair-row';
        row.innerHTML = `
            <span class="result-pair-badge par-derrota">Não se encontraram</span>
            <div class="result-pair-names">${res.loose.map(u => `<strong>${uidName[u]}</strong>`).join('')}</div>
        `;
        reveal.appendChild(row);
    }

    if (window.confetti) confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });

    const rematchBtn = document.getElementById('onlineRematchBtn');
    const newRematch = rematchBtn.cloneNode(true);
    rematchBtn.parentNode.replaceChild(newRematch, rematchBtn);
    newRematch.addEventListener('click', async () => {
        if (state.online.isHost) {
            const jogadoresReset = {};
            players.forEach(p => {
                jogadoresReset[p.uid] = { nome: p.nome, pronto: false };
            });
            await updateDoc(state.online.roomRef, {
                status: 'lobby',
                jogadores: jogadoresReset,
                jogo: null
            });
            state.online.lastPhaseKey = null;
        } else {
            await updateDoc(state.online.roomRef, {
                [`jogadores.${state.online.uid}.pronto`]: false
            });
            showScreen('lobby');
        }
    });

    if (window.lucide) lucide.createIcons();
}

// ============================================================
// SAIR
// ============================================================
document.getElementById('cancelExitBtn').addEventListener('click', () => {
    exitModal.classList.add('hidden');
});
document.getElementById('confirmExitBtn').addEventListener('click', () => {
    window.location.href = '../../index.html';
});

// ============================================================
// MODAL "Apoie ou anuncie aqui"
// ============================================================
const adBanners = document.querySelectorAll('[data-ad-banner]');
const adOverlay = document.getElementById('adOverlay');
const adModal = document.getElementById('adModal');
const adModalClose = document.getElementById('adModalClose');
const adTabs = document.querySelectorAll('.ad-tab');
const adPanels = document.querySelectorAll('.ad-tab-panel');
const adEmailText = document.getElementById('adEmailText');
const adCopyBtn = document.getElementById('adCopyBtn');
const adCopiedMsg = document.getElementById('adCopiedMsg');
const adPixText = document.getElementById('adPixText');
const adCopyPixBtn = document.getElementById('adCopyPixBtn');
const adCopiedPixMsg = document.getElementById('adCopiedPixMsg');

function openAdModal() { adOverlay.classList.add('open'); adModal.classList.add('open'); }
function closeAdModal() {
    adOverlay.classList.remove('open');
    adModal.classList.remove('open');
    adTabs.forEach(t => { const a = t.dataset.adTab === 'advertise'; t.classList.toggle('active', a); t.setAttribute('aria-selected', a ? 'true' : 'false'); });
    adPanels.forEach(p => p.classList.toggle('hidden', p.dataset.adPanel !== 'advertise'));
    adCopyBtn.textContent = 'Copiar'; adCopyBtn.classList.remove('copied'); adCopiedMsg.classList.remove('show');
    adCopyPixBtn.textContent = 'Copiar chave'; adCopyPixBtn.classList.remove('copied'); adCopiedPixMsg.classList.remove('show');
}
adBanners.forEach(btn => btn.addEventListener('click', openAdModal));
adModalClose.addEventListener('click', closeAdModal);
adOverlay.addEventListener('click', closeAdModal);
adTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        adTabs.forEach(t => { const a = t === tab; t.classList.toggle('active', a); t.setAttribute('aria-selected', a ? 'true' : 'false'); });
        adPanels.forEach(p => p.classList.toggle('hidden', p.dataset.adPanel !== tab.dataset.adTab));
    });
});

async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); document.body.removeChild(ta); return true; }
        catch { document.body.removeChild(ta); return false; }
    }
}
function flashCopied(btn, msgEl, label) {
    btn.textContent = 'Copiado!';
    btn.classList.add('copied');
    msgEl.classList.add('show');
    setTimeout(() => { btn.textContent = label; btn.classList.remove('copied'); msgEl.classList.remove('show'); }, 2200);
}
adCopyBtn.addEventListener('click', async () => { if (await copyText(adEmailText.textContent.trim())) flashCopied(adCopyBtn, adCopiedMsg, 'Copiar'); });
adCopyPixBtn.addEventListener('click', async () => { if (await copyText(adPixText.textContent.trim())) flashCopied(adCopyPixBtn, adCopiedPixMsg, 'Copiar chave'); });

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { exitModal.classList.add('hidden'); nameModal.classList.add('hidden'); closeAdModal(); }
});

console.log('🎉 Quem é meu par? carregado!');