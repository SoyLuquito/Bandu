// Rally - Mímica (Party Game)

import { escapeHtml, refreshIcons, createScreenSwitcher, savedPlayerNames, rememberPlayerNames, showAlert } from '../../shared/ui.js';
import { initApoio } from '../../shared/apoio.js';
import { registerServiceWorker } from '../../shared/pwa.js';

initApoio();
registerServiceWorker();

document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();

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
            "Vingadores", "Harry Potter", "Senhor dos Anéis", "Star Wars — Star Wars: Guerra nas Estrelas",
            "Jurassic Park — Jurassic Park: O Parque dos Dinossauros", "Titanic", "Avatar", "Matrix", "De Volta para o Futuro", "Tubarão", "O Rei Leão", "Toy Story",
            "Shrek", "Procurando Nemo", "Os Incríveis", "Frozen — Frozen: Uma Aventura Congelante", "Moana — Moana: Um Mar de Aventuras", "Barbie", "O Poderoso Chefão", "Forrest Gump — Forrest Gump: O Contador de Histórias",
            "Gladiador", "Piratas do Caribe", "Transformers", "Velozes e Furiosos", "Missão Impossível", "Indiana Jones", "Crepúsculo", "Jogos Vorazes",
            "Stranger Things", "Round 6", "Chaves", "Game of Thrones", "Breaking Bad", "La Casa de Papel", "The Walking Dead", "Friends",
            "The Office", "Os Simpsons", "Bob Esponja", "Pokemon — Pokémon", "Dragon Ball Z", "Naruto", "Cavaleiros do Zodíaco", "Scooby-Doo",
            "Tom e Jerry", "Pantera Negra", "Coringa", "Esquadrão Suicida", "Thor", "Capitão América", "Doutor Estranho", "Guardiões da Galáxia",
            "Detona Ralph", "Monstros S.A.", "Carros", "Divertida Mente", "Viva - A Vida é uma Festa", "Encanto", "Kung Fu Panda", "Madagascar",
            "Meu Malvado Favorito", "Minions", "A Era do Gelo", "Aladdin", "A Bela e a Fera", "Cinderela", "A Pequena Sereia",
            "Mulan", "Pocahontas", "Hercules — Hércules", "Tarzan", "Up - Altas Aventuras", "WALL-E", "Ratatouille", "Coraline — Coraline e o Mundo Secreto", "O Estranho Mundo de Jack",
            "A Família Addams", "Ghostbusters — Os Caça-Fantasmas", "Meninas Malvadas", "As Branquelas", "Se Beber, Não Case!", "O Máskara", "Debi & Lóide",
            "Todo Mundo em Pânico", "Pânico", "A Hora do Pesadelo", "Sexta-Feira 13", "O Iluminado", "It - A Coisa", "Atividade Paranormal", "Invocação do Mal",
            // lista expandida (item 6)
            "Duna", "Mad Max — Mad Max: Estrada da Fúria", "Interestelar", "A Origem", "O Exterminador do Futuro", "Alien — Alien: O Oitavo Passageiro", "Predador",
            "O Planeta dos Macacos", "E.T. — O Extraterrestre", "King Kong", "Godzilla", "O Hobbit",
            "Animais Fantásticos", "Percy Jackson", "As Crônicas de Nárnia", "A Múmia", "Tomb Raider — Tomb Raider: A Origem",
            "Jumanji", "Zathura — Zathura: Uma Aventura Espacial", "O Labirinto do Fauno", "A Fantástica Fábrica de Chocolate", "Wonka",
            "Robin Hood", "Homem-Aranha", "Batman", "Superman", "Mulher-Maravilha", "Aquaman", "Shazam!",
            "Deadpool", "X-Men", "Quarteto Fantástico", "Venom", "Homem de Ferro", "Hulk", "Homem-Formiga",
            "Capitã Marvel", "Blade — Blade: O Caçador de Vampiros", "Watchmen — Watchmen: O Filme", "Kick-Ass — Kick-Ass: Quebrando Tudo", "Hellboy", "Tartarugas Ninja",
            "Como Treinar o Seu Dragão", "A Origem dos Guardiões", "O Espanta-Tubarões", "Bee Movie — A História de uma Abelha",
            "Os Croods", "Rio", "A Fuga das Galinhas", "O Lorax", "O Grinch", "Anastasia",
            "O Príncipe do Egito", "A Viagem de Chihiro", "Meu Amigo Totoro", "Ponyo", "Demon Slayer",
            "One Piece", "O Castelo Animado", "A Noiva-Cadáver", "Frankenweenie", "Hotel Transilvânia",
            "Emoji: O Filme", "O Pequeno Príncipe", "Space Jam — Space Jam: O Jogo do Século", "Angry Birds — Angry Birds: O Filme",
            "Click", "Gente Grande", "Norbit", "Todo Poderoso", "Esposa de Mentirinha",
            "Como Se Fosse a Primeira Vez", "10 Coisas que Eu Odeio em Você", "O Diabo Veste Prada",
            "Legalmente Loira", "De Repente 30", "O Diário da Princesa", "As Patricinhas de Beverly Hills",
            "American Pie — American Pie: A Primeira Vez é Inesquecível", "Projeto X", "Superbad — Superbad: É Hoje", "Escola de Rock", "Juno",
            "A Bruxa de Blair", "O Chamado", "O Grito", "Jogos Mortais", "Premonição", "A Órfã",
            "Annabelle", "A Freira", "Corra!", "Nós", "Fragmentado", "O Sexto Sentido", "Ilha do Medo",
            "Psicose", "O Massacre da Serra Elétrica", "O Exorcista", "Um Lugar Silencioso", "Sorria",
            "À Espera de um Milagre", "Clube da Luta", "Pulp Fiction — Pulp Fiction: Tempo de Violência", "Kill Bill — Kill Bill: Vol. 1", "Scarface",
            "Os Bons Companheiros", "Taxi Driver — Taxi Driver: Motorista de Táxi", "Rocky — Rocky: Um Lutador", "Rambo — Rambo: Programado para Matar", "Top Gun — Top Gun: Ases Indomáveis",
            "O Resgate do Soldado Ryan", "O Náufrago", "O Grande Gatsby", "O Lobo de Wall Street",
            "O Curioso Caso de Benjamin Button", "Cisne Negro", "O Show de Truman",
            "O Menino do Pijama Listrado", "Central do Brasil", "Cidade de Deus", "Tropa de Elite",
            "Minha Mãe é uma Peça", "Auto da Compadecida"
        ],
        marvelDC: [
            // PERSONAGENS (com subtítulo da obra)
            { word: "Homem-Aranha", subtitle: "Marvel" }, { word: "Homem de Ferro", subtitle: "Vingadores" }, { word: "Capitão América", subtitle: "Vingadores" },
            { word: "Thor", subtitle: "Vingadores" }, { word: "Hulk", subtitle: "Vingadores" }, { word: "Doutor Estranho", subtitle: "Vingadores" },
            { word: "Pantera Negra", subtitle: "Vingadores" }, { word: "Wolverine", subtitle: "X-Men" }, { word: "Deadpool", subtitle: "X-Men" },
            { word: "Demolidor", subtitle: "Marvel" }, { word: "Feiticeira Escarlate", subtitle: "Vingadores" }, { word: "Visão", subtitle: "Vingadores" },
            { word: "Homem-Formiga", subtitle: "Vingadores" }, { word: "Gavião Arqueiro", subtitle: "Vingadores" }, { word: "Viúva Negra", subtitle: "Vingadores" },
            { word: "Senhor das Estrelas", subtitle: "Guardiões da Galáxia" }, { word: "Groot", subtitle: "Guardiões da Galáxia" }, { word: "Falcão", subtitle: "Vingadores" },
            { word: "Motoqueiro Fantasma", subtitle: "Marvel" }, { word: "Batman", subtitle: "Batman" }, { word: "Superman", subtitle: "Superman" },
            { word: "Mulher-Maravilha", subtitle: "Mulher-Maravilha" }, { word: "Flash", subtitle: "Flash" }, { word: "Aquaman", subtitle: "Aquaman" },
            { word: "Lanterna Verde", subtitle: "Lanterna Verde" }, { word: "Ciborgue", subtitle: "Liga da Justiça" }, { word: "Shazam", subtitle: "Shazam" },
            { word: "Supergirl", subtitle: "Superman" }, { word: "Robin", subtitle: "Batman" }, { word: "Arqueiro Verde", subtitle: "DC" },
            { word: "Caçador de Marte", subtitle: "Liga da Justiça" }, { word: "Ravena", subtitle: "Jovens Titãs" }, { word: "Estelar", subtitle: "Jovens Titãs" },
            { word: "Mutano", subtitle: "Jovens Titãs" }, { word: "Canário Negro", subtitle: "DC" }, { word: "Zatanna", subtitle: "DC" },
            { word: "Thanos", subtitle: "Vingadores" }, { word: "Loki", subtitle: "Thor" }, { word: "Duende Verde", subtitle: "Homem-Aranha" },
            { word: "Doutor Destino", subtitle: "Quarteto Fantástico" }, { word: "Magneto", subtitle: "X-Men" }, { word: "Venom", subtitle: "Homem-Aranha" },
            { word: "Ultron", subtitle: "Vingadores" }, { word: "Kang", subtitle: "Vingadores" }, { word: "Caveira Vermelha", subtitle: "Capitão América" },
            { word: "Killmonger", subtitle: "Pantera Negra" }, { word: "Mysterio", subtitle: "Homem-Aranha" }, { word: "Abutre", subtitle: "Homem-Aranha" },
            { word: "Rei do Crime", subtitle: "Demolidor" }, { word: "Dormammu", subtitle: "Doutor Estranho" }, { word: "Galactus", subtitle: "Quarteto Fantástico" },
            { word: "Coringa", subtitle: "Batman" }, { word: "Lex Luthor", subtitle: "Superman" }, { word: "Arlequina", subtitle: "Batman" },
            { word: "Charada", subtitle: "Batman" }, { word: "Pinguim", subtitle: "Batman" }, { word: "Duas-Caras", subtitle: "Batman" },
            { word: "Bane", subtitle: "Batman" }, { word: "Espantalho", subtitle: "O Mágico de Oz" }, { word: "Sinestro", subtitle: "Lanterna Verde" },
            { word: "Brainiac", subtitle: "Liga da Justiça" }, { word: "General Zod", subtitle: "Superman" }, { word: "Mulher-Leopardo", subtitle: "Mulher-Maravilha" },
            { word: "Adão Negro", subtitle: "Shazam" }, { word: "Sr. Frio", subtitle: "Batman" }, { word: "Gorila Grodd", subtitle: "Flash" }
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


    // Palavras extras do modo Normal
    const NORMAL_EXTRA = {
        animais: ["Cavalo-marinho", "Bicho-preguiça", "Ornitorrinco", "Axolote", "Quokka", "Suricata", "Narval", "Lontra", "Texugo", "Guaxinim", "Arara", "Beija-flor", "Cegonha", "Faisão", "Codorna"],
        verbos: ["Fazer origami", "Andar de monociclo", "Jogar xadrez", "Fazer malabarismo", "Tocar saxofone", "Plantar uma árvore", "Trocar fralda", "Montar um quebra-cabeça", "Fazer crochê", "Lavar o carro", "Aspirar a casa", "Fazer churrasco", "Andar de patins", "Jogar tênis", "Fazer ioga"],
        profissoes: ["Sommelier", "Cartógrafo", "Apicultor", "Ferreiro", "Ourives", "Chaveiro", "Relojoeiro", "Vidraneiro", "Funileiro", "Serralheiro", "Taxidermista", "Dedetizador", "Empalhador", "Afinador de piano", "Mestre de cerimônias"],
        objetos: ["Grampeador", "Perfurador", "Compasso", "Transferidor", "Ábaco", "Metrônomo", "Ampulheta", "Bússola", "Luneta", "Telescópio", "Microscópio", "Estetoscópio", "Termômetro", "Barômetro", "Sismógrafo"],
        comidas: ["Strogonoff", "Feijoada", "Moqueca", "Acarajé", "Vatapá", "Bobó de camarão", "Escondidinho", "Baião de dois", "Galinhada", "Arroz carreteiro", "Virado à paulista", "Tutú de feijão", "Canjica", "Pamonha", "Curau"],
        filmes: ["O Poderoso Chefão", "Pulp Fiction — Pulp Fiction: Tempo de Violência", "Clube da Luta", "Forrest Gump — Forrest Gump: O Contador de Histórias", "Matrix", "Interestelar", "A Origem", "Parasita", "Coringa", "Mad Max — Mad Max: Estrada da Fúria", "John Wick — John Wick: De Volta ao Jogo", "Duna", "Oppenheimer", "Barbie", "Divertida Mente"],
        marvelDC: [
            { word: "Motoqueiro Fantasma", subtitle: "Marvel" }, { word: "Blade", subtitle: "Marvel" },
            { word: "Justiceiro", subtitle: "Marvel" }, { word: "Demolidor", subtitle: "Marvel" },
            { word: "Jessica Jones", subtitle: "Marvel" }, { word: "Luke Cage", subtitle: "Marvel" },
            { word: "Punho de Ferro", subtitle: "Marvel" }, { word: "Namor", subtitle: "Marvel" },
            { word: "Cavaleiro da Lua", subtitle: "Marvel" }, { word: "She-Hulk", subtitle: "Marvel" },
            { word: "Arqueiro Verde", subtitle: "DC" }, { word: "Canário Negro", subtitle: "DC" },
            { word: "Constantine", subtitle: "DC" }, { word: "Monstro do Pântano", subtitle: "DC" },
            { word: "Besouro Azul", subtitle: "DC" }
        ],
        disney: [
            { word: "Merida", subtitle: "Valente" }, { word: "Rapunzel", subtitle: "Enrolados" },
            { word: "Flynn Rider", subtitle: "Enrolados" }, { word: "Tiana", subtitle: "A Princesa e o Sapo" },
            { word: "Dr. Facilier", subtitle: "A Princesa e o Sapo" }, { word: "Pocahontas", subtitle: "Pocahontas" },
            { word: "Mulan", subtitle: "Mulan" }, { word: "Mushu", subtitle: "Mulan" },
            { word: "Hércules", subtitle: "Hércules" }, { word: "Hades", subtitle: "Hércules" },
            { word: "Tarzan", subtitle: "Tarzan" }, { word: "Kuzco", subtitle: "A Nova Onda do Imperador" },
            { word: "Yzma", subtitle: "A Nova Onda do Imperador" }, { word: "Stitch", subtitle: "Lilo & Stitch" },
            { word: "Lilo", subtitle: "Lilo & Stitch" }
        ],
        teatro: [
            { word: "Sweeney Todd", subtitle: "Sweeney Todd" }, { word: "Mrs. Lovett", subtitle: "Sweeney Todd" },
            { word: "Tevye", subtitle: "Um Violinista no Telhado" }, { word: "Maria", subtitle: "West Side Story" },
            { word: "Tony", subtitle: "West Side Story" }, { word: "Anita", subtitle: "West Side Story" },
            { word: "Danny", subtitle: "Grease" }, { word: "Sandy", subtitle: "Grease" },
            { word: "Roxie Hart", subtitle: "Chicago" }, { word: "Velma Kelly", subtitle: "Chicago" },
            { word: "Billy Flynn", subtitle: "Chicago" }, { word: "Tracy Turnblad", subtitle: "Hairspray" },
            { word: "Edna Turnblad", subtitle: "Hairspray" }, { word: "Donna", subtitle: "Mamma Mia!" },
            { word: "Sophie", subtitle: "Mamma Mia!" }
        ]
    };

    // Modo Difícil: difícil de MIMICAR, não de conhecer.
    // Nomes simples, sem "em ação": itens conhecidos, mas menos óbvios.
    // Personagens secundários entram; situações só as físicas e diretas.
    // O pool difícil mistura estas com uma parte das do Normal.
    const HARD_WORDS = {
        animais: [
            "Ornitorrinco", "Axolote", "Narval", "Quokka", "Pangolim", "Capivara", "Tamanduá",
            "Tatu-bola", "Preguiça", "Mico-leão-dourado", "Sagui", "Bugio", "Macaco-prego",
            "Babuíno", "Orangotango", "Gorila", "Chimpanzé", "Lêmure", "Suricato", "Hiena",
            "Lobo-guará", "Onça-pintada", "Jaguatirica", "Puma", "Lince", "Guepardo",
            "Hipopótamo", "Rinoceronte", "Anta", "Queixada", "Alpaca", "Lhama", "Camelo",
            "Dromedário", "Alce", "Rena", "Búfalo", "Iaques", "Canguru", "Coala", "Vombate",
            "Diabo-da-tasmânia", "Kiwi", "Emu", "Avestruz", "Pavão", "Flamingo", "Tucano",
            "Arara", "Beija-flor", "Coruja", "Pica-pau", "Pelicano", "Cegonha", "Pinguim-imperador",
            "Albatroz", "Quero-quero", "Seriema", "Urubu", "Gavião", "Falcão", "Águia",
            "Morcego", "Vagalume", "Joaninha", "Gafanhoto", "Louva-a-deus", "Centopeia",
            "Escorpião", "Caranguejo", "Lagosta", "Camarão", "Ostra", "Mexilhão", "Lula",
            "Polvo", "Água-viva", "Estrela-do-mar", "Cavalo-marinho", "Peixe-palhaço",
            "Tubarão-martelo", "Arraia", "Moreia", "Enguia", "Piranha", "Bagre", "Traíra",
            "Dourado", "Tucunaré", "Boto", "Orca", "Beluga", "Foca", "Morsa", "Leão-marinho",
            "Elefante-marinho", "Lontra", "Castor", "Esquilo", "Guaxinim", "Gambá", "Texugo",
            "Furão", "Hamster", "Porquinho-da-índia", "Chinchila", "Coelho", "Lebre"
        ],
        verbos: [
            "Pisar em Lego", "Segurar o espirro", "Chorar cortando cebola", "Coçar as costas",
            "Procurar as chaves", "Correr atrás do ônibus", "Abrir pote emperrado",
            "Amarrar o cadarço", "Trocar a lâmpada", "Pendurar um quadro", "Desentupir a pia",
            "Espantar mosquito", "Tirar farpa do dedo", "Colocar lente de contato",
            "Passar fio dental", "Estacionar de ré", "Trocar pneu", "Desarmar uma bomba",
            "Abrir um cofre", "Fugir da prisão", "Escalar um prédio", "Pular de bungee jump",
            "Voar de asa-delta", "Mergulhar", "Ordenhar uma vaca", "Colher mel",
            "Pescar com as mãos", "Caçar borboletas", "Plantar bananeira", "Fazer espacate",
            "Dançar tango", "Dançar valsa", "Dançar break", "Dançar forró", "Dançar quadrilha",
            "Reger uma orquestra", "Cantar ópera", "Fazer beatbox", "Desenhar um retrato",
            "Esculpir em gelo", "Costurar um botão", "Fazer cerâmica", "Flambar sobremesa",
            "Fazer sushi", "Abrir uma ostra", "Descascar camarão", "Estourar pipoca",
            "Fazer algodão-doce", "Decorar um bolo", "Jogar sinuca", "Jogar dardos",
            "Saltar com vara", "Fazer queda de braço", "Lutar capoeira", "Surfar",
            "Remar um caiaque", "Pilotar um avião", "Embalar um bebê", "Trocar uma fralda",
            "Fazer origami", "Andar de monociclo", "Fazer malabarismo", "Equilibrar pratos",
            "Andar na corda bamba", "Engolir espada", "Cuspir fogo", "Hipnotizar alguém",
            "Ler a sorte na mão", "Imitar um robô", "Andar como zumbi", "Fingir ser estátua",
            "Carregar sacolas pesadas", "Equilibrar bandeja", "Comer pimenta", "Comer limão",
            "Bater o dedinho na quina", "Escorregar em casca de banana", "Ficar preso no elevador",
            "Acordar com o despertador", "Assoprar velas de aniversário", "Encher um balão",
            "Andar de salto alto", "Tirar uma selfie", "Trocar pneu", "Escovar os dentes",
            "Tocar bateria", "Andar de skate", "Tricotar", "Dançar ballet", "Jogar boliche",
            "Varrer a casa", "Lavar louça", "Tocar violão", "Jogar videogame", "Dirigir",
            "Andar de bicicleta", "Cortar o cabelo", "Maquiar", "Regar as plantas",
            "Fazer flexão", "Pular corda", "Jogar basquete", "Fazer um gol", "Esquiar",
            "Patinar", "Escalar", "Saltar de paraquedas", "Fazer mágica", "Tocar piano",
            "Tocar flauta", "Sambar", "Lutar boxe", "Montar barraca", "Acender fogueira",
            "Empinar pipa", "Jogar queimada", "Passar roupa", "Fazer mala", "Barbear",
            "Espirrar", "Tossir", "Bocejar", "Sentir frio", "Sentir calor", "Abanar",
            "Tocar campainha", "Esperar", "Assustar", "Rir", "Chorar"
        ],
        profissoes: [
            "Sommelier", "Apicultor", "Ferreiro", "Chaveiro", "Relojoeiro", "Leiloeiro",
            "Coveiro", "Faroleiro", "Controlador de voo", "Mergulhador", "Soldador",
            "Limpador de vidros", "Operador de guindaste", "Tratorista", "Queijeiro",
            "Mestre cervejeiro", "Confeiteiro", "Sushiman", "Churrasqueiro", "Pizzaiolo",
            "Ventríloquo", "Ilusionista", "Contorcionista", "Equilibrista", "Trapézista",
            "Palhaço de hospital", "Estátua viva", "Mímico", "Dublê", "Coreógrafo",
            "Figurinista", "Cenógrafo", "Sonoplasta", "Arqueólogo", "Astrônomo",
            "Meteorologista", "Geólogo", "Paleontólogo", "Biólogo", "Químico",
            "Fisioterapeuta", "Acupunturista", "Podólogo", "Parteira", "Doula",
            "Tradutor", "Intérprete de Libras", "Cartunista", "Ilustrador", "Animador",
            "Roteirista", "Detetive particular", "Guarda-costas", "Bombeiro florestal",
            "Salva-vidas", "Mestre de obras", "Topógrafo", "Engraxate", "Vendedor de pipoca",
            "Domador de leões", "Homem-bala", "Papai Noel de shopping", "Coelhinho da Páscoa",
            "Caçador de fantasmas", "Boiadeiro", "Lenhador", "Minerador", "Garimpeiro",
            "Pintor de parede", "Vidraceiro", "Encanador", "Eletricista", "Pedreiro",
            "Carpinteiro", "Serralheiro", "Funileiro", "Vidraneiro", "Ourives",
            "Dedetizador", "Afinador de piano", "Mestre de cerimônias", "Despachante",
            "Perito criminal", "Legista", "Sineiro", "Comandante de navio",
            "Comissário de bordo", "Guia turístico", "Personal trainer", "Instrutor de yoga",
            "Psicólogo", "Farmacêutico", "Enfermeiro", "Veterinário", "Dentista",
            "Cirurgião", "Anestesista", "Pediatra", "Oftalmologista", "Dermatologista",
            "Cardiologista", "Neurologista", "Ortopedista", "Ginecologista", "Urologista"
        ],
        objetos: [
            "Grampeador", "Perfurador", "Compasso", "Ábaco", "Metrônomo", "Ampulheta",
            "Bússola", "Luneta", "Telescópio", "Microscópio", "Estetoscópio", "Termômetro",
            "Cronômetro", "Conta-gotas", "Seringa", "Bisturi", "Muleta", "Cadeira de rodas",
            "Andador", "Bengala", "Aparelho auditivo", "Furadeira", "Parafusadeira",
            "Serra elétrica", "Lixadeira", "Trena", "Alicate", "Chave inglesa",
            "Martelo de borracha", "Escada", "Andaime", "Carrinho de mão", "Betoneira",
            "Mangueira", "Regador", "Tesoura de poda", "Rastelo", "Pá", "Enxada", "Machado",
            "Máquina de costura", "Dedal", "Fita métrica", "Batedeira", "Liquidificador",
            "Processador de alimentos", "Espremedor de alho", "Ralador", "Peneira",
            "Escorredor", "Concha", "Espátula", "Rolo de macarrão", "Forma de bolo",
            "Panela de pressão", "Frigideira", "Wok", "Chaleira", "Cafeteira",
            "Moedor de café", "Saca-rolhas", "Abridor de lata", "Quebra-nozes",
            "Cortador de pizza", "Violoncelo", "Contrabaixo", "Harpa", "Oboé", "Fagote",
            "Clarinete", "Trombone", "Tuba", "Banjo", "Bandolim", "Cavaquinho", "Berimbau",
            "Atabaque", "Pandeiro", "Triângulo", "Zabumba", "Sanfona", "Gaita de fole",
            "Xilofone", "Binóculo", "Periscópio", "Caleidoscópio", "Projetor",
            "Máquina de escrever", "Telefone de disco", "Vitrola", "Gramofone",
            "Rádio de pilha", "Antena parabólica", "Walkie-talkie", "Paraquedas",
            "Asa-delta", "Parapente", "Balão de ar quente", "Dirigível", "Planador",
            "Submarino", "Boia salva-vidas", "Âncora", "Leme", "Trenó", "Charrete",
            "Carroça", "Monociclo", "Triciclo", "Patinete", "Hoverboard", "Skate",
            "Patins", "Bicicleta", "Motocicleta", "Helicóptero", "Avião", "Foguete",
            "Trem", "Metrô", "Ônibus", "Caminhão", "Trator", "Escavadeira", "Guindaste",
            "Empilhadeira", "Ambulância", "Viatura", "Caminhão de bombeiros"
        ],
        comidas: [
            "Strogonoff", "Moqueca", "Acarajé", "Vatapá", "Bobó de camarão", "Escondidinho",
            "Baião de dois", "Galinhada", "Arroz carreteiro", "Virado à paulista",
            "Tutú de feijão", "Canjica", "Pamonha", "Curau", "Cuscuz", "Mungunzá",
            "Quibebe", "Pirão", "Dobradinha", "Mocotó", "Rabada", "Costela no bafo",
            "Leitão à pururuca", "Frango com quiabo", "Pato no tucupi", "Tacacá",
            "Açaí", "Cupuaçu", "Graviola", "Jaca", "Carambola", "Pitanga", "Jabuticaba",
            "Acerola", "Cajá", "Umbu", "Seriguela", "Pequi", "Sushi", "Sashimi", "Temaki",
            "Yakisoba", "Lámen", "Guioza", "Rolinho primavera", "Tempurá", "Pad thai",
            "Bibimbap", "Kimchi", "Dim sum", "Pato de Pequim", "Curry", "Biryani",
            "Samosa", "Falafel", "Hummus", "Tabule", "Kibe cru", "Esfiha", "Shawarma",
            "Kebab", "Moussaka", "Baklava", "Paella", "Gazpacho", "Tortilla espanhola",
            "Churros", "Ratatouille", "Quiche", "Croissant", "Éclair", "Macaron",
            "Crème brûlée", "Soufflé", "Escargot", "Risoto", "Ossobuco", "Arancini",
            "Bruschetta", "Carpaccio", "Tiramisù", "Panna cotta", "Cannoli",
            "Schnitzel", "Bratwurst", "Pretzel", "Strudel", "Fish and chips",
            "Goulash", "Pierogi", "Borscht", "Ceviche", "Empanada", "Chimichurri",
            "Arepa", "Tacos", "Burrito", "Quesadilla", "Guacamole", "Nachos",
            "Poutine", "Cheesecake", "Brownie", "Cookies", "Donuts", "Waffle",
            "Panqueca", "Omelete", "Quindim", "Beijinho", "Cajuzinho", "Romeu e Julieta",
            "Banana split", "Milk-shake", "Pudim", "Mousse", "Gelatina", "Manjar"
        ],
        filmes: [
            "O Poderoso Chefão", "Pulp Fiction — Pulp Fiction: Tempo de Violência", "Clube da Luta", "Forrest Gump — Forrest Gump: O Contador de Histórias", "Matrix",
            "Interestelar", "A Origem", "Parasita", "Coringa", "Mad Max — Mad Max: Estrada da Fúria", "John Wick — John Wick: De Volta ao Jogo",
            "Duna", "Oppenheimer", "Barbie", "Divertida Mente", "2001: Uma Odisseia no Espaço",
            "Laranja Mecânica", "O Iluminado", "Taxi Driver — Taxi Driver: Motorista de Táxi", "Scarface", "Apocalypse Now",
            "O Resgate do Soldado Ryan", "A Lista de Schindler", "O Pianista", "A Vida é Bela",
            "Cinema Paradiso", "Amélie Poulain", "Intocáveis", "Cidade de Deus", "Tropa de Elite",
            "Central do Brasil", "O Auto da Compadecida", "Bacurau", "Ainda Estou Aqui",
            "Relatos Selvagens", "Oldboy", "A Viagem de Chihiro", "Meu Amigo Totoro",
            "Princesa Mononoke", "O Castelo Animado", "Your Name", "Akira",
            "O Senhor dos Anéis", "Harry Potter", "Star Wars — Star Wars: Guerra nas Estrelas", "Blade Runner — Blade Runner: O Caçador de Androides", "Alien — Alien: O Oitavo Passageiro",
            "O Exterminador do Futuro", "De Volta para o Futuro", "Os Caça-Fantasmas",
            "E.T. O Extraterrestre", "Jurassic Park — Jurassic Park: O Parque dos Dinossauros", "Tubarão", "Indiana Jones", "Rocky — Rocky: Um Lutador",
            "Rambo — Rambo: Programado para Matar", "Duro de Matar", "Missão Impossível", "Velozes e Furiosos", "Top Gun — Top Gun: Ases Indomáveis",
            "Dirty Dancing — Ritmo Quente", "Footloose — Ritmo Louco", "Grease — Nos Tempos da Brilhantina", "Flashdance — Em Ritmo de Embalo", "Moulin Rouge — Moulin Rouge: Amor em Vermelho",
            "La La Land — La La Land: Cantando Estações", "Whiplash — Whiplash: Em Busca da Perfeição", "O Grande Hotel Budapeste", "Ela", "Questão de Tempo",
            "500 Dias com Ela", "Simplesmente Amor", "O Diabo Veste Prada", "Legalmente Loira",
            "Meninas Malvadas", "Curtindo a Vida Adoidado", "De Repente 30", "Uma Linda Mulher",
            "Titanic", "Avatar", "Vingadores: Ultimato", "Pantera Negra", "Homem-Aranha no Aranhaverso",
            "Coco: A Vida é uma Festa", "Soul", "Up: Altas Aventuras", "Wall-E", "Procurando Nemo",
            "Toy Story", "Os Incríveis", "Ratatouille", "Shrek", "Kung Fu Panda",
            "Como Treinar o Seu Dragão", "Esqueceram de Mim", "Jumanji", "Piratas do Caribe",
            "007: James Bond", "Sherlock Holmes", "O Sexto Sentido", "Invocação do Mal",
            "It: A Coisa", "Pânico", "Halloween", "Jogos Mortais", "Premonição",
            "Breaking Bad", "Game of Thrones", "Stranger Things", "The Office", "Friends",
            "Os Simpsons", "Rick and Morty", "La Casa de Papel", "Round 6", "The Last of Us",
            "Dark", "Wandinha", "Bridgerton", "The Witcher", "Loki", "WandaVision",
            "Chaves", "Chapolin Colorado", "Castelo Rá-Tim-Bum", "Sítio do Picapau Amarelo"
        ],
        marvelDC: [
            { word: "Motoqueiro Fantasma", subtitle: "Marvel" }, { word: "Blade", subtitle: "Marvel" },
            { word: "Justiceiro", subtitle: "Marvel" }, { word: "Demolidor", subtitle: "Marvel" },
            { word: "Jessica Jones", subtitle: "Marvel" }, { word: "Luke Cage", subtitle: "Marvel" },
            { word: "Punho de Ferro", subtitle: "Marvel" }, { word: "Namor", subtitle: "Marvel" },
            { word: "Cavaleiro da Lua", subtitle: "Marvel" }, { word: "She-Hulk", subtitle: "Marvel" },
            { word: "Ms. Marvel", subtitle: "Marvel" }, { word: "Kate Bishop", subtitle: "Marvel" },
            { word: "Yelena Belova", subtitle: "Marvel" }, { word: "Guardião Vermelho", subtitle: "Marvel" },
            { word: "Shang-Chi", subtitle: "Marvel" }, { word: "Ikaris", subtitle: "Eternos" },
            { word: "Sersi", subtitle: "Eternos" }, { word: "Thena", subtitle: "Eternos" },
            { word: "Kang", subtitle: "Marvel" }, { word: "Galactus", subtitle: "Marvel" },
            { word: "Surfista Prateado", subtitle: "Marvel" }, { word: "Doutor Destino", subtitle: "Marvel" },
            { word: "Magneto", subtitle: "X-Men" }, { word: "Mística", subtitle: "X-Men" },
            { word: "Dentes-de-Sabre", subtitle: "X-Men" }, { word: "Fanático", subtitle: "X-Men" },
            { word: "Apocalipse", subtitle: "X-Men" }, { word: "Emma Frost", subtitle: "X-Men" },
            { word: "Psylocke", subtitle: "X-Men" }, { word: "Arcanjo", subtitle: "X-Men" },
            { word: "Homem de Gelo", subtitle: "X-Men" }, { word: "Kitty Pryde", subtitle: "X-Men" },
            { word: "Colossus", subtitle: "X-Men" }, { word: "Noturno", subtitle: "X-Men" },
            { word: "Bishop", subtitle: "X-Men" }, { word: "Cable", subtitle: "X-Men" },
            { word: "Dominó", subtitle: "X-Men" }, { word: "X-23", subtitle: "X-Men" },
            { word: "Venom", subtitle: "Homem-Aranha" }, { word: "Carnificina", subtitle: "Homem-Aranha" },
            { word: "Kraven", subtitle: "Homem-Aranha" }, { word: "Lagarto", subtitle: "Homem-Aranha" },
            { word: "Electro", subtitle: "Homem-Aranha" }, { word: "Mysterio", subtitle: "Homem-Aranha" },
            { word: "Abutre", subtitle: "Homem-Aranha" }, { word: "Escorpião", subtitle: "Homem-Aranha" },
            { word: "Rinoceronte", subtitle: "Homem-Aranha" }, { word: "Homem-Areia", subtitle: "Homem-Aranha" },
            { word: "Gata Negra", subtitle: "Homem-Aranha" }, { word: "Miles Morales", subtitle: "Homem-Aranha" },
            { word: "Gwen-Aranha", subtitle: "Homem-Aranha" }, { word: "Arqueiro Verde", subtitle: "DC" },
            { word: "Canário Negro", subtitle: "DC" }, { word: "Constantine", subtitle: "DC" },
            { word: "Monstro do Pântano", subtitle: "DC" }, { word: "Besouro Azul", subtitle: "DC" },
            { word: "Gladiador Dourado", subtitle: "DC" }, { word: "Homem-Borracha", subtitle: "DC" },
            { word: "Senhor Destino", subtitle: "DC" }, { word: "Zatanna", subtitle: "DC" },
            { word: "Ravena", subtitle: "Jovens Titãs" }, { word: "Estelar", subtitle: "Jovens Titãs" },
            { word: "Mutano", subtitle: "Jovens Titãs" }, { word: "Ciborgue", subtitle: "Jovens Titãs" },
            { word: "Slade", subtitle: "Jovens Titãs" }, { word: "Asa Noturna", subtitle: "Batman" },
            { word: "Capuz Vermelho", subtitle: "Batman" }, { word: "Batgirl", subtitle: "Batman" },
            { word: "Batwoman", subtitle: "Batman" }, { word: "Hera Venenosa", subtitle: "Batman" },
            { word: "Espantalho", subtitle: "Batman" }, { word: "Charada", subtitle: "Batman" },
            { word: "Duas-Caras", subtitle: "Batman" }, { word: "Pinguim", subtitle: "Batman" },
            { word: "Senhor Frio", subtitle: "Batman" }, { word: "Chapeleiro Louco", subtitle: "Batman" },
            { word: "Máscara Negra", subtitle: "Batman" }, { word: "Bizarro", subtitle: "Superman" },
            { word: "Brainiac", subtitle: "Superman" }, { word: "General Zod", subtitle: "Superman" },
            { word: "Parasita", subtitle: "Superman" }, { word: "Metallo", subtitle: "Superman" },
            { word: "Lobo", subtitle: "DC" }, { word: "Darkseid", subtitle: "DC" },
            { word: "Sinestro", subtitle: "Lanterna Verde" }, { word: "Arraia Negra", subtitle: "Aquaman" },
            { word: "Mestre dos Oceanos", subtitle: "Aquaman" }, { word: "Cheetah", subtitle: "Mulher-Maravilha" },
            { word: "Ares", subtitle: "Mulher-Maravilha" }, { word: "Capitão Frio", subtitle: "Flash" },
            { word: "Flash Reverso", subtitle: "Flash" }, { word: "Gorila Grodd", subtitle: "Flash" },
            { word: "Capitão Bumerangue", subtitle: "Flash" }, { word: "Arlequina", subtitle: "Esquadrão Suicida" },
            { word: "Pistoleiro", subtitle: "Esquadrão Suicida" }, { word: "Tubarão-Rei", subtitle: "Esquadrão Suicida" },
            { word: "Pacificador", subtitle: "Esquadrão Suicida" }, { word: "Caçadora", subtitle: "DC" }
        ],
        disney: [
            { word: "Merida", subtitle: "Valente" }, { word: "Rapunzel", subtitle: "Enrolados" },
            { word: "Flynn Rider", subtitle: "Enrolados" }, { word: "Tiana", subtitle: "A Princesa e o Sapo" },
            { word: "Dr. Facilier", subtitle: "A Princesa e o Sapo" }, { word: "Pocahontas", subtitle: "Pocahontas" },
            { word: "Mulan", subtitle: "Mulan" }, { word: "Mushu", subtitle: "Mulan" },
            { word: "Hércules", subtitle: "Hércules" }, { word: "Hades", subtitle: "Hércules" },
            { word: "Tarzan", subtitle: "Tarzan" }, { word: "Kuzco", subtitle: "A Nova Onda do Imperador" },
            { word: "Yzma", subtitle: "A Nova Onda do Imperador" }, { word: "Stitch", subtitle: "Lilo & Stitch" },
            { word: "Lilo", subtitle: "Lilo & Stitch" }, { word: "Jumba", subtitle: "Lilo & Stitch" },
            { word: "Pleakley", subtitle: "Lilo & Stitch" }, { word: "Bolt", subtitle: "Bolt" },
            { word: "Ralph", subtitle: "Detona Ralph" }, { word: "Vanellope", subtitle: "Detona Ralph" },
            { word: "Rei Doce", subtitle: "Detona Ralph" }, { word: "Hiro", subtitle: "Operação Big Hero" },
            { word: "Baymax", subtitle: "Operação Big Hero" }, { word: "Fred", subtitle: "Operação Big Hero" },
            { word: "Judy Hopps", subtitle: "Zootopia" }, { word: "Nick Wilde", subtitle: "Zootopia" },
            { word: "Flash", subtitle: "Zootopia" }, { word: "Chefe Bogo", subtitle: "Zootopia" },
            { word: "Moana", subtitle: "Moana" }, { word: "Maui", subtitle: "Moana" },
            { word: "Heihei", subtitle: "Moana" }, { word: "Tamatoa", subtitle: "Moana" },
            { word: "Miguel", subtitle: "Viva: A Vida é uma Festa" }, { word: "Héctor", subtitle: "Viva: A Vida é uma Festa" },
            { word: "Ernesto de la Cruz", subtitle: "Viva: A Vida é uma Festa" }, { word: "Dante", subtitle: "Viva: A Vida é uma Festa" },
            { word: "Mirabel", subtitle: "Encanto" }, { word: "Bruno", subtitle: "Encanto" },
            { word: "Luisa", subtitle: "Encanto" }, { word: "Isabela", subtitle: "Encanto" },
            { word: "Camilo", subtitle: "Encanto" }, { word: "Antonio", subtitle: "Encanto" },
            { word: "Dolores", subtitle: "Encanto" }, { word: "Pepa", subtitle: "Encanto" },
            { word: "Raya", subtitle: "Raya e o Último Dragão" }, { word: "Sisu", subtitle: "Raya e o Último Dragão" },
            { word: "Luca", subtitle: "Luca" }, { word: "Alberto", subtitle: "Luca" },
            { word: "Mei Lee", subtitle: "Red: Crescer é uma Fera" }, { word: "Joe Gardner", subtitle: "Soul" },
            { word: "Ian", subtitle: "Dois Irmãos" }, { word: "Barley", subtitle: "Dois Irmãos" },
            { word: "Wade", subtitle: "Elementos" }, { word: "Ember", subtitle: "Elementos" },
            { word: "Asha", subtitle: "Wish" }, { word: "Rei Magnífico", subtitle: "Wish" },
            { word: "Hans", subtitle: "Frozen" }, { word: "Bruni", subtitle: "Frozen 2" },
            { word: "Scar", subtitle: "O Rei Leão" }, { word: "Rafiki", subtitle: "O Rei Leão" },
            { word: "Zazu", subtitle: "O Rei Leão" }, { word: "Úrsula", subtitle: "A Pequena Sereia" },
            { word: "Sebastião", subtitle: "A Pequena Sereia" }, { word: "Linguado", subtitle: "A Pequena Sereia" },
            { word: "Gaston", subtitle: "A Bela e a Fera" }, { word: "Lumière", subtitle: "A Bela e a Fera" },
            { word: "Horloge", subtitle: "A Bela e a Fera" }, { word: "Sra. Potts", subtitle: "A Bela e a Fera" },
            { word: "Jafar", subtitle: "Aladdin" }, { word: "Abu", subtitle: "Aladdin" },
            { word: "Iago", subtitle: "Aladdin" }, { word: "Fada Madrinha", subtitle: "Cinderela" },
            { word: "Madrasta", subtitle: "Cinderela" }, { word: "Rainha Má", subtitle: "Branca de Neve" },
            { word: "Dunga", subtitle: "Branca de Neve" }, { word: "Zangado", subtitle: "Branca de Neve" },
            { word: "Mestre", subtitle: "Branca de Neve" }, { word: "Atchim", subtitle: "Branca de Neve" },
            { word: "Soneca", subtitle: "Branca de Neve" }, { word: "Malévola", subtitle: "A Bela Adormecida" },
            { word: "Capitão Gancho", subtitle: "Peter Pan" }, { word: "Sr. Smee", subtitle: "Peter Pan" },
            { word: "Chapeleiro Maluco", subtitle: "Alice no País das Maravilhas" },
            { word: "Gato de Cheshire", subtitle: "Alice no País das Maravilhas" },
            { word: "Rainha de Copas", subtitle: "Alice no País das Maravilhas" },
            { word: "Coelho Branco", subtitle: "Alice no País das Maravilhas" },
            { word: "Cruella", subtitle: "101 Dálmatas" }, { word: "Balu", subtitle: "Mogli" },
            { word: "Bagheera", subtitle: "Mogli" }, { word: "Shere Khan", subtitle: "Mogli" },
            { word: "Kaa", subtitle: "Mogli" }, { word: "Rei Louie", subtitle: "Mogli" },
            { word: "João Pequeno", subtitle: "Robin Hood" }, { word: "Príncipe João", subtitle: "Robin Hood" },
            { word: "Quasímodo", subtitle: "O Corcunda de Notre Dame" }, { word: "Esmeralda", subtitle: "O Corcunda de Notre Dame" },
            { word: "Frollo", subtitle: "O Corcunda de Notre Dame" }, { word: "Kenai", subtitle: "Irmão Urso" },
            { word: "Koda", subtitle: "Irmão Urso" }, { word: "Woody", subtitle: "Toy Story" },
            { word: "Buzz Lightyear", subtitle: "Toy Story" }, { word: "Jessie", subtitle: "Toy Story" },
            { word: "Rex", subtitle: "Toy Story" }, { word: "Porquinho", subtitle: "Toy Story" },
            { word: "Sr. Cabeça de Batata", subtitle: "Toy Story" }, { word: "Dory", subtitle: "Procurando Nemo" },
            { word: "Mike Wazowski", subtitle: "Monstros S.A." }, { word: "Sulley", subtitle: "Monstros S.A." },
            { word: "Boo", subtitle: "Monstros S.A." }, { word: "Relâmpago McQueen", subtitle: "Carros" },
            { word: "Mate", subtitle: "Carros" }, { word: "Remy", subtitle: "Ratatouille" },
            { word: "Wall-E", subtitle: "Wall-E" }, { word: "Carl Fredricksen", subtitle: "Up: Altas Aventuras" },
            { word: "Dug", subtitle: "Up: Altas Aventuras" }, { word: "Alegria", subtitle: "Divertida Mente" },
            { word: "Tristeza", subtitle: "Divertida Mente" }, { word: "Raiva", subtitle: "Divertida Mente" },
            { word: "Medo", subtitle: "Divertida Mente" }, { word: "Nojinho", subtitle: "Divertida Mente" }
        ],
        teatro: [
            { word: "Sweeney Todd", subtitle: "Sweeney Todd" }, { word: "Mrs. Lovett", subtitle: "Sweeney Todd" },
            { word: "Tevye", subtitle: "Um Violinista no Telhado" }, { word: "Maria", subtitle: "West Side Story" },
            { word: "Tony", subtitle: "West Side Story" }, { word: "Anita", subtitle: "West Side Story" },
            { word: "Danny", subtitle: "Grease" }, { word: "Sandy", subtitle: "Grease" },
            { word: "Roxie Hart", subtitle: "Chicago" }, { word: "Velma Kelly", subtitle: "Chicago" },
            { word: "Billy Flynn", subtitle: "Chicago" }, { word: "Tracy Turnblad", subtitle: "Hairspray" },
            { word: "Edna Turnblad", subtitle: "Hairspray" }, { word: "Donna", subtitle: "Mamma Mia!" },
            { word: "Sophie", subtitle: "Mamma Mia!" }, { word: "Sam", subtitle: "Mamma Mia!" },
            { word: "Elphaba", subtitle: "Wicked" }, { word: "Glinda", subtitle: "Wicked" },
            { word: "Fiyero", subtitle: "Wicked" }, { word: "Madame Morrible", subtitle: "Wicked" },
            { word: "Mágico de Oz", subtitle: "Wicked" }, { word: "Nessarose", subtitle: "Wicked" },
            { word: "Boq", subtitle: "Wicked" }, { word: "Alexander Hamilton", subtitle: "Hamilton" },
            { word: "Aaron Burr", subtitle: "Hamilton" }, { word: "Eliza Hamilton", subtitle: "Hamilton" },
            { word: "Angelica Schuyler", subtitle: "Hamilton" }, { word: "Marquês de Lafayette", subtitle: "Hamilton" },
            { word: "Thomas Jefferson", subtitle: "Hamilton" }, { word: "George Washington", subtitle: "Hamilton" },
            { word: "Rei George III", subtitle: "Hamilton" }, { word: "Jean Valjean", subtitle: "Les Misérables" },
            { word: "Javert", subtitle: "Les Misérables" }, { word: "Fantine", subtitle: "Les Misérables" },
            { word: "Cosette", subtitle: "Les Misérables" }, { word: "Marius", subtitle: "Les Misérables" },
            { word: "Éponine", subtitle: "Les Misérables" }, { word: "Thénardier", subtitle: "Les Misérables" },
            { word: "Gavroche", subtitle: "Les Misérables" }, { word: "Enjolras", subtitle: "Les Misérables" },
            { word: "Fantasma", subtitle: "O Fantasma da Ópera" }, { word: "Christine Daaé", subtitle: "O Fantasma da Ópera" },
            { word: "Raoul", subtitle: "O Fantasma da Ópera" }, { word: "Carlotta", subtitle: "O Fantasma da Ópera" },
            { word: "Madame Giry", subtitle: "O Fantasma da Ópera" }, { word: "Evan Hansen", subtitle: "Dear Evan Hansen" },
            { word: "Zoe Murphy", subtitle: "Dear Evan Hansen" }, { word: "Connor Murphy", subtitle: "Dear Evan Hansen" },
            { word: "Orfeu", subtitle: "Hadestown" }, { word: "Eurídice", subtitle: "Hadestown" },
            { word: "Hades", subtitle: "Hadestown" }, { word: "Perséfone", subtitle: "Hadestown" },
            { word: "Hermes", subtitle: "Hadestown" }, { word: "Satine", subtitle: "Moulin Rouge!" },
            { word: "Christian", subtitle: "Moulin Rouge!" }, { word: "Harold Zidler", subtitle: "Moulin Rouge!" },
            { word: "Lydia Deetz", subtitle: "Beetlejuice" }, { word: "Beetlejuice", subtitle: "Beetlejuice" },
            { word: "Barbara Maitland", subtitle: "Beetlejuice" }, { word: "Adam Maitland", subtitle: "Beetlejuice" },
            { word: "Veronica Sawyer", subtitle: "Heathers" }, { word: "J.D.", subtitle: "Heathers" },
            { word: "Heather Chandler", subtitle: "Heathers" }, { word: "Jeremy Heere", subtitle: "Be More Chill" },
            { word: "Michael Mell", subtitle: "Be More Chill" }, { word: "Usnavi", subtitle: "In the Heights" },
            { word: "Nina Rosario", subtitle: "In the Heights" }, { word: "Vanessa", subtitle: "In the Heights" },
            { word: "Abuela Claudia", subtitle: "In the Heights" }, { word: "Mary Poppins", subtitle: "Mary Poppins" },
            { word: "Bert", subtitle: "Mary Poppins" }, { word: "George Banks", subtitle: "Mary Poppins" },
            { word: "Annie", subtitle: "Annie" }, { word: "Oliver Warbucks", subtitle: "Annie" },
            { word: "Miss Hannigan", subtitle: "Annie" }, { word: "Matilda", subtitle: "Matilda" },
            { word: "Miss Trunchbull", subtitle: "Matilda" }, { word: "Miss Honey", subtitle: "Matilda" },
            { word: "Charlie Bucket", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Willy Wonka", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Vovô Joe", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Augustus Gloop", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Veruca Salt", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Dewey Finn", subtitle: "A Escola de Rock" }, { word: "Rosalie Mullins", subtitle: "A Escola de Rock" },
            { word: "Shrek", subtitle: "Shrek: O Musical" }, { word: "Fiona", subtitle: "Shrek: O Musical" },
            { word: "Burro", subtitle: "Shrek: O Musical" }, { word: "Lord Farquaad", subtitle: "Shrek: O Musical" },
            { word: "Dragão", subtitle: "Shrek: O Musical" }, { word: "Pinóquio", subtitle: "Shrek: O Musical" },
            { word: "Elle Woods", subtitle: "Legalmente Loira" }, { word: "Emmett Forrest", subtitle: "Legalmente Loira" },
            { word: "Paulette", subtitle: "Legalmente Loira" }, { word: "Dorothy", subtitle: "O Mágico de Oz" },
            { word: "Espantalho", subtitle: "O Mágico de Oz" }, { word: "Homem de Lata", subtitle: "O Mágico de Oz" },
            { word: "Leão Covarde", subtitle: "O Mágico de Oz" }, { word: "Bruxa Má do Oeste", subtitle: "O Mágico de Oz" },
            { word: "João Grilo", subtitle: "O Auto da Compadecida" }, { word: "Chicó", subtitle: "O Auto da Compadecida" },
            { word: "Compadecida", subtitle: "O Auto da Compadecida" }, { word: "Major Antônio Morais", subtitle: "O Auto da Compadecida" },
            { word: "Cangaceiro Severino", subtitle: "O Auto da Compadecida" }, { word: "Max Bialystock", subtitle: "Os Produtores" },
            { word: "Leo Bloom", subtitle: "Os Produtores" }, { word: "Ulla", subtitle: "Os Produtores" },
            { word: "Frederick Frankenstein", subtitle: "O Jovem Frankenstein" },
            { word: "Igor", subtitle: "O Jovem Frankenstein" }, { word: "Inga", subtitle: "O Jovem Frankenstein" },
            { word: "Frau Blücher", subtitle: "O Jovem Frankenstein" }, { word: "P.T. Barnum", subtitle: "O Rei do Show" },
            { word: "Charity Barnum", subtitle: "O Rei do Show" }, { word: "Phillip Carlyle", subtitle: "O Rei do Show" },
            { word: "Anne Wheeler", subtitle: "O Rei do Show" }, { word: "Jenny Lind", subtitle: "O Rei do Show" },
            { word: "Lettie Lutz", subtitle: "O Rei do Show" }, { word: "Frank Farmer", subtitle: "O Guarda-Costas" },
            { word: "Rachel Marron", subtitle: "O Guarda-Costas" }, { word: "Tony Manero", subtitle: "Os Embalos de Sábado à Noite" },
            { word: "Stephanie Mangano", subtitle: "Os Embalos de Sábado à Noite" }
        ]
    };


    Object.entries(NORMAL_EXTRA).forEach(([cat, words]) => {
        if (WORDS_DATABASE[cat]) WORDS_DATABASE[cat].push(...words);
    });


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
        difficulty: 'normal',    // 'normal' | 'hard'
        players: savedPlayerNames(),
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
    const showScreen = createScreenSwitcher(screens, {
        scroll: true,
        onShow: (screenKey) => {
            const inGame = ['reveal', 'hide', 'action', 'guesser'].includes(screenKey);
            document.querySelectorAll('.score-btn').forEach(btn => {
                btn.classList.toggle('hidden', !inGame);
            });
        }
    });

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

    // ====== DIFICULDADE ======
    const DIFFICULTY_DESC = {
        normal: 'Palavras do dia a dia, pra todo mundo entrar no jogo.',
        hard: 'Acervo bem mais puxado: verbos, filmes e personagens difíceis.'
    };
    document.querySelectorAll('.segment-btn[data-difficulty]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.segment-btn[data-difficulty]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.difficulty = btn.dataset.difficulty;
            document.getElementById('difficultyDesc').textContent = DIFFICULTY_DESC[state.difficulty];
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
                <span>${escapeHtml(name)}</span>
                <button type="button" aria-label="Remover">&times;</button>
            `;
            li.querySelector('button').addEventListener('click', () => removeCallback(i));
            container.appendChild(li);
        });
    }

    function refreshAllLists() {
        rememberPlayerNames(state.players.length ? state.players : [...state.teamA.players, ...state.teamB.players]);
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
            showAlert('Adicione pelo menos 2 jogadores para embaralhar!');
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
            showAlert('Selecione pelo menos um tema!');
            return;
        }

        if (state.mode === 'individual') {
            if (state.players.length < 2) {
                showAlert('Adicione pelo menos 2 jogadores!');
                return;
            }
            state.players = state.players.map(p => typeof p === 'string' ? { name: p, score: 0 } : p);
        } else {
            if (state.teamA.players.length === 0 || state.teamB.players.length === 0) {
                showAlert('Ambas as equipes precisam de pelo menos 1 jogador!');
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

    function getPool(cat) {
        const normal = WORDS_DATABASE[cat] || [];
        if (state.difficulty !== 'hard') return normal;
        const hard = HARD_WORDS[cat] || [];
        // dificil: acervo proprio + uma parte das do normal
        const seen = new Set();
        return [...hard, ...normal.filter((_, i) => i % 3 === 0)].filter(item => {
            const w = typeof item === 'string' ? item : item.word;
            if (seen.has(w)) return false;
            seen.add(w);
            return true;
        });
    }

    function pickSingleWord() {
        // tentativa com proteção contra loop infinito
        let attempts = 0;
        while (attempts < 50) {
            attempts++;
            const cat = getRandomCategoryFromSelected();
            const pool = getPool(cat);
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
            // Só sai do sorteio a palavra ESCOLHIDA (marcada ao confirmar);
            // as opções não escolhidas voltam pra lista.
            return normalizeEntry(chosenRaw, cat);
        }
        // fallback: pega o primeiro da primeira categoria disponível
        const cat = getRandomCategoryFromSelected();
        const pool = getPool(cat);
        if (pool.length === 0) {
            return { word: '—', subtitle: null, cat: CATEGORY_LABELS[cat] || cat.toUpperCase() };
        }
        return normalizeEntry(pool[0], cat);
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
                refreshIcons();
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
        refreshIcons();
    });

    // PULAR VEZ
    document.getElementById('skipTurnBtn').addEventListener('click', () => {
        clearInterval(state.timerId);
        goToNextTurn();
    });

    // ====== INICIAR MÍMICA (vai para tela de esconder) ======
    document.getElementById('startTimerBtn').addEventListener('click', () => {
        if (!state.selectedWord) return;
        state.usedWords.add(state.selectedWord.word);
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
        document.getElementById('actingInfo').innerHTML = `Mímica: <strong>${escapeHtml(state.currentActor)}</strong>`;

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
                refreshIcons();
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
                    <span>${escapeHtml(p.name)}${isNext ? ' <span class="next-badge">▶ Próximo</span>' : ''}</span>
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
                row.innerHTML = `<span>${escapeHtml(p.name)}</span><span>${p.score} pts</span>`;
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

    refreshAllLists();

    console.log('🎉 Mímica carregada com sucesso!');
});