// Rally - Mímica (Party Game)

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        lucide.createIcons();
    }

    // BANCO DE PALAVRAS
    // Cada tema pode ter entradas simples (string) ou objetos { word, subtitle }.
    // subtitle = obra a que pertence (filme, musical), mostrado abaixo do nome.
    const WORDS_DATABASE = {
        animais: [
            "Canguru", "Pinguim", "Cobra", "Tubarão", "Gorila", "Gato", "Galo", "Elefante", "Sapo", "Camaleão",
            "Girafa", "Jacaré", "Leão", "Tigre", "Urso", "Cachorro", "Coelho", "Preguiça", "Vaca", "Cavalo",
            "Ovelha", "Zebra", "Baleia", "Golfinho", "Polvo", "Caranguejo", "Águia", "Papagaio", "Pato", "Pavão",
            "Avestruz", "Morcego", "Lobo", "Raposa", "Hipopótamo", "Rinoceronte", "Tatu", "Tamanduá", "Capivara", "Esquilo",
            "Castor", "Gamba", "Hiena", "Suricato", "Llama", "Camelo", "Alce", "Panda", "Coala",
            "Flamingo", "Pelicano", "Tucano", "Pica-pau", "Coruja", "Abelha", "Formiga", "Gafanhoto", "Borboleta", "Joaninha",
            "Aranha", "Escorpião", "Centopeia", "Caracol", "Minhoca", "Água-viva", "Estrela-do-mar", "Foca", "Morsa", "Peixe-palhaço",
            "Arraia", "Lagarto", "Iguana", "Tartaruga", "Jabuti", "Piranha", "Galinha", "Porco", "Bode", "Peru",
            "Lêmure", "Chimpanzé", "Mico-leão-dourado", "Vagalume", "Ostra", "Lula", "Peixe-boi", "Orca", "Puma",
            "Onça-pintada", "Ocelote", "Gazela", "Dromedário", "Hamster"
        ],
        verbos: [
            "Tirar uma selfie", "Trocar pneu", "Escovar os dentes", "Pescar", "Tocar bateria", "Andar de skate",
            "Cozinhar", "Tricotar", "Dançar ballet", "Nadar", "Jogar boliche", "Pintar", "Tirar foto", "Varrer a casa",
            "Lavar louça", "Tocar violão", "Jogar videogame", "Dirigir", "Andar de bicicleta", "Cortar o cabelo",
            "Maquiar", "Regar as plantas", "Dormir", "Esperar", "Comer", "Tomar sorvete", "Assustar", "Rir",
            "Chorar", "Fazer flexão", "Pular corda", "Jogar basquete", "Fazer um gol", "Surfar",
            "Esquiar", "Patinar", "Escalar", "Saltar de paraquedas", "Fazer mágica",
            "Tocar piano", "Tocar flauta", "Cantar", "Sambar", "Dançar", "Lutar",
            "Ler", "Escrever", "Digitar", "Atender", "Procurar", "Montar barraca", "Acender fogueira",
            "Abraçar", "Soprar", "Abrir", "Comprar", "Pagar", "Empurrar", "Lavar", "Secar", "Barbear",
            "Passar roupa", "Fazer mala", "Provar", "Calçar", "Amarrar", "Espirrar", "Tossir", "Bocejar",
            "Sentir frio", "Sentir calor", "Abanar", "Fazer carinho", "Passear", "Tocar campainha",
            "Empinar pipa", "Jogar queimada", "Chutar"
        ],
        profissoes: [
            "Médico", "Bombeiro", "Policial", "Professor", "Astronauta", "Chef de Cozinha", "Dentista", "Veterinário",
            "Piloto", "Pintor", "Fotógrafo", "Jornalista", "Garçom", "Barbeiro", "Mecânico", "Pedreiro",
            "Eletricista", "Encanador", "Jardineiro", "Taxista", "Gari", "Cientista", "Detetive", "Juiz",
            "Advogado", "Ator", "Cantor", "Dançarino", "Mágico", "Palhaço", "Jogador de Futebol", "Atleta",
            "Arquiteto", "Engenheiro", "Carpinteiro", "Pescador", "Agricultor", "Padeiro", "Açougueiro", "Farmacêutico",
            "Enfermeiro", "Psicólogo", "Personal Trainer", "Instrutor de Yoga", "Guia Turístico", "Comissário de Bordo",
            "Marinheiro", "Soldado", "Segurança", "Porteiro", "Recepcionista", "Secretária", "Contador",
            "Programador", "Designer", "Youtuber", "Gamer", "DJ", "Costureira", "Modelo", "Esteticista",
            "Massagista", "Tatuador", "Arqueólogo", "Astrônomo", "Biólogo", "Químico", "Meteorologista",
            "Escultor", "Maquiador", "Diretor de Cinema", "Locutor", "Dublador", "Poeta", "Escritor",
            "Bibliotecário", "Tradutor", "Salva-vidas", "Adestrador", "Zelador", "Entregador", "Carteiro",
            "Motorista de Ônibus", "Maquinista", "Mergulhador", "Vendedor", "Caixa de Banco",
            "Corretor de Imóveis", "Empresário", "Político", "Padre"
        ],
        objetos: [
            "Celular", "Televisão", "Geladeira", "Micro-ondas", "Liquidificador", "Ventilador", "Ar-condicionado", "Computador",
            "Notebook", "Tablet", "Relógio", "Óculos", "Guarda-chuva", "Mala", "Mochila", "Cadeira",
            "Mesa", "Cama", "Travesseiro", "Espelho", "Escova de Dentes", "Pente", "Secador de Cabelo", "Sabonete",
            "Toalha", "Vassoura", "Rodo", "Balde", "Aspirador de Pó", "Ferro de Passar", "Máquina de Lavar", "Tesoura",
            "Caneta", "Lápis", "Caderno", "Livro", "Luminária", "Lanterna", "Vela", "Fósforo",
            "Chave", "Cadeado", "Carteira", "Moeda", "Garrafa", "Copo", "Prato", "Talher",
            "Panela", "Frigideira", "Abridor de Lata", "Sacola", "Caixa", "Martelo", "Chave de Fenda", "Alicate",
            "Serrote", "Trena", "Pneu", "Bicicleta", "Capacete", "Bola de Futebol", "Raquete de Tênis", "Skate",
            "Prancha de Surf", "Violão", "Guitarra", "Piano", "Tambor", "Microfone", "Fone de Ouvido", "Caixa de Som",
            "Máquina Fotográfica", "Binóculo", "Telescópio", "Batom", "Esmalte", "Perfume", "Anel", "Colar",
            "Pulseira", "Sapatos", "Tênis", "Bota", "Chinelo", "Meia", "Chapéu", "Boné",
            "Luvas", "Cachecol", "Casaco", "Guardanapo", "Bandeja", "Bule", "Xícara", "Saca-rolhas",
            "Termômetro", "Seringa", "Curativo", "Muleta", "Cadeira de Rodas", "Chocalho", "Chupeta", "Mamadeira"
        ],
        comidas: [
            "Pizza", "Hambúrguer", "Batata Frita", "Cachorro-quente", "Churrasco", "Espaguete", "Lasanha", "Sushi",
            "Temaki", "Taco", "Nachos", "Pastel", "Coxinha", "Pão de Queijo", "Empada", "Kibe",
            "Brigadeiro", "Pudim", "Sorvete", "Açaí", "Pipoca", "Bolo de Chocolate", "Torta de Limão", "Panqueca",
            "Waffle", "Croissant", "Donut", "Churros", "Ovo Frito", "Omelete", "Arroz e Feijão",
            "Feijoada", "Strogonoff", "Sopa", "Salada", "Frango Assado", "Peixe Frito", "Camarão", "Caranguejo",
            "Lagosta", "Ostra", "Maçã", "Banana", "Laranja", "Morango", "Uva", "Melancia",
            "Melão", "Abacaxi", "Manga", "Maracujá", "Limão", "Pêssego", "Coco", "Mexerica",
            "Kiwi", "Cereja", "Azeitona", "Queijo", "Requeijão", "Iogurte", "Chocolate", "Goma de Mascar",
            "Pirulito", "Bala", "Biscoito", "Torrada", "Pão", "Sanduíche", "Tapioca", "Crepe",
            "Salgadinho", "Castanha", "Amendoim", "Milho", "Pamonha", "Canjica", "Cocada", "Pé de Moleque",
            "Goiabada", "Doce de Leite", "Gelatina", "Salada de Frutas", "Suco de Laranja", "Café", "Chá", "Refrigerante",
            "Milk-shake", "Vinho", "Cerveja", "Água de Coco", "Limonada"
        ],
        filmes: [
            // lista original
            "Vingadores", "Harry Potter", "Senhor dos Anéis", "Star Wars",
            "Jurassic Park", "Titanic", "Avatar", "Matrix", "De Volta para o Futuro", "Tubarão", "O Rei Leão", "Toy Story",
            "Shrek", "Procurando Nemo", "Os Incríveis", "Frozen", "Moana", "Barbie", "O Poderoso Chefão", "Forrest Gump",
            "Gladiador", "Piratas do Caribe", "Transformers", "Velozes e Furiosos", "Missão Impossível", "Indiana Jones", "Crepúsculo", "Jogos Vorazes",
            "Stranger Things", "Round 6", "Chaves", "Game of Thrones", "Breaking Bad", "La Casa de Papel", "The Walking Dead", "Friends",
            "The Office", "Os Simpsons", "Bob Esponja", "Pokemon", "Dragon Ball Z", "Naruto", "Cavaleiros do Zodíaco", "Scooby-Doo",
            "Tom e Jerry", "Pantera Negra", "Coringa", "Esquadrão Suicida", "Thor", "Capitão América", "Doutor Estranho", "Guardiões da Galáxia",
            "Detona Ralph", "Monstros S.A.", "Carros", "Divertida Mente", "Viva - A Vida é uma Festa", "Encanto", "Kung Fu Panda", "Madagascar",
            "Meu Malvado Favorito", "Minions", "A Era do Gelo", "Aladdin", "A Bela e a Fera", "Cinderela", "A Pequena Sereia",
            "Mulan", "Pocahontas", "Hercules", "Tarzan", "Up - Altas Aventuras", "WALL-E", "Ratatouille", "Coraline", "O Estranho Mundo de Jack",
            "A Família Addams", "Ghostbusters", "Meninas Malvadas", "As Branquelas", "Se Beber, Não Case!", "O Máskara", "Debi & Lóide",
            "Todo Mundo em Pânico", "Pânico", "A Hora do Pesadelo", "Sexta-Feira 13", "O Iluminado", "It - A Coisa", "Atividade Paranormal", "Invocação do Mal",
            // lista expandida (item 6)
            "Duna", "Mad Max", "Interestelar", "A Origem", "O Exterminador do Futuro", "Alien", "Predador",
            "O Planeta dos Macacos", "E.T. — O Extraterrestre", "King Kong", "Godzilla", "O Hobbit",
            "Animais Fantásticos", "Percy Jackson", "As Crônicas de Nárnia", "A Múmia", "Tomb Raider",
            "Jumanji", "Zathura", "O Labirinto do Fauno", "A Fantástica Fábrica de Chocolate", "Wonka",
            "Robin Hood", "Homem-Aranha", "Batman", "Superman", "Mulher-Maravilha", "Aquaman", "Shazam!",
            "Deadpool", "X-Men", "Quarteto Fantástico", "Venom", "Homem de Ferro", "Hulk", "Homem-Formiga",
            "Capitã Marvel", "Blade", "Watchmen", "Kick-Ass", "Hellboy", "Tartarugas Ninja",
            "Como Treinar o Seu Dragão", "A Origem dos Guardiões", "O Espanta-Tubarões", "Bee Movie",
            "Os Croods", "Rio", "A Fuga das Galinhas", "O Lorax", "O Grinch", "Anastasia",
            "O Príncipe do Egito", "A Viagem de Chihiro", "Meu Amigo Totoro", "Ponyo", "Demon Slayer",
            "One Piece", "O Castelo Animado", "A Noiva-Cadáver", "Frankenweenie", "Hotel Transilvânia",
            "Emoji: O Filme", "O Pequeno Príncipe", "Space Jam", "Angry Birds",
            "Click", "Gente Grande", "Norbit", "Todo Poderoso", "Esposa de Mentirinha",
            "Como Se Fosse a Primeira Vez", "10 Coisas que Eu Odeio em Você", "O Diabo Veste Prada",
            "Legalmente Loira", "De Repente 30", "O Diário da Princesa", "As Patricinhas de Beverly Hills",
            "American Pie", "Projeto X", "Superbad", "Escola de Rock", "Juno",
            "A Bruxa de Blair", "O Chamado", "O Grito", "Jogos Mortais", "Premonição", "A Órfã",
            "Annabelle", "A Freira", "Corra!", "Nós", "Fragmentado", "O Sexto Sentido", "Ilha do Medo",
            "Psicose", "O Massacre da Serra Elétrica", "O Exorcista", "Um Lugar Silencioso", "Sorria",
            "À Espera de um Milagre", "Clube da Luta", "Pulp Fiction", "Kill Bill", "Scarface",
            "Os Bons Companheiros", "Taxi Driver", "Rocky", "Rambo", "Top Gun",
            "O Resgate do Soldado Ryan", "O Náufrago", "O Grande Gatsby", "O Lobo de Wall Street",
            "O Curioso Caso de Benjamin Button", "Cisne Negro", "O Show de Truman",
            "O Menino do Pijama Listrado", "Central do Brasil", "Cidade de Deus", "Tropa de Elite",
            "Minha Mãe é uma Peça", "Auto da Compadecida"
        ],
        marvelDC: [
            "Homem-Aranha", "Homem de Ferro", "Capitão América", "Thor", "Hulk", "Doutor Estranho",
            "Pantera Negra", "Wolverine", "Deadpool", "Demolidor",
            "Feiticeira Escarlate", "Visão", "Homem-Formiga", "Gavião Arqueiro", "Viúva Negra",
            "Senhor das Estrelas", "Groot", "Falcão", "Motoqueiro Fantasma",
            "Batman", "Superman", "Mulher-Maravilha", "Flash", "Aquaman",
            "Lanterna Verde", "Ciborgue", "Shazam", "Supergirl", "Robin", "Arqueiro Verde",
            "Caçador de Marte", "Ravena", "Estelar", "Mutano", "Canário Negro", "Zatanna",
            "Thanos", "Loki", "Duende Verde", "Doutor Destino", "Magneto",
            "Venom", "Ultron", "Kang", "Caveira Vermelha",
            "Killmonger", "Mysterio", "Abutre", "Rei do Crime", "Dormammu", "Galactus",
            "Coringa", "Lex Luthor", "Arlequina", "Charada",
            "Pinguim", "Duas-Caras", "Bane", "Espantalho",
            "Sinestro", "Brainiac", "General Zod", "Mulher-Leopardo", "Adão Negro", "Sr. Frio", "Gorila Grodd"
        ],
        disney: [
            // PERSONAGENS (com subtítulo do filme)
            { word: "Mickey Mouse", subtitle: "Mickey Mouse" },
            { word: "Minnie Mouse", subtitle: "Mickey Mouse" },
            { word: "Pato Donald", subtitle: "Pato Donald" },
            { word: "Pateta", subtitle: "Pateta" },
            { word: "Pluto", subtitle: "Mickey Mouse" },
            { word: "Tio Patinhas", subtitle: "Pato Donald" },
            { word: "Stitch", subtitle: "Lilo & Stitch" },
            { word: "Lilo", subtitle: "Lilo & Stitch" },
            { word: "Simba", subtitle: "O Rei Leão" },
            { word: "Nala", subtitle: "O Rei Leão" },
            { word: "Scar", subtitle: "O Rei Leão" },
            { word: "Timão", subtitle: "O Rei Leão" },
            { word: "Pumba", subtitle: "O Rei Leão" },
            { word: "Mufasa", subtitle: "O Rei Leão" },
            { word: "Ariel", subtitle: "A Pequena Sereia" },
            { word: "Sebastião", subtitle: "A Pequena Sereia" },
            { word: "Linguado", subtitle: "A Pequena Sereia" },
            { word: "Úrsula", subtitle: "A Pequena Sereia" },
            { word: "Rapunzel", subtitle: "Enrolados" },
            { word: "Flynn Rider", subtitle: "Enrolados" },
            { word: "Pascal", subtitle: "Enrolados" },
            { word: "Elsa", subtitle: "Frozen" },
            { word: "Anna", subtitle: "Frozen" },
            { word: "Olaf", subtitle: "Frozen" },
            { word: "Kristoff", subtitle: "Frozen" },
            { word: "Sven", subtitle: "Frozen" },
            { word: "Cinderela", subtitle: "Cinderela" },
            { word: "Bela", subtitle: "A Bela e a Fera" },
            { word: "Fera", subtitle: "A Bela e a Fera" },
            { word: "Lumiere, O Candelabro", subtitle: "A Bela e a Fera" },
            { word: "Srta. Potts, O Bule", subtitle: "A Bela e a Fera" },
            { word: "Babette, O Espanador", subtitle: "A Bela e a Fera" },
            { word: "Madame de la Grande Bouche, O Guarda-roupa", subtitle: "A Bela e a Fera" },
            { word: "Tiana", subtitle: "A Princesa e o Sapo" },
            { word: "Mulan", subtitle: "Mulan" },
            { word: "Mushu", subtitle: "Mulan" },
            { word: "Aladdin", subtitle: "Aladdin" },
            { word: "Jasmine", subtitle: "Aladdin" },
            { word: "Gênio", subtitle: "Aladdin" },
            { word: "Peter Pan", subtitle: "Peter Pan" },
            { word: "Sininho", subtitle: "Peter Pan" },
            { word: "Capitão Gancho", subtitle: "Peter Pan" },
            { word: "Pinóquio", subtitle: "Pinóquio" },
            { word: "Gepeto", subtitle: "Pinóquio" },
            { word: "Dumbo", subtitle: "Dumbo" },
            { word: "Bambi", subtitle: "Bambi" },
            { word: "Branca de Neve", subtitle: "Branca de Neve e os Sete Anões" },
            { word: "Cruella", subtitle: "101 Dálmatas" },
            { word: "Hércules", subtitle: "Hércules" },
            { word: "Megara", subtitle: "Hércules" },
            { word: "Hades", subtitle: "Hércules" },
            { word: "Moana", subtitle: "Moana" },
            { word: "Maui", subtitle: "Moana" },
            { word: "Pocahontas", subtitle: "Pocahontas" },
            { word: "Merida", subtitle: "Valente" },
            { word: "Baymax", subtitle: "Operação Big Hero" },
            { word: "WALL-E", subtitle: "WALL-E" },
            { word: "Eva", subtitle: "WALL-E" },
            { word: "Relâmpago McQueen", subtitle: "Carros" },
            { word: "Mate", subtitle: "Carros" },
            { word: "Woody", subtitle: "Toy Story" },
            { word: "Buzz Lightyear", subtitle: "Toy Story" },
            { word: "Jessie", subtitle: "Toy Story" },
            { word: "Rex", subtitle: "Toy Story" },
            { word: "Mike Wazowski", subtitle: "Monstros S.A." },
            { word: "Sulley", subtitle: "Monstros S.A." },
            { word: "Alegria", subtitle: "Divertida Mente" },
            { word: "Tristeza", subtitle: "Divertida Mente" },
            { word: "Raiva", subtitle: "Divertida Mente" },
            { word: "Nojinho", subtitle: "Divertida Mente" },
            { word: "Medo", subtitle: "Divertida Mente" },
            { word: "Ansiedade", subtitle: "Divertida Mente 2" },
            { word: "Tédio", subtitle: "Divertida Mente 2" },
            { word: "Vergonha", subtitle: "Divertida Mente 2" },
            { word: "Nemo", subtitle: "Procurando Nemo" },
            { word: "Dory", subtitle: "Procurando Nemo" },
            { word: "Marlin", subtitle: "Procurando Nemo" },
            { word: "Remy", subtitle: "Ratatouille" },
            { word: "Linguini", subtitle: "Ratatouille" },
            { word: "Miguel", subtitle: "Viva - A Vida é uma Festa" },
            { word: "Héctor", subtitle: "Viva - A Vida é uma Festa" },
            { word: "Bruno Madrigal", subtitle: "Encanto" },
            { word: "Mirabel", subtitle: "Encanto" },
            { word: "Luisa Madrigal", subtitle: "Encanto" },
            { word: "Isabela Madrigal", subtitle: "Encanto" },
            { word: "Ralph", subtitle: "Detona Ralph" },
            { word: "Vanellope", subtitle: "Detona Ralph" },
            { word: "Conserta Felix", subtitle: "Detona Ralph" },
            { word: "Kuzco", subtitle: "A Nova Onda do Imperador" },
            { word: "Pacha", subtitle: "A Nova Onda do Imperador" },
            { word: "Yzma", subtitle: "A Nova Onda do Imperador" },
            { word: "Kronk", subtitle: "A Nova Onda do Imperador" },
            // FILMES (sem subtitle)
            "O Rei Leão", "A Pequena Sereia", "Frozen", "Enrolados", "A Bela e a Fera",
            "Lilo & Stitch", "Toy Story", "Procurando Nemo", "Monstros S.A.", "Divertida Mente",
            "Ratatouille", "Up", "Viva - A Vida é uma Festa", "Encanto", "Zootopia",
            "A Princesa e o Sapo", "A Dama e o Vagabundo", "O Cão e a Raposa",
            "O Corcunda de Notre Dame", "A Nova Onda do Imperador", "Os Incríveis",
            "Elementos", "Detona Ralph"
        ],
        teatro: [
            // PERSONAGENS (com subtítulo do musical)
            { word: "Elphaba", subtitle: "Wicked" },
            { word: "Glinda", subtitle: "Wicked" },
            { word: "Fiyero", subtitle: "Wicked" },
            { word: "Nessarose", subtitle: "Wicked" },
            { word: "O Mágico de Oz", subtitle: "Wicked" },
            { word: "Madame Morrible", subtitle: "Wicked" },
            { word: "Alexander Hamilton", subtitle: "Hamilton" },
            { word: "Aaron Burr", subtitle: "Hamilton" },
            { word: "Eliza Hamilton", subtitle: "Hamilton" },
            { word: "Angelica Schuyler", subtitle: "Hamilton" },
            { word: "George Washington", subtitle: "Hamilton" },
            { word: "Lafayette", subtitle: "Hamilton" },
            { word: "Jean Valjean", subtitle: "Les Misérables" },
            { word: "Javert", subtitle: "Les Misérables" },
            { word: "Fantine", subtitle: "Les Misérables" },
            { word: "Cosette", subtitle: "Les Misérables" },
            { word: "Éponine", subtitle: "Les Misérables" },
            { word: "Marius", subtitle: "Les Misérables" },
            { word: "Enjolras", subtitle: "Les Misérables" },
            { word: "O Fantasma", subtitle: "O Fantasma da Ópera" },
            { word: "Christine Daaé", subtitle: "O Fantasma da Ópera" },
            { word: "Raoul", subtitle: "O Fantasma da Ópera" },
            { word: "Sweeney Todd", subtitle: "Sweeney Todd" },
            { word: "Sra. Lovett", subtitle: "Sweeney Todd" },
            { word: "Johanna", subtitle: "Sweeney Todd" },
            { word: "Maria", subtitle: "West Side Story" },
            { word: "Tony", subtitle: "West Side Story" },
            { word: "Anita", subtitle: "West Side Story" },
            { word: "Riff", subtitle: "West Side Story" },
            { word: "Danny Zuko", subtitle: "Grease" },
            { word: "Sandy", subtitle: "Grease" },
            { word: "Rizzo", subtitle: "Grease" },
            { word: "Kenickie", subtitle: "Grease" },
            { word: "Sonny", subtitle: "Grease" },
            { word: "Elle Woods", subtitle: "Legalmente Loira" },
            { word: "Emmett", subtitle: "Legalmente Loira" },
            { word: "Vivian Kensington", subtitle: "Legalmente Loira" },
            { word: "Professor Callahan", subtitle: "Legalmente Loira" },
            { word: "Paulette Bonafonté", subtitle: "Legalmente Loira" },
            { word: "Warner Huntington III", subtitle: "Legalmente Loira" },
            { word: "Regina George", subtitle: "Meninas Malvadas" },
            { word: "Cady Heron", subtitle: "Meninas Malvadas" },
            { word: "Aaron Samuels", subtitle: "Meninas Malvadas" },
            { word: "Janis", subtitle: "Meninas Malvadas" },
            { word: "Damian", subtitle: "Meninas Malvadas" },
            { word: "Gretchen Wieners", subtitle: "Meninas Malvadas" },
            { word: "Karen Smith", subtitle: "Meninas Malvadas" },
            { word: "Lydia Deetz", subtitle: "Beetlejuice" },
            { word: "Beetlejuice", subtitle: "Beetlejuice" },
            { word: "Barbara Maitland", subtitle: "Beetlejuice" },
            { word: "Adam Maitland", subtitle: "Beetlejuice" },
            { word: "Wandinha Addams", subtitle: "A Família Addams" },
            { word: "Morticia Addams", subtitle: "A Família Addams" },
            { word: "Gomez Addams", subtitle: "A Família Addams" },
            { word: "Fester Addams", subtitle: "A Família Addams" },
            { word: "Tropeço", subtitle: "A Família Addams" },
            { word: "Mary Poppins", subtitle: "Mary Poppins" },
            { word: "Bert", subtitle: "Mary Poppins" },
            { word: "Miss Hannigan", subtitle: "Annie" },
            { word: "Matilda", subtitle: "Matilda" },
            { word: "Diretora Trunchbull", subtitle: "Matilda" },
            { word: "Srta. Honey", subtitle: "Matilda" },
            { word: "Sr. Wormwood", subtitle: "Matilda" },
            { word: "Sra. Wormwood", subtitle: "Matilda" },
            { word: "Billy Elliot", subtitle: "Billy Elliot" },
            { word: "Sra. Wilkinson", subtitle: "Billy Elliot" },
            { word: "Shrek", subtitle: "Shrek: O Musical" },
            { word: "Fiona", subtitle: "Shrek: O Musical" },
            { word: "Burro", subtitle: "Shrek: O Musical" },
            { word: "Lord Farquaad", subtitle: "Shrek: O Musical" },
            { word: "Donna Sheridan", subtitle: "Mamma Mia!" },
            { word: "Sophie Sheridan", subtitle: "Mamma Mia!" },
            { word: "Tanya", subtitle: "Mamma Mia!" },
            { word: "Rosie", subtitle: "Mamma Mia!" },
            { word: "Sam Charmichael", subtitle: "Mamma Mia!" },
            { word: "Harry Bright", subtitle: "Mamma Mia!" },
            { word: "Bill Austin", subtitle: "Mamma Mia!" },
            { word: "Simba", subtitle: "O Rei Leão" },
            { word: "Scar", subtitle: "O Rei Leão" },
            { word: "Timão", subtitle: "O Rei Leão" },
            { word: "Pumba", subtitle: "O Rei Leão" },
            { word: "Mufasa", subtitle: "O Rei Leão" },
            { word: "Nala", subtitle: "O Rei Leão" },
            { word: "Ariel", subtitle: "A Pequena Sereia" },
            { word: "Úrsula", subtitle: "A Pequena Sereia" },
            { word: "Príncipe Eric", subtitle: "A Pequena Sereia" },
            { word: "Rei Tritão", subtitle: "A Pequena Sereia" },
            { word: "Linguado", subtitle: "A Pequena Sereia" },
            { word: "Sebastião", subtitle: "A Pequena Sereia" },
            { word: "Aladdin", subtitle: "Aladdin" },
            { word: "Jasmine", subtitle: "Aladdin" },
            { word: "Gênio", subtitle: "Aladdin" },
            { word: "Bela", subtitle: "A Bela e a Fera" },
            { word: "Fera", subtitle: "A Bela e a Fera" },
            { word: "Gaston", subtitle: "A Bela e a Fera" },
            { word: "Lefou", subtitle: "A Bela e a Fera" },
            { word: "Lumiere", subtitle: "A Bela e a Fera" },
            { word: "Srta. Potts", subtitle: "A Bela e a Fera" },
            { word: "Madame de la Grande Bouché", subtitle: "A Bela e a Fera" },
            { word: "Babette", subtitle: "A Bela e a Fera" },
            { word: "Elsa", subtitle: "Frozen" },
            { word: "Anna", subtitle: "Frozen" },
            { word: "Olaf", subtitle: "Frozen" },
            { word: "Dmitry", subtitle: "Anastasia" },
            { word: "Lola", subtitle: "Kinky Boots" },
            { word: "Charlie Price", subtitle: "Kinky Boots" },
            { word: "Jenna", subtitle: "Waitress" },
            { word: "Dr. Pomatter", subtitle: "Waitress" },
            { word: "Evan Hansen", subtitle: "Dear Evan Hansen" },
            { word: "Connor Murphy", subtitle: "Dear Evan Hansen" },
            { word: "Veronica Sawyer", subtitle: "Heathers" },
            { word: "Heather Chandler", subtitle: "Heathers" },
            { word: "Heather McNamara", subtitle: "Heathers" },
            { word: "Heather Duke", subtitle: "Heathers" },
            { word: "Martha Dunnstock", subtitle: "Heathers" },
            { word: "J.D.", subtitle: "Heathers" },
            { word: "Kurt Kelly", subtitle: "Heathers" },
            { word: "Ram Sweeney", subtitle: "Heathers" },
            { word: "Eurydice", subtitle: "Hadestown" },
            { word: "Orpheus", subtitle: "Hadestown" },
            { word: "Hades", subtitle: "Hadestown" },
            { word: "Persephone", subtitle: "Hadestown" },
            { word: "Hermes", subtitle: "Hadestown" },
            { word: "A Rainha", subtitle: "Six" },
            { word: "Catarina de Aragão", subtitle: "Six" },
            { word: "Ana Bolena", subtitle: "Six" },
            { word: "Jane Seymour", subtitle: "Six" },
            { word: "Eva Perón", subtitle: "Evita" },
            { word: "Maria Rainer", subtitle: "A Noviça Rebelde" },
            { word: "Capitão von Trapp", subtitle: "A Noviça Rebelde" },
            { word: "Velma Kelly", subtitle: "Chicago" },
            { word: "Roxie Hart", subtitle: "Chicago" },
            { word: "Billy Flynn", subtitle: "Chicago" },
            { word: "Effie White", subtitle: "Dreamgirls" },
            { word: "Deena Jones", subtitle: "Dreamgirls" },
            { word: "Lorrel Robinson", subtitle: "Dreamgirls" },
            { word: "Curtis Taylor Jr", subtitle: "Dreamgirls" },
            { word: "C.C. White", subtitle: "Dreamgirls" },
            { word: "Celie", subtitle: "A Cor Púrpura" },
            { word: "Nettie", subtitle: "A Cor Púrpura" },
            { word: "Albert Mister", subtitle: "A Cor Púrpura" },
            { word: "Shug Avery", subtitle: "A Cor Púrpura" },
            { word: "Sofia", subtitle: "A Cor Púrpura" },
            { word: "Harpo", subtitle: "A Cor Púrpura" },
            { word: "Squeak Gralha", subtitle: "A Cor Púrpura" },
            { word: "Frankie Valli", subtitle: "Jersey Boys" },
            { word: "Edna Turnblad", subtitle: "Hairspray" },
            { word: "Wilbur Turnblad", subtitle: "Hairspray" },
            { word: "Tracy Turnblad", subtitle: "Hairspray" },
            { word: "Corny Collins", subtitle: "Hairspray" },
            { word: "Penny Pingleton", subtitle: "Hairspray" },
            { word: "Link Larkin", subtitle: "Hairspray" },
            { word: "Velma Von Tussle", subtitle: "Hairspray" },
            { word: "Amber Von Tussle", subtitle: "Hairspray" },
            { word: "Maybelle", subtitle: "Hairspray" },
            { word: "Seaweed", subtitle: "Hairspray" },
            { word: "The Emcee", subtitle: "Cabaret" },
            { word: "Sally Bowles", subtitle: "Cabaret" },
            { word: "Cliff Bradshaw", subtitle: "Cabaret" },
            { word: "Zach", subtitle: "A Chorus Line" },
            { word: "Larry", subtitle: "A Chorus Line" },
            { word: "Cassie", subtitle: "A Chorus Line" },
            { word: "Bobby Mills", subtitle: "A Chorus Line" },
            { word: "Mike Costa", subtitle: "A Chorus Line" },
            { word: "Sheila Bryant", subtitle: "A Chorus Line" },
            { word: "Judy Turner", subtitle: "A Chorus Line" },
            { word: "Fanny Brice", subtitle: "Funny Girl" },
            { word: "Nicky Arnstein", subtitle: "Funny Girl" },
            { word: "Maria", subtitle: "A Noviça Rebelde" },
            { word: "Chapeuzinho Vermelho", subtitle: "Into the Woods" },
            { word: "Cinderella", subtitle: "Into the Woods" },
            { word: "O Padeiro", subtitle: "Into the Woods" },
            { word: "A Bruxa", subtitle: "Into the Woods" },
            { word: "Sininho", subtitle: "Peter Pan" },
            { word: "Capitão Gancho", subtitle: "Peter Pan" },
            { word: "Dorothy Gale", subtitle: "O Mágico de Oz" },
            { word: "Espantalho", subtitle: "O Mágico de Oz" },
            { word: "Homem de Lata", subtitle: "O Mágico de Oz" },
            { word: "Leão Covarde", subtitle: "O Mágico de Oz" },
            // ESPETÁCULOS (sem subtitle)
            "Wicked", "Hamilton", "Les Misérables", "O Fantasma da Ópera", "Sweeney Todd",
            "West Side Story", "Grease", "Legalmente Loira", "Meninas Malvadas", "Beetlejuice",
            "A Família Addams", "Mary Poppins", "Annie", "Matilda", "Billy Elliot",
            "Shrek: O Musical", "Mamma Mia!", "O Rei Leão", "A Pequena Sereia", "Aladdin",
            "A Bela e a Fera", "Frozen", "Anastasia", "Kinky Boots", "Waitress",
            "Dear Evan Hansen", "Heathers", "Hadestown", "Pippin", "Six", "Evita",
            "O Homem de La Mancha", "A Noviça Rebelde", "Chicago", "Dreamgirls",
            "A Cor Púrpura", "Jersey Boys", "MJ: O Musical", "Tina: The Tina Turner Musical",
            "Cazuza: Pro Dia Nascer Feliz", "Tim Maia: Vale Tudo", "Rita Lee: Uma Autobiografia Musical",
            "Chacrinha: O Musical", "Elis, A Musical", "Hairspray", "Cabaret", "A Chorus Line",
            "Funny Girl", "Into the Woods", "Peter Pan", "O Mágico de Oz", "O Livro de Mórmon",
            "O Despertar da Primavera", "Rent", "Once", "Moulin Rouge!", "A Pequena Loja dos Horrores",
            "Cats", "Natasha, Pierre & The Great Comet of 1812", "Rocky: O Musical",
            "O Guarda-Costas", "O Rei do Show", "A Ópera do Malandro",
            "O Auto da Compadecida: O Musical", "O Jovem Frankenstein", "O Corcunda de Notre Dame",
            "O Mágico de Oz: O Musical", "Charlie e a Fábrica de Chocolate", "A Escola de Rock"
        ]
    };

    // Nome de exibição da categoria (para a tag "CATEGORIA")
    const CATEGORY_LABELS = {
        animais: 'ANIMAIS',
        verbos: 'VERBOS',
        profissoes: 'PROFISSÕES',
        objetos: 'OBJETOS',
        comidas: 'COMIDAS',
        filmes: 'FILMES',
        marvelDC: 'MARVEL & DC',
        disney: 'DISNEY',
        teatro: 'TEATRO MUSICAL'
    };

    // ============================================================
    // ÁUDIO DE ALARME
    // ============================================================
    const ALARM_SRC = '../../sons/ringtone1.mp3';

    const alarmSound = new Audio(ALARM_SRC);
    alarmSound.preload = 'auto';
    alarmSound.volume = 1.0;

    let audioCtx = null;
    let audioBuffer = null;

    async function loadAudioBuffer() {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            audioCtx = new Ctx();
            const response = await fetch(ALARM_SRC);
            const arrayBuffer = await response.arrayBuffer();
            audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        } catch (e) {
            console.warn('Web Audio API não disponível para o alarme:', e);
        }
    }
    loadAudioBuffer();

    let audioUnlocked = false;
    function unlockAudio() {
        if (audioUnlocked) return;
        audioUnlocked = true;

        alarmSound.muted = true;
        const p = alarmSound.play();
        if (p && p.then) {
            p.then(() => {
                alarmSound.pause();
                alarmSound.currentTime = 0;
                alarmSound.muted = false;
            }).catch(() => {
                alarmSound.muted = false;
            });
        } else {
            alarmSound.pause();
            alarmSound.currentTime = 0;
            alarmSound.muted = false;
        }

        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        document.removeEventListener('touchstart', unlockAudio);
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('keydown', unlockAudio);
    }
    document.addEventListener('touchstart', unlockAudio, { once: false, passive: true });
    document.addEventListener('click', unlockAudio, { once: false });
    document.addEventListener('keydown', unlockAudio, { once: false });

    function playAlarmSound() {
        try {
            alarmSound.currentTime = 0;
            const playPromise = alarmSound.play();
            if (playPromise !== undefined) {
                playPromise.catch(err => {
                    console.warn('Falha ao tocar <audio>, tentando Web Audio API:', err);
                    playViaWebAudio();
                });
            }
        } catch (e) {
            console.warn('Erro ao tocar <audio>:', e);
            playViaWebAudio();
        }
    }

    function playViaWebAudio() {
        if (!audioCtx || !audioBuffer) return;
        try {
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            const source = audioCtx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioCtx.destination);
            source.start(0);
        } catch (e) {
            console.warn('Erro ao tocar via Web Audio API:', e);
        }
    }

    // ============================================================
    // ESTADO
    // ============================================================
    const state = {
        mode: 'individual',
        actorMode: 'rotation',   // 'rotation' | 'chase'
        players: [],
        teamA: { name: 'Equipe Azul', players: [], score: 0 },
        teamB: { name: 'Equipe Vermelha', players: [], score: 0 },
        targetScore: 30,
        timeLimit: 45,
        selectedThemes: new Set(),

        usedWords: new Set(),
        currentWordChoices: [],   // [{ word, subtitle|null, cat }]
        selectedWord: null,
        actorIndex: { individual: 0, teamA: 0, teamB: 0 },
        currentTeamTurn: 'A',
        currentActor: null,

        timerId: null,
        timeLeft: 0,

        isTransitioning: false
    };

    // DOM
    const screens = {
        config: document.getElementById('configScreen'),
        reveal: document.getElementById('revealScreen'),
        hide: document.getElementById('hideScreen'),
        action: document.getElementById('actionScreen'),
        guesser: document.getElementById('guesserScreen'),
        winner: document.getElementById('winnerScreen')
    };

    const inputs = {
        player: document.getElementById('playerInput'),
        teamA: document.getElementById('teamAInput'),
        teamB: document.getElementById('teamBInput')
    };

    const lists = {
        player: document.getElementById('playerList'),
        teamA: document.getElementById('teamAList'),
        teamB: document.getElementById('teamBList')
    };

    const scoreModal = document.getElementById('scoreModal');
    const transitionOverlay = document.getElementById('transitionOverlay');
    const transitionName = document.getElementById('transitionName');
    const transitionSub = document.getElementById('transitionSub');
    const rulesIndividual = document.getElementById('rulesIndividual');
    const rulesTeam = document.getElementById('rulesTeam');

    // NAVEGAÇÃO
    function showScreen(screenKey) {
        Object.keys(screens).forEach(key => {
            if (key === screenKey) {
                screens[key].classList.remove('hidden');
            } else {
                screens[key].classList.add('hidden');
            }
        });

        const inGame = ['reveal', 'hide', 'action', 'guesser'].includes(screenKey);
        document.querySelectorAll('.score-btn').forEach(btn => {
            btn.classList.toggle('hidden', !inGame);
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ====== OVERLAY DE TRANSIÇÃO ======
    function showTransition(actorName, subMessage, callback) {
        if (state.isTransitioning) return;
        state.isTransitioning = true;

        transitionName.innerText = actorName;
        transitionSub.innerText = subMessage || 'Prepare-se!';
        transitionOverlay.classList.remove('hidden');
        void transitionOverlay.offsetWidth;
        transitionOverlay.classList.add('visible');

        setTimeout(() => {
            transitionOverlay.classList.remove('visible');
            setTimeout(() => {
                transitionOverlay.classList.add('hidden');
                state.isTransitioning = false;
                if (callback) callback();
            }, 350);
        }, 1500);
    }

    // ====== PRÓXIMO ATOR (SEM AVANÇAR) ======
    function peekNextActor() {
        if (state.actorMode === 'chase') {
            return state.currentActor || '—';
        }
        if (state.mode === 'individual') {
            const idx = state.actorIndex.individual;
            const p = state.players[idx];
            return p ? p.name : '—';
        } else {
            const isTeamA = state.currentTeamTurn === 'A';
            const currentTeam = isTeamA ? state.teamA : state.teamB;
            const idxKey = isTeamA ? 'teamA' : 'teamB';
            const name = currentTeam.players[state.actorIndex[idxKey]];
            return name || '—';
        }
    }

    // ====== MODO DE JOGO ======
    document.querySelectorAll('.segment-btn[data-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.segment-btn[data-mode]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            state.mode = btn.dataset.mode;

            if (state.mode === 'individual') {
                document.getElementById('individualSetup').classList.remove('hidden');
                document.getElementById('teamSetup').classList.add('hidden');
                rulesIndividual.classList.remove('hidden');
                rulesTeam.classList.add('hidden');
            } else {
                document.getElementById('individualSetup').classList.add('hidden');
                document.getElementById('teamSetup').classList.remove('hidden');
                rulesIndividual.classList.add('hidden');
                rulesTeam.classList.remove('hidden');
            }
        });
    });

    // ====== MODO DE QUEM FAZ A MÍMICA ======
    const ACTOR_MODE_DESC = {
        rotation: 'Cada pessoa vai uma vez, em ordem, até todo mundo ter ido.',
        chase: 'Quem acertar a mímica faz a próxima mímica.'
    };
    document.querySelectorAll('.segment-btn[data-actor-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.segment-btn[data-actor-mode]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.actorMode = btn.dataset.actorMode;
            document.getElementById('actorModeDesc').textContent = ACTOR_MODE_DESC[state.actorMode];
        });
    });

    // CHIPS
    function setupChipGroup(groupId, stateKey) {
        const group = document.getElementById(groupId);
        group.querySelectorAll('.chip-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                group.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state[stateKey] = parseInt(btn.dataset.value, 10);
            });
        });
    }
    setupChipGroup('scoreLimitGroup', 'targetScore');
    setupChipGroup('timeLimitGroup', 'timeLimit');

    // TEMAS (seleção múltipla)
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            if (state.selectedThemes.has(theme)) {
                state.selectedThemes.delete(theme);
                btn.classList.remove('active');
            } else {
                state.selectedThemes.add(theme);
                btn.classList.add('active');
            }
        });
    });

    // JOGADORES
    function addPlayerName(inputEl, targetArray, renderFn) {
        const val = inputEl.value.trim();
        if (val && !targetArray.includes(val)) {
            targetArray.push(val);
            inputEl.value = '';
            renderFn();
        }
        inputEl.focus();
    }

    function removePlayerName(index, targetArray, renderFn) {
        targetArray.splice(index, 1);
        renderFn();
    }

    function renderTags(container, array, removeCallback) {
        container.innerHTML = '';
        array.forEach((name, i) => {
            const li = document.createElement('li');
            li.className = 'tag-item';
            li.innerHTML = `
                <span>${name}</span>
                <button type="button" aria-label="Remover">&times;</button>
            `;
            li.querySelector('button').addEventListener('click', () => removeCallback(i));
            container.appendChild(li);
        });
    }

    function refreshAllLists() {
        renderTags(lists.player, state.players, (i) => removePlayerName(i, state.players, refreshAllLists));
        renderTags(lists.teamA, state.teamA.players, (i) => removePlayerName(i, state.teamA.players, refreshAllLists));
        renderTags(lists.teamB, state.teamB.players, (i) => removePlayerName(i, state.teamB.players, refreshAllLists));
    }

    ['addPlayerBtn', 'addTeamABtn', 'addTeamBBtn'].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
        btn.addEventListener('touchend', (e) => {
            e.preventDefault();
            btn.click();
        });
    });

    document.getElementById('addPlayerBtn').addEventListener('click', () => {
        addPlayerName(inputs.player, state.players, refreshAllLists);
    });

    document.getElementById('addTeamABtn').addEventListener('click', () => {
        addPlayerName(inputs.teamA, state.teamA.players, refreshAllLists);
    });

    document.getElementById('addTeamBBtn').addEventListener('click', () => {
        addPlayerName(inputs.teamB, state.teamB.players, refreshAllLists);
    });

    inputs.player.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addPlayerName(inputs.player, state.players, refreshAllLists);
        }
    });

    inputs.teamA.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addPlayerName(inputs.teamA, state.teamA.players, refreshAllLists);
        }
    });

    inputs.teamB.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addPlayerName(inputs.teamB, state.teamB.players, refreshAllLists);
        }
    });

    // EMBARALHAR EQUIPES
    document.getElementById('randomizeTeamsBtn').addEventListener('click', () => {
        const all = [...state.teamA.players, ...state.teamB.players];
        if (all.length < 2) {
            alert('Adicione pelo menos 2 jogadores para embaralhar!');
            return;
        }

        for (let i = all.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [all[i], all[j]] = [all[j], all[i]];
        }

        const isOdd = all.length % 2 !== 0;
        const extraToTeamA = isOdd ? Math.random() < 0.5 : false;
        const mid = Math.floor(all.length / 2) + (extraToTeamA ? 1 : 0);

        state.teamA.players = all.slice(0, mid);
        state.teamB.players = all.slice(mid);

        refreshAllLists();
    });

    // INICIAR JOGO
    document.getElementById('startGameBtn').addEventListener('click', () => {
        if (state.selectedThemes.size === 0) {
            alert('Selecione pelo menos um tema!');
            return;
        }

        if (state.mode === 'individual') {
            if (state.players.length < 2) {
                alert('Adicione pelo menos 2 jogadores!');
                return;
            }
            state.players = state.players.map(p => typeof p === 'string' ? { name: p, score: 0 } : p);
        } else {
            if (state.teamA.players.length === 0 || state.teamB.players.length === 0) {
                alert('Ambas as equipes precisam de pelo menos 1 jogador!');
                return;
            }
            state.teamA.score = 0;
            state.teamB.score = 0;
        }

        state.usedWords.clear();
        state.actorIndex = { individual: 0, teamA: 0, teamB: 0 };
        state.currentTeamTurn = 'A';
        state.currentActor = null;

        nextTurn();
    });

    // ====== PALAVRAS ======
    function getRandomCategoryFromSelected() {
        const cats = Array.from(state.selectedThemes);
        return cats[Math.floor(Math.random() * cats.length)];
    }

    // Normaliza entrada do banco (string ou { word, subtitle })
    function normalizeEntry(entry, cat) {
        if (typeof entry === 'string') {
            return { word: entry, subtitle: null, cat: CATEGORY_LABELS[cat] || cat.toUpperCase() };
        }
        return {
            word: entry.word,
            subtitle: entry.subtitle || null,
            cat: CATEGORY_LABELS[cat] || cat.toUpperCase()
        };
    }

    function pickSingleWord() {
        // tentativa com proteção contra loop infinito
        let attempts = 0;
        while (attempts < 50) {
            attempts++;
            const cat = getRandomCategoryFromSelected();
            const pool = WORDS_DATABASE[cat] || [];
            if (pool.length === 0) continue;

            // filtra itens não usados (pelo word)
            const available = pool.filter(item => {
                const w = typeof item === 'string' ? item : item.word;
                return !state.usedWords.has(w);
            });

            if (available.length === 0) {
                // recicla só essa categoria
                state.usedWords.clear();
                continue;
            }

            const chosenRaw = available[Math.floor(Math.random() * available.length)];
            const chosen = normalizeEntry(chosenRaw, cat);
            state.usedWords.add(chosen.word);
            return chosen;
        }
        // fallback: pega o primeiro da primeira categoria disponível
        const cat = getRandomCategoryFromSelected();
        const pool = WORDS_DATABASE[cat] || [];
        if (pool.length === 0) {
            return { word: '—', subtitle: null, cat: CATEGORY_LABELS[cat] || cat.toUpperCase() };
        }
        const chosen = normalizeEntry(pool[0], cat);
        state.usedWords.add(chosen.word);
        return chosen;
    }

    function pickThreeDistinctWords() {
        const first = pickSingleWord();
        const used = new Set([first.word]);
        const second = pickDistinctFrom(used);
        used.add(second.word);
        const third = pickDistinctFrom(used);
        return [first, second, third];
    }

    function pickDistinctFrom(usedWords) {
        let attempts = 0;
        while (attempts < 30) {
            attempts++;
            const candidate = pickSingleWord();
            if (!usedWords.has(candidate.word)) return candidate;
        }
        return pickSingleWord();
    }

    // ====== REVELAÇÃO ======
    function renderRevealScreen() {
        const badgeElem = document.getElementById('roundBadge');
        const wordsBlock = document.getElementById('wordsBlock');
        const revealBtn = document.getElementById('revealWordsBtn');
        const choicesEl = document.getElementById('wordChoices');
        const startBtn = document.getElementById('startTimerBtn');

        badgeElem.classList.remove('badge-team-a', 'badge-team-b');

        if (state.mode === 'individual') {
            const actorObj = state.players[state.actorIndex.individual];
            state.currentActor = actorObj.name;

            badgeElem.innerText = 'Vez de...';
            document.getElementById('turnActorName').innerText = state.currentActor;
            document.getElementById('turnTeamSub').innerText = 'Passe o celular para ele(a)';

            state.actorIndex.individual = (state.actorIndex.individual + 1) % state.players.length;
        } else {
            const isTeamA = state.currentTeamTurn === 'A';
            const currentTeam = isTeamA ? state.teamA : state.teamB;
            const idxKey = isTeamA ? 'teamA' : 'teamB';

            const actorName = currentTeam.players[state.actorIndex[idxKey]];
            state.currentActor = actorName;

            badgeElem.innerText = isTeamA ? 'Equipe Azul' : 'Equipe Vermelha';
            badgeElem.classList.add(isTeamA ? 'badge-team-a' : 'badge-team-b');

            document.getElementById('turnActorName').innerText = actorName;
            document.getElementById('turnTeamSub').innerText = `Mímica para ${currentTeam.name}`;

            state.actorIndex[idxKey] = (state.actorIndex[idxKey] + 1) % currentTeam.players.length;
            state.currentTeamTurn = isTeamA ? 'B' : 'A';
        }

        wordsBlock.classList.add('hidden');
        revealBtn.classList.remove('hidden');

        choicesEl.innerHTML = '';
        state.currentWordChoices.forEach((choice, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'word-choice';
            btn.dataset.index = idx;
            const subtitleHtml = choice.subtitle
                ? `<span class="word-choice-subtitle">${choice.subtitle}</span>`
                : '';
            btn.innerHTML = `
                <span class="word-choice-category">${choice.cat}</span>
                <span class="word-choice-text">${choice.word}</span>
                ${subtitleHtml}
            `;
            btn.addEventListener('click', () => {
                choicesEl.querySelectorAll('.word-choice').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                state.selectedWord = choice;
                startBtn.classList.remove('hidden');
                // Muda o texto do botão para refletir o fluxo de esconder
                startBtn.innerHTML = '<i data-lucide="eye-off"></i> Escolher e esconder';
                if (window.lucide) lucide.createIcons();
            });
            choicesEl.appendChild(btn);
        });

        startBtn.classList.add('hidden');
        state.selectedWord = null;
    }

    function nextTurn() {
        state.currentWordChoices = pickThreeDistinctWords();
        state.selectedWord = null;
        renderRevealScreen();
        showScreen('reveal');
    }

    function goToNextTurn() {
        const nextName = peekNextActor();
        showTransition(nextName, 'Prepare-se!', () => {
            nextTurn();
        });
    }

    // REVELAR PALAVRAS
    document.getElementById('revealWordsBtn').addEventListener('click', () => {
        const wordsBlock = document.getElementById('wordsBlock');
        const revealBtn = document.getElementById('revealWordsBtn');
        wordsBlock.classList.remove('hidden');
        revealBtn.classList.add('hidden');
        if (window.lucide) lucide.createIcons();
    });

    // PULAR VEZ
    document.getElementById('skipTurnBtn').addEventListener('click', () => {
        clearInterval(state.timerId);
        goToNextTurn();
    });

    // ====== INICIAR MÍMICA (vai para tela de esconder) ======
    document.getElementById('startTimerBtn').addEventListener('click', () => {
        if (!state.selectedWord) return;
        // Vai pra tela de "esconder e passar"
        document.getElementById('hideSub').innerText = `A palavra de ${state.currentActor} já foi escolhida`;
        showScreen('hide');
    });

    // ====== BOTÃO "INICIAR MÍMICA" (na tela de esconder) ======
    document.getElementById('hideStartBtn').addEventListener('click', () => {
        startActionTimer();
    });

    function startActionTimer() {
        showScreen('action');
        document.getElementById('actingInfo').innerHTML = `Mímica: <strong>${state.currentActor}</strong>`;

        document.getElementById('successBtn').classList.remove('hidden');
        document.getElementById('failBtn').classList.add('hidden');

        const timerEl = document.getElementById('timerDisplay');

        clearInterval(state.timerId);

        // ---- Tempo ilimitado ----
        if (state.timeLimit === 0) {
            timerEl.classList.add('infinite');
            timerEl.classList.remove('warning');
            timerEl.innerText = 'Rodada em andamento';
            return;
        }

        timerEl.classList.remove('infinite');
        state.timeLeft = state.timeLimit;
        updateTimerDisplay();

        state.timerId = setInterval(() => {
            state.timeLeft--;
            updateTimerDisplay();

            if (state.timeLeft <= 0) {
                clearInterval(state.timerId);
                timeExpired();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const timerEl = document.getElementById('timerDisplay');
        timerEl.innerText = state.timeLeft < 10 ? `0${state.timeLeft}` : state.timeLeft;
        if (state.timeLeft <= 10) {
            timerEl.classList.add('warning');
        } else {
            timerEl.classList.remove('warning');
        }
    }

    function timeExpired() {
        playAlarmSound();
        document.getElementById('failBtn').classList.remove('hidden');
    }

    document.getElementById('failBtn').addEventListener('click', () => {
        clearInterval(state.timerId);
        // Em chase mode, se ninguém acertou, o mímico continua (não avança)
        if (state.actorMode === 'chase') {
            // volta pro reveal pra escolher de novo (mesmo ator)
            nextTurn();
            return;
        }
        goToNextTurn();
    });

    document.getElementById('successBtn').addEventListener('click', () => {
        clearInterval(state.timerId);

        if (state.mode === 'team') {
            const winningTeam = state.currentTeamTurn === 'B' ? state.teamA : state.teamB;
            winningTeam.score += 3;

            if (winningTeam.score >= state.targetScore) {
                triggerVictory(winningTeam.name);
            } else {
                goToNextTurn();
            }
        } else {
            showGuesserSelection();
        }
    });

    function showGuesserSelection() {
        showScreen('guesser');
        const grid = document.getElementById('guesserList');
        grid.innerHTML = '';

        state.players.forEach(p => {
            if (p.name !== state.currentActor) {
                const btn = document.createElement('button');
                btn.className = 'btn btn-secondary';
                btn.innerText = p.name;
                btn.addEventListener('click', () => {
                    p.score += 3;
                    const actorObj = state.players.find(item => item.name === state.currentActor);
                    if (actorObj) actorObj.score += 2;

                    const winner = state.players.find(item => item.score >= state.targetScore);
                    if (winner) {
                        triggerVictory(winner.name);
                        return;
                    }

                    // ---- Modo "quem acertou" ----
                    if (state.actorMode === 'chase') {
                        // O próximo ator é o jogador que acertou
                        state.currentActor = p.name;
                        // Move o índice individual para o do acertador (próximo a ir)
                        const idx = state.players.findIndex(pl => pl.name === p.name);
                        if (idx >= 0) {
                            // como renderRevealScreen já incrementa, deixamos o índice antes
                            state.actorIndex.individual = idx;
                        }
                        // Vai pra tela de revelação direto, mostrando ele como próximo
                        showTransition(p.name, 'Sua vez de fazer a mímica!', () => {
                            // precisa desfazer o "increment" do renderRevealScreen, então
                            // fazemos o sorteio e render sem passar por nextTurn padrão
                            state.currentWordChoices = pickThreeDistinctWords();
                            state.selectedWord = null;
                            renderRevealForChase(p.name);
                            showScreen('reveal');
                        });
                    } else {
                        goToNextTurn();
                    }
                });
                grid.appendChild(btn);
            }
        });
    }

    // Render de reveal específico pro modo chase (usa o nome do acertador)
    function renderRevealForChase(actorName) {
        const badgeElem = document.getElementById('roundBadge');
        const wordsBlock = document.getElementById('wordsBlock');
        const revealBtn = document.getElementById('revealWordsBtn');
        const choicesEl = document.getElementById('wordChoices');
        const startBtn = document.getElementById('startTimerBtn');

        badgeElem.classList.remove('badge-team-a', 'badge-team-b');
        badgeElem.innerText = 'Vez de...';
        document.getElementById('turnActorName').innerText = actorName;
        document.getElementById('turnTeamSub').innerText = 'Você acertou! Agora é sua vez de fazer a mímica.';

        state.currentActor = actorName;

        wordsBlock.classList.add('hidden');
        revealBtn.classList.remove('hidden');

        choicesEl.innerHTML = '';
        state.currentWordChoices.forEach((choice, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'word-choice';
            btn.dataset.index = idx;
            const subtitleHtml = choice.subtitle
                ? `<span class="word-choice-subtitle">${choice.subtitle}</span>`
                : '';
            btn.innerHTML = `
                <span class="word-choice-category">${choice.cat}</span>
                <span class="word-choice-text">${choice.word}</span>
                ${subtitleHtml}
            `;
            btn.addEventListener('click', () => {
                choicesEl.querySelectorAll('.word-choice').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                state.selectedWord = choice;
                startBtn.classList.remove('hidden');
                startBtn.innerHTML = '<i data-lucide="eye-off"></i> Escolher e esconder';
                if (window.lucide) lucide.createIcons();
            });
            choicesEl.appendChild(btn);
        });

        startBtn.classList.add('hidden');
        state.selectedWord = null;
    }

    // ====== PLACAR AO VIVO ======
    function openScoreModal() {
        const content = document.getElementById('liveScoreContent');
        content.innerHTML = '';

        const nextUpName = peekNextActor();

        if (state.mode === 'individual') {
            const sorted = [...state.players].sort((a, b) => b.score - a.score);
            sorted.forEach(p => {
                const row = document.createElement('div');
                const isNext = p.name === nextUpName;
                row.className = 'score-row' + (isNext ? ' next-up' : '');
                row.innerHTML = `
                    <span>${p.name}${isNext ? ' <span class="next-badge">▶ Próximo</span>' : ''}</span>
                    <span>${p.score} pts</span>
                `;
                content.appendChild(row);
            });
        } else {
            const nextTeamIsA = state.currentTeamTurn === 'A';
            const nextTeamName = nextTeamIsA ? state.teamA.name : state.teamB.name;

            content.innerHTML = `
                <div class="score-row score-team-a">
                    <span>${state.teamA.name}${nextTeamIsA ? ' <span class="next-badge">▶ Próximo</span>' : ''}</span>
                    <span>${state.teamA.score} pts</span>
                </div>
                <div class="score-row score-team-b">
                    <span>${state.teamB.name}${!nextTeamIsA ? ' <span class="next-badge">▶ Próximo</span>' : ''}</span>
                    <span>${state.teamB.score} pts</span>
                </div>
                <div style="margin-top:0.5rem; padding-top:0.5rem; border-top:2px dashed rgba(0,0,0,0.1); text-align:center; font-size:0.85rem; color:var(--texto-suave); font-weight:600;">
                    ${nextTeamName} → <strong>${nextUpName}</strong>
                </div>
            `;
        }

        scoreModal.classList.remove('hidden');
    }

    document.querySelectorAll('.score-btn').forEach(btn => {
        btn.addEventListener('click', openScoreModal);
    });

    document.getElementById('closeScoreModalBtn').addEventListener('click', () => {
        scoreModal.classList.add('hidden');
    });

    // VITÓRIA
    function triggerVictory(winnerTitle) {
        showScreen('winner');
        document.getElementById('winnerName').innerText = winnerTitle;

        const board = document.getElementById('finalScoreboard');
        board.innerHTML = '';

        if (state.mode === 'individual') {
            const sorted = [...state.players].sort((a, b) => b.score - a.score);
            sorted.forEach(p => {
                const row = document.createElement('div');
                row.className = 'score-row';
                row.innerHTML = `<span>${p.name}</span><span>${p.score} pts</span>`;
                board.appendChild(row);
            });
        } else {
            board.innerHTML = `
                <div class="score-row score-team-a"><span>${state.teamA.name}</span><span>${state.teamA.score} pts</span></div>
                <div class="score-row score-team-b"><span>${state.teamB.name}</span><span>${state.teamB.score} pts</span></div>
            `;
        }

        if (window.confetti) {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }
    }

    document.getElementById('restartGameBtn').addEventListener('click', () => showScreen('config'));
    document.getElementById('returnRallyBtn').addEventListener('click', () => window.location.href = '../../index.html');

    // ====== SAIR / VOLTAR ======
    const exitModal = document.getElementById('exitModal');

    // Botões "voltar à Rally" (só na config)
    document.querySelectorAll('[data-back-home]').forEach(btn => {
        btn.addEventListener('click', () => {
            exitModal.classList.remove('hidden');
        });
    });

    // Botões "voltar ao config" (no jogo)
    document.querySelectorAll('[data-exit-game]').forEach(btn => {
        btn.addEventListener('click', () => {
            clearInterval(state.timerId);
            // volta pra config (mantém nomes/times/temas)
            showScreen('config');
        });
    });

    document.getElementById('cancelExitBtn').addEventListener('click', () => {
        exitModal.classList.add('hidden');
    });

    document.getElementById('confirmExitBtn').addEventListener('click', () => {
        clearInterval(state.timerId);
        window.location.href = '../../index.html';
    });

    // ====== MODAL "Apoie ou anuncie aqui" ======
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

    function openAdModal() {
        adOverlay.classList.add('open');
        adModal.classList.add('open');
    }

    function closeAdModal() {
        adOverlay.classList.remove('open');
        adModal.classList.remove('open');

        adTabs.forEach(t => {
            const active = t.dataset.adTab === 'advertise';
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        adPanels.forEach(p => {
            p.classList.toggle('hidden', p.dataset.adPanel !== 'advertise');
        });

        adCopyBtn.textContent = 'Copiar';
        adCopyBtn.classList.remove('copied');
        adCopiedMsg.classList.remove('show');
        adCopyPixBtn.textContent = 'Copiar chave';
        adCopyPixBtn.classList.remove('copied');
        adCopiedPixMsg.classList.remove('show');
    }

    adBanners.forEach(btn => btn.addEventListener('click', openAdModal));
    adModalClose.addEventListener('click', closeAdModal);
    adOverlay.addEventListener('click', closeAdModal);

    adTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            adTabs.forEach(t => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            adPanels.forEach(p => {
                p.classList.toggle('hidden', p.dataset.adPanel !== tab.dataset.adTab);
            });
        });
    });

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (e) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    }

    function flashCopied(btn, msgEl, originalLabel) {
        btn.textContent = 'Copiado!';
        btn.classList.add('copied');
        msgEl.classList.add('show');
        setTimeout(() => {
            btn.textContent = originalLabel;
            btn.classList.remove('copied');
            msgEl.classList.remove('show');
        }, 2200);
    }

    adCopyBtn.addEventListener('click', async () => {
        const email = adEmailText.textContent.trim();
        const ok = await copyText(email);
        if (ok) {
            flashCopied(adCopyBtn, adCopiedMsg, 'Copiar');
        } else {
            adCopiedMsg.textContent = 'Não foi possível copiar. Selecione manualmente.';
            adCopiedMsg.classList.add('show');
        }
    });

    adCopyPixBtn.addEventListener('click', async () => {
        const pix = adPixText.textContent.trim();
        const ok = await copyText(pix);
        if (ok) {
            flashCopied(adCopyPixBtn, adCopiedPixMsg, 'Copiar chave');
        } else {
            adCopiedPixMsg.textContent = 'Não foi possível copiar. Selecione manualmente.';
            adCopiedPixMsg.classList.add('show');
        }
    });

    console.log('🎉 Mímica carregada com sucesso!');
});