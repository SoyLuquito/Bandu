// Rally - Lobby de Party Games
// Versão 4.0

import { refreshIcons } from './shared/ui.js';
import { initApoio } from './shared/apoio.js';
import { registerServiceWorker } from './shared/pwa.js';
import { loadFirebase } from './shared/firebase.js';

initApoio();
registerServiceWorker();

// ============================================================
// INICIALIZAÇÃO
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();

    // ============================================================
    // ★ VERSÃO DO SITE — atualize esta string a cada deploy ★
    // ============================================================
    const SITE_VERSION = 'v1.0.0';

    // ============================================================
    // ★ DEVLOG — últimas atualizações (mais recente no topo) ★
    // ============================================================
    const DEVLOG = [
        {
            version: 'v1.0.0',
            date: '31/12/2026',
            items: [
                '🎉 Rally 1.0! Dez jogos jogáveis, sete com modo Online — e nenhum "em breve".',
                'Rally mais rápido: código compartilhado entre os jogos, carregamento mais leve e modo online só baixa o necessário ao entrar.',
                'Agora dá para instalar o Rally na tela inicial e jogar os modos locais sem internet.',
                'Os nomes dos jogadores ficam salvos para a próxima partida, sem redigitar todo mundo.',
                'Impostor, Quem é meu par? e Mímica: personagem agora mostra a obra como tag embaixo do nome (ex.: Simba / O Rei Leão).',
                'Futebol com dicas por país: jogador inglês, time espanhol e assim por diante, em vez de só "europeu" ou "sul-americano".',
                'Acerte o Tempo agora tem modo Online, com sala e código, igual aos outros jogos.',
                'Sintonia com cara nova: o espectro virou um semicírculo com leque de pontos e ponteiro, igual ao jogo de tabuleiro.',
                'Cores com Dicas chegou: tabuleiro de 480 cores, dica de uma palavra e depois de duas, no modo Juntos.',
                'Stop Online: sala estilo Stopots, com temas editáveis, avaliação das respostas por maioria e ranking com pódio.',
                'Fundo de ondas novo, contínuo e animado em todas as telas, e o site se atualiza sozinho quando sai versão nova.'
            ]
        },
        {
            version: 'v0.4.0',
            date: '30/11/2026',
            items: [
                'Mímica: novos temas "Disney" e "Teatro Musical". Novo modo "Quem acertou, faz a mímica". Agora com 3 opções de palavra na hora de fazer a mímica e opção de tempo ilimitado.',
                'Impostor: novos temas "Disney" e "Teatro Musical". No modo "Sem dica", o impostor agora recebe apenas o tema do jogo (Objetos, Profissões, Marvel & DC, etc.).',
                'Quem é meu par?: novos temas "Disney" e "Teatro Musical". Novo modo "Infiltrado". No modo "Sem dica", o impostor agora recebe apenas o tema do jogo. Modo Online ativo.',
                'Atualizações gerais em todos os jogos para qualidade de vida.'
            ]
        },
        {
            version: 'v0.3.0',
            date: '18/11/2026',
            items: [
                'Impostor: novo modo "Infiltrado" e modo Online disponível.',
                'Mímica: novo tema "Marvel & DC".',
                'Acerte o Tempo: novo modo "Impostor".',
                'Codinomes: novos modos "Dupla" e "Trio" para 2 ou 3 jogadores, e modo Online disponível.',
                'Filtro de dispositivos virou filtro de modo: Juntos e Online.'
            ]
        },
        {
            version: 'v0.2.8',
            date: '11/11/2026',
            items: [
                'Adicionado o jogo "Stop" com sorteador de letras — em breve a opção de jogar no próprio celular.',
                'Adição do novo tema "Marvel & DC" para os jogos "Impostor" e "Quem é meu par?", além de atualizar e corrigir alguns temas e dicas já existentes.'
            ]
        },
        {
            version: 'v0.2.7',
            date: '22/10/2026',
            items: [
                'Novo botão "Enviar Feedback" no rodapé: reportar bug, enviar sugestão ou dar feedback direto pelo site.',
                'Corrigido o número mínimo de jogadores do "Eu Nunca" para 2.'
            ]
        },
        {
            version: 'v0.2.6.6.1',
            date: '21/10/2026',
            items: [
                'Corrigido o filtro de jogadores: 1+ agora não mostra nenhum jogo.',
                'Ajustado o playersMin dos jogos para 2 (nenhum funciona sozinho).'
            ]
        },
        {
            version: 'v0.2.6.6',
            date: '21/10/2026',
            items: [
                'Adicionado o Devlog acessível pelo botão no rodapé.',
                'Versão do site agora aparece no rodapé.',
                'Filtro de jogadores virou slider de 1 a 10.'
            ]
        },
        {
            version: 'v0.2.6.5.1',
            date: '21/10/2026',
            items: [
                'Adicionado o jogo "Acerte o Tempo".',
                'Tela de "Em breve" ao clicar em "Cores com Dicas".'
            ]
        }
    ];

    const footerVersionEl = document.getElementById('footerVersion');
    if (footerVersionEl) footerVersionEl.textContent = SITE_VERSION;

    const gamesGrid = document.getElementById('gamesGrid');
    const logo = document.getElementById('logo');
    const searchInput = document.getElementById('searchInput');
    const filterButton = document.getElementById('filterButton');
    const filterPanel = document.getElementById('filterPanel');
    const overlay = document.getElementById('cardOverlay');
    const modal = document.getElementById('cardModal');
    const modalContent = document.getElementById('modalContent');
    const modalClose = document.getElementById('modalClose');
    const noResults = document.getElementById('noResults');

    const comingSoonModal = document.getElementById('comingSoonModal');
    const comingSoonCloseBtn = document.getElementById('comingSoonCloseBtn');

    const devlogModal = document.getElementById('devlogModal');
    const devlogList = document.getElementById('devlogList');
    const openDevlogBtn = document.getElementById('openDevlogBtn');
    const devlogCloseBtn = document.getElementById('devlogCloseBtn');
    const devlogCloseBtnBottom = document.getElementById('devlogCloseBtnBottom');

    // Feedback
    const feedbackModal = document.getElementById('feedbackModal');
    const openFeedbackBtn = document.getElementById('openFeedbackBtn');
    const feedbackCloseBtn = document.getElementById('feedbackCloseBtn');
    const feedbackCancelBtn = document.getElementById('feedbackCancelBtn');
    const feedbackForm = document.getElementById('feedbackForm');
    const feedbackName = document.getElementById('feedbackName');
    const feedbackEmail = document.getElementById('feedbackEmail');
    const feedbackMessage = document.getElementById('feedbackMessage');
    const feedbackCharCount = document.getElementById('feedbackCharCount');
    const feedbackStatus = document.getElementById('feedbackStatus');
    const feedbackSubmitBtn = document.getElementById('feedbackSubmitBtn');
    const feedbackTypeGroup = document.getElementById('feedbackTypeGroup');
    let selectedFeedbackType = 'bug';

    const playersSlider = document.getElementById('playersSlider');
    const playersTicks = document.getElementById('playersTicks');
    const playersLabel = document.getElementById('playersLabel');

    // ============================================================
    // Slider de jogadores
    // ============================================================
    if (playersTicks) {
        playersTicks.innerHTML = '';
        for (let i = 1; i <= 10; i++) {
            const span = document.createElement('span');
            span.textContent = i;
            span.dataset.value = String(i);
            playersTicks.appendChild(span);
        }
    }

    function updatePlayersSliderUI(value) {
        const min = parseInt(playersSlider.min, 10);
        const max = parseInt(playersSlider.max, 10);
        const percent = ((value - min) / (max - min)) * 100;
        playersSlider.style.backgroundSize = `${percent}% 100%`;

        if (value === 1) {
            playersLabel.textContent = '1+ jogador';
        } else {
            playersLabel.textContent = `${value}+ jogadores`;
        }

        if (playersTicks) {
            playersTicks.querySelectorAll('span').forEach(span => {
                const v = parseInt(span.dataset.value, 10);
                span.classList.toggle('active', v <= value);
            });
        }
    }


    // ===== Gradientes contínuos: roda cromática de 16 cores =====
    const HUE_ANCHORS = [
        { h: 24,  s: 90, l: 72 },
        { h: 350, s: 88, l: 70 },
        { h: 330, s: 85, l: 70 },
        { h: 290, s: 78, l: 72 },
        { h: 260, s: 82, l: 74 },
        { h: 220, s: 85, l: 74 },
        { h: 190, s: 78, l: 70 },
        { h: 150, s: 65, l: 68 },
        { h: 95,  s: 70, l: 70 },
        { h: 55,  s: 92, l: 72 },
        { h: 38,  s: 92, l: 72 },
        { h: 18,  s: 90, l: 72 },
        { h: 5,   s: 88, l: 72 },
        { h: 348, s: 88, l: 72 },
        { h: 340, s: 86, l: 70 },
        { h: 335, s: 84, l: 72 }
    ];

    const CARD_GRADIENTS = HUE_ANCHORS.map((c, i) => {
        const next = HUE_ANCHORS[(i + 1) % HUE_ANCHORS.length];
        const c1 = `hsl(${c.h}, ${c.s}%, ${c.l}%)`;
        const c2 = `hsl(${next.h}, ${next.s}%, ${Math.max(next.l - 8, 40)}%)`;
        return `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`;
    });


    // ===== Banco de dados dos jogos (fonte única: grade, busca, filtro e modal) =====
    const GAMES = [
        {
            "url": "/jogos/stop/stop.html",
            "search": "stop",
            "playersMin": 2,
            "modes": "shared each",
            "updated": true,
            "title": "Stop",
            "icon": "hand",
            "bg": "linear-gradient(135deg, #7BE495 0%, #6EC6FF 100%)",
            "players": "2+ jogadores",
            "device": "Juntos ou Online",
            "description": "Uma letra é sorteada e todos preenchem as categorias começando com ela. O primeiro a gritar STOP! encerra a rodada. Jogue no papel ou online, cada um no seu celular, com avaliação das respostas e pontuação.",
            "updates": [
                'Novo modo Online: jogo no estilo Stopots.'
            ]
        },
        {
            "url": "/jogos/acerteotempo/acerteotempo.html",
            "search": "acerte o tempo acerteotempo tempo",
            "playersMin": 2,
            "modes": "shared each",
            "updated": true,
            "title": "Acerte o Tempo",
            "icon": "timer",
            "bg": "linear-gradient(135deg, #FFC078 0%, #FF8FA3 100%)",
            "players": "2+ jogadores",
            "device": "Juntos ou Online",
            "description": "Um tempo entre 0 e 10 segundos é sorteado secretamente. Aperte o botão para iniciar e tente parar no momento certo, confiando apenas na sua intuição!",
            "updates": [
                "Agora com modo Online: crie uma sala, mande o código e jogue cada um no seu celular, no Rei da Festa e no Impostor."
            ]
        },
        {
            "url": "/jogos/corescomdicas/corescomdicas.html",
            "search": "cores com dicas",
            "playersMin": 3,
            "modes": "shared",
            "badge": "new",
            "title": "Cores com Dicas",
            "icon": "palette",
            "bg": "linear-gradient(135deg, #FF8FA3 0%, #FFC078 100%)",
            "players": "3 a 10 jogadores",
            "device": "Juntos",
            "description": "Dê dicas com palavras para que os outros jogadores acertem a cor correta no tabuleiro. Quanto mais próximo, mais pontos!",
            "updates": [
                "Novo jogo! Dica de uma palavra, depois de duas, e todo mundo marca no tabuleiro de 480 cores."
            ]
        },
        {
            "url": "/jogos/impostor/impostor.html",
            "search": "impostor",
            "playersMin": 3,
            "modes": "shared each",
            "title": "Impostor",
            "icon": "user-x",
            "bg": "linear-gradient(135deg, #7BE495 0%, #6EC6FF 100%)",
            "players": "3 a 10 jogadores",
            "device": "Juntos ou Online",
            "description": "Todos recebem a mesma palavra, exceto o impostor. Descubra quem é o impostor antes que ele te engane!",
            "updates": [
                "Novos temas \"Disney\" e \"Teatro Musical\".",
                "No modo \"Sem dica\", o impostor agora recebe apenas o tema do jogo: Objetos, Profissões, Marvel & DC, etc.",
                "Personagens com a obra junto e futebol com dicas por país."
            ]
        },
        {
            "url": "/jogos/mimica/mimica.html",
            "search": "mímica mimica",
            "playersMin": 2,
            "modes": "shared",
            "title": "Mímica",
            "icon": "sparkles",
            "bg": "linear-gradient(135deg, #FFE066 0%, #FF9A8B 100%)",
            "players": "2+ jogadores",
            "device": "Juntos",
            "description": "Faça mímica para que sua equipe adivinhe a palavra ou frase. Sem falar, sem sons, só gestos!",
            "updates": [
                "Novos temas \"Disney\" e \"Teatro Musical\".",
                "Novo modo \"Quem acertou, faz a mímica\".",
                "Agora com 3 opções de palavra na hora de fazer a mímica.",
                "Nova opção de tempo ilimitado.",
                "Personagens Marvel & DC agora mostram a obra, igual Disney e Teatro Musical."
            ]
        },
        {
            "url": "/jogos/eununca/eununca.html",
            "search": "eu nunca",
            "playersMin": 2,
            "modes": "shared",
            "title": "Eu Nunca",
            "icon": "message-circle",
            "bg": "linear-gradient(135deg, #C77DFF 0%, #FF7EB9 100%)",
            "players": "2+ jogadores",
            "device": "Juntos",
            "description": "O jogo clássico de revelações! Diga algo que nunca fez e descubra quem já fez. Prepare-se para rir!"
        },
        {
            "url": "/jogos/codinomes/codinomes.html",
            "search": "codinomes",
            "playersMin": 2,
            "modes": "shared each",
            "title": "Codinomes",
            "icon": "search",
            "bg": "linear-gradient(135deg, #4DD0C8 0%, #7B9EFF 100%)",
            "players": "2 a 10 jogadores",
            "device": "Juntos ou Online",
            "description": "Dê pistas para sua equipe encontrar as palavras secretas no tabuleiro, mas cuidado para não ajudar o time adversário!"
        },
        {
            "url": "/jogos/cidadedorme/cidadedorme.html",
            "search": "cidade dorme",
            "playersMin": 6,
            "modes": "shared each",
            "title": "Cidade Dorme",
            "icon": "moon",
            "bg": "linear-gradient(135deg, #6A8EEA 0%, #4DD0C8 100%)",
            "players": "6 a 10 jogadores",
            "device": "Juntos ou Online",
            "description": "A cidade dorme, mas o assassino está acordado! Descubra quem está matando os cidadãos antes que seja tarde."
        },
        {
            "url": "/jogos/sintonia/sintonia.html",
            "search": "sintonia",
            "playersMin": 2,
            "modes": "shared each",
            "updated": true,
            "title": "Sintonia",
            "icon": "activity",
            "bg": "linear-gradient(135deg, #FFB067 0%, #A8E063 100%)",
            "players": "2 a 8 jogadores",
            "device": "Juntos ou Online",
            "description": "Dê uma dica para que sua equipe posicione o ponteiro no espectro entre dois opostos. Comunicação é tudo!",
            "updates": [
                "Novo mostrador semicircular estilo Wavelength, com o leque de pontos colorido."
            ]
        },
        {
            "url": "/jogos/meupar/meupar.html",
            "search": "quem é meu par meupar par",
            "playersMin": 5,
            "modes": "shared each",
            "title": "Quem é meu par?",
            "icon": "users",
            "bg": "linear-gradient(135deg, #B197FC 0%, #FF9A8B 100%)",
            "players": "5 a 14 jogadores",
            "device": "Juntos ou Online",
            "description": "Cada jogador recebe uma palavra secreta, compartilhada com sua dupla. O impostor não sabe a palavra e precisa blefar! Dê dicas, descubra sua dupla e desmascare o impostor. Cuidado: pode haver mais de um!",
            "updates": [
                "Novos temas \"Disney\" e \"Teatro Musical\".",
                "Novo modo \"Infiltrado\".",
                "No modo \"Sem dica\", o impostor agora recebe apenas o tema do jogo.",
                "Modo Online ativo.",
                "Personagens com a obra junto e futebol com dicas por país."
            ]
        }
    ];

    // ===== Grade de jogos gerada a partir de GAMES =====
    GAMES.forEach((game, i) => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.dataset.game = game.url;
        card.dataset.title = game.search;
        card.dataset.playersMin = String(game.playersMin);
        card.dataset.device = game.modes;
        card.dataset.emoji = game.icon;
        card.dataset.bg = CARD_GRADIENTS[i % CARD_GRADIENTS.length];
        card.innerHTML = `
            ${game.badge === 'new' ? '<span class="card-badge-new">Novo</span>' : game.updated ? '<span class="card-badge-updated">Atualizado</span>' : ''}
            <div class="card-image" style="background: ${card.dataset.bg};">
                <i data-lucide="${game.icon}" class="card-icon"></i>
            </div>
            <h2 class="card-title">${game.title}</h2>
        `;
        card.addEventListener('click', () => openModal(game, card));
        gamesGrid.appendChild(card);
    });
    const cards = gamesGrid.querySelectorAll('.game-card');
    refreshIcons();

    // ===== Estado dos filtros =====
    const filters = {
        players: 10,
        device: 'any'
    };

    if (playersSlider) {
        playersSlider.value = '10';
        updatePlayersSliderUI(10);
        filters.players = 10;

        playersSlider.addEventListener('input', () => {
            const v = parseInt(playersSlider.value, 10);
            updatePlayersSliderUI(v);
            filters.players = v;
            applyFilters();
        });
    }

    // ===== Animação de ondinha do logo =====
    const logoLetters = logo.querySelectorAll('[data-letter]');

    logoLetters.forEach(letter => {
        letter.addEventListener('click', (e) => {
            e.stopPropagation();
            letter.classList.toggle('lifted');
        });
    });

    function triggerWave() {
        logoLetters.forEach(letter => letter.classList.remove('lifted'));

        logo.classList.add('waving');
        setTimeout(() => {
            logo.classList.remove('waving');
        }, 1800);
    }

    setTimeout(() => {
        triggerWave();
        setInterval(triggerWave, 8000);
    }, 3000);

    // ===== Modal de jogo =====
    function openModal(info, card) {
        const gameUrl = info.url;

        if (info.comingSoon) {
            if (comingSoonModal) comingSoonModal.classList.remove('hidden');
            refreshIcons();
            return;
        }

        const bg = card.dataset.bg || info.bg;

        // Se o device tem "Juntos ou Online", separa em 2 badges
        const deviceParts = (info.device || '').split(' ou ').map(s => s.trim()).filter(Boolean);
        const deviceBadgesHtml = deviceParts
            .map(d => `<span class="detail-badge">
                <i data-lucide="smartphone" class="detail-icon"></i>${d}
            </span>`)
            .join('');

        const updatesHtml = info.updates && info.updates.length
            ? `
                <div class="card-updates">
                    <div class="card-updates-title">
                        <i data-lucide="sparkles"></i>
                        <span>O que mudou</span>
                    </div>
                    <ul class="card-updates-list">
                        ${info.updates.map(u => `<li>${u}</li>`).join('')}
                    </ul>
                </div>
            `
            : '';

        modalContent.innerHTML = `
            <div class="card-image" style="background: ${bg};">
                <i data-lucide="${info.icon}" class="card-icon"></i>
            </div>
            <h2 class="card-title">${info.title}</h2>
            <div class="modal-details">
                <button class="play-button" id="modalPlayButton">Jogar</button>

                <hr class="details-divider">

                <div class="details-badges">
                    <span class="detail-badge">
                        <i data-lucide="users" class="detail-icon"></i>${info.players}
                    </span>
                    ${deviceBadgesHtml}
                </div>

                <hr class="details-divider">

                <p class="card-description">${info.description}</p>
                ${updatesHtml}
            </div>
        `;

        refreshIcons();

        document.getElementById('modalPlayButton').addEventListener('click', () => {
            window.location.href = gameUrl;
        });

        overlay.classList.add('open');
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        overlay.classList.remove('open');
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);

    if (comingSoonCloseBtn) {
        comingSoonCloseBtn.addEventListener('click', () => {
            comingSoonModal.classList.add('hidden');
        });
    }

    if (comingSoonModal) {
        comingSoonModal.addEventListener('click', (e) => {
            if (e.target === comingSoonModal) comingSoonModal.classList.add('hidden');
        });
    }

    // ============================================================
    // Devlog
    // ============================================================
    function renderDevlog() {
        if (!devlogList) return;
        devlogList.innerHTML = '';
        const latest = DEVLOG.slice(0, 6);

        latest.forEach(entry => {
            const item = document.createElement('div');
            item.className = 'devlog-entry';

            const itemsHtml = entry.items.map(text => `<li>${text}</li>`).join('');

            item.innerHTML = `
                <div class="devlog-entry-header">
                    <span class="devlog-entry-version">${entry.version}</span>
                    <span class="devlog-entry-date">${entry.date}</span>
                </div>
                <ul class="devlog-entry-items">${itemsHtml}</ul>
            `;

            devlogList.appendChild(item);
        });
    }

    function openDevlog() {
        renderDevlog();
        if (devlogModal) {
            devlogModal.classList.remove('hidden');
            refreshIcons();
        }
    }

    function closeDevlog() {
        if (devlogModal) devlogModal.classList.add('hidden');
    }

    if (openDevlogBtn) openDevlogBtn.addEventListener('click', openDevlog);
    if (devlogCloseBtn) devlogCloseBtn.addEventListener('click', closeDevlog);
    if (devlogCloseBtnBottom) devlogCloseBtnBottom.addEventListener('click', closeDevlog);

    if (devlogModal) {
        devlogModal.addEventListener('click', (e) => {
            if (e.target === devlogModal) closeDevlog();
        });
    }

    // ============================================================
    // Feedback
    // ============================================================
    function resetFeedbackForm() {
        if (feedbackForm) feedbackForm.reset();
        selectedFeedbackType = 'bug';
        if (feedbackTypeGroup) {
            feedbackTypeGroup.querySelectorAll('.feedback-type-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.type === 'bug');
            });
        }
        if (feedbackCharCount) feedbackCharCount.textContent = '0 / 1000';
        if (feedbackStatus) {
            feedbackStatus.textContent = '';
            feedbackStatus.classList.remove('show', 'success', 'error');
        }
        if (feedbackSubmitBtn) {
            feedbackSubmitBtn.disabled = false;
            feedbackSubmitBtn.innerHTML = '<i data-lucide="send"></i> Enviar';
            refreshIcons();
        }
    }

    function openFeedback() {
        resetFeedbackForm();
        if (feedbackModal) {
            feedbackModal.classList.remove('hidden');
            refreshIcons();
            setTimeout(() => feedbackMessage && feedbackMessage.focus(), 150);
        }
    }

    function closeFeedback() {
        if (feedbackModal) feedbackModal.classList.add('hidden');
    }

    if (openFeedbackBtn) openFeedbackBtn.addEventListener('click', openFeedback);
    if (feedbackCloseBtn) feedbackCloseBtn.addEventListener('click', closeFeedback);
    if (feedbackCancelBtn) feedbackCancelBtn.addEventListener('click', closeFeedback);

    if (feedbackModal) {
        feedbackModal.addEventListener('click', (e) => {
            if (e.target === feedbackModal) closeFeedback();
        });
    }

    if (feedbackTypeGroup) {
        feedbackTypeGroup.querySelectorAll('.feedback-type-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedFeedbackType = btn.dataset.type;
                feedbackTypeGroup.querySelectorAll('.feedback-type-btn').forEach(b => {
                    b.classList.toggle('active', b === btn);
                });
            });
        });
    }

    if (feedbackMessage && feedbackCharCount) {
        feedbackMessage.addEventListener('input', () => {
            const len = feedbackMessage.value.length;
            feedbackCharCount.textContent = `${len} / 1000`;
        });
    }

    async function submitFeedback() {
        const message = feedbackMessage ? feedbackMessage.value.trim() : '';
        const name = feedbackName ? feedbackName.value.trim() : '';
        const email = feedbackEmail ? feedbackEmail.value.trim() : '';

        if (!message) {
            feedbackStatus.textContent = 'Escreva uma mensagem antes de enviar.';
            feedbackStatus.classList.add('show', 'error');
            feedbackStatus.classList.remove('success');
            return;
        }

        feedbackSubmitBtn.disabled = true;
        feedbackSubmitBtn.innerHTML = 'Enviando...';
        feedbackStatus.classList.remove('show', 'error', 'success');
        feedbackStatus.textContent = '';

        try {
            const { db, firestore } = await loadFirebase();
            await firestore.addDoc(firestore.collection(db, 'feedback'), {
                tipo: selectedFeedbackType,
                nome: name || null,
                email: email || null,
                mensagem: message,
                versao: SITE_VERSION,
                userAgent: navigator.userAgent,
                url: window.location.href,
                criadoEm: firestore.serverTimestamp()
            });

            feedbackStatus.textContent = '✓ Enviado! Obrigado pelo feedback.';
            feedbackStatus.classList.add('show', 'success');
            feedbackStatus.classList.remove('error');

            feedbackSubmitBtn.innerHTML = 'Enviado!';

            setTimeout(() => {
                closeFeedback();
                resetFeedbackForm();
            }, 1800);

        } catch (err) {
            console.error('[Feedback] Erro ao enviar:', err);
            feedbackStatus.textContent = 'Erro ao enviar. Tente novamente.';
            feedbackStatus.classList.add('show', 'error');
            feedbackStatus.classList.remove('success');
            feedbackSubmitBtn.disabled = false;
            feedbackSubmitBtn.innerHTML = '<i data-lucide="send"></i> Enviar';
            refreshIcons();
        }
    }

    if (feedbackForm) {
        feedbackForm.addEventListener('submit', (e) => {
            e.preventDefault();
            submitFeedback();
        });
    }

    // ===== Painel de filtros =====
    filterButton.addEventListener('click', () => {
        filterPanel.classList.toggle('open');
        filterButton.classList.toggle('active');
    });

    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const group = chip.closest('.filter-options');
            const filterType = group.dataset.filter;

            group.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            filters[filterType] = chip.dataset.value;
            applyFilters();
        });
    });

    searchInput.addEventListener('input', applyFilters);

    function applyFilters() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach(card => {
            const title = card.dataset.title || '';
            const playersMin = parseInt(card.dataset.playersMin || '0', 10);
            const devices = (card.dataset.device || '').split(' ');

            const matchesSearch = searchTerm === '' || title.includes(searchTerm);
            const matchesPlayers = playersMin <= filters.players;

            let matchesDevice = true;
            if (filters.device !== 'any') {
                matchesDevice = devices.includes(filters.device);
            }

            if (matchesSearch && matchesPlayers && matchesDevice) {
                card.classList.remove('hidden');
                visibleCount++;
            } else {
                card.classList.add('hidden');
            }
        });

        noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }


    // ===== Fecha modais com Esc =====
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
            closeDevlog();
            closeFeedback();
            if (comingSoonModal) comingSoonModal.classList.add('hidden');
        }
    });

    console.log(`🎉 Rally carregado com sucesso! Versão: ${SITE_VERSION}`);
});