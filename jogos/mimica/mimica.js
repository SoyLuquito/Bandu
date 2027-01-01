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

    // Modo Difícil: difícil de MIMICAR, não de conhecer.
    // Só itens que todo mundo sabe o que são, mas que dão trabalho sem falar.
    // O pool difícil mistura estas com uma parte das do Normal.
    const HARD_WORDS = {
        animais: [
            "Cachorro girando antes de deitar", "Gato derrubando copo da mesa", "Cavalo empinando",
            "Macaco coçando a cabeça", "Pinguim escorregando no gelo", "Canguru boxeando",
            "Elefante tomando banho de lama", "Hipopótamo bocejando", "Girafa bebendo água",
            "Flamingo dormindo em uma perna só", "Coruja girando a cabeça", "Papagaio repetindo tudo",
            "Pavão abrindo a cauda", "Avestruz escondendo a cabeça", "Tartaruga virada de costas",
            "Caranguejo andando de lado", "Polvo se camuflando", "Camaleão mudando de cor",
            "Preguiça atravessando a rua", "Esquilo guardando nozes", "Castor construindo represa",
            "Abelha fazendo mel", "Formiga carregando folha gigante", "Aranha tecendo teia",
            "Borboleta saindo do casulo", "Sapo pulando de vitória-régia em vitória-régia",
            "Cobra trocando de pele", "Jacaré esperando de boca aberta", "Tubarão circulando a presa",
            "Golfinho pulando fora d'água", "Baleia soltando água pelo espiráculo", "Foca equilibrando bola no nariz",
            "Urso pescando salmão", "Urso hibernando", "Panda rolando morro abaixo", "Coala abraçado na árvore",
            "Lobo uivando pra lua", "Raposa roubando galinha", "Galo cantando de madrugada",
            "Galinha botando ovo", "Pato andando em fila com os filhotes", "Peru inflando o papo",
            "Vaca ruminando", "Cabra escalando pedra", "Ovelha sendo tosquiada", "Porco rolando na lama",
            "Cavalo-marinho nadando", "Água-viva flutuando", "Estrela-do-mar grudada na pedra",
            "Morcego dormindo de cabeça pra baixo", "Vagalume piscando no escuro", "Joaninha abrindo as asinhas",
            "Gafanhoto pulando longe", "Caracol deixando rastro", "Minhoca cavando a terra",
            "Peixe fora d'água", "Piranha atacando em grupo", "Arraia nadando no fundo do mar",
            "Capivara tomando sol", "Tamanduá comendo formiga", "Tatu virando bolinha",
            "Onça caçando na mata", "Leão rugindo", "Tigre se esgueirando", "Zebra fugindo do leão",
            "Rinoceronte carregando contra o jipe", "Gorila batendo no peito", "Chimpanzé usando ferramenta",
            "Orangotango balançando nos galhos", "Suricato vigiando o deserto", "Hiena rindo",
            "Lhama cuspindo", "Camelo atravessando o deserto", "Alce com chifres gigantes",
            "Pinguim chocando ovo nos pés", "Tucano equilibrando o bico", "Pica-pau martelando a árvore",
            "Beija-flor parado no ar", "Arara voando em casal", "Cegonha trazendo bebê"
        ],
        verbos: [
            "Pedir desculpas sem querer rir", "Fingir que não viu a mensagem", "Disfarçar um bocejo",
            "Segurar o espirro", "Coçar as costas sem alcançar", "Procurar as chaves perdidas",
            "Correr atrás do ônibus", "Esperar o ônibus na chuva", "Fingir que entendeu a piada",
            "Tentar não rir em momento sério", "Abrir um pote emperrado", "Amarrar o cadarço com uma mão",
            "Trocar a lâmpada do teto", "Pendurar um quadro torto", "Montar um móvel sem manual",
            "Desentupir a pia", "Espantar um mosquito", "Tirar uma farpa do dedo",
            "Colocar lente de contato", "Passar fio dental", "Barbear-se com navalha",
            "Cortar as unhas do pé", "Estacionar de ré", "Trocar pneu no escuro",
            "Desarmar uma bomba", "Abrir um cofre", "Fugir da prisão", "Escalar um prédio",
            "Pular de bungee jump", "Voar de asa-delta", "Mergulhar com tubarões",
            "Domar um cavalo selvagem", "Ordenhar uma vaca", "Colher mel de abelha",
            "Pescar com as mãos", "Caçar borboletas", "Plantar bananeira", "Fazer espacate",
            "Dançar tango", "Dançar valsa", "Dançar break", "Dançar forró", "Dançar quadrilha",
            "Reger uma orquestra", "Cantar ópera", "Fazer beatbox", "Desenhar um retrato",
            "Esculpir em gelo", "Costurar um botão", "Fazer cerâmica no torno",
            "Flambar uma sobremesa", "Fazer sushi", "Abrir uma ostra", "Descascar camarão",
            "Estourar pipoca", "Fazer algodão-doce", "Decorar um bolo de casamento",
            "Jogar sinuca", "Jogar dardos", "Saltar com vara", "Fazer queda de braço",
            "Lutar capoeira", "Surfar uma onda gigante", "Remar um caiaque",
            "Pilotar um avião", "Embalar um bebê", "Trocar uma fralda",
            "Contar história pra criança dormir", "Fazer origami", "Andar de monociclo",
            "Fazer malabarismo", "Equilibrar pratos", "Andar na corda bamba",
            "Engolir espada", "Cuspir fogo", "Hipnotizar alguém", "Ler a sorte na mão",
            "Fazer ventriloquia", "Imitar um robô", "Andar como zumbi", "Fingir ser estátua viva",
            "Tentar abrir guarda-chuva no vento", "Carregar sacolas pesadas do mercado",
            "Equilibrar bandeja de garçom", "Provar comida muito apimentada", "Comer limão azedo",
            "Pisar descalço em Lego", "Bater o dedinho na quina", "Sentar em cadeira quebrada",
            "Escorregar em casca de banana", "Ficar preso no elevador", "Perder o sinal do celular",
            "Tentar lembrar onde estacionou", "Acordar com o despertador", "Sonhar que está caindo",
            "Fingir que está ao telefone pra fugir de conversa", "Pedir aumento pro chefe",
            "Apresentar trabalho sem ter estudado", "Colar na prova", "Chegar atrasado na entrevista",
            "Tentar não chorar cortando cebola", "Assoprar vela de aniversário", "Estourar bexiga sem querer",
            "Encher balão até quase explodir", "Andar de salto alto pela primeira vez",
            "Usar óculos de outra pessoa", "Ouvir música e dançar sem perceber"
        ],
        profissoes: [
            "Garçom equilibrando bandeja", "Barbeiro com navalha", "Dentista com broca",
            "Cirurgião operando", "Bombeiro apagando incêndio", "Policial apitando no trânsito",
            "Professor escrevendo no quadro", "Astronauta flutuando", "Chef provando a comida",
            "Piloto pousando avião", "Fotógrafo pedindo sorriso", "Jornalista ao vivo",
            "Mecânico embaixo do carro", "Pedreiro assentando tijolo", "Eletricista no poste",
            "Encanador desentupindo pia", "Jardineiro podando árvore", "Taxista no trânsito",
            "Cientista misturando poções", "Detetive com lupa", "Juiz batendo o martelo",
            "Advogado defendendo no tribunal", "Ator chorando em cena", "Cantor de ópera",
            "Mágico tirando coelho da cartola", "Palhaço fazendo palhaçada", "Goleiro defendendo pênalti",
            "Árbitro mostrando cartão vermelho", "Arquiteto desenhando planta", "Carpinteiro serrando madeira",
            "Pescador puxando rede", "Agricultor plantando", "Padeiro sovando massa",
            "Açougueiro afiando faca", "Enfermeiro aplicando injeção", "Psicólogo ouvindo paciente",
            "Personal trainer contando repetições", "Instrutor de yoga meditando", "Guia turístico com bandeirinha",
            "Comissário demonstrando saída de emergência", "Marinheiro içando vela", "Soldado marchando",
            "Segurança de balada barrando entrada", "Porteiro abrindo portão", "Recepcionista atendendo telefone",
            "Programador digitando sem parar", "Youtuber gravando vídeo", "DJ mixando",
            "Costureira na máquina de costura", "Modelo desfilando", "Massagista apertando costas",
            "Tatuador com a maquininha", "Arqueólogo escavando fóssil", "Astrônomo no telescópio",
            "Meteorologista apontando pro mapa", "Escultor talhando pedra", "Maquiador fazendo maquiagem",
            "Diretor de cinema gritando ação", "Locutor de rádio", "Dublador fazendo vozes",
            "Bibliotecário pedindo silêncio", "Salva-vidas apitando na praia", "Adestrador com petiscos",
            "Entregador de pizza de moto", "Carteiro fugindo do cachorro", "Motorista de ônibus abrindo a porta",
            "Mergulhador com cilindro", "Vendedor de feira gritando oferta", "Caixa de supermercado passando compras",
            "Corretor mostrando imóvel", "Político pedindo voto", "Padre celebrando missa",
            "Papai Noel no shopping", "Coelhinho da Páscoa escondendo ovo", "Fada do dente",
            "Caçador de fantasmas", "Domador de leões", "Engolidor de fogo de circo",
            "Homem-bala de circo", "Equilibrista na corda bamba", "Estátua viva na praça",
            "Mímico preso na caixa invisível", "Vendedor de pipoca", "Engraxate",
            "Chaveiro abrindo porta trancada", "Vidraceiro carregando vidro", "Pintor de parede no andaime",
            "Limpador de vidros de prédio", "Operador de guindaste", "Tratorista arando a terra",
            "Boiadeiro tocando gado", "Lenhador cortando árvore", "Minerador com picareta",
            "Garimpeiro peneirando rio", "Faroleiro acendendo o farol", "Controlador de voo com fones"
        ],
        objetos: [
            "Guarda-chuva virando no vento", "Mala que não fecha", "Relógio despertador tocando",
            "Óculos embaçado", "Celular sem bateria", "Controle remoto sem pilha",
            "Geladeira aberta de madrugada", "Micro-ondas apitando", "Liquidificador sem tampa",
            "Ventilador girando", "Ar-condicionado pingando", "Computador travado",
            "Impressora sem papel", "Cadeira de escritório girando", "Rede de dormir balançando",
            "Cama elástica", "Escorregador de parque", "Gangorra", "Balanço de praça",
            "Carrossel", "Roda-gigante", "Montanha-russa", "Carrinho de bate-bate",
            "Máquina de garra de pelúcia", "Caixa eletrônico engolindo cartão", "Catraca de ônibus",
            "Semáforo quebrado", "Placa de pare", "Cone de trânsito", "Faixa de pedestres",
            "Elevador lotado", "Escada rolante", "Porta giratória", "Portão automático",
            "Campainha tocando sem parar", "Interfone chiando", "Alarme de carro disparado",
            "Sirene de ambulância", "Megafone", "Apito de árbitro", "Sino de igreja",
            "Caixa de música", "Gramofone antigo", "Telefone de disco", "Máquina de escrever",
            "Câmera fotográfica antiga", "Polaroid revelando foto", "Projetor de cinema",
            "Binóculo", "Telescópio", "Microscópio", "Lupa", "Bússola", "Mapa do tesouro",
            "Ampulheta", "Relógio de cuco", "Metrônomo", "Diapasão", "Estetoscópio",
            "Termômetro", "Seringa", "Muleta", "Cadeira de rodas", "Bengala de cego",
            "Aparelho de pressão", "Balança de banheiro", "Fita métrica", "Nível de pedreiro",
            "Furadeira", "Serra elétrica", "Martelo", "Chave de fenda", "Alicate",
            "Escada de pintor", "Andaime", "Carrinho de mão", "Betoneira", "Mangueira de jardim",
            "Regador", "Tesoura de poda", "Rastelo", "Pá", "Enxada", "Machado",
            "Panela de pressão apitando", "Frigideira pegando fogo", "Torradeira pulando pão",
            "Cafeteira coando", "Chaleira apitando", "Saca-rolhas", "Abridor de lata",
            "Rolo de macarrão", "Forma de gelo", "Garrafa térmica", "Marmita",
            "Violão desafinado", "Piano de cauda", "Bateria", "Trompete", "Saxofone",
            "Violino", "Harpa", "Acordeão", "Gaita", "Berimbau", "Pandeiro", "Triângulo",
            "Paraquedas abrindo", "Asa-delta", "Balão de ar quente", "Helicóptero pousando",
            "Submarino emergindo", "Âncora caindo", "Boia salva-vidas", "Colete salva-vidas",
            "Trenó na neve", "Patins de gelo", "Skate", "Patinete", "Monociclo", "Triciclo de criança"
        ],
        comidas: [
            "Espaguete enrolando no garfo", "Pizza com queijo esticando", "Hambúrguer gigante",
            "Sushi com hashi", "Sorvete derretendo na mão", "Pipoca estourando na panela",
            "Algodão-doce", "Maçã do amor grudando no dente", "Chiclete fazendo bola",
            "Pirulito gigante", "Bolo de aniversário com velinhas", "Brigadeiro de panela",
            "Coxinha", "Pastel de feira", "Empada", "Esfiha", "Kibe", "Bolinha de queijo",
            "Pão de queijo", "Tapioca", "Açaí na tigela", "Vitamina de banana",
            "Suco de laranja espremido na hora", "Limonada azeda", "Café coado", "Chocolate quente",
            "Chimarrão", "Tereré", "Água de coco no coco", "Caldo de cana",
            "Feijoada completa", "Churrasco no espeto", "Picanha na brasa", "Farofa",
            "Vinagrete", "Maionese de batata", "Arroz soltinho", "Feijão tropeiro",
            "Strogonoff", "Lasanha", "Nhoque", "Risoto", "Paella", "Yakisoba",
            "Lámen comendo com hashi", "Temaki", "Guioza", "Rolinho primavera",
            "Taco mexicano", "Burrito", "Guacamole", "Nachos com queijo",
            "Croissant", "Baguete francesa", "Pretzel", "Waffle com mel", "Panqueca com maple",
            "Donuts rosquinha", "Cupcake", "Brownie", "Cheesecake", "Tiramisù",
            "Pudim de leite", "Mousse de maracujá", "Gelatina tremendo", "Manjar branco",
            "Quindim", "Beijinho", "Cajuzinho", "Olho de sogra", "Romeu e Julieta",
            "Banana split", "Milk-shake", "Açaí com granola", "Salada de frutas",
            "Melancia gigante", "Abacaxi com coroa", "Coco verde", "Manga madura",
            "Morango com chocolate", "Uva sem semente", "Limão espremendo no olho",
            "Pimenta ardendo na boca", "Alho espantando vampiro", "Cebola fazendo chorar",
            "Queijo suíço com buracos", "Ovo frito com gema mole", "Omelete virando na frigideira",
            "Bacon fritando", "Salsicha no cachorro-quente", "Milho cozido na espiga",
            "Pamonha", "Canjica", "Curau", "Bolo de fubá", "Bolo de cenoura com chocolate",
            "Rosca de polvilho", "Biscoito de polvilho", "Sequilho", "Broa de milho"
        ],
        filmes: [
            "Titanic", "Avatar", "Vingadores: Ultimato", "Pantera Negra", "Homem-Aranha no Aranhaverso",
            "Coco: A Vida é uma Festa", "Soul", "Up: Altas Aventuras", "Wall-E", "Procurando Nemo",
            "Toy Story", "Os Incríveis", "Ratatouille", "Shrek", "Kung Fu Panda",
            "Como Treinar o Seu Dragão", "Divertida Mente", "Barbie", "Oppenheimer", "Duna",
            "John Wick", "Mad Max: Estrada da Fúria", "Coringa", "Parasita", "Interestelar",
            "A Origem", "Matrix", "Forrest Gump", "Clube da Luta", "Pulp Fiction",
            "O Poderoso Chefão", "O Senhor dos Anéis", "Harry Potter", "Star Wars",
            "Jurassic Park", "Tubarão", "Indiana Jones", "Rocky", "Rambo",
            "Duro de Matar", "Missão Impossível", "Velozes e Furiosos", "Top Gun",
            "De Volta para o Futuro", "Os Caça-Fantasmas", "E.T. O Extraterrestre",
            "O Exterminador do Futuro", "Alien", "Blade Runner", "King Kong", "Godzilla",
            "Cidade de Deus", "Tropa de Elite", "Central do Brasil", "O Auto da Compadecida",
            "Minha Mãe é uma Peça", "Se Eu Fosse Você", "De Pernas pro Ar", "Até que a Sorte nos Separe",
            "A Viagem de Chihiro", "Meu Amigo Totoro", "Your Name", "Akira",
            "La La Land", "Whiplash", "O Grande Hotel Budapeste", "Ela", "Questão de Tempo",
            "500 Dias com Ela", "Simplesmente Amor", "Uma Linda Mulher", "Legalmente Loira",
            "Meninas Malvadas", "As Patricinhas de Beverly Hills", "Curtindo a Vida Adoidado",
            "De Repente 30", "O Diabo Veste Prada", "Mamma Mia!", "Grease", "Dirty Dancing",
            "Footloose", "Flashdance", "Os Embalos de Sábado à Noite", "Moulin Rouge",
            "Esqueceram de Mim", "Uma Noite no Museu", "Jumanji", "As Crônicas de Nárnia",
            "Piratas do Caribe", "Missão: Impossível", "007: James Bond", "Sherlock Holmes",
            "O Código Da Vinci", "Anjos e Demônios", "O Sexto Sentido", "Sinais",
            "Invocação do Mal", "It: A Coisa", "Pânico", "Halloween", "A Hora do Pesadelo",
            "Sexta-Feira 13", "O Massacre da Serra Elétrica", "Jogos Mortais", "Premonição",
            "Breaking Bad", "Game of Thrones", "Stranger Things", "The Office", "Friends",
            "Os Simpsons", "Rick and Morty", "La Casa de Papel", "Round 6", "The Last of Us",
            "Dark", "Wandinha", "Bridgerton", "The Witcher", "Loki", "WandaVision",
            "Chaves", "Chapolin Colorado", "Sítio do Picapau Amarelo", "Castelo Rá-Tim-Bum",
            "Cidade dos Homens", "Sob Pressão", "Arcanjo Renegado", "Bom Dia, Verônica"
        ],
        marvelDC: [
            { word: "Homem-Aranha balançando na teia", subtitle: "Marvel" },
            { word: "Hulk esmagando", subtitle: "Marvel" },
            { word: "Thor invocando o raio", subtitle: "Marvel" },
            { word: "Capitão América jogando o escudo", subtitle: "Marvel" },
            { word: "Homem de Ferro voando", subtitle: "Marvel" },
            { word: "Viúva Negra lutando", subtitle: "Marvel" },
            { word: "Gavião Arqueiro atirando flecha", subtitle: "Marvel" },
            { word: "Doutor Estranho abrindo portal", subtitle: "Marvel" },
            { word: "Pantera Negra correndo", subtitle: "Marvel" },
            { word: "Capitã Marvel brilhando", subtitle: "Marvel" },
            { word: "Homem-Formiga encolhendo", subtitle: "Marvel" },
            { word: "Vespa voando pequenininha", subtitle: "Marvel" },
            { word: "Feiticeira Escarlate mexendo as mãos", subtitle: "Marvel" },
            { word: "Visão atravessando parede", subtitle: "Marvel" },
            { word: "Falcão voando com asas", subtitle: "Marvel" },
            { word: "Soldado Invernal com braço de metal", subtitle: "Marvel" },
            { word: "Loki se multiplicando", subtitle: "Marvel" },
            { word: "Thanos estalando os dedos", subtitle: "Marvel" },
            { word: "Groot falando eu sou Groot", subtitle: "Guardiões da Galáxia" },
            { word: "Rocket com arma gigante", subtitle: "Guardiões da Galáxia" },
            { word: "Senhor das Estrelas dançando", subtitle: "Guardiões da Galáxia" },
            { word: "Gamora lutando de espada", subtitle: "Guardiões da Galáxia" },
            { word: "Drax parado invisível", subtitle: "Guardiões da Galáxia" },
            { word: "Mantis lendo emoções", subtitle: "Guardiões da Galáxia" },
            { word: "Wolverine mostrando as garras", subtitle: "X-Men" },
            { word: "Professor X lendo mentes", subtitle: "X-Men" },
            { word: "Magneto levantando metal", subtitle: "X-Men" },
            { word: "Tempestade invocando tempestade", subtitle: "X-Men" },
            { word: "Ciclope atirando laser dos olhos", subtitle: "X-Men" },
            { word: "Jean Grey movendo objetos", subtitle: "X-Men" },
            { word: "Mística se transformando", subtitle: "X-Men" },
            { word: "Noturno teleportando", subtitle: "X-Men" },
            { word: "Colossus virando metal", subtitle: "X-Men" },
            { word: "Deadpool quebrando a quarta parede", subtitle: "Marvel" },
            { word: "Venom mostrando a língua", subtitle: "Homem-Aranha" },
            { word: "Duende Verde no planador", subtitle: "Homem-Aranha" },
            { word: "Doutor Octopus com tentáculos", subtitle: "Homem-Aranha" },
            { word: "Miles Morales invisível", subtitle: "Homem-Aranha" },
            { word: "Batman saindo das sombras", subtitle: "DC" },
            { word: "Superman voando", subtitle: "DC" },
            { word: "Mulher-Maravilha com o laço da verdade", subtitle: "DC" },
            { word: "Flash correndo rápido", subtitle: "DC" },
            { word: "Aquaman falando com peixes", subtitle: "DC" },
            { word: "Lanterna Verde criando objetos", subtitle: "DC" },
            { word: "Coringa rindo", subtitle: "Batman" },
            { word: "Arlequina com taco de beisebol", subtitle: "DC" },
            { word: "Pinguim andando gingando", subtitle: "Batman" },
            { word: "Charada com bengala de interrogação", subtitle: "Batman" },
            { word: "Mulher-Gato roubando joia", subtitle: "Batman" },
            { word: "Bane quebrando as costas", subtitle: "Batman" },
            { word: "Espantalho com gás do medo", subtitle: "Batman" },
            { word: "Hera Venenosa controlando plantas", subtitle: "Batman" },
            { word: "Senhor Frio congelando tudo", subtitle: "Batman" },
            { word: "Robin fazendo acrobacia", subtitle: "Batman" },
            { word: "Lex Luthor tramando", subtitle: "Superman" },
            { word: "Shazam gritando Shazam", subtitle: "DC" },
            { word: "Adão Negro soltando raio", subtitle: "DC" },
            { word: "Ciborgue virando canhão", subtitle: "DC" },
            { word: "Ravena meditando", subtitle: "Jovens Titãs" },
            { word: "Mutano virando animais", subtitle: "Jovens Titãs" },
            { word: "Estelar soltando rajada", subtitle: "Jovens Titãs" },
            { word: "Constantine acendendo cigarro", subtitle: "DC" },
            { word: "Arqueiro Verde atirando flecha", subtitle: "DC" },
            { word: "Canário Negro gritando", subtitle: "DC" },
            { word: "Pacificador dançando", subtitle: "DC" },
            { word: "Tubarão-Rei comendo gente", subtitle: "Esquadrão Suicida" }
        ],
        disney: [
            { word: "Elsa congelando o lago", subtitle: "Frozen" },
            { word: "Olaf derretendo", subtitle: "Frozen" },
            { word: "Anna acordando descabelada", subtitle: "Frozen" },
            { word: "Simba rugindo na pedra", subtitle: "O Rei Leão" },
            { word: "Timão e Pumba dançando", subtitle: "O Rei Leão" },
            { word: "Rafiki levantando o Simba", subtitle: "O Rei Leão" },
            { word: "Ariel penteando cabelo com garfo", subtitle: "A Pequena Sereia" },
            { word: "Úrsula roubando a voz", subtitle: "A Pequena Sereia" },
            { word: "Bela lendo livro andando", subtitle: "A Bela e a Fera" },
            { word: "Fera aprendendo a comer de colher", subtitle: "A Bela e a Fera" },
            { word: "Lumière cantando", subtitle: "A Bela e a Fera" },
            { word: "Aladdin no tapete voador", subtitle: "Aladdin" },
            { word: "Gênio saindo da lâmpada", subtitle: "Aladdin" },
            { word: "Cinderela perdendo o sapatinho", subtitle: "Cinderela" },
            { word: "Fada Madrinha transformando abóbora", subtitle: "Cinderela" },
            { word: "Branca de Neve mordendo a maçã", subtitle: "Branca de Neve" },
            { word: "Dunga espirrando", subtitle: "Branca de Neve" },
            { word: "Aurora espetando o dedo", subtitle: "A Bela Adormecida" },
            { word: "Malévola virando dragão", subtitle: "A Bela Adormecida" },
            { word: "Peter Pan voando", subtitle: "Peter Pan" },
            { word: "Capitão Gancho fugindo do crocodilo", subtitle: "Peter Pan" },
            { word: "Sininho espalhando pó mágico", subtitle: "Peter Pan" },
            { word: "Alice caindo no buraco", subtitle: "Alice no País das Maravilhas" },
            { word: "Chapeleiro Maluco tomando chá", subtitle: "Alice no País das Maravilhas" },
            { word: "Gato de Cheshire sumindo", subtitle: "Alice no País das Maravilhas" },
            { word: "Cruella dirigindo loucamente", subtitle: "101 Dálmatas" },
            { word: "Mowgli dançando com Balu", subtitle: "Mogli" },
            { word: "Robin Hood atirando flecha", subtitle: "Robin Hood" },
            { word: "Quasímodo tocando sinos", subtitle: "O Corcunda de Notre Dame" },
            { word: "Hércules levantando pedra gigante", subtitle: "Hércules" },
            { word: "Hades pegando fogo de raiva", subtitle: "Hércules" },
            { word: "Mulan cortando o cabelo", subtitle: "Mulan" },
            { word: "Mushu acordando os ancestrais", subtitle: "Mulan" },
            { word: "Tarzan gritando na selva", subtitle: "Tarzan" },
            { word: "Kuzco virando lhama", subtitle: "A Nova Onda do Imperador" },
            { word: "Stitch destruindo tudo", subtitle: "Lilo & Stitch" },
            { word: "Lilo dançando hula", subtitle: "Lilo & Stitch" },
            { word: "Rapunzel jogando o cabelo", subtitle: "Enrolados" },
            { word: "Flynn fugindo dos guardas", subtitle: "Enrolados" },
            { word: "Tiana virando sapo", subtitle: "A Princesa e o Sapo" },
            { word: "Merida atirando flecha", subtitle: "Valente" },
            { word: "Ralph destruindo prédio", subtitle: "Detona Ralph" },
            { word: "Vanellope dirigindo kart de doce", subtitle: "Detona Ralph" },
            { word: "Baymax inflando", subtitle: "Operação Big Hero" },
            { word: "Judy Hopps multando carros", subtitle: "Zootopia" },
            { word: "Flash preguiça carimbando papel", subtitle: "Zootopia" },
            { word: "Moana navegando", subtitle: "Moana" },
            { word: "Maui virando tubarão", subtitle: "Moana" },
            { word: "Miguel tocando violão", subtitle: "Viva: A Vida é uma Festa" },
            { word: "Mirabel falando com a casita", subtitle: "Encanto" },
            { word: "Luisa levantando piano", subtitle: "Encanto" },
            { word: "Bruno escondido nas paredes", subtitle: "Encanto" },
            { word: "Woody puxando a cordinha", subtitle: "Toy Story" },
            { word: "Buzz voando ao infinito e além", subtitle: "Toy Story" },
            { word: "Nemo nadando com nadadeira menor", subtitle: "Procurando Nemo" },
            { word: "Dory esquecendo tudo", subtitle: "Procurando Nemo" },
            { word: "Mike Wazowski assustando", subtitle: "Monstros S.A." },
            { word: "Sulley rugindo", subtitle: "Monstros S.A." },
            { word: "Boo rindo", subtitle: "Monstros S.A." },
            { word: "Relâmpago McQueen correndo", subtitle: "Carros" },
            { word: "Mate de ré", subtitle: "Carros" },
            { word: "Remy controlando o cozinheiro pelo cabelo", subtitle: "Ratatouille" },
            { word: "Wall-E compactando lixo", subtitle: "Wall-E" },
            { word: "Carl voando com balões", subtitle: "Up: Altas Aventuras" },
            { word: "Dug falando esquilo", subtitle: "Up: Altas Aventuras" },
            { word: "Alegria comandando a mente", subtitle: "Divertida Mente" },
            { word: "Tristeza chorando", subtitle: "Divertida Mente" },
            { word: "Raiva pegando fogo", subtitle: "Divertida Mente" },
            { word: "Medo tremendo", subtitle: "Divertida Mente" },
            { word: "Nojinho fazendo cara de nojo", subtitle: "Divertida Mente" }
        ],
        teatro: [
            { word: "Elphaba voando na vassoura", subtitle: "Wicked" },
            { word: "Glinda chegando de bolha", subtitle: "Wicked" },
            { word: "Hamilton escrevendo sem parar", subtitle: "Hamilton" },
            { word: "Rei George cantando debochado", subtitle: "Hamilton" },
            { word: "Jean Valjean carregando Marius", subtitle: "Les Misérables" },
            { word: "Javert pulando da ponte", subtitle: "Les Misérables" },
            { word: "Fantasma no órgão", subtitle: "O Fantasma da Ópera" },
            { word: "Christine cantando agudo", subtitle: "O Fantasma da Ópera" },
            { word: "Simba sendo levantado", subtitle: "O Rei Leão" },
            { word: "Rafiki pintando a testa do Simba", subtitle: "O Rei Leão" },
            { word: "Evan Hansen com braço quebrado", subtitle: "Dear Evan Hansen" },
            { word: "Orfeu descendo ao inferno", subtitle: "Hadestown" },
            { word: "Hades no trono", subtitle: "Hadestown" },
            { word: "Satine no balanço", subtitle: "Moulin Rouge!" },
            { word: "Beetlejuice aparecendo", subtitle: "Beetlejuice" },
            { word: "Lydia de preto", subtitle: "Beetlejuice" },
            { word: "Usnavi na bodega", subtitle: "In the Heights" },
            { word: "Aladdin esfregando a lâmpada", subtitle: "Aladdin" },
            { word: "Gênio fazendo show", subtitle: "Aladdin" },
            { word: "Mary Poppins voando de guarda-chuva", subtitle: "Mary Poppins" },
            { word: "Bert dançando nas chaminés", subtitle: "Mary Poppins" },
            { word: "Annie cantando Amanhã", subtitle: "Annie" },
            { word: "Matilda movendo objetos com a mente", subtitle: "Matilda" },
            { word: "Miss Trunchbull girando criança", subtitle: "Matilda" },
            { word: "Willy Wonka apresentando a fábrica", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Charlie achando o bilhete dourado", subtitle: "Charlie e a Fábrica de Chocolate" },
            { word: "Dewey Finn tocando guitarra", subtitle: "A Escola de Rock" },
            { word: "Shrek no pântano", subtitle: "Shrek: O Musical" },
            { word: "Burro falante", subtitle: "Shrek: O Musical" },
            { word: "Elle Woods de rosa no tribunal", subtitle: "Legalmente Loira" },
            { word: "Dorothy seguindo a estrada de tijolos", subtitle: "O Mágico de Oz" },
            { word: "Espantalho sem cérebro", subtitle: "O Mágico de Oz" },
            { word: "Homem de Lata enferrujado", subtitle: "O Mágico de Oz" },
            { word: "Leão Covarde tremendo", subtitle: "O Mágico de Oz" },
            { word: "João Grilo enganando todo mundo", subtitle: "O Auto da Compadecida" },
            { word: "Chicó contando mentira", subtitle: "O Auto da Compadecida" },
            { word: "Sweeney Todd com navalha", subtitle: "Sweeney Todd" },
            { word: "Tevye dançando com garrafa na cabeça", subtitle: "Um Violinista no Telhado" },
            { word: "Maria e Tony se apaixonando", subtitle: "West Side Story" },
            { word: "Danny e Sandy dançando", subtitle: "Grease" },
            { word: "Roxie Hart no tribunal", subtitle: "Chicago" },
            { word: "Tracy Turnblad dançando na TV", subtitle: "Hairspray" },
            { word: "Donna cantando Dancing Queen", subtitle: "Mamma Mia!" },
            { word: "Sophie lendo o diário da mãe", subtitle: "Mamma Mia!" },
            { word: "Tony Manero dançando disco", subtitle: "Os Embalos de Sábado à Noite" },
            { word: "P.T. Barnum apresentando o circo", subtitle: "O Rei do Show" },
            { word: "Mulher barbada cantando", subtitle: "O Rei do Show" },
            { word: "Frank Farmer protegendo a cantora", subtitle: "O Guarda-Costas" },
            { word: "Veronica com os Heathers", subtitle: "Heathers" },
            { word: "Jeremy com o SQUIP na cabeça", subtitle: "Be More Chill" },
            { word: "Max Bialystock vendendo cotas", subtitle: "Os Produtores" },
            { word: "Frederick Frankenstein criando monstro", subtitle: "O Jovem Frankenstein" },
            { word: "Igor com corcunda mudando de lado", subtitle: "O Jovem Frankenstein" }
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