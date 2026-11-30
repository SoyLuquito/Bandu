// Rally - Impostor (Party Game)
// Modo Local (Juntos) + Modo Online (Cada um no seu — Firebase)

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
        "Profissional da saúde": ["Médico","Enfermeiro","Dentista","Veterinário","Psicólogo","Fisioterapeuta","Farmacêutico","Nutricionista","Cuidador"],
        "Profissão de risco": ["Bombeiro","Policial","Soldado","Segurança","Soldador","Eletricista","Mergulhador"],
        "Profissional da construção": ["Pedreiro","Pintor","Eletricista","Encanador","Marceneiro","Arquiteto","Engenheiro","Soldador","Mestre de obras","Carpinteiro"],
        "Profissional da cozinha": ["Padeiro","Confeiteiro","Cozinheiro","Garçom","Barista","Churrasqueiro","Sushiman","Sommelier","Açougueiro","Pizzaiolo"],
        "Profissão de transporte": ["Motorista","Piloto","Taxista","Entregador","Caminhoneiro","Maquinista","Marinheiro","Comissário","Motoboy"],
        "Profissão artística": ["Ator","Cantor","Dançarino","Palhaço","Mágico","Dublador","Fotógrafo","Escultor"],
        "Profissional de estética": ["Cabeleireiro","Barbeiro","Maquiador","Tatuador","Costureiro","Manicure","Designer de sobrancelhas","Modelo"],
        "Profissional do esporte": ["Treinador","Árbitro","Personal trainer","Jogador","Nadador","Atleta","Ginasta","Ciclista","Instrutor"],
        "Atendimento ao público": ["Vendedor","Garçom","Recepcionista","Comissário","Guia","Corretor"]
    },
    objetos: {
        "Objeto Quente": ["Fogueira","Fogão","Vela","Fósforo","Churrasqueira","Chaleira","Torradeira","Secador de Cabelo","Ferro de Passar","Aquecedor","Lareira","Forno"],
        "Eletrônico": ["Celular","Televisão","Computador","Notebook","Tablet","Caixa de Som","Microfone","Fone de Ouvido"],
        "Objeto de Bolso": ["Celular","Moeda","Chave","Carteira","Clipe de Papel","Chaveiro","Isqueiro","Cartão de Crédito","Fone de Ouvido","Pen Drive"],
        "Objeto de Limpeza": ["Vassoura","Rodo","Balde","Aspirador de Pó","Detergente","Sabão","Esponja","Pano de Chão","Luva de Borracha","Escova de Limpeza","Desinfetante"],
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

// ============================================================
// NOMES AMIGÁVEIS DOS TEMAS
// ============================================================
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
const MAX_PLAYERS = 10;
const MIN_PLAYERS = 3;
const CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 6;
const REVEAL_GRACE_MS = 3000;
const MAX_RODADAS = 3;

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
        currentWord: null,
        currentTheme: null,
        infiltratedWords: [],
        impostorNames: [],
        revealIndex: 0,
        revealOrder: [],
        firstSpeaker: null,
        usedWords: new Set(),
        isTransitioning: false,
        isRolling: false,
        // histórico do jogo atual (pra voltar ao config)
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
        roomCodeVisible: false,
        nextRoundChoice: null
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
function getMaxImpostors(playerCount) {
    if (playerCount < 3) return 0;
    if (playerCount <= 4) return 1;
    if (playerCount <= 6) return 2;
    return 4;
}
function getWordsForThemes(themeSet) {
    const result = [];
    Array.from(themeSet).forEach(cat => {
        const groups = HINT_GROUPS[cat];
        if (!groups) return;
        Object.keys(groups).forEach(hint => {
            groups[hint].forEach(word => result.push({ word, hint, cat }));
        });
    });
    return result;
}
function pickWordFrom(themeSet, usedWords) {
    const pool = getWordsForThemes(themeSet);
    const available = pool.filter(item => !usedWords.has(item.word));
    if (available.length === 0) {
        usedWords.clear();
        const item = pool[Math.floor(Math.random() * pool.length)];
        usedWords.add(item.word);
        return item;
    }
    const chosen = available[Math.floor(Math.random() * available.length)];
    usedWords.add(chosen.word);
    return chosen;
}
function pickInfiltratedWords(realWord, count) {
    const group = HINT_GROUPS[realWord.cat]?.[realWord.hint];
    if (!group || group.length < 2) return Array(count).fill(realWord);
    const candidates = group.filter(w => w !== realWord.word);
    const shuffled = shuffle(candidates);
    return Array.from({ length: count }, (_, i) => ({
        word: shuffled[i % shuffled.length], hint: realWord.hint, cat: realWord.cat
    }));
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
    modeMenu: document.getElementById('modeMenuScreen'),
    config: document.getElementById('configScreen'),
    reveal: document.getElementById('revealScreen'),
    sort: document.getElementById('sortScreen'),
    playing: document.getElementById('playingScreen'),
    result: document.getElementById('resultScreen'),
    onlineMenu: document.getElementById('onlineMenuScreen'),
    lobby: document.getElementById('lobbyScreen'),
    onlineReveal: document.getElementById('onlineRevealScreen'),
    onlineWrite: document.getElementById('onlineWriteScreen'),
    onlineNextRound: document.getElementById('onlineNextRoundScreen'),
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
// NAVEGAÇÃO EM CASCATA (VOLTAR)
// ============================================================
document.querySelectorAll('[data-back-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
        const level = btn.dataset.backLevel;

        if (level === 'modeMenu') {
            // Tela de Juntos/Online → volta pro index.html
            exitModal.classList.remove('hidden');
            return;
        }

        if (level === 'config') {
            // Tela de configuração → volta pro modeMenu (Juntos/Online)
            if (state.local.inGame) {
                exitModal.classList.remove('hidden');
            } else {
                showScreen('modeMenu');
            }
            return;
        }

        if (level === 'game') {
            // Durante o jogo (local ou online) → volta pra configuração
            if (state.gameMode === 'local') {
                state.local.inGame = false;
                renderLocalConfig();
                showScreen('config');
            } else {
                // online: volta pro lobby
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
            // Lobby / Online menu → volta pro modeMenu
            showScreen('modeMenu');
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
    if (!ok) { showScreen('modeMenu'); }
});

// ============================================================
// MODO LOCAL (JUNTOS)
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
            refreshLocalImpostorLimits();
        });
        localLists.player.appendChild(li);
    });
}

function addLocalPlayer() {
    const val = localInputs.player.value.trim();
    if (!val) { localInputs.player.focus(); return; }
    if (state.local.players.includes(val)) { alert('Esse nome já foi adicionado!'); localInputs.player.focus(); return; }
    state.local.players.push(val);
    localInputs.player.value = '';
    refreshLocalPlayerList();
    refreshLocalImpostorLimits();
    localInputs.player.focus();
}

function refreshLocalImpostorLimits() {
    const maxImpostors = getMaxImpostors(state.local.players.length);
    const chips = document.querySelectorAll('#impostorCountGroup .chip-btn');
    const hint = document.getElementById('impostorLimitHint');
    chips.forEach(chip => {
        const value = parseInt(chip.dataset.value, 10);
        const available = value <= maxImpostors;
        chip.disabled = !available;
        chip.style.display = available ? '' : 'none';
        if (!available) chip.classList.remove('active');
    });
    if (state.local.impostorCount > maxImpostors) state.local.impostorCount = 1;
    chips.forEach(chip => {
        const value = parseInt(chip.dataset.value, 10);
        chip.classList.toggle('active', value === state.local.impostorCount);
    });
    if (state.local.players.length < 3) {
        hint.textContent = 'Adicione pelo menos 3 jogadores para iniciar.';
    } else {
        let msg = `Limite atual: até ${maxImpostors} impostor${maxImpostors > 1 ? 'es' : ''}.`;
        if (maxImpostors === 1) msg += ' Adicione 5+ jogadores para liberar 2.';
        else if (maxImpostors === 2) msg += ' Adicione 7+ jogadores para liberar mais.';
        hint.textContent = msg;
    }
}

function renderLocalConfig() {
    state.local.players = [];
    state.local.impostorCount = 1;
    state.local.impostorMode = 'blind';
    state.local.selectedThemes = new Set();
    state.local.usedWords = new Set();
    state.local.inGame = false;
    refreshLocalPlayerList();
    refreshLocalImpostorLimits();
    document.querySelectorAll('#impostorCountGroup .chip-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.value === '1');
    });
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
document.querySelectorAll('#impostorCountGroup .chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.disabled) return;
        document.querySelectorAll('#impostorCountGroup .chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.local.impostorCount = parseInt(btn.dataset.value, 10);
    });
});

const MODE_DESCRIPTIONS = {
    blind: 'O impostor recebe apenas o tema da rodada e precisa blefar do zero.',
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
    if (state.local.players.length < 3) { alert('Adicione pelo menos 3 jogadores!'); return; }
    if (state.local.impostorCount >= state.local.players.length) { alert('O número de impostores deve ser menor que o número de jogadores!'); return; }
    if (state.local.impostorCount > getMaxImpostors(state.local.players.length)) { alert('Número de impostores inválido.'); return; }
    if (state.local.selectedThemes.size === 0) { alert('Selecione pelo menos um tema!'); return; }
    state.local.usedWords.clear();
    state.local.revealIndex = 0;
    state.local.inGame = true;
    setupLocalRound();
});

function setupLocalRound() {
    state.local.isTransitioning = false;
    state.local.isRolling = false;
    state.local.currentWord = pickWordFrom(state.local.selectedThemes, state.local.usedWords);
    state.local.currentTheme = THEME_LABELS[state.local.currentWord.cat] || state.local.currentWord.cat;
    const shuffled = shuffle([...state.local.players]);
    state.local.impostorNames = shuffled.slice(0, state.local.impostorCount);
    state.local.infiltratedWords = [];
    if (state.local.impostorMode === 'infiltrated') {
        state.local.infiltratedWords = pickInfiltratedWords(state.local.currentWord, state.local.impostorCount);
    }
    state.local.revealOrder = shuffle([...state.local.players]);
    state.local.revealIndex = 0;
    state.local.firstSpeaker = null;
    renderLocalReveal();
    showScreen('reveal');
}

function renderLocalReveal() {
    const actorName = state.local.revealOrder[state.local.revealIndex];
    const isLast = state.local.revealIndex === state.local.revealOrder.length - 1;
    document.getElementById('revealActorName').innerText = actorName;
    document.getElementById('revealSub').innerText = isLast ? 'Última pessoa a ver!' : 'Passe o celular para ele(a)';
    const cardSecret = document.getElementById('cardSecret');
    cardSecret.classList.remove('flipped', 'animating');
    const secretLabel = document.getElementById('secretLabel');
    const secretContent = document.getElementById('secretContent');
    const cardBack = document.querySelector('#cardSecret .card-back');
    const nextBtn = document.getElementById('nextPlayerBtn');
    const oldHint = cardBack.querySelector('.card-back-hint');
    if (oldHint) oldHint.remove();
    cardBack.classList.remove('is-impostor');
    secretContent.classList.remove('is-impostor-text');
    const impostorIndex = state.local.impostorNames.indexOf(actorName);
    const isImpostor = impostorIndex !== -1;
    if (isImpostor) {
        if (state.local.impostorMode === 'infiltrated') {
            const fake = state.local.infiltratedWords[impostorIndex] || state.local.currentWord;
            secretLabel.innerText = 'Sua palavra';
            secretContent.innerText = fake.word;
        } else if (state.local.impostorMode === 'blind') {
            // NOVO: apenas o TEMA da rodada
            cardBack.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Tema da rodada';
            secretContent.innerText = state.local.currentTheme;
            const hintEl = document.createElement('p');
            hintEl.className = 'card-back-hint';
            hintEl.innerText = 'Blefe! Descubra a palavra pelas dicas dos outros.';
            cardBack.appendChild(hintEl);
        } else {
            cardBack.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            secretContent.innerText = 'IMPOSTOR';
            if (state.local.impostorMode === 'hint') {
                const hintEl = document.createElement('p');
                hintEl.className = 'card-back-hint';
                hintEl.innerText = `Dica: ${state.local.currentWord.hint}`;
                cardBack.appendChild(hintEl);
            }
        }
    } else {
        secretLabel.innerText = 'Sua palavra';
        secretContent.innerText = state.local.currentWord.word;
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

document.getElementById('endRoundBtn').addEventListener('click', () => {
    showScreen('result');
    renderLocalResult();
});

function renderLocalResult() {
    const impostorsCount = state.local.impostorNames.length;
    const impostorLabel = impostorsCount === 1 ? 'O impostor era' : 'Os impostores eram';
    document.getElementById('resultWord').innerText = state.local.currentWord.word;
    document.getElementById('resultImpostorLabel').innerText = impostorLabel;
    const container = document.getElementById('resultImpostors');
    container.innerHTML = '';
    state.local.impostorNames.forEach((name, i) => {
        const chip = document.createElement('span');
        chip.className = 'result-impostor-chip';
        if (state.local.impostorMode === 'infiltrated') {
            const fake = state.local.infiltratedWords[i];
            chip.innerText = fake ? `${name} (${fake.word})` : name;
        } else if (state.local.impostorMode === 'blind') {
            chip.innerText = `${name} (tema: ${state.local.currentTheme})`;
        } else {
            chip.innerText = name;
        }
        container.appendChild(chip);
    });
    if (window.lucide) lucide.createIcons();
}

document.getElementById('nextRoundBtn').addEventListener('click', () => setupLocalRound());
document.getElementById('backToConfigBtn').addEventListener('click', () => {
    state.local.inGame = false;
    renderLocalConfig();
    showScreen('config');
});

// ============================================================
// MODO ONLINE — AUTH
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

// ============================================================
// MODO ONLINE — CRIAR/ENTRAR
// ============================================================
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
            const check = await getDoc(doc(db, 'impostor_rooms', code));
            exists = check.exists();
            tries++;
        }
        if (exists) { hideLoading(); alert('Não foi possível gerar um código único.'); return; }
        const roomRef = doc(db, 'impostor_rooms', code);
        await setDoc(roomRef, {
            codigo: code,
            criadorId: state.online.uid,
            criadoEm: serverTimestamp(),
            status: 'lobby',
            config: { tempo: 30, impostorMode: 'blind', temas: ['animais'], maxRodadas: MAX_RODADAS },
            jogadores: {
                [state.online.uid]: { nome: state.online.playerName, pronto: false, pontos: 0 }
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
        const roomRef = doc(db, 'impostor_rooms', code);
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
            [`jogadores.${state.online.uid}`]: { nome: state.online.playerName, pronto: false, pontos: 0 }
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

// ============================================================
// MODO ONLINE — LISTENER
// ============================================================
function listenToRoom(code) {
    if (state.online.unsubscribeRoom) state.online.unsubscribeRoom();
    const roomRef = doc(db, 'impostor_rooms', code);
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
        else if (status === 'escolha') renderOnlineNextRound();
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
    state.online.nextRoundChoice = null;
    state.gameMode = null;
    showScreen('modeMenu');
}

async function maybeAdvancePhase(status) {
    if (!state.online.isHost) return;
    const room = state.online.roomData;
    if (!room) return;

    if (status === 'revelacao') {
        const players = getPlayersArray(room);
        if (players.length > 0 && players.every(p => p.viuPapel)) {
            const key = `revelacao-${room.jogo?.rodadaAtual || 1}`;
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
        const totalRodadas = room.jogo?.palavras?.__totalRodadas || 1;
        const rodadaAtual = room.jogo?.rodadaAtual || 1;
        const palavras = room.jogo?.palavras || {};
        const allSent = players.length > 0 && players.every(p => {
            const arr = palavras[p.uid];
            return Array.isArray(arr) && arr.length >= rodadaAtual;
        });
        if (allSent) {
            const key = `escrita-${rodadaAtual}`;
            if (state.online.lastPhaseKey === key) return;
            state.online.lastPhaseKey = key;
            const maxRodadas = room.config?.maxRodadas || MAX_RODADAS;
            if (rodadaAtual >= maxRodadas) {
                await updateDoc(state.online.roomRef, {
                    status: 'votacao',
                    'jogo.votos': {}
                });
            } else {
                await updateDoc(state.online.roomRef, {
                    status: 'escolha',
                    'jogo.proximaRodadaVotos': {},
                    'jogo.proximaRodadaInicio': Date.now()
                });
            }
        }
    } else if (status === 'escolha') {
        const players = getPlayersArray(room);
        const votos = room.jogo?.proximaRodadaVotos || {};
        const total = players.length;
        if (total === 0) return;
        const mais = Object.values(votos).filter(v => v === 'mais').length;
        const votar = Object.values(votos).filter(v => v === 'votar').length;
        const totalVotado = mais + votar;
        if (totalVotado >= total) {
            const key = `escolha-${room.jogo?.rodadaAtual || 1}`;
            if (state.online.lastPhaseKey === key) return;
            state.online.lastPhaseKey = key;
            const maioriaMais = mais > votar;
            if (maioriaMais) {
                const novaRodada = (room.jogo?.rodadaAtual || 1) + 1;
                const palavras = room.jogo?.palavras || {};
                const palavrasAtualizadas = {};
                players.forEach(p => {
                    palavrasAtualizadas[p.uid] = Array.isArray(palavras[p.uid]) ? [...palavras[p.uid]] : [];
                });
                await updateDoc(state.online.roomRef, {
                    status: 'escrita',
                    'jogo.rodadaAtual': novaRodada,
                    'jogo.palavras': palavrasAtualizadas,
                    'jogo.escritaInicio': null,
                    'jogo.proximaRodadaVotos': {},
                    'jogo.ordemEscrita': shuffle(players.map(p => p.uid))
                });
            } else {
                await updateDoc(state.online.roomRef, {
                    status: 'votacao',
                    'jogo.votos': {}
                });
            }
        }
    } else if (status === 'votacao') {
        const players = getPlayersArray(room);
        const votos = room.jogo?.votos || {};
        const allVoted = players.every(p => votos[p.uid] !== undefined);
        if (allVoted && players.length > 0) {
            const key = `votacao-${room.jogo?.rodadaAtual || 1}`;
            if (state.online.lastPhaseKey === key) return;
            state.online.lastPhaseKey = key;
            await resolveOnlineRound();
        }
    }
}

// ============================================================
// MODO ONLINE — LOBBY
// ============================================================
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
        startBtn.disabled = !(todosProntos && temGenteSuficiente);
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

// ============================================================
// MODO ONLINE — INICIAR PARTIDA
// ============================================================
async function startOnlineRound() {
    if (!state.online.isHost) return;
    const room = state.online.roomData;
    const players = getPlayersArray(room);
    const config = room.config;

    const usedWords = new Set(room.jogo?.usadas || []);
    const wordObj = pickWordFrom(new Set(config.temas), usedWords);
    const impostorCount = Math.min(2, Math.max(1, Math.floor(players.length / 3)));
    const shuffled = shuffle(players.map(p => p.uid));
    const impostorIds = shuffled.slice(0, impostorCount);

    const infiltratedWords = {};
    if (config.impostorMode === 'infiltrated') {
        const picks = pickInfiltratedWords(wordObj, impostorCount);
        impostorIds.forEach((uid, i) => { infiltratedWords[uid] = picks[i]; });
    }

    // Tema amigável da rodada (para o modo blind)
    const themeLabel = THEME_LABELS[wordObj.cat] || wordObj.cat;

    const ordemEscrita = shuffle(players.map(p => p.uid));
    const palavrasIniciais = {};
    players.forEach(p => { palavrasIniciais[p.uid] = []; });

    const jogadoresAtualizados = {};
    players.forEach(p => {
        const isImpostor = impostorIds.includes(p.uid);
        let palavra;
        if (isImpostor) {
            if (config.impostorMode === 'infiltrated') palavra = infiltratedWords[p.uid].word;
            else if (config.impostorMode === 'hint') palavra = `Dica: ${wordObj.hint}`;
            else palavra = `Tema: ${themeLabel}`;
        } else {
            palavra = wordObj.word;
        }
        jogadoresAtualizados[p.uid] = {
            nome: p.nome,
            pronto: true,
            pontos: p.pontos || 0,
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
    state.online.nextRoundChoice = null;

    await updateDoc(state.online.roomRef, {
        status: 'revelacao',
        jogadores: jogadoresAtualizados,
        jogo: {
            rodadaAtual: 1,
            palavraReal: wordObj.word,
            temaReal: themeLabel,
            dica: wordObj.hint,
            tema: wordObj.cat,
            impostorIds,
            impostorMode: config.impostorMode,
            infiltratedWords,
            usadas: [...usedWords],
            ordemEscrita,
            palavras: palavrasIniciais,
            votos: {},
            escritaInicio: null,
            proximaRodadaVotos: {},
            resultadoRodada: null
        }
    });
}

// ============================================================
// MODO ONLINE — REVELAÇÃO
// ============================================================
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
        } else if (mode === 'blind') {
            back.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Tema da rodada';
            secretContent.innerText = room.jogo.temaReal;
            const hintEl = document.createElement('p');
            hintEl.className = 'card-back-hint';
            hintEl.innerText = 'Blefe! Descubra a palavra pelas dicas dos outros.';
            back.appendChild(hintEl);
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

// ============================================================
// MODO ONLINE — ESCRITA
// ============================================================
function renderOnlineWrite() {
    showScreen('onlineWrite');
    const room = state.online.roomData;
    const me = room.jogadores[state.online.uid];
    if (!me) return;
    const jogo = room.jogo || {};
    const rodadaAtual = jogo.rodadaAtual || 1;
    const players = getPlayersArray(room);

    const ordem = jogo.ordemEscrita || [];
    const palavras = jogo.palavras || {};
    let jogadorDaVez = null;
    for (const uid of ordem) {
        const arr = palavras[uid] || [];
        if (!Array.isArray(arr) || arr.length < rodadaAtual) {
            jogadorDaVez = uid;
            break;
        }
    }

    renderWriteRounds(room, rodadaAtual - 1, 'onlineWriteRounds', 'onlineWriteBadge');
    updateWriteBar(room, me, jogadorDaVez, rodadaAtual - 1, players);
    if (window.lucide) lucide.createIcons();
}

function renderWriteRounds(room, rodadaAtualIdx, containerId, badgeId) {
    const jogo = room.jogo || {};
    const players = getPlayersArray(room);
    const ordem = jogo.ordemEscrita || [];
    const palavras = jogo.palavras || {};
    const totalRodadas = Math.max(rodadaAtualIdx !== null ? rodadaAtualIdx + 1 : 1, 1);
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    const badge = document.getElementById(badgeId);
    if (badge) {
        if (rodadaAtualIdx !== null && rodadaAtualIdx !== undefined) {
            badge.innerText = `Rodada ${rodadaAtualIdx + 1}`;
        } else {
            badge.innerText = `Rodada ${jogo.rodadaAtual || 1}`;
        }
    }

    for (let r = 0; r < totalRodadas; r++) {
        const bloco = document.createElement('div');
        bloco.className = 'write-round-block';
        if (r === rodadaAtualIdx) bloco.classList.add('active-round');
        bloco.innerHTML = `<h3 class="write-round-title">Rodada ${r + 1}${r === rodadaAtualIdx ? ' <span class="round-now-tag">agora</span>' : ''}</h3>`;
        const list = document.createElement('ol');
        list.className = 'write-round-list';
        ordem.forEach((uid, idx) => {
            const p = players.find(x => x.uid === uid);
            if (!p) return;
            const arr = palavras[uid] || [];
            const word = Array.isArray(arr) && arr[r] ? arr[r] : '';
            const li = document.createElement('li');
            li.className = 'write-round-item';
            if (word) li.classList.add('filled');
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
}

function updateWriteBar(room, me, jogadorDaVez, rodadaDaVez, players) {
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
    const rodadaAtual = room.jogo?.rodadaAtual || 1;

    info.innerHTML = `<strong>Rodada ${rodadaAtual}</strong> · Vez de <strong>${jogador?.nome || '?'}</strong>`;

    if (isMeuTurno) {
        inputWrap.classList.remove('hidden');
        sendBtn.classList.remove('hidden');
        waitEl.classList.add('hidden');
        startWriteTimer(room);
        const key = `${jogadorDaVez}-${rodadaAtual}`;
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
    const rodadaAtual = jogo.rodadaAtual || 1;
    const players = getPlayersArray(room);
    const ordem = jogo.ordemEscrita || [];
    const palavras = jogo.palavras || {};

    let jogadorDaVez = null;
    for (const uid of ordem) {
        const arr = palavras[uid] || [];
        if (!Array.isArray(arr) || arr.length < rodadaAtual) {
            jogadorDaVez = uid;
            break;
        }
    }
    if (jogadorDaVez !== state.online.uid) return;

    const input = document.getElementById('onlineWordInput');
    const word = auto ? '...' : (input?.value.trim() || '');
    if (!word) { alert('Digite uma palavra!'); return; }

    const minhasPalavras = (jogo.palavras?.[state.online.uid] || []).slice();
    while (minhasPalavras.length < rodadaAtual) minhasPalavras.push('');
    minhasPalavras[rodadaAtual - 1] = word;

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

// ============================================================
// MODO ONLINE — ESCOLHA DE PRÓXIMA RODADA
// ============================================================
function renderOnlineNextRound() {
    showScreen('onlineNextRound');
    const room = state.online.roomData;
    const me = room.jogadores[state.online.uid];
    if (!me) return;
    const jogo = room.jogo || {};
    const rodadaAtual = jogo.rodadaAtual || 1;
    const totalRodadas = room.config?.maxRodadas || MAX_RODADAS;

    document.getElementById('nextRoundBadge').innerText = `Rodada ${rodadaAtual} de ${totalRodadas} concluída`;
    document.getElementById('nextRoundSub').innerText = 'A maioria decide';

    if (rodadaAtual >= totalRodadas) {
        showScreen('onlineWrite');
        return;
    }

    const votos = jogo.proximaRodadaVotos || {};
    const players = getPlayersArray(room);
    const meuVoto = votos[state.online.uid] || null;

    const addBtn = document.getElementById('addRoundBtn');
    const voteBtn = document.getElementById('voteNowBtn');
    addBtn.classList.toggle('selected', meuVoto === 'mais');
    voteBtn.classList.toggle('selected', meuVoto === 'votar');

    const totalVotado = Object.values(votos).filter(v => v === 'mais' || v === 'votar').length;
    document.getElementById('nextRoundCount').innerText = `${totalVotado}/${players.length}`;

    const mais = Object.values(votos).filter(v => v === 'mais').length;
    const votar = Object.values(votos).filter(v => v === 'votar').length;
    const statusEl = document.getElementById('nextRoundStatus');
    statusEl.innerHTML = `
        <div class="status-line"><span>+1 rodada</span><strong>${mais}</strong></div>
        <div class="status-line"><span>Votar agora</span><strong>${votar}</strong></div>
    `;

    const newAdd = addBtn.cloneNode(true);
    addBtn.parentNode.replaceChild(newAdd, addBtn);
    const newVote = voteBtn.cloneNode(true);
    voteBtn.parentNode.replaceChild(newVote, voteBtn);

    if (meuVoto) {
        newAdd.disabled = true;
        newVote.disabled = true;
        document.getElementById('onlineWaitNextRound').classList.remove('hidden');
    } else {
        newAdd.disabled = false;
        newVote.disabled = false;
        document.getElementById('onlineWaitNextRound').classList.add('hidden');
        newAdd.addEventListener('click', async () => {
            await updateDoc(state.online.roomRef, { [`jogo.proximaRodadaVotos.${state.online.uid}`]: 'mais' });
        });
        newVote.addEventListener('click', async () => {
            await updateDoc(state.online.roomRef, { [`jogo.proximaRodadaVotos.${state.online.uid}`]: 'votar' });
        });
    }

    if (window.lucide) lucide.createIcons();
}

// ============================================================
// MODO ONLINE — VOTAÇÃO
// ============================================================
function renderOnlineVote() {
    showScreen('onlineVote');
    const room = state.online.roomData;
    const me = room.jogadores[state.online.uid];
    if (!me) return;

    document.getElementById('onlineVoteTitle').innerText = 'Quem é o impostor?';
    document.getElementById('onlineVoteTimer').innerText = 'Discutam e votem quando quiserem';

    const totalRodadas = room.jogo?.rodadaAtual || 1;
    renderWriteRounds(room, totalRodadas - 1, 'onlineVoteRounds', null);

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

// ============================================================
// MODO ONLINE — RESOLVER + RESULTADO
// ============================================================
async function resolveOnlineRound() {
    if (!state.online.isHost) return;
    const room = state.online.roomData;
    const votos = room.jogo?.votos || {};
    const impostorIds = room.jogo?.impostorIds || [];

    const contagem = {};
    Object.values(votos).forEach(v => {
        if (v === 'skip') return;
        contagem[v] = (contagem[v] || 0) + 1;
    });
    let maisVotado = null, max = 0, empate = false;
    Object.entries(contagem).forEach(([uid, c]) => {
        if (c > max) { max = c; maisVotado = uid; empate = false; }
        else if (c === max) empate = true;
    });
    if (empate) maisVotado = null;

    const acertou = maisVotado && impostorIds.includes(maisVotado);

    await updateDoc(state.online.roomRef, {
        status: 'resultado',
        'jogo.resultadoRodada': {
            maisVotado: maisVotado || null,
            acertou: !!acertou,
            empate
        }
    });
}

function renderOnlineResult() {
    showScreen('onlineResult');
    const room = state.online.roomData;
    const jogo = room.jogo || {};
    const res = jogo.resultadoRodada || {};

    document.getElementById('onlineResultWord').innerText = jogo.palavraReal || '?';
    const impostorIds = jogo.impostorIds || [];
    const impostorLabel = impostorIds.length === 1 ? 'O impostor era' : 'Os impostores eram';
    document.getElementById('onlineResultImpostorLabel').innerText = impostorLabel;
    const impContainer = document.getElementById('onlineResultImpostors');
    impContainer.innerHTML = '';
    impostorIds.forEach(uid => {
        const p = room.jogadores[uid];
        if (!p) return;
        const chip = document.createElement('span');
        chip.className = 'result-impostor-chip';
        let label = p.nome;
        if (jogo.impostorMode === 'infiltrated' && jogo.infiltratedWords?.[uid]) {
            label += ` (${jogo.infiltratedWords[uid].word})`;
        } else if (jogo.impostorMode === 'hint' && jogo.dica) {
            label += ` (Dica: ${jogo.dica})`;
        } else if (jogo.impostorMode === 'blind' && jogo.temaReal) {
            label += ` (tema: ${jogo.temaReal})`;
        }
        chip.innerText = label;
        impContainer.appendChild(chip);
    });

    const votos = jogo.votos || {};
    const contagem = {};
    Object.values(votos).forEach(v => { if (v !== 'skip') contagem[v] = (contagem[v] || 0) + 1; });
    let maisVotado = null, max = 0;
    Object.entries(contagem).forEach(([uid, c]) => { if (c > max) { max = c; maisVotado = uid; } });
    const maisVotadoNome = maisVotado && room.jogadores[maisVotado] ? room.jogadores[maisVotado].nome : 'Ninguém';

    const icon = document.getElementById('onlineResultIcon');
    const title = document.getElementById('onlineResultTitle');
    const sub = document.getElementById('onlineResultSub');

    document.getElementById('onlineResultVoteLabel').innerText = `Os jogadores escolheram ${maisVotadoNome}`;
    const impostorCheck = document.getElementById('onlineResultImpostorCheck');
    const wasImpostor = maisVotado && impostorIds.includes(maisVotado);
    impostorCheck.innerText = wasImpostor ? 'Ele era o impostor' : 'Ele não era o impostor';

    if (res.acertou) {
        icon.className = 'result-icon win';
        title.innerText = 'Vitória dos jogadores!';
        sub.innerText = 'Vocês acertaram o impostor 🎉';
        if (window.confetti) confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } else if (res.empate) {
        icon.className = 'result-icon';
        title.innerText = 'Empate!';
        sub.innerText = 'A votação não decidiu';
    } else {
        icon.className = 'result-icon';
        title.innerText = 'Vitória do impostor!';
        sub.innerText = 'Ele enganou a maioria 😈';
    }

    const wordList = document.getElementById('onlineResultWords');
    wordList.innerHTML = '';
    const jogadores = getPlayersArray(room);
    const totalRodadas = jogo.rodadaAtual || 1;
    const palavras = jogo.palavras || {};
    for (let r = 0; r < totalRodadas; r++) {
        const bloco = document.createElement('div');
        bloco.className = 'write-round-block';
        bloco.innerHTML = `<h3 class="write-round-title">Rodada ${r + 1}</h3>`;
        const list = document.createElement('ol');
        list.className = 'write-round-list';
        (jogo.ordemEscrita || []).forEach((uid, idx) => {
            const p = jogadores.find(x => x.uid === uid);
            if (!p) return;
            const words = palavras[uid] || [];
            const word = Array.isArray(words) ? (words[r] || '') : '';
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
        wordList.appendChild(bloco);
    }

    const rematchBtn = document.getElementById('onlineRematchBtn');
    const newRematch = rematchBtn.cloneNode(true);
    rematchBtn.parentNode.replaceChild(newRematch, rematchBtn);
    newRematch.addEventListener('click', async () => {
        if (state.online.isHost) {
            const jogadoresReset = {};
            jogadores.forEach(p => {
                jogadoresReset[p.uid] = { nome: p.nome, pronto: false, pontos: 0 };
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

console.log('🎉 Impostor carregado!');