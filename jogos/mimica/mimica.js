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
        filmes: ["O Poderoso Chefão", "Pulp Fiction", "Clube da Luta", "Forrest Gump", "Matrix", "Interestelar", "A Origem", "Parasita", "Coringa", "Mad Max", "John Wick", "Duna", "Oppenheimer", "Barbie", "Divertida Mente"],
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

    // Modo Difícil: acervo próprio, bem mais puxado.
    // O pool difícil mistura estas com uma parte das do Normal.
    const HARD_WORDS = {
        animais: [
            "Ornitorrinco", "Axolote", "Narval", "Quokka", "Okapi", "Pangolim", "Aye-aye", "Fossa",
            "Caracal", "Serval", "Margay", "Jaguatirica", "Gato-maracajá", "Irara", "Furão", "Marta",
            "Ariranha", "Lontra-marinha", "Elefante-marinho", "Leão-marinho", "Beluga", "Boto-cor-de-rosa",
            "Peixe-lua", "Peixe-pedra", "Peixe-leão", "Peixe-voador", "Enguia-elétrica", "Moreia",
            "Polvo-mímico", "Lula-colossal", "Medusa-caixa", "Caravela-portuguesa", "Anêmona", "Ouriço-do-mar",
            "Pepino-do-mar", "Lesma-do-mar", "Camarão-mantis", "Caranguejo-ferradura", "Tardígrado",
            "Condor-dos-andes", "Harpia", "Secretário", "Kiwi", "Kakapo", "Emu", "Casuar",
            "Pinguim-imperador", "Albatroz", "Fragata", "Atobá", "Quero-quero", "Seriema", "Jaçanã",
            "Uirapuru", "Tangará", "Saíra", "Corrupião", "Bicudo", "Curió", "Trinca-ferro",
            "Sagui", "Sauim-de-coleira", "Bugio", "Muriqui", "Uacari", "Macaco-prego", "Babuíno", "Mandrill",
            "Gibão", "Orangotango", "Bonobo", "Lóris", "Társio", "Galago", "Maki", "Indri",
            "Diabo-da-tasmânia", "Vombate", "Numbat", "Bilby", "Echidna", "Cuscus", "Possum",
            "Hiena-malhada", "Lobo-guará", "Cachorro-vinagre", "Raposa-do-campo", "Gato-palheiro",
            "Anta", "Queixada", "Cateto", "Veado-campeiro", "Cervo-do-pantanal", "Alpaca", "Vicuña", "Guanaco"
        ],
        verbos: [
            "Fazer origami", "Andar de monociclo", "Fazer malabarismo", "Equilibrar pratos", "Andar na corda bamba",
            "Fazer contorcionismo", "Engolir espada", "Cuspir fogo", "Hipnotizar alguém", "Ler a sorte na mão",
            "Fazer ventriloquia", "Imitar um robô", "Andar como zumbi", "Fingir ser estátua viva",
            "Trocar pneu no escuro", "Desarmar uma bomba", "Abrir um cofre", "Fugir da prisão",
            "Escalar um prédio", "Pular de bungee jump", "Voar de asa-delta", "Mergulhar com tubarões",
            "Domar um cavalo selvagem", "Ordenhar uma vaca", "Tosquiar uma ovelha", "Colher mel de abelha",
            "Pescar com as mãos", "Caçar borboletas", "Plantar bananeira", "Fazer espacate",
            "Dançar tango", "Dançar valsa", "Dançar break", "Dançar forró", "Dançar quadrilha",
            "Tocar acordeão", "Tocar gaita", "Tocar banjo", "Tocar ukulele", "Tocar violoncelo",
            "Tocar trompete", "Tocar saxofone", "Reger uma orquestra", "Cantar ópera", "Fazer beatbox",
            "Desenhar um retrato", "Esculpir em gelo", "Soprar vidro", "Forjar uma espada",
            "Costurar um botão", "Fazer crochê", "Bordar", "Tecer um tapete", "Fazer cerâmica no torno",
            "Assar um bolo", "Flambar uma sobremesa", "Fazer sushi", "Abrir uma ostra", "Descascar camarão",
            "Estourar pipoca", "Fazer algodão-doce", "Decorar um bolo de casamento",
            "Jogar xadrez", "Jogar sinuca", "Jogar dardos", "Arremessar peso", "Saltar com vara",
            "Levantar halteres", "Fazer queda de braço", "Lutar boxe", "Lutar judô", "Lutar capoeira",
            "Andar de patins", "Andar de skate no half-pipe", "Surfar uma onda gigante", "Remar um caiaque",
            "Pilotar um avião", "Pousar um helicóptero", "Dirigir um caminhão", "Estacionar de ré",
            "Trocar uma fralda", "Embalar um bebê", "Contar história pra criança dormir",
            "Procurar as chaves perdidas", "Esperar o ônibus na chuva", "Correr atrás do ônibus",
            "Fingir que está ao telefone", "Tirar uma farpa do dedo", "Passar fio dental",
            "Colocar lente de contato", "Barbear-se com navalha", "Cortar as unhas do pé",
            "Amarrar o cadarço com uma mão", "Abrir um pote emperrado", "Trocar a lâmpada do teto",
            "Pendurar um quadro torto", "Montar um móvel sem manual", "Desentupir a pia",
            "Espantar um mosquito", "Coçar as costas sem alcançar", "Espirrar sem poder",
            "Segurar o riso em velório", "Fingir que entendeu a piada", "Disfarçar um bocejo"
        ],
        profissoes: [
            "Sommelier", "Cartógrafo", "Apicultor", "Ferreiro", "Ourives", "Chaveiro", "Relojoeiro",
            "Vidraneiro", "Funileiro", "Serralheiro", "Taxidermista", "Dedetizador", "Afinador de piano",
            "Mestre de cerimônias", "Leiloeiro", "Despachante", "Corretor de valores", "Atuário",
            "Perito criminal", "Legista", "Embalsamador", "Coveiro", "Sineiro", "Faroleiro",
            "Controlador de voo", "Despachante de voo", "Comandante de navio", "Prático de porto",
            "Mergulhador profissional", "Soldador submarino", "Alpinista industrial", "Limpador de vidros de prédio",
            "Operador de guindaste", "Operador de escavadeira", "Tratorista", "Colheitadeira",
            "Inseminador de gado", "Domador de cavalos", "Ferrador", " tosquiador".trim(), "Ordenhador",
            "Queijeiro", "Viticultor", "Mestre cervejeiro", "Destilador", "Torrefador de café",
            "Chocolatier", "Confeiteiro", "Sushiman", "Churrasqueiro", "Pizzaiolo",
            "Ventríloquo", "Ilusionista", "Contorcionista", "Equilibrista", "Trapézista",
            "Palhaço de hospital", "Estátua viva", "Mímico", "Dublê", "Coreógrafo", "Figurinista",
            "Cenógrafo", "Iluminador", "Sonoplasta", "Maquinista de teatro", "Ponto de teatro",
            "Restaurador de arte", "Encadernador", "Calígrafo", "Gravador", "Litógrafo",
            "Geólogo", "Paleontólogo", "Oceanógrafo", "Vulcanólogo", "Sismólogo", "Meteorologista de TV",
            "Astrofísico", "Geneticista", "Microbiologista", "Botânico", "Zoólogo", "Entomologista",
            "Ornitólogo", "Herpetologista", "Ictiólogo", "Primatologista",
            "Fonoaudiólogo", "Fisioterapeuta", "Quiropraxista", "Acupunturista", "Podólogo",
            "Protético", "Ótico", "Audiologista", "Perfusionista", "Instrumentador cirúrgico",
            "Parteira", "Doula", "Cuidador de idosos", "Terapeuta ocupacional",
            "Tradutor simultâneo", "Intérprete de Libras", "Revisor de texto", "Diagramador",
            "Cartunista", "Ilustrador", "Animador", "Roteirista", "Continuísta",
            "Caçador de recompensas", "Detetive particular", "Guarda-costas", "Negociador de reféns",
            "Bombeiro florestal", "Salva-vidas de praia", "Mestre de obras", "Topógrafo", "Agrimensor"
        ],
        objetos: [
            "Grampeador", "Perfurador", "Compasso", "Transferidor", "Ábaco", "Metrônomo", "Ampulheta",
            "Bússola", "Luneta", "Telescópio", "Microscópio", "Estetoscópio", "Termômetro", "Barômetro",
            "Sismógrafo", "Pluviômetro", "Anemômetro", "Higrômetro", "Cronômetro", "Conta-gotas",
            "Pipeta", "Béquer", "Erlenmeyer", "Proveta", "Bico de Bunsen", "Destilador",
            "Centrífuga", "Autoclave", "Desfibrilador", "Oxímetro", "Esfigmomanômetro",
            "Muleta", "Cadeira de rodas", "Andador", "Bengala", "Prótese", "Aparelho auditivo",
            "Marca-passo", "Seringa", "Bisturi", "Pinça", "Gaze", "Esparadrapo",
            "Furadeira", "Parafusadeira", "Serra tico-tico", "Esmerilhadeira", "Lixadeira",
            "Nível a laser", "Trena", "Paquímetro", "Micrômetro", "Torquímetro",
            "Alicate de pressão", "Chave inglesa", "Chave de fenda", "Martelo de borracha",
            "Formão", "Plaino", "Grampo", "Morsa", "Bigorna", "Forja", "Fole",
            "Roca de fiar", "Tear", "Máquina de costura", "Dedal", "Alfineteiro", "Fita métrica de costura",
            "Batedeira planetária", "Processador de alimentos", "Espremedor de alho", "Descascador",
            "Ralador", "Peneira", "Escorredor", "Concha", "Espátula", "Fuet", "Rolo de macarrão",
            "Forma de bolo", "Assadeira", "Panela de pressão", "Frigideira de ferro", "Wok",
            "Chaleira", "Cafeteira italiana", "Prensa francesa", "Moedor de café", "Saca-rolhas",
            "Abridor de lata", "Quebra-nozes", "Espremedor de limão", "Cortador de pizza",
            "Violão de doze cordas", "Violoncelo", "Contrabaixo", "Harpa", "Oboé", "Fagote",
            "Clarinete", "Trombone", "Tuba", "Banjo", "Bandolim", "Cavaquinho", "Berimbau",
            "Atabaque", "Pandeiro", "Triângulo", "Zabumba", "Sanfona", "Gaita de fole",
            "Xilofone", "Marimba", "Vibrafone", "Carrilhão", "Theremin",
            "Binóculo", "Monóculo", "Periscópio", "Caleidoscópio", "Estereoscópio",
            "Projetor de slides", "Retroprojetor", "Mimeógrafo", "Máquina de escrever",
            "Telefone de disco", "Fax", "Pager", "Walkman", "Discman", "Vitrola", "Gramofone",
            "Rádio de pilha", "Antena parabólica", "Walkie-talkie", "Código Morse",
            "Paraquedas", "Asa-delta", "Parapente", "Balão de ar quente", "Dirigível", "Planador",
            "Submarino", "Batíscafo", "Escafandro", "Boia salva-vidas", "Âncora", "Leme", "Vela de barco",
            "Trenó", "Charrete", "Carroça", "Monociclo", "Triciclo", "Patinete", "Hoverboard"
        ],
        comidas: [
            "Strogonoff", "Moqueca", "Acarajé", "Vatapá", "Bobó de camarão", "Escondidinho",
            "Baião de dois", "Galinhada", "Arroz carreteiro", "Virado à paulista", "Tutú de feijão",
            "Canjica", "Pamonha", "Curau", "Cuscuz nordestino", "Mungunzá", "Quibebe", "Pirão",
            "Sarapatel", "Buchada", "Dobradinha", "Mocotó", "Rabada", "Costela no bafo",
            "Leitão à pururuca", "Frango com quiabo", "Frango caipira", "Pato no tucupi",
            "Tacacá", "Maniçoba", "Açaí na tigela", "Cupuaçu", "Graviola", "Jaca", "Fruta-pão",
            "Carambola", "Pitanga", "Jabuticaba", "Acerola", "Cajá", "Umbu", "Seriguela",
            "Pequi", "Buriti", "Bacuri", "Murici", "Araçá", "Gabiroba", "Cagaita",
            "Sushi de salmão", "Sashimi", "Temaki", "Yakisoba", "Lámen", "Udon", "Soba",
            "Guioza", "Harumaki", "Tempurá", "Tonkatzu", "Karê", "Missoshiru", "Natto",
            "Pad thai", "Tom yum", "Pho", "Banh mi", "Bibimbap", "Kimchi", "Bulgogi",
            "Dim sum", "Pato de Pequim", "Mapo tofu", "Kung pao", "Chow mein",
            "Curry indiano", "Biryani", "Naan", "Samosa", "Tikka masala", "Vindaloo",
            "Falafel", "Hummus", "Tabule", "Kibe cru", "Esfiha aberta", "Shawarma", "Kebab",
            "Moussaka", "Spanakopita", "Baklava", "Tzatziki", "Souvlaki",
            "Paella", "Gazpacho", "Tortilla espanhola", "Churros com chocolate", "Turrón",
            "Ratatouille", "Coq au vin", "Boeuf bourguignon", "Bouillabaisse", "Quiche lorraine",
            "Croissant", "Éclair", "Macaron", "Crème brûlée", "Soufflé", "Foie gras", "Escargot",
            "Risoto de funghi", "Ossobuco", "Saltimbocca", "Vitello tonnato", "Arancini",
            "Bruschetta", "Carpaccio", "Tiramisù", "Panna cotta", "Cannoli", "Sfogliatella",
            "Schnitzel", "Sauerbraten", "Bratwurst", "Pretzel", "Strudel de maçã", "Sachertorte",
            "Fish and chips", "Shepherd's pie", "Haggis", "Scotch egg", "Welsh rarebit",
            "Goulash", "Pierogi", "Borscht", "Piroshki", "Blini", "Stroganoff russo",
            "Ceviche", "Lomo saltado", "Anticucho", "Empanada", "Chimichurri", "Asado argentino",
            "Arepa", "Pabellón criollo", "Sancocho", "Mofongo", "Ropa vieja", "Picadillo",
            "Tacos al pastor", "Burrito", "Quesadilla", "Guacamole", "Mole poblano", "Chilaquiles",
            "Poutine", "Maple syrup", "Clam chowder", "Lobster roll", "Buffalo wings",
            "Cheesecake", "Brownie", "Cookies", "Donuts", "Pancakes com bacon", "Waffle belga"
        ],
        filmes: [
            "O Poderoso Chefão", "Pulp Fiction", "Clube da Luta", "Forrest Gump", "Matrix",
            "Interestelar", "A Origem", "Parasita", "Coringa", "Mad Max: Estrada da Fúria",
            "John Wick", "Duna", "Oppenheimer", "Barbie", "Divertida Mente",
            "2001: Uma Odisseia no Espaço", "Laranja Mecânica", "O Iluminado", "Taxi Driver",
            "Touro Indomável", "Os Bons Companheiros", "Cassino", "Scarface", "Um Dia de Cão",
            "Apocalypse Now", "Platoon", "Nascido para Matar", "O Resgate do Soldado Ryan",
            "A Lista de Schindler", "O Pianista", "A Vida é Bela", "Cinema Paradiso",
            "Amélie Poulain", "O Fabuloso Destino de Amélie Poulain", "Intocáveis", "O Artista",
            "Cidade de Deus", "Tropa de Elite", "Central do Brasil", "O Auto da Compadecida",
            "Bacurau", "Ainda Estou Aqui", "Que Horas Ela Volta?", "Aquarius", "O Som ao Redor",
            "Relatos Selvagens", "O Segredo dos Seus Olhos", "Nove Rainhas",
            "Oldboy", "Memórias de um Assassino", "A Criada", "Em Chamas", "Burning",
            "Amor à Flor da Pele", "Herói", "O Tigre e o Dragão", "Kung-Fusão", "Shaolin Soccer",
            "Os Sete Samurais", "Rashomon", "Yojimbo", "Contos da Lua Vaga", "Era uma Vez em Tóquio",
            "A Viagem de Chihiro", "Meu Amigo Totoro", "Princesa Mononoke", "O Castelo Animado",
            "Your Name", "Akira", "Ghost in the Shell", "Perfect Blue", "Paprika",
            "O Senhor dos Anéis: A Sociedade do Anel", "As Duas Torres", "O Retorno do Rei",
            "Harry Potter e a Pedra Filosofal", "O Prisioneiro de Azkaban", "As Relíquias da Morte",
            "Star Wars: Uma Nova Esperança", "O Império Contra-Ataca", "O Retorno de Jedi",
            "Blade Runner", "Alien: O Oitavo Passageiro", "O Exterminador do Futuro",
            "De Volta para o Futuro", "Os Caça-Fantasmas", "E.T. O Extraterrestre",
            "Jurassic Park", "Tubarão", "Indiana Jones e os Caçadores da Arca Perdida",
            "Rocky: Um Lutador", "Rambo", "Duro de Matar", "Missão Impossível",
            "Velozes e Furiosos", "Top Gun", "Dirty Dancing", "Footloose", "Grease",
            "Os Embalos de Sábado à Noite", "Flashdance", "Fame", "Moulin Rouge",
            "La La Land", "Whiplash", "Birdman", "O Grande Hotel Budapeste", "Moonrise Kingdom",
            "Ela", "Brilho Eterno de uma Mente sem Lembranças", "Encontros e Desencontros",
            "Antes do Amanhecer", "Questão de Tempo", "500 Dias com Ela", "Simplesmente Amor",
            "O Diabo Veste Prada", "Legalmente Loira", "Meninas Malvadas", "As Patricinhas de Beverly Hills",
            "Curtindo a Vida Adoidado", "Clube dos Cinco", "De Repente 30", "Uma Linda Mulher",
            "Titanic", "Avatar", "Vingadores: Ultimato", "Pantera Negra", "Homem-Aranha no Aranhaverso",
            "Coco: A Vida é uma Festa", "Soul", "Up: Altas Aventuras", "Wall-E", "Procurando Nemo",
            "Toy Story", "Os Incríveis", "Ratatouille", "Shrek", "Kung Fu Panda", "Como Treinar o Seu Dragão",
            "Breaking Bad", "Game of Thrones", "Stranger Things", "The Office", "Friends",
            "Seinfeld", "Os Simpsons", "Rick and Morty", "BoJack Horseman", "Dark", "La Casa de Papel",
            "Round 6", "The Last of Us", "Succession", "Fleabag", "Chernobyl", "True Detective"
        ],
        marvelDC: [
            { word: "Motoqueiro Fantasma", subtitle: "Marvel" }, { word: "Blade", subtitle: "Marvel" },
            { word: "Justiceiro", subtitle: "Marvel" }, { word: "Demolidor", subtitle: "Marvel" },
            { word: "Jessica Jones", subtitle: "Marvel" }, { word: "Luke Cage", subtitle: "Marvel" },
            { word: "Punho de Ferro", subtitle: "Marvel" }, { word: "Namor", subtitle: "Marvel" },
            { word: "Cavaleiro da Lua", subtitle: "Marvel" }, { word: "She-Hulk", subtitle: "Marvel" },
            { word: "Ms. Marvel", subtitle: "Marvel" }, { word: "Kate Bishop", subtitle: "Marvel" },
            { word: "Yelena Belova", subtitle: "Marvel" }, { word: "Guardião Vermelho", subtitle: "Marvel" },
            { word: "Shang-Chi", subtitle: "Marvel" }, { word: "Eternos", subtitle: "Marvel" },
            { word: "Ikaris", subtitle: "Marvel" }, { word: "Sersi", subtitle: "Marvel" },
            { word: "Thena", subtitle: "Marvel" }, { word: "Gilgamesh", subtitle: "Marvel" },
            { word: "Kang", subtitle: "Marvel" }, { word: "M.O.D.O.K.", subtitle: "Marvel" },
            { word: "Galactus", subtitle: "Marvel" }, { word: "Surfista Prateado", subtitle: "Marvel" },
            { word: "Doutor Destino", subtitle: "Marvel" }, { word: "Magneto", subtitle: "X-Men" },
            { word: "Mística", subtitle: "X-Men" }, { word: "Dentes-de-Sabre", subtitle: "X-Men" },
            { word: "Fanático", subtitle: "X-Men" }, { word: "Apocalipse", subtitle: "X-Men" },
            { word: "Senhor Sinistro", subtitle: "X-Men" }, { word: "Emma Frost", subtitle: "X-Men" },
            { word: "Psylocke", subtitle: "X-Men" }, { word: "Arcanjo", subtitle: "X-Men" },
            { word: "Homem de Gelo", subtitle: "X-Men" }, { word: "Kitty Pryde", subtitle: "X-Men" },
            { word: "Colossus", subtitle: "X-Men" }, { word: "Noturno", subtitle: "X-Men" },
            { word: "Banshee", subtitle: "X-Men" }, { word: "Destrutor", subtitle: "X-Men" },
            { word: "Polaris", subtitle: "X-Men" }, { word: "Forge", subtitle: "X-Men" },
            { word: "Bishop", subtitle: "X-Men" }, { word: "Cable", subtitle: "X-Men" },
            { word: "Dominó", subtitle: "X-Men" }, { word: "X-23", subtitle: "X-Men" },
            { word: "Venom", subtitle: "Homem-Aranha" }, { word: "Carnificina", subtitle: "Homem-Aranha" },
            { word: "Duende Macabro", subtitle: "Homem-Aranha" }, { word: "Kraven", subtitle: "Homem-Aranha" },
            { word: "Lagarto", subtitle: "Homem-Aranha" }, { word: "Electro", subtitle: "Homem-Aranha" },
            { word: "Mysterio", subtitle: "Homem-Aranha" }, { word: "Abutre", subtitle: "Homem-Aranha" },
            { word: "Escorpião", subtitle: "Homem-Aranha" }, { word: "Rinoceronte", subtitle: "Homem-Aranha" },
            { word: "Homem-Areia", subtitle: "Homem-Aranha" }, { word: "Shocker", subtitle: "Homem-Aranha" },
            { word: "Gata Negra", subtitle: "Homem-Aranha" }, { word: "Miles Morales", subtitle: "Homem-Aranha" },
            { word: "Gwen-Aranha", subtitle: "Homem-Aranha" }, { word: "Homem-Aranha 2099", subtitle: "Homem-Aranha" },
            { word: "Arqueiro Verde", subtitle: "DC" }, { word: "Canário Negro", subtitle: "DC" },
            { word: "Constantine", subtitle: "DC" }, { word: "Monstro do Pântano", subtitle: "DC" },
            { word: "Besouro Azul", subtitle: "DC" }, { word: "Gladiador Dourado", subtitle: "DC" },
            { word: "Besouro Buster", subtitle: "DC" }, { word: "Homem-Borracha", subtitle: "DC" },
            { word: "Homem-Animal", subtitle: "DC" }, { word: "Senhor Destino", subtitle: "DC" },
            { word: "Zatanna", subtitle: "DC" }, { word: "Etrigan", subtitle: "DC" },
            { word: "Ravena", subtitle: "Jovens Titãs" }, { word: "Estelar", subtitle: "Jovens Titãs" },
            { word: "Mutano", subtitle: "Jovens Titãs" }, { word: "Ciborgue", subtitle: "Jovens Titãs" },
            { word: "Robin", subtitle: "Jovens Titãs" }, { word: "Slade", subtitle: "Jovens Titãs" },
            { word: "Asa Noturna", subtitle: "Batman" }, { word: "Capuz Vermelho", subtitle: "Batman" },
            { word: "Batgirl", subtitle: "Batman" }, { word: "Batwoman", subtitle: "Batman" },
            { word: "Azrael", subtitle: "Batman" }, { word: "Hera Venenosa", subtitle: "Batman" },
            { word: "Espantalho", subtitle: "Batman" }, { word: "Charada", subtitle: "Batman" },
            { word: "Duas-Caras", subtitle: "Batman" }, { word: "Pinguim", subtitle: "Batman" },
            { word: "Senhor Frio", subtitle: "Batman" }, { word: "Chapeleiro Louco", subtitle: "Batman" },
            { word: "Ventríloquo", subtitle: "Batman" }, { word: "Máscara Negra", subtitle: "Batman" },
            { word: "Silêncio", subtitle: "Batman" }, { word: "Corte das Corujas", subtitle: "Batman" },
            { word: "Bizarro", subtitle: "Superman" }, { word: "Brainiac", subtitle: "Superman" },
            { word: "Apocalypse", subtitle: "Superman" }, { word: "General Zod", subtitle: "Superman" },
            { word: "Parasita", subtitle: "Superman" }, { word: "Metallo", subtitle: "Superman" },
            { word: "Mongul", subtitle: "Superman" }, { word: "Lobo", subtitle: "DC" },
            { word: "Darkseid", subtitle: "DC" }, { word: "Vovó Bondade", subtitle: "DC" },
            { word: "Sinestro", subtitle: "Lanterna Verde" }, { word: "Atrocitus", subtitle: "Lanterna Verde" },
            { word: "Larfleeze", subtitle: "Lanterna Verde" }, { word: "Saint Walker", subtitle: "Lanterna Verde" },
            { word: "Arraia Negra", subtitle: "Aquaman" }, { word: "Mestre dos Oceanos", subtitle: "Aquaman" },
            { word: "Cheetah", subtitle: "Mulher-Maravilha" }, { word: "Ares", subtitle: "Mulher-Maravilha" },
            { word: "Circe", subtitle: "Mulher-Maravilha" }, { word: "Capitão Frio", subtitle: "Flash" },
            { word: "Flash Reverso", subtitle: "Flash" }, { word: "Gorila Grodd", subtitle: "Flash" },
            { word: "Capitão Bumerangue", subtitle: "Flash" }, { word: "Mestre dos Espelhos", subtitle: "Flash" },
            { word: "Arlequina", subtitle: "Esquadrão Suicida" }, { word: "Pistoleiro", subtitle: "Esquadrão Suicida" },
            { word: "Tubarão-Rei", subtitle: "Esquadrão Suicida" }, { word: "Bolinha", subtitle: "Esquadrão Suicida" },
            { word: "Pacificador", subtitle: "Esquadrão Suicida" }, { word: "Caçadora", subtitle: "DC" },
            { word: "Questão", subtitle: "DC" }, { word: "Homem-Elástico", subtitle: "DC" }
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
            { word: "Pleakley", subtitle: "Lilo & Stitch" }, { word: "Gantu", subtitle: "Lilo & Stitch" },
            { word: "Bolt", subtitle: "Bolt" }, { word: "Mittens", subtitle: "Bolt" },
            { word: "Ralph", subtitle: "Detona Ralph" }, { word: "Vanellope", subtitle: "Detona Ralph" },
            { word: "Rei Doce", subtitle: "Detona Ralph" }, { word: "Sargento Calhoun", subtitle: "Detona Ralph" },
            { word: "Hiro", subtitle: "Operação Big Hero" }, { word: "Baymax", subtitle: "Operação Big Hero" },
            { word: "Yokai", subtitle: "Operação Big Hero" }, { word: "Fred", subtitle: "Operação Big Hero" },
            { word: "Go Go", subtitle: "Operação Big Hero" }, { word: "Honey Lemon", subtitle: "Operação Big Hero" },
            { word: "Wasabi", subtitle: "Operação Big Hero" }, { word: "Judy Hopps", subtitle: "Zootopia" },
            { word: "Nick Wilde", subtitle: "Zootopia" }, { word: "Flash", subtitle: "Zootopia" },
            { word: "Chefe Bogo", subtitle: "Zootopia" }, { word: "Bellwether", subtitle: "Zootopia" },
            { word: "Moana", subtitle: "Moana" }, { word: "Maui", subtitle: "Moana" },
            { word: "Heihei", subtitle: "Moana" }, { word: "Pua", subtitle: "Moana" },
            { word: "Tamatoa", subtitle: "Moana" }, { word: "Te Fiti", subtitle: "Moana" },
            { word: "Miguel", subtitle: "Viva: A Vida é uma Festa" }, { word: "Héctor", subtitle: "Viva: A Vida é uma Festa" },
            { word: "Ernesto de la Cruz", subtitle: "Viva: A Vida é uma Festa" }, { word: "Dante", subtitle: "Viva: A Vida é uma Festa" },
            { word: "Mamá Imelda", subtitle: "Viva: A Vida é uma Festa" }, { word: "Mirabel", subtitle: "Encanto" },
            { word: "Bruno", subtitle: "Encanto" }, { word: "Luisa", subtitle: "Encanto" },
            { word: "Isabela", subtitle: "Encanto" }, { word: "Camilo", subtitle: "Encanto" },
            { word: "Antonio", subtitle: "Encanto" }, { word: "Dolores", subtitle: "Encanto" },
            { word: "Pepa", subtitle: "Encanto" }, { word: "Abuela Alma", subtitle: "Encanto" },
            { word: "Raya", subtitle: "Raya e o Último Dragão" }, { word: "Sisu", subtitle: "Raya e o Último Dragão" },
            { word: "Namaari", subtitle: "Raya e o Último Dragão" }, { word: "Luca", subtitle: "Luca" },
            { word: "Alberto", subtitle: "Luca" }, { word: "Giulia", subtitle: "Luca" },
            { word: "Mei Lee", subtitle: "Red: Crescer é uma Fera" }, { word: "Joe Gardner", subtitle: "Soul" },
            { word: "22", subtitle: "Soul" }, { word: "Ian", subtitle: "Dois Irmãos" },
            { word: "Barley", subtitle: "Dois Irmãos" }, { word: "Wade", subtitle: "Elementos" },
            { word: "Ember", subtitle: "Elementos" }, { word: "Asha", subtitle: "Wish" },
            { word: "Rei Magnífico", subtitle: "Wish" }, { word: "Estrela", subtitle: "Wish" },
            { word: "Elsa", subtitle: "Frozen" }, { word: "Anna", subtitle: "Frozen" },
            { word: "Olaf", subtitle: "Frozen" }, { word: "Kristoff", subtitle: "Frozen" },
            { word: "Sven", subtitle: "Frozen" }, { word: "Hans", subtitle: "Frozen" },
            { word: "Bruni", subtitle: "Frozen 2" }, { word: "Nokk", subtitle: "Frozen 2" },
            { word: "Simba", subtitle: "O Rei Leão" }, { word: "Mufasa", subtitle: "O Rei Leão" },
            { word: "Scar", subtitle: "O Rei Leão" }, { word: "Timão", subtitle: "O Rei Leão" },
            { word: "Pumba", subtitle: "O Rei Leão" }, { word: "Rafiki", subtitle: "O Rei Leão" },
            { word: "Nala", subtitle: "O Rei Leão" }, { word: "Zazu", subtitle: "O Rei Leão" },
            { word: "Ariel", subtitle: "A Pequena Sereia" }, { word: "Úrsula", subtitle: "A Pequena Sereia" },
            { word: "Sebastião", subtitle: "A Pequena Sereia" }, { word: "Linguado", subtitle: "A Pequena Sereia" },
            { word: "Príncipe Eric", subtitle: "A Pequena Sereia" }, { word: "Rei Tritão", subtitle: "A Pequena Sereia" },
            { word: "Bela", subtitle: "A Bela e a Fera" }, { word: "Fera", subtitle: "A Bela e a Fera" },
            { word: "Gaston", subtitle: "A Bela e a Fera" }, { word: "Lumière", subtitle: "A Bela e a Fera" },
            { word: "Horloge", subtitle: "A Bela e a Fera" }, { word: "Sra. Potts", subtitle: "A Bela e a Fera" },
            { word: "Aladdin", subtitle: "Aladdin" }, { word: "Gênio", subtitle: "Aladdin" },
            { word: "Jasmine", subtitle: "Aladdin" }, { word: "Jafar", subtitle: "Aladdin" },
            { word: "Abu", subtitle: "Aladdin" }, { word: "Iago", subtitle: "Aladdin" },
            { word: "Tapete Mágico", subtitle: "Aladdin" }, { word: "Cinderela", subtitle: "Cinderela" },
            { word: "Fada Madrinha", subtitle: "Cinderela" }, { word: "Madrasta", subtitle: "Cinderela" },
            { word: "Branca de Neve", subtitle: "Branca de Neve" }, { word: "Rainha Má", subtitle: "Branca de Neve" },
            { word: "Dunga", subtitle: "Branca de Neve" }, { word: "Zangado", subtitle: "Branca de Neve" },
            { word: "Mestre", subtitle: "Branca de Neve" }, { word: "Feliz", subtitle: "Branca de Neve" },
            { word: "Atchim", subtitle: "Branca de Neve" }, { word: "Soneca", subtitle: "Branca de Neve" },
            { word: "Dengoso", subtitle: "Branca de Neve" }, { word: "Aurora", subtitle: "A Bela Adormecida" },
            { word: "Malévola", subtitle: "A Bela Adormecida" }, { word: "Flora", subtitle: "A Bela Adormecida" },
            { word: "Fauna", subtitle: "A Bela Adormecida" }, { word: "Primavera", subtitle: "A Bela Adormecida" },
            { word: "Peter Pan", subtitle: "Peter Pan" }, { word: "Sininho", subtitle: "Peter Pan" },
            { word: "Capitão Gancho", subtitle: "Peter Pan" }, { word: "Sr. Smee", subtitle: "Peter Pan" },
            { word: "Wendy", subtitle: "Peter Pan" }, { word: "Alice", subtitle: "Alice no País das Maravilhas" },
            { word: "Chapeleiro Maluco", subtitle: "Alice no País das Maravilhas" },
            { word: "Gato de Cheshire", subtitle: "Alice no País das Maravilhas" },
            { word: "Rainha de Copas", subtitle: "Alice no País das Maravilhas" },
            { word: "Coelho Branco", subtitle: "Alice no País das Maravilhas" },
            { word: "Cruella", subtitle: "101 Dálmatas" }, { word: "Pongo", subtitle: "101 Dálmatas" },
            { word: "Perdita", subtitle: "101 Dálmatas" }, { word: "Mowgli", subtitle: "Mogli" },
            { word: "Balu", subtitle: "Mogli" }, { word: "Bagheera", subtitle: "Mogli" },
            { word: "Shere Khan", subtitle: "Mogli" }, { word: "Kaa", subtitle: "Mogli" },
            { word: "Rei Louie", subtitle: "Mogli" }, { word: "Robin Hood", subtitle: "Robin Hood" },
            { word: "João Pequeno", subtitle: "Robin Hood" }, { word: "Príncipe João", subtitle: "Robin Hood" },
            { word: "Bernardo", subtitle: "Bernardo e Bianca" }, { word: "Bianca", subtitle: "Bernardo e Bianca" },
            { word: "Madame Medusa", subtitle: "Bernardo e Bianca" }, { word: "Tod", subtitle: "O Cão e a Raposa" },
            { word: "Copper", subtitle: "O Cão e a Raposa" }, { word: "Taran", subtitle: "O Caldeirão Mágico" },
            { word: "Gurgi", subtitle: "O Caldeirão Mágico" }, { word: "Rei de Chifres", subtitle: "O Caldeirão Mágico" },
            { word: "Oliver", subtitle: "Oliver e Sua Turma" }, { word: "Dodger", subtitle: "Oliver e Sua Turma" },
            { word: "Quasímodo", subtitle: "O Corcunda de Notre Dame" }, { word: "Esmeralda", subtitle: "O Corcunda de Notre Dame" },
            { word: "Frollo", subtitle: "O Corcunda de Notre Dame" }, { word: "Phoebus", subtitle: "O Corcunda de Notre Dame" },
            { word: "Kenai", subtitle: "Irmão Urso" }, { word: "Koda", subtitle: "Irmão Urso" },
            { word: "Vaca", subtitle: "Nem que a Vaca Tussa" }, { word: "Galo", subtitle: "Chicken Little" },
            { word: "Wilbur", subtitle: "A Família do Futuro" }, { word: "Lewis", subtitle: "A Família do Futuro" }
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
            { word: "Bill", subtitle: "Mamma Mia!" }, { word: "Harry", subtitle: "Mamma Mia!" },
            { word: "Elphaba", subtitle: "Wicked" }, { word: "Glinda", subtitle: "Wicked" },
            { word: "Fiyero", subtitle: "Wicked" }, { word: "Madame Morrible", subtitle: "Wicked" },
            { word: "Mágico de Oz", subtitle: "Wicked" }, { word: "Nessarose", subtitle: "Wicked" },
            { word: "Boq", subtitle: "Wicked" }, { word: "Alexander Hamilton", subtitle: "Hamilton" },
            { word: "Aaron Burr", subtitle: "Hamilton" }, { word: "Eliza Hamilton", subtitle: "Hamilton" },
            { word: "Angelica Schuyler", subtitle: "Hamilton" }, { word: "Peggy Schuyler", subtitle: "Hamilton" },
            { word: "Marquês de Lafayette", subtitle: "Hamilton" }, { word: "Thomas Jefferson", subtitle: "Hamilton" },
            { word: "George Washington", subtitle: "Hamilton" }, { word: "Rei George III", subtitle: "Hamilton" },
            { word: "Jean Valjean", subtitle: "Les Misérables" }, { word: "Javert", subtitle: "Les Misérables" },
            { word: "Fantine", subtitle: "Les Misérables" }, { word: "Cosette", subtitle: "Les Misérables" },
            { word: "Marius", subtitle: "Les Misérables" }, { word: "Éponine", subtitle: "Les Misérables" },
            { word: "Thénardier", subtitle: "Les Misérables" }, { word: "Madame Thénardier", subtitle: "Les Misérables" },
            { word: "Gavroche", subtitle: "Les Misérables" }, { word: "Enjolras", subtitle: "Les Misérables" },
            { word: "Fantasma", subtitle: "O Fantasma da Ópera" }, { word: "Christine Daaé", subtitle: "O Fantasma da Ópera" },
            { word: "Raoul", subtitle: "O Fantasma da Ópera" }, { word: "Carlotta", subtitle: "O Fantasma da Ópera" },
            { word: "Madame Giry", subtitle: "O Fantasma da Ópera" }, { word: "Meg Giry", subtitle: "O Fantasma da Ópera" },
            { word: "Simba", subtitle: "O Rei Leão" }, { word: "Mufasa", subtitle: "O Rei Leão" },
            { word: "Scar", subtitle: "O Rei Leão" }, { word: "Rafiki", subtitle: "O Rei Leão" },
            { word: "Timão", subtitle: "O Rei Leão" }, { word: "Pumba", subtitle: "O Rei Leão" },
            { word: "Zazu", subtitle: "O Rei Leão" }, { word: "Nala", subtitle: "O Rei Leão" },
            { word: "Evan Hansen", subtitle: "Dear Evan Hansen" }, { word: "Zoe Murphy", subtitle: "Dear Evan Hansen" },
            { word: "Connor Murphy", subtitle: "Dear Evan Hansen" }, { word: "Jared Kleinman", subtitle: "Dear Evan Hansen" },
            { word: "Alana Beck", subtitle: "Dear Evan Hansen" }, { word: "Orfeu", subtitle: "Hadestown" },
            { word: "Eurídice", subtitle: "Hadestown" }, { word: "Hades", subtitle: "Hadestown" },
            { word: "Perséfone", subtitle: "Hadestown" }, { word: "Hermes", subtitle: "Hadestown" },
            { word: "As Parcas", subtitle: "Hadestown" }, { word: "Satine", subtitle: "Moulin Rouge!" },
            { word: "Christian", subtitle: "Moulin Rouge!" }, { word: "Harold Zidler", subtitle: "Moulin Rouge!" },
            { word: "Duque de Monroth", subtitle: "Moulin Rouge!" }, { word: "Toulouse-Lautrec", subtitle: "Moulin Rouge!" },
            { word: "Lydia Deetz", subtitle: "Beetlejuice" }, { word: "Beetlejuice", subtitle: "Beetlejuice" },
            { word: "Barbara Maitland", subtitle: "Beetlejuice" }, { word: "Adam Maitland", subtitle: "Beetlejuice" },
            { word: "Delia Deetz", subtitle: "Beetlejuice" }, { word: "Charles Deetz", subtitle: "Beetlejuice" },
            { word: "Veronica Sawyer", subtitle: "Heathers" }, { word: "J.D.", subtitle: "Heathers" },
            { word: "Heather Chandler", subtitle: "Heathers" }, { word: "Heather Duke", subtitle: "Heathers" },
            { word: "Heather McNamara", subtitle: "Heathers" }, { word: "Martha Dunnstock", subtitle: "Heathers" },
            { word: "Jeremy Heere", subtitle: "Be More Chill" }, { word: "Michael Mell", subtitle: "Be More Chill" },
            { word: "Christine Canigula", subtitle: "Be More Chill" }, { word: "SQUIP", subtitle: "Be More Chill" },
            { word: "Rich Goranski", subtitle: "Be More Chill" }, { word: "Jenna Rolan", subtitle: "Be More Chill" },
            { word: "Usnavi", subtitle: "In the Heights" }, { word: "Nina Rosario", subtitle: "In the Heights" },
            { word: "Vanessa", subtitle: "In the Heights" }, { word: "Benny", subtitle: "In the Heights" },
            { word: "Abuela Claudia", subtitle: "In the Heights" }, { word: "Sonny", subtitle: "In the Heights" },
            { word: "Aladdin", subtitle: "Aladdin" }, { word: "Gênio", subtitle: "Aladdin" },
            { word: "Jasmine", subtitle: "Aladdin" }, { word: "Jafar", subtitle: "Aladdin" },
            { word: "Sultão", subtitle: "Aladdin" }, { word: "Babkak", subtitle: "Aladdin" },
            { word: "Omar", subtitle: "Aladdin" }, { word: "Kassim", subtitle: "Aladdin" },
            { word: "Mary Poppins", subtitle: "Mary Poppins" }, { word: "Bert", subtitle: "Mary Poppins" },
            { word: "George Banks", subtitle: "Mary Poppins" }, { word: "Winifred Banks", subtitle: "Mary Poppins" },
            { word: "Jane Banks", subtitle: "Mary Poppins" }, { word: "Michael Banks", subtitle: "Mary Poppins" },
            { word: "Annie", subtitle: "Annie" }, { word: "Oliver Warbucks", subtitle: "Annie" },
            { word: "Miss Hannigan", subtitle: "Annie" }, { word: "Grace Farrell", subtitle: "Annie" },
            { word: "Rooster Hannigan", subtitle: "Annie" }, { word: "Lily St. Regis", subtitle: "Annie" },
            { word: "Matilda", subtitle: "Matilda" }, { word: "Miss Trunchbull", subtitle: "Matilda" },
            { word: "Miss Honey", subtitle: "Matilda" }, { word: "Sr. Wormwood", subtitle: "Matilda" },
            { word: "Sra. Wormwood", subtitle: "Matilda" }, { word: "Bruce Bogtrotter", subtitle: "Matilda" },
            { word: "Charlie Bucket", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Willy Wonka", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Vovô Joe", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Augustus Gloop", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Veruca Salt", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Violet Beauregarde", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Mike Teavee", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Dewey Finn", subtitle: "A Escola de Rock" }, { word: "Rosalie Mullins", subtitle: "A Escola de Rock" },
            { word: "Ned Schneebly", subtitle: "A Escola de Rock" }, { word: "Summer Hathaway", subtitle: "A Escola de Rock" },
            { word: "Zack Mooneyham", subtitle: "A Escola de Rock" }, { word: "Freddy Hamilton", subtitle: "A Escola de Rock" },
            { word: "Tomika", subtitle: "A Escola de Rock" }, { word: "Lawrence", subtitle: "A Escola de Rock" },
            { word: "Shrek", subtitle: "Shrek: O Musical" }, { word: "Fiona", subtitle: "Shrek: O Musical" },
            { word: "Burro", subtitle: "Shrek: O Musical" }, { word: "Lord Farquaad", subtitle: "Shrek: O Musical" },
            { word: "Dragão", subtitle: "Shrek: O Musical" }, { word: "Pinóquio", subtitle: "Shrek: O Musical" },
            { word: "Gato de Botas", subtitle: "Shrek: O Musical" }, { word: "Biscoito", subtitle: "Shrek: O Musical" },
            { word: "Elle Woods", subtitle: "Legalmente Loira" }, { word: "Emmett Forrest", subtitle: "Legalmente Loira" },
            { word: "Paulette", subtitle: "Legalmente Loira" }, { word: "Warner Huntington III", subtitle: "Legalmente Loira" },
            { word: "Vivienne Kensington", subtitle: "Legalmente Loira" }, { word: "Professor Callahan", subtitle: "Legalmente Loira" },
            { word: "Brooke Wyndham", subtitle: "Legalmente Loira" }, { word: "Bruiser", subtitle: "Legalmente Loira" },
            { word: "Galinda", subtitle: "Wicked" }, { word: "Doutor Dillamond", subtitle: "Wicked" },
            { word: "Chistery", subtitle: "Wicked" }, { word: "Tia Em", subtitle: "O Mágico de Oz" },
            { word: "Dorothy", subtitle: "O Mágico de Oz" }, { word: "Espantalho", subtitle: "O Mágico de Oz" },
            { word: "Homem de Lata", subtitle: "O Mágico de Oz" }, { word: "Leão Covarde", subtitle: "O Mágico de Oz" },
            { word: "Bruxa Má do Oeste", subtitle: "O Mágico de Oz" }, { word: "Glinda, a Boa", subtitle: "O Mágico de Oz" },
            { word: "João Grilo", subtitle: "O Auto da Compadecida" }, { word: "Chicó", subtitle: "O Auto da Compadecida" },
            { word: "Compadecida", subtitle: "O Auto da Compadecida" }, { word: "Major Antônio Morais", subtitle: "O Auto da Compadecida" },
            { word: "Padeiro", subtitle: "O Auto da Compadecida" }, { word: "Mulher do Padeiro", subtitle: "O Auto da Compadecida" },
            { word: "Cangaceiro Severino", subtitle: "O Auto da Compadecida" }, { word: "Bispo", subtitle: "O Auto da Compadecida" },
            { word: "Padre João", subtitle: "O Auto da Compadecida" }, { word: "Sacristão", subtitle: "O Auto da Compadecida" },
            { word: "Max Bialystock", subtitle: "Os Produtores" }, { word: "Leo Bloom", subtitle: "Os Produtores" },
            { word: "Ulla", subtitle: "Os Produtores" }, { word: "Franz Liebkind", subtitle: "Os Produtores" },
            { word: "Roger De Bris", subtitle: "Os Produtores" }, { word: "Carmen Ghia", subtitle: "Os Produtores" },
            { word: "Frederick Frankenstein", subtitle: "O Jovem Frankenstein" },
            { word: "Igor", subtitle: "O Jovem Frankenstein" }, { word: "Inga", subtitle: "O Jovem Frankenstein" },
            { word: "Frau Blücher", subtitle: "O Jovem Frankenstein" }, { word: "Elizabeth Benning", subtitle: "O Jovem Frankenstein" },
            { word: "Monstro", subtitle: "O Jovem Frankenstein" }, { word: "P.T. Barnum", subtitle: "O Rei do Show" },
            { word: "Charity Barnum", subtitle: "O Rei do Show" }, { word: "Phillip Carlyle", subtitle: "O Rei do Show" },
            { word: "Anne Wheeler", subtitle: "O Rei do Show" }, { word: "Jenny Lind", subtitle: "O Rei do Show" },
            { word: "Lettie Lutz", subtitle: "O Rei do Show" }, { word: "Frank Farmer", subtitle: "O Guarda-Costas" },
            { word: "Rachel Marron", subtitle: "O Guarda-Costas" }, { word: "Nicki Marron", subtitle: "O Guarda-Costas" },
            { word: "Sy Spector", subtitle: "O Guarda-Costas" }, { word: "Bill Devaney", subtitle: "O Guarda-Costas" },
            { word: "Tony Manero", subtitle: "Os Embalos de Sábado à Noite" },
            { word: "Stephanie Mangano", subtitle: "Os Embalos de Sábado à Noite" },
            { word: "Annette", subtitle: "Os Embalos de Sábado à Noite" },
            { word: "Bobby C.", subtitle: "Os Embalos de Sábado à Noite" },
            { word: "Márcia", subtitle: "A Ópera do Malandro" }, { word: "Max Overseas", subtitle: "A Ópera do Malandro" },
            { word: "Duran", subtitle: "A Ópera do Malandro" }, { word: "Teresinha", subtitle: "A Ópera do Malandro" },
            { word: "Lúcia", subtitle: "A Ópera do Malandro" }, { word: "Chaves", subtitle: "A Ópera do Malandro" }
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