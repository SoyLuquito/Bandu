// Rally - Stop (Party Game)

import { escapeHtml, refreshIcons, shuffle, createScreenSwitcher, generateRoomCode, savedMyName, rememberMyName, showAlert, showConfirm } from '../../shared/ui.js';
import { loadFirebase, signInAnon } from '../../shared/firebase.js';
import { initApoio } from '../../shared/apoio.js';
import { registerServiceWorker } from '../../shared/pwa.js';

initApoio();
registerServiceWorker();

document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();

    // ============================================================
    // ALFABETO BASE
    // ============================================================
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const HARD_LETTERS = ['H', 'K', 'Q', 'U', 'W', 'X', 'Y', 'Z'];
    const defaultActiveLetters = () => new Set(ALPHABET.filter(l => !HARD_LETTERS.includes(l)));

    // ============================================================
    // ESTADO
    // ============================================================
    const state = {
        // Letras ativas (que PODEM ser sorteadas)
        // Set com as que estão ativas; ao remover, sai do Set
        activeLetters: defaultActiveLetters(),

        // Letra sorteada na rodada atual
        currentLetter: null,

        // Número da rodada (para exibir)
        roundNumber: 1,

        // Controle da animação de sorteio
        isDrawing: false,
        drawTimeoutId: null
    };

    // ============================================================
    // DOM
    // ============================================================
    const screens = {
        home: document.getElementById('homeScreen'),
        config: document.getElementById('configScreen'),
        draw: document.getElementById('drawScreen'),
        gameOver: document.getElementById('gameOverScreen'),
        onlineMenu: document.getElementById('onlineMenuScreen'),
        lobby: document.getElementById('lobbyScreen'),
        play: document.getElementById('playScreen'),
        drawOnline: document.getElementById('drawOnlineScreen'),
        stop: document.getElementById('stopScreen'),
        eval: document.getElementById('evalScreen'),
        roundResult: document.getElementById('roundResultScreen'),
        final: document.getElementById('finalScreen')
    };

    const lettersGrid = document.getElementById('lettersGrid');
    const activeLettersCount = document.getElementById('activeLettersCount');
    const toggleAllBtn = document.getElementById('toggleAllBtn');

    const letterDrawing = document.getElementById('letterDrawing');
    const letterDisplay = document.getElementById('letterDisplay');
    const roundBadge = document.getElementById('roundBadge');

    const drawActions = document.getElementById('drawActions');
    const stopRoundBtn = document.getElementById('stopRoundBtn');


    const exitModal = document.getElementById('exitModal');

    // ============================================================
    // NAVEGAÇÃO
    // ============================================================
    const showScreen = createScreenSwitcher(screens, { scroll: true });

    // ============================================================
    // HOME
    // ============================================================
    document.getElementById('modePaperBtn').addEventListener('click', () => {
        renderConfig();
        showScreen('config');
    });

    document.getElementById('modePhoneBtn').addEventListener('click', () => {
        showScreen('onlineMenu');
    });


    // ============================================================
    // CONFIG — GRADE DE LETRAS
    // ============================================================
    function renderConfig() {
        lettersGrid.innerHTML = '';

        ALPHABET.forEach(letter => {
            const tile = document.createElement('button');
            tile.type = 'button';
            tile.className = 'letter-tile';
            tile.dataset.letter = letter;
            tile.textContent = letter;

            // Letra está ATIVA quando está no Set
            const isActive = state.activeLetters.has(letter);
            if (!isActive) tile.classList.add('disabled');

            tile.addEventListener('click', () => {
                if (state.activeLetters.has(letter)) {
                    state.activeLetters.delete(letter);
                } else {
                    state.activeLetters.add(letter);
                }
                renderConfig();
            });

            lettersGrid.appendChild(tile);
        });

        updateConfigUI();
    }

    function updateConfigUI() {
        const count = state.activeLetters.size;
        activeLettersCount.textContent = count;

        // Botão de atalho alterna entre "Desmarcar todas" e "Marcar todas"
        if (count === 0) {
            toggleAllBtn.textContent = 'Marcar todas';
        } else if (count === ALPHABET.length) {
            toggleAllBtn.textContent = 'Desmarcar todas';
        } else {
            toggleAllBtn.textContent = 'Marcar todas';
        }

        // Desabilita o botão "Jogar" se nenhuma letra está ativa
        const startBtn = document.getElementById('startGameBtn');
        startBtn.disabled = count === 0;

        refreshIcons();
    }

    toggleAllBtn.addEventListener('click', () => {
        if (state.activeLetters.size === ALPHABET.length) {
            // Está tudo marcado → desmarca tudo
            state.activeLetters.clear();
        } else {
            // Qualquer outra situação → marca tudo
            state.activeLetters = defaultActiveLetters();
        }
        renderConfig();
    });

    // ============================================================
    // INICIAR JOGO
    // ============================================================
    document.getElementById('startGameBtn').addEventListener('click', () => {
        if (state.activeLetters.size === 0) {
            showAlert('Ative pelo menos uma letra para jogar!');
            return;
        }
        state.roundNumber = 1;
        startDrawRound();
    });

    // ============================================================
    // SORTEIO
    // ============================================================
    function startDrawRound() {
        showScreen('draw');

        // Atualiza o badge da rodada
        roundBadge.textContent = `Rodada ${state.roundNumber}`;

        // Esconde botões de finalização e mostra o botão de STOP
        drawActions.classList.add('hidden');
        stopRoundBtn.classList.add('hidden');

        // Prepara animação
        state.isDrawing = true;
        letterDrawing.classList.remove('picked');
        letterDrawing.classList.add('rolling');
        letterDrawing.textContent = '?';

        // Se não houver letras ativas → vai para game over
        if (state.activeLetters.size === 0) {
            goToGameOver();
            return;
        }

        const activeArr = Array.from(state.activeLetters);

        // Sorteia a letra final ANTES da animação (para saber onde parar)
        const finalLetter = activeArr[Math.floor(Math.random() * activeArr.length)];

        // Animação de rolagem
        const totalDuration = 2200;
        const startTime = Date.now();
        let lastChange = 0;

        function roll() {
            if (!state.isDrawing) return;

            const elapsed = Date.now() - startTime;

            if (elapsed >= totalDuration) {
                // Terminou → mostra letra sorteada
                state.isDrawing = false;
                state.currentLetter = finalLetter;

                letterDrawing.classList.remove('rolling');
                letterDrawing.classList.add('picked');
                letterDrawing.textContent = finalLetter;

                // Mostra o botão STOP para encerrar a rodada
                stopRoundBtn.classList.remove('hidden');

                if (window.confetti) {
                    confetti({
                        particleCount: 80,
                        spread: 70,
                        origin: { y: 0.6 },
                        colors: ['#FF6B8A', '#FFA94D', '#FFD43B', '#51CF66', '#4DABF7', '#B197FC']
                    });
                }
                return;
            }

            const remaining = totalDuration - elapsed;
            const interval = remaining < 500 ? 180 : (remaining < 1200 ? 110 : 70);

            if (Date.now() - lastChange >= interval) {
                const randomLetter = activeArr[Math.floor(Math.random() * activeArr.length)];
                letterDrawing.textContent = randomLetter;
                lastChange = Date.now();
            }

            requestAnimationFrame(roll);
        }

        roll();
    }

    // ============================================================
    // BOTÃO "STOP! RODADA ENCERRADA"
    // ============================================================
    stopRoundBtn.addEventListener('click', () => {
        // Esconde o botão STOP e mostra as opções de pós-rodada
        stopRoundBtn.classList.add('hidden');
        drawActions.classList.remove('hidden');

        // Atualiza o texto do botão "Remover" com a letra em questão
        const removeBtn = document.getElementById('removeLetterBtn');
        removeBtn.innerHTML = `<i data-lucide="x-circle"></i> Remover a letra "${state.currentLetter}"`;
        refreshIcons();
    });

    // ============================================================
    // REMOVER LETRA SORTEADA
    // ============================================================
    document.getElementById('removeLetterBtn').addEventListener('click', () => {
        if (!state.currentLetter) return;

        // Remove a letra sorteada do Set
        state.activeLetters.delete(state.currentLetter);
        state.currentLetter = null;
        state.roundNumber++;

        // Se não sobrou nenhuma letra → fim de jogo
        if (state.activeLetters.size === 0) {
            goToGameOver();
            return;
        }

        // Próximo sorteio
        startDrawRound();
    });

    // ============================================================
    // MANTER LETRA E VOLTAR AO SORTEIO
    // ============================================================
    document.getElementById('keepLetterBtn').addEventListener('click', () => {
        state.currentLetter = null;
        state.roundNumber++;
        startDrawRound();
    });

    // ============================================================
    // FIM DE JOGO
    // ============================================================
    function goToGameOver() {
        showScreen('gameOver');

        const sub = document.getElementById('resultSub');
        sub.textContent = `Vocês sortearam todas as ${ALPHABET.length} letras do jogo!`;

        if (window.confetti) {
            confetti({
                particleCount: 150,
                spread: 90,
                origin: { y: 0.6 }
            });
        }
        refreshIcons();
    }

    // Recomeçar com as mesmas letras ativas
    document.getElementById('restartBtn').addEventListener('click', () => {
        // Restaura todas as letras (novo jogo)
        state.activeLetters = defaultActiveLetters();
        state.currentLetter = null;
        state.roundNumber = 1;
        renderConfig();
        showScreen('config');
    });

    // Ajustar letras (volta pra config mantendo o estado atual)
    document.getElementById('backToConfigBtn').addEventListener('click', () => {
        state.currentLetter = null;
        renderConfig();
        showScreen('config');
    });

    // ============================================================
    // MODO NO CELULAR (ONLINE)
    // ============================================================
    const DEFAULT_THEMES = ['Nome', 'Cor', 'Animal', 'Comida', 'Marca', 'Objeto', 'CEP (Cidade, estado ou país)', 'FDS (Filme, desenho ou série)', 'Parte do corpo', 'Famoso'];
    const MAX_ONLINE_PLAYERS = 10;
    const GRACE_SECONDS = 30;

    const online = {
        uid: null, roomCode: null, roomRef: null, roomData: null,
        isHost: false, unsubscribe: null, codeVisible: false,
        renderKey: '', timerId: null, saveTimeout: null,
        evalSelected: new Set(), evalSubmittedFor: '', lastPhaseKey: ''
    };

    let db = null, auth = null;
    let doc, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, deleteField;
    let firebaseReady = null;
    function ensureFirebase() {
        if (!firebaseReady) {
            firebaseReady = loadFirebase().then(({ db: _db, auth: _auth, firestore }) => {
                db = _db; auth = _auth;
                ({ doc, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, deleteField } = firestore);
            });
        }
        return firebaseReady;
    }
    async function ensureAuth() {
        await ensureFirebase();
        online.uid = await signInAnon();
        return online.uid;
    }

    const nameModal = document.getElementById('nameModal');
    const nameInput = document.getElementById('nameInput');
    const loadingOverlay = document.getElementById('loadingOverlay');
    function showLoading(text) {
        document.getElementById('loadingText').textContent = text || 'Carregando...';
        loadingOverlay.classList.remove('hidden');
    }
    function hideLoading() { loadingOverlay.classList.add('hidden'); }

    function askName() {
        return new Promise((resolve) => {
            nameInput.value = savedMyName();
            nameModal.classList.remove('hidden');
            setTimeout(() => nameInput.focus(), 50);
            const cleanup = () => {
                nameModal.classList.add('hidden');
                document.getElementById('confirmNameBtn').onclick = null;
                document.getElementById('cancelNameBtn').onclick = null;
                nameInput.onkeydown = null;
            };
            const confirm = () => {
                const v = nameInput.value.trim();
                if (!v) { showAlert('Digite seu nome para entrar na sala.'); return; }
                rememberMyName(v);
                cleanup(); resolve(v);
            };
            document.getElementById('confirmNameBtn').onclick = confirm;
            document.getElementById('cancelNameBtn').onclick = () => { cleanup(); resolve(null); };
            nameInput.onkeydown = (e) => { if (e.key === 'Enter') confirm(); };
        });
    }

    function defaultConfig() {
        return { temas: [...DEFAULT_THEMES], letrasDesativadas: ['H', 'K', 'Q', 'U', 'W', 'X', 'Y', 'Z'], rodadas: 5, tempo: 60 };
    }
    function playersArray(data) {
        return Object.entries((data && data.jogadores) || {}).map(([uid, p]) => ({ uid, ...p }));
    }
    function normalizeWord(w) {
        return String(w || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
    }
    function isAutoInvalid(word, letter) {
        const w = String(word || '').trim();
        if (w.length < 2) return true;
        return normalizeWord(w).charAt(0) !== letter.toLowerCase();
    }

    document.querySelectorAll('[data-back-home]').forEach(btn => {
        btn.addEventListener('click', () => showScreen('home'));
    });

    document.getElementById('createRoomBtn').addEventListener('click', async () => {
        const name = await askName();
        if (!name) return;
        showLoading('Criando sala...');
        try {
            const uid = await ensureAuth();
            let code = generateRoomCode();
            let ref = doc(db, 'stop_rooms', code);
            if ((await getDoc(ref)).exists()) { code = generateRoomCode(); ref = doc(db, 'stop_rooms', code); }
            await setDoc(ref, {
                hostUid: uid,
                status: 'lobby',
                config: defaultConfig(),
                jogadores: { [uid]: { nome: name, pronto: false, pontosTotal: 0 } },
                jogo: null,
                createdAt: Date.now()
            });
            enterRoom(code, ref, true);
        } catch (e) {
            console.error(e);
            showAlert('Não foi possível criar a sala. Verifique sua conexão e tente de novo.');
        } finally { hideLoading(); }
    });

    document.getElementById('joinRoomBtn').addEventListener('click', async () => {
        const code = document.getElementById('joinCodeInput').value.trim().toUpperCase();
        if (code.length !== 6) { showAlert('Digite o código de 6 caracteres da sala.'); return; }
        const name = await askName();
        if (!name) return;
        showLoading('Entrando na sala...');
        try {
            const uid = await ensureAuth();
            const ref = doc(db, 'stop_rooms', code);
            const snap = await getDoc(ref);
            if (!snap.exists()) { showAlert('Sala não encontrada. Confira o código e tente de novo.'); return; }
            const data = snap.data();
            const players = playersArray(data);
            if (!data.jogadores[uid]) {
                if (data.status !== 'lobby') { showAlert('Essa partida já começou. Espere ela voltar para as configurações.'); return; }
                if (players.length >= MAX_ONLINE_PLAYERS) { showAlert('Essa sala já está cheia.'); return; }
                if (players.some(p => p.nome.toLowerCase() === name.toLowerCase())) {
                    showAlert('Já tem um jogador com esse nome na sala. Escolha outro nome.');
                    return;
                }
                await updateDoc(ref, { [`jogadores.${uid}`]: { nome: name, pronto: false, pontosTotal: 0 } });
            }
            enterRoom(code, ref, data.hostUid === uid);
        } catch (e) {
            console.error(e);
            showAlert('Não foi possível entrar na sala. Verifique sua conexão e tente de novo.');
        } finally { hideLoading(); }
    });

    function enterRoom(code, ref, isHost) {
        online.roomCode = code;
        online.roomRef = ref;
        try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
        online.isHost = isHost;
        online.renderKey = '';
        online.lastPhaseKey = '';
        if (online.unsubscribe) online.unsubscribe();
        online.unsubscribe = onSnapshot(ref, (snap) => {
            if (!snap.exists()) {
                showAlert('A sala foi encerrada.');
                cleanupOnline();
                showScreen('onlineMenu');
                return;
            }
            online.roomData = snap.data();
            online.isHost = online.roomData.hostUid === online.uid;
            renderOnline();
            maybeAdvanceOnline();
        }, (e) => {
            console.error(e);
            showAlert('A conexão com a sala caiu. Verifique sua internet.');
        });
        showScreen('lobby');
    }

    function cleanupOnline() {
        if (online.unsubscribe) { online.unsubscribe(); online.unsubscribe = null; }
        if (online.timerId) { clearInterval(online.timerId); online.timerId = null; }
        online.roomCode = null; online.roomRef = null; online.roomData = null;
        try { sessionStorage.removeItem('rally:inRoom'); } catch (e) {}
        online.isHost = false; online.renderKey = ''; online.lastPhaseKey = '';
    }

    async function leaveRoom() {
        const ref = online.roomRef, data = online.roomData, uid = online.uid;
        cleanupOnline();
        showScreen('home');
        if (!ref || !data) return;
        try {
            if (data.hostUid === uid) await deleteDoc(ref);
            else await updateDoc(ref, { [`jogadores.${uid}`]: deleteField() });
        } catch (e) { console.error(e); }
    }

    // ---------- Lobby / configurações ----------
    document.getElementById('toggleCodeBtn').addEventListener('click', () => {
        online.codeVisible = !online.codeVisible;
        renderLobbyCode();
    });
    function renderLobbyCode() {
        const display = document.getElementById('roomCodeDisplay');
        display.textContent = online.roomCode || '------';
        display.classList.toggle('masked', !online.codeVisible);
        document.getElementById('toggleCodeBtn').innerHTML =
            `<i data-lucide="${online.codeVisible ? 'eye-off' : 'eye'}"></i>`;
        refreshIcons();
    }

    document.querySelectorAll('[data-collapse]').forEach(head => {
        head.addEventListener('click', () => {
            const body = document.getElementById(head.dataset.collapse);
            const open = body.classList.toggle('hidden') === false;
            head.setAttribute('aria-expanded', String(open));
            head.classList.toggle('open', open);
        });
    });

    async function updateConfig(patch) {
        if (!online.isHost || !online.roomRef) return;
        const updates = {};
        Object.entries(patch).forEach(([k, v]) => { updates[`config.${k}`] = v; });
        try { await updateDoc(online.roomRef, updates); } catch (e) { console.error(e); }
    }

    document.getElementById('addThemeBtn').addEventListener('click', addTheme);
    document.getElementById('newThemeInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTheme();
    });
    function addTheme() {
        const input = document.getElementById('newThemeInput');
        const tema = input.value.trim();
        const temas = (online.roomData && online.roomData.config.temas) || [];
        if (!tema) return;
        if (temas.length >= 12) { showAlert('O máximo é 12 temas. Tire um antes de adicionar outro.'); return; }
        if (temas.some(t => t.toLowerCase() === tema.toLowerCase())) { showAlert('Esse tema já está na lista.'); return; }
        input.value = '';
        updateConfig({ temas: [...temas, tema] });
    }

    document.querySelectorAll('#roundsGroup .chip-btn').forEach(btn => {
        btn.addEventListener('click', () => updateConfig({ rodadas: Number(btn.dataset.value) }));
    });
    document.querySelectorAll('#speedGroup .chip-btn').forEach(btn => {
        btn.addEventListener('click', () => updateConfig({ tempo: Number(btn.dataset.value) }));
    });

    document.getElementById('readyBtn').addEventListener('click', async () => {
        const me = online.roomData && online.roomData.jogadores[online.uid];
        if (!me) return;
        try {
            await updateDoc(online.roomRef, { [`jogadores.${online.uid}.pronto`]: !me.pronto });
        } catch (e) { console.error(e); }
    });

    document.getElementById('startOnlineBtn').addEventListener('click', async () => {
        const data = online.roomData;
        if (!data || !online.isHost) return;
        const players = playersArray(data);
        const { temas, letrasDesativadas, rodadas } = data.config;
        if (players.length < 2) { showAlert('Precisa de pelo menos 2 jogadores para começar.'); return; }
        if (!players.every(p => p.pronto)) { showAlert('Aguarde todos marcarem que estão prontos.'); return; }
        if (temas.length < 8 || temas.length > 12) { showAlert('Configure entre 8 e 12 temas para começar.'); return; }
        const active = ALPHABET.filter(l => !letrasDesativadas.includes(l));
        if (active.length < rodadas) {
            showAlert(`Só há ${active.length} letras ativas para ${rodadas} rodadas. Ative mais letras ou diminua as rodadas.`);
            return;
        }
        const updates = { status: 'sorteio', jogo: newRound(data, 1, [], shuffle(data.config.temas)) };
        players.forEach(p => { updates[`jogadores.${p.uid}.pontosTotal`] = 0; });
        try { await updateDoc(online.roomRef, updates); } catch (e) { console.error(e); }
    });

    function newRound(data, rodada, letrasUsadas, temasOrdem) {
        const active = ALPHABET.filter(l =>
            !data.config.letrasDesativadas.includes(l) && !letrasUsadas.includes(l));
        const letra = active[Math.floor(Math.random() * active.length)];
        return {
            rodada,
            temas: temasOrdem || data.config.temas,
            letra,
            letrasUsadas: [...letrasUsadas, letra],
            sorteioEm: Date.now(),
            inicioEm: null,
            respostas: {},
            stopPor: null,
            temaAvaliacao: 0,
            votos: {},
            pontosTema: {},
            pontosRodada: null
        };
    }

    function renderLobby(data) {
        renderLobbyCode();
        const players = playersArray(data);
        document.getElementById('lobbyPlayerCount').textContent = `${players.length} / ${MAX_ONLINE_PLAYERS}`;
        document.getElementById('lobbyPlayerList').innerHTML = players.map(p => `
            <li class="player-row">
                <span>${escapeHtml(p.nome)}${p.uid === data.hostUid ? ' 👑' : ''}${p.uid === online.uid ? ' (você)' : ''}</span>
                <span class="${p.pronto ? 'player-ready' : 'player-waiting'}">${p.pronto ? 'Pronto' : 'Aguardando'}</span>
            </li>`).join('');

        const cfg = data.config;
        const host = online.isHost;
        document.getElementById('themeCountHint').textContent =
            `(${cfg.temas.length} de 8 a 12${host ? '' : ' · só o anfitrião configura'})`;
        document.getElementById('themeList').innerHTML = cfg.temas.map((t, i) => `
            <li class="theme-chip">${escapeHtml(t)}
                <button type="button" data-remove-theme="${i}" ${host ? '' : 'disabled'} aria-label="Tirar tema">×</button>
            </li>`).join('');
        document.querySelectorAll('[data-remove-theme]').forEach(btn => {
            btn.addEventListener('click', () => {
                const temas = cfg.temas.filter((_, i) => i !== Number(btn.dataset.removeTheme));
                updateConfig({ temas });
            });
        });
        document.getElementById('addThemeRow').classList.toggle('hidden', !host);

        document.getElementById('lettersHint').textContent =
            cfg.letrasDesativadas.length
                ? `(${cfg.letrasDesativadas.length} desativada${cfg.letrasDesativadas.length > 1 ? 's' : ''})`
                : '(todas ativas)';
        const grid = document.getElementById('onlineLettersGrid');
        grid.innerHTML = '';
        ALPHABET.forEach(letter => {
            const tile = document.createElement('button');
            tile.type = 'button';
            tile.className = 'letter-tile';
            tile.textContent = letter;
            if (cfg.letrasDesativadas.includes(letter)) tile.classList.add('disabled');
            tile.disabled = !host;
            tile.addEventListener('click', () => {
                const off = cfg.letrasDesativadas.includes(letter)
                    ? cfg.letrasDesativadas.filter(l => l !== letter)
                    : [...cfg.letrasDesativadas, letter];
                updateConfig({ letrasDesativadas: off });
            });
            grid.appendChild(tile);
        });

        document.querySelectorAll('#roundsGroup .chip-btn').forEach(btn => {
            btn.classList.toggle('active', Number(btn.dataset.value) === cfg.rodadas);
            btn.disabled = !host;
        });
        document.querySelectorAll('#speedGroup .chip-btn').forEach(btn => {
            btn.classList.toggle('active', Number(btn.dataset.value) === cfg.tempo);
            btn.disabled = !host;
        });

        const me = data.jogadores[online.uid];
        const readyBtn = document.getElementById('readyBtn');
        readyBtn.innerHTML = me && me.pronto
            ? '<i data-lucide="x"></i> Não estou pronto'
            : '<i data-lucide="check"></i> Estou pronto';
        const startBtn = document.getElementById('startOnlineBtn');
        const allReady = players.length >= 2 && players.every(p => p.pronto);
        startBtn.classList.toggle('hidden', !host);
        startBtn.disabled = !allReady;
        document.getElementById('lobbyHint').textContent = host
            ? (allReady ? 'Todo mundo pronto! É só iniciar.' : 'Aguardando todos ficarem prontos...')
            : 'O anfitrião inicia quando todos estiverem prontos.';
        refreshIcons();
    }

    // ---------- Sorteio da letra ----------
    function renderDraw(data) {
        const jogo = data.jogo;
        document.getElementById('drawOnlineBadge').textContent =
            `Rodada ${jogo.rodada} de ${data.config.rodadas}`;
        const letterEl = document.getElementById('drawOnlineLetter');
        const titleEl = document.getElementById('drawOnlineTitle');
        const pool = ALPHABET.filter(l => !data.config.letrasDesativadas.includes(l));
        if (online.timerId) clearInterval(online.timerId);
        let myTimer;
        const tick = () => {
            if (!online.roomData || online.roomData.status !== 'sorteio') {
                clearInterval(myTimer); return;
            }
            const elapsed = Date.now() - jogo.sorteioEm;
            if (elapsed < 2200) {
                titleEl.textContent = 'Sorteando...';
                letterEl.classList.add('rolling');
                letterEl.classList.remove('picked');
                letterEl.textContent = pool[Math.floor(Math.random() * pool.length)];
            } else {
                titleEl.textContent = `Letra ${jogo.letra}!`;
                letterEl.classList.remove('rolling');
                letterEl.classList.add('picked');
                letterEl.textContent = jogo.letra;
                if (elapsed >= 3200) maybeAdvanceOnline();
            }
        };
        tick();
        myTimer = setInterval(tick, 90);
        online.timerId = myTimer;
    }

    // ---------- Rodada ----------
    function renderPlay(data) {
        const jogo = data.jogo;
        document.getElementById('playRoundBadge').textContent =
            `Rodada ${jogo.rodada} de ${data.config.rodadas}`;
        document.getElementById('playLetter').textContent = jogo.letra;
        document.getElementById('playStatus').textContent =
            `Escreva palavras com a letra ${jogo.letra}!`;

        const key = `play-${jogo.rodada}-${jogo.letra}`;
        if (online.renderKey !== key) {
            online.renderKey = key;
            const mine = (jogo.respostas && jogo.respostas[online.uid]) || {};
            document.getElementById('answerFields').innerHTML = (jogo.temas || data.config.temas).map((tema, i) => `
                <div class="answer-field">
                    <label for="answer-${i}">${escapeHtml(tema)}</label>
                    <input type="text" id="answer-${i}" class="text-input answer-input" data-tema="${i}"
                        placeholder="${jogo.letra}..." maxlength="40" autocomplete="off" autocapitalize="words"
                        value="${escapeHtml(mine[i] || '')}">
                </div>`).join('');
            document.querySelectorAll('.answer-input').forEach(input => {
                input.addEventListener('input', () => {
                    updateStopButton(data);
                    clearTimeout(online.saveTimeout);
                    online.saveTimeout = setTimeout(saveAnswers, 600);
                });
                input.addEventListener('blur', saveAnswers);
            });
        }
        startPlayTimer(data);
        updateStopButton(data);
    }

    function currentAnswers() {
        const answers = {};
        document.querySelectorAll('.answer-input').forEach(input => {
            answers[input.dataset.tema] = input.value.trim();
        });
        return answers;
    }
    async function saveAnswers() {
        if (!online.roomRef || !online.roomData || !['jogando', 'parada'].includes(online.roomData.status)) return;
        try {
            await updateDoc(online.roomRef, {
                [`jogo.respostas.${online.uid}`]: currentAnswers()
            });
        } catch (e) { console.error(e); }
    }

    function graceOver(data) {
        return Date.now() - data.jogo.inicioEm >= GRACE_SECONDS * 1000;
    }
    function updateStopButton(data) {
        const answers = currentAnswers();
        const allFilled = (data.jogo.temas || data.config.temas).every((_, i) => (answers[i] || '').length > 0);
        const btn = document.getElementById('stopBtn');
        btn.disabled = !(allFilled && graceOver(data));
        document.getElementById('stopHint').textContent = !graceOver(data)
            ? 'O STOP libera quando a barra encher.'
            : (allFilled ? 'Tudo preenchido! Pode pedir STOP!' : 'Preencha todos os temas para poder pedir STOP.');
    }

    function startPlayTimer(data) {
        if (online.timerId) clearInterval(online.timerId);
        let myTimer;
        const tick = () => {
            if (!online.roomData || online.roomData.status !== 'jogando') {
                clearInterval(myTimer); return;
            }
            const elapsed = (Date.now() - data.jogo.inicioEm) / 1000;
            const fill = document.getElementById('timeBarFill');
            const label = document.getElementById('timeLabel');
            if (elapsed < GRACE_SECONDS) {
                fill.style.width = `${(elapsed / GRACE_SECONDS) * 100}%`;
                fill.classList.remove('urgent');
                label.textContent = `STOP libera em ${Math.ceil(GRACE_SECONDS - elapsed)}s`;
            } else {
                const left = GRACE_SECONDS + data.config.tempo - elapsed;
                fill.style.width = `${Math.max(0, (left / data.config.tempo) * 100)}%`;
                fill.classList.toggle('urgent', left <= 10);
                label.textContent = left > 0 ? `Tempo restante: ${Math.ceil(left)}s` : 'Tempo esgotado!';
                updateStopButton(online.roomData);
                if (left <= 0 && online.isHost) {
                    clearInterval(online.timerId); online.timerId = null;
                    endWriting(null);
                }
            }
        };
        tick();
        myTimer = setInterval(tick, 250);
        online.timerId = myTimer;
    }

    document.getElementById('stopBtn').addEventListener('click', async () => {
        await saveAnswers();
        endWriting(online.uid);
    });

    async function endWriting(stopPorUid) {
        if (!online.roomRef || !online.roomData || !['jogando', 'parada'].includes(online.roomData.status)) return;
        try {
            await updateDoc(online.roomRef, {
                status: 'parada',
                'jogo.stopPor': stopPorUid,
                'jogo.paradaEm': Date.now()
            });
        } catch (e) { console.error(e); }
    }

    function renderStop(data) {
        const jogo = data.jogo;
        const stopper = jogo.stopPor ? data.jogadores[jogo.stopPor] : null;
        document.getElementById('stopWho').textContent = stopper
            ? `${stopper.nome} pediu STOP!`
            : 'Tempo esgotado!';
        if (online.timerId) clearInterval(online.timerId);
        let myTimer;
        const tick = () => {
            if (!online.roomData || online.roomData.status !== 'parada') {
                clearInterval(myTimer); return;
            }
            const left = 5 - (Date.now() - jogo.paradaEm) / 1000;
            document.getElementById('stopCount').textContent =
                left > 0 ? `Avaliação em ${Math.ceil(left)}s...` : 'Indo para a avaliação...';
            if (left <= 0) maybeAdvanceOnline();
        };
        tick();
        myTimer = setInterval(tick, 250);
        online.timerId = myTimer;
    }

    // ---------- Avaliação ----------
    function evalOrder(data, temaIdx) {
        const uids = playersArray(data).map(p => p.uid);
        let seed = 0;
        const seedStr = `${online.roomCode}-${data.jogo.rodada}-${temaIdx}`;
        for (const c of seedStr) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
        const arr = [...uids];
        for (let i = arr.length - 1; i > 0; i--) {
            seed = (seed * 1103515245 + 12345) >>> 0;
            const j = seed % (i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function renderEval(data) {
        const jogo = data.jogo;
        const temaIdx = jogo.temaAvaliacao;
        const tema = (jogo.temas || data.config.temas)[temaIdx];
        const stopper = jogo.stopPor ? data.jogadores[jogo.stopPor] : null;
        document.getElementById('evalStopBanner').textContent = stopper
            ? `🛑 ${stopper.nome} pediu STOP!`
            : '⏰ Tempo esgotado — STOP automático!';
        document.getElementById('evalThemeTitle').textContent = tema;
        document.getElementById('evalSubtitle').textContent =
            `Letra ${jogo.letra} · tema ${temaIdx + 1} de ${(jogo.temas || data.config.temas).length} · toque nas palavras que NÃO são válidas`;

        const key = `eval-${jogo.rodada}-${temaIdx}`;
        const voted = jogo.votos && jogo.votos[online.uid] !== undefined;
        if (online.renderKey !== key) {
            online.renderKey = key;
            online.evalSelected = new Set();
        }
        // Palavra igual (mesma grafia) aparece uma vez so, valendo para
        // todos que colocaram; ordem alfabetica, brancos no fim.
        const groups = new Map();
        playersArray(data).forEach(p => {
            const word = ((jogo.respostas[p.uid] || {})[temaIdx] || '').trim();
            const keyWord = word || '\u0000branco';
            if (!groups.has(keyWord)) groups.set(keyWord, { word, uids: [] });
            groups.get(keyWord).uids.push(p.uid);
        });
        const ordered = [...groups.values()].sort((a, b) => {
            if (!a.word) return 1;
            if (!b.word) return -1;
            return normalizeWord(a.word).localeCompare(normalizeWord(b.word));
        });
        const list = document.getElementById('evalList');
        list.innerHTML = ordered.map(group => {
            const auto = isAutoInvalid(group.word, jogo.letra);
            const selected = auto || group.uids.some(uid => online.evalSelected.has(uid));
            const display = group.word || '(em branco)';
            const tags = [];
            if (group.uids.length > 1) tags.push(`${group.uids.length} jogadores`);
            if (auto) tags.push(group.word ? 'inválida' : 'sem resposta');
            else if (selected) tags.push('não válida');
            const tag = tags.length ? `<span class="eval-tag">${tags.join(' · ')}</span>` : '';
            return `<li><button type="button" class="eval-word ${selected ? 'selected' : ''} ${auto || voted ? 'locked' : ''}"
                data-eval-uids="${group.uids.join(',')}" ${auto || voted ? 'disabled' : ''}>
                <span>${escapeHtml(display)}</span>${tag}</button></li>`;
        }).join('');
        list.querySelectorAll('[data-eval-uids]').forEach(btn => {
            btn.addEventListener('click', () => {
                const uids = btn.dataset.evalUids.split(',');
                const allSelected = uids.every(uid => online.evalSelected.has(uid));
                uids.forEach(uid => {
                    if (allSelected) online.evalSelected.delete(uid);
                    else online.evalSelected.add(uid);
                });
                renderEval(online.roomData);
            });
        });

        const submitBtn = document.getElementById('evalSubmitBtn');
        submitBtn.disabled = voted;
        submitBtn.innerHTML = voted
            ? '<i data-lucide="hourglass"></i> Avaliação enviada'
            : '<i data-lucide="check"></i> Avaliar';
        const votesCount = Object.keys(jogo.votos || {}).length;
        const total = playersArray(data).length;
        const hint = document.getElementById('evalHint');
        if (online.timerId) clearInterval(online.timerId);
        let myTimer;
        const tick = () => {
            if (!online.roomData || online.roomData.status !== 'avaliacao' ||
                online.roomData.jogo.temaAvaliacao !== temaIdx) {
                clearInterval(myTimer); return;
            }
            const left = jogo.avaliacaoInicioEm
                ? 15 - (Date.now() - jogo.avaliacaoInicioEm) / 1000 : 15;
            const bar = document.getElementById('evalBarFill');
            if (bar) {
                bar.style.width = `${Math.max(0, (left / 15) * 100)}%`;
                bar.classList.toggle('urgent', left <= 5);
            }
            hint.textContent = left > 0
                ? `${votesCount} de ${total} já avaliaram`
                : 'Tempo de avaliação esgotado...';
            if (left <= 0) maybeAdvanceOnline();
        };
        tick();
        myTimer = setInterval(tick, 250);
        online.timerId = myTimer;
        refreshIcons();
    }

    document.getElementById('evalSubmitBtn').addEventListener('click', async () => {
        try {
            await updateDoc(online.roomRef, {
                [`jogo.votos.${online.uid}`]: [...online.evalSelected]
            });
        } catch (e) { console.error(e); }
    });

    function scoreTheme(data, temaIdx) {
        const jogo = data.jogo;
        const players = playersArray(data);
        const voters = Object.values(jogo.votos || {});
        const points = {};
        const validWords = {};
        players.forEach(p => {
            const word = ((jogo.respostas[p.uid] || {})[temaIdx] || '').trim();
            if (isAutoInvalid(word, jogo.letra)) { points[p.uid] = 0; return; }
            const invalidVotes = voters.filter(v => Array.isArray(v) && v.includes(p.uid)).length;
            const valid = invalidVotes * 2 <= voters.length;
            if (!valid) { points[p.uid] = 0; return; }
            validWords[p.uid] = normalizeWord(word);
        });
        const counts = {};
        Object.values(validWords).forEach(w => { counts[w] = (counts[w] || 0) + 1; });
        Object.entries(validWords).forEach(([uid, w]) => {
            points[uid] = counts[w] > 1 ? 5 : 10;
        });
        return points;
    }

    // ---------- Resultados ----------
    function rankRows(entries) {
        return entries.map((e, i) => `
            <li class="rank-row">
                <span class="rank-pos">${i + 1}º</span>
                <span class="rank-name">${escapeHtml(e.nome)}${e.uid === online.uid ? ' (você)' : ''}</span>
                <span class="rank-points">${e.pontos} pts</span>
            </li>`).join('');
    }
    function sortedBy(players, getPoints) {
        return players
            .map(p => ({ uid: p.uid, nome: p.nome, pontos: getPoints(p) }))
            .sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome));
    }

    function renderRoundResult(data) {
        const jogo = data.jogo;
        document.getElementById('roundResultTitle').textContent =
            `Rodada ${jogo.rodada} de ${data.config.rodadas}`;
        const gained = sortedBy(playersArray(data), p => (jogo.pontosRodada || {})[p.uid] || 0);
        document.getElementById('roundRankList').innerHTML = rankRows(gained);
        const last = jogo.rodada >= data.config.rodadas;
        const nextBtn = document.getElementById('nextRoundBtn');
        nextBtn.classList.toggle('hidden', !online.isHost);
        nextBtn.innerHTML = last
            ? '<i data-lucide="trophy"></i> Ver resultado final'
            : '<i data-lucide="play"></i> Próxima rodada';
        document.getElementById('roundResultHint').textContent = online.isHost
            ? '' : 'Aguardando o anfitrião continuar...';
        refreshIcons();
    }

    document.getElementById('showTotalBtn').addEventListener('click', () => {
        const data = online.roomData;
        if (!data) return;
        const total = sortedBy(playersArray(data), p => p.pontosTotal || 0);
        document.getElementById('totalRankList').innerHTML = rankRows(total);
        document.getElementById('totalModal').classList.remove('hidden');
    });
    document.getElementById('closeTotalBtn').addEventListener('click', () => {
        document.getElementById('totalModal').classList.add('hidden');
    });

    document.getElementById('nextRoundBtn').addEventListener('click', async () => {
        const data = online.roomData;
        if (!data || !online.isHost) return;
        try {
            if (data.jogo.rodada >= data.config.rodadas) {
                await updateDoc(online.roomRef, { status: 'fim' });
            } else {
                await updateDoc(online.roomRef, {
                    status: 'sorteio',
                    jogo: newRound(data, data.jogo.rodada + 1, data.jogo.letrasUsadas, data.jogo.temas)
                });
            }
        } catch (e) { console.error(e); }
    });

    function renderFinal(data) {
        const total = sortedBy(playersArray(data), p => p.pontosTotal || 0);
        const medals = ['🥇', '🥈', '🥉'];
        const order = [total[1], total[0], total[2]].filter(Boolean);
        const places = total[1] ? [2, 1, 3] : [1];
        document.getElementById('podium').innerHTML = order.map((e, i) => `
            <div class="podium-col podium-${places[i]}">
                <span class="podium-medal">${medals[places[i] - 1]}</span>
                <span class="podium-name">${escapeHtml(e.nome)}</span>
                <span class="podium-points">${e.pontos} pts</span>
                <div class="podium-bar"></div>
            </div>`).join('');
        document.getElementById('finalRankList').innerHTML = rankRows(total);
        document.getElementById('backToLobbyBtn').classList.toggle('hidden', !online.isHost);
        document.getElementById('finalHint').textContent = online.isHost
            ? '' : 'Aguardando o anfitrião voltar às configurações...';
        if (online.renderKey !== 'final-' + data.jogo.rodada) {
            online.renderKey = 'final-' + data.jogo.rodada;
            if (window.confetti) confetti({ particleCount: 160, spread: 90, origin: { y: 0.6 } });
        }
        refreshIcons();
    }

    document.getElementById('backToLobbyBtn').addEventListener('click', async () => {
        const data = online.roomData;
        if (!data || !online.isHost) return;
        const updates = { status: 'lobby', jogo: null };
        playersArray(data).forEach(p => {
            updates[`jogadores.${p.uid}.pronto`] = false;
            updates[`jogadores.${p.uid}.pontosTotal`] = 0;
        });
        try { await updateDoc(online.roomRef, updates); } catch (e) { console.error(e); }
    });

    // ---------- Roteador de telas + avanço de fases (anfitrião) ----------
    function renderOnline() {
        const data = online.roomData;
        if (!data) return;
        if (data.status === 'lobby') { showScreen('lobby'); renderLobby(data); }
        else if (data.status === 'sorteio') { showScreen('drawOnline'); renderDraw(data); }
        else if (data.status === 'jogando') { showScreen('play'); renderPlay(data); }
        else if (data.status === 'parada') {
            if (online.savedStopRound !== data.jogo.rodada) {
                online.savedStopRound = data.jogo.rodada;
                saveAnswers();
            }
            showScreen('stop'); renderStop(data);
        }
        else if (data.status === 'avaliacao') {
            if (online.timerId) { clearInterval(online.timerId); online.timerId = null; }
            showScreen('eval'); renderEval(data);
        }
        else if (data.status === 'resultadoRodada') { showScreen('roundResult'); renderRoundResult(data); }
        else if (data.status === 'fim') { showScreen('final'); renderFinal(data); }
    }

    async function maybeAdvanceOnline() {
        const data = online.roomData;
        if (!data) return;
        if (data.status === 'sorteio') {
            if (Date.now() - data.jogo.sorteioEm < 3200) return;
            const key = `sorteio-${data.jogo.rodada}`;
            if (online.lastPhaseKey === key) return;
            online.lastPhaseKey = key;
            try {
                await updateDoc(online.roomRef, {
                    status: 'jogando',
                    'jogo.inicioEm': Date.now()
                });
            } catch (e) { console.error(e); online.lastPhaseKey = ''; }
            return;
        }
        if (data.status === 'parada') {
            if (Date.now() - data.jogo.paradaEm < 5000) return;
            const key = `parada-${data.jogo.rodada}`;
            if (online.lastPhaseKey === key) return;
            online.lastPhaseKey = key;
            try {
                await updateDoc(online.roomRef, {
                    status: 'avaliacao',
                    'jogo.temaAvaliacao': 0,
                    'jogo.votos': {},
                    'jogo.avaliacaoInicioEm': Date.now()
                });
            } catch (e) { console.error(e); online.lastPhaseKey = ''; }
            return;
        }
        if (!online.isHost || data.status !== 'avaliacao') return;
        const players = playersArray(data);
        const votes = data.jogo.votos || {};
        const evalExpired = data.jogo.avaliacaoInicioEm &&
            Date.now() - data.jogo.avaliacaoInicioEm >= 15000;
        if (Object.keys(votes).length < players.length && !evalExpired) return;
        const temaIdx = data.jogo.temaAvaliacao;
        const phaseKey = `eval-${data.jogo.rodada}-${temaIdx}`;
        if (online.lastPhaseKey === phaseKey) return;
        online.lastPhaseKey = phaseKey;

        const points = scoreTheme(data, temaIdx);
        const pontosTema = { ...(data.jogo.pontosTema || {}), [temaIdx]: points };
        try {
            if (temaIdx + 1 < (data.jogo.temas || data.config.temas).length) {
                await updateDoc(online.roomRef, {
                    'jogo.pontosTema': pontosTema,
                    'jogo.temaAvaliacao': temaIdx + 1,
                    'jogo.votos': {},
                    'jogo.avaliacaoInicioEm': Date.now()
                });
            } else {
                const pontosRodada = {};
                players.forEach(p => {
                    pontosRodada[p.uid] = Object.values(pontosTema)
                        .reduce((sum, t) => sum + (t[p.uid] || 0), 0);
                });
                const updates = {
                    status: 'resultadoRodada',
                    'jogo.pontosTema': pontosTema,
                    'jogo.pontosRodada': pontosRodada
                };
                players.forEach(p => {
                    updates[`jogadores.${p.uid}.pontosTotal`] = (p.pontosTotal || 0) + pontosRodada[p.uid];
                });
                await updateDoc(online.roomRef, updates);
            }
        } catch (e) {
            console.error(e);
            online.lastPhaseKey = '';
        }
    }


    // ============================================================
    // SAIR — qualquer botão com data-exit-btn
    // ============================================================
    document.querySelectorAll('[data-exit-btn]').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (online.roomCode) {
                const msg = online.isHost
                    ? 'Sair e encerrar a sala para todos?'
                    : 'Sair da sala?';
                if (await showConfirm(msg, { confirmText: 'Sair', danger: true })) leaveRoom();
                return;
            }
            exitModal.classList.remove('hidden');
        });
    });

    document.getElementById('cancelExitBtn').addEventListener('click', () => {
        exitModal.classList.add('hidden');
    });

    document.getElementById('confirmExitBtn').addEventListener('click', () => {
        window.location.href = '../../index.html';
    });

    // ============================================================

    // ===== Fecha modais com Esc =====
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            exitModal.classList.add('hidden');
        }
    });

    console.log('🎉 Stop carregado com sucesso!');
});