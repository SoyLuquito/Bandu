// Rally - Acerte o Tempo (Party Game)
// Rei da Festa + Impostor, nos modos Juntos e Online

import { escapeHtml, refreshIcons, shuffle, createScreenSwitcher, generateRoomCode, savedMyName, rememberMyName, savedPlayerNames, rememberPlayerNames, showAlert } from '../../shared/ui.js';
import { initApoio } from '../../shared/apoio.js';
import { registerServiceWorker } from '../../shared/pwa.js';
import { loadFirebase, signInAnon } from '../../shared/firebase.js';

initApoio();
registerServiceWorker();

// Firebase sob demanda: o SDK só baixa ao entrar no modo online.
let db = null;
let auth = null;
let doc, setDoc, getDoc, updateDoc, deleteDoc, deleteField, onSnapshot, serverTimestamp;
let firebaseReady = null;
function ensureFirebase() {
    if (!firebaseReady) {
        firebaseReady = loadFirebase().then((fb) => {
            db = fb.db;
            auth = fb.auth;
            ({ doc, setDoc, getDoc, updateDoc, deleteDoc, deleteField, onSnapshot, serverTimestamp } = fb.firestore);
            fb.authFns.onAuthStateChanged(auth, (u) => { if (window.__acerteOnAuthUser) window.__acerteOnAuthUser(u); });
        });
    }
    return firebaseReady;
}

document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();

    // ============================================================
    // ÁUDIO DE BEEP
    // ============================================================
    const BEEP_SRC = '../../sons/beep.mp3';

    let audioCtx = null;
    let beepBuffer = null;
    let audioReady = false;
    let audioUnlocked = false;

    async function loadBeepBuffer() {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            audioCtx = new Ctx();
            const response = await fetch(BEEP_SRC);
            const arrayBuffer = await response.arrayBuffer();
            beepBuffer = await audioCtx.decodeAudioData(arrayBuffer);
            audioReady = true;
        } catch (e) {
            console.warn('Falha ao carregar beep.mp3:', e);
        }
    }
    loadBeepBuffer();

    function unlockAudio() {
        if (audioUnlocked) return;
        audioUnlocked = true;
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        document.removeEventListener('touchstart', unlockAudio);
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('keydown', unlockAudio);
    }
    document.addEventListener('touchstart', unlockAudio, { once: false, passive: true });
    document.addEventListener('click', unlockAudio, { once: false });
    document.addEventListener('keydown', unlockAudio, { once: false });

    function playBeep() {
        if (!audioReady || !audioCtx || !beepBuffer) return;
        try {
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            const source = audioCtx.createBufferSource();
            source.buffer = beepBuffer;
            source.connect(audioCtx.destination);
            source.start(0);
        } catch (e) {
            console.warn('Erro ao tocar beep:', e);
        }
    }

    // ============================================================
    // ESTADO
    // ============================================================
    const state = {
        gameMode: null,
        mode: 'party',
        players: savedPlayerNames().map(name => ({ name, score: 0 })),
        targetScore: 5,

        // party
        round: 1,
        targetTimeMs: 0,
        roundQueue: [],
        queueIndex: 0,
        roundResults: [],
        timerRunning: false,
        timerStartTs: 0,
        revealedCount: 0,

        // impostor
        impImpostorCount: 1,
        impImpostorNames: [],
        impImpostorMargins: {},
        impRevealOrder: [],
        impRevealIndex: 0,
        impFirstSpeaker: null,
        impRound: 1,
        impMaxRounds: 3,
        impRoundResults: [],
        impRoundQueue: [],
        impQueueIndex: 0,
        impTimerRunning: false,
        impTimerStartTs: 0,
        impCurrentActor: null,
        impRoundTimes: [],
        impVotes: {},
        impPlayAgain: false,

        // online
        online: {
            uid: null,
            playerName: null,
            roomCode: null,
            roomRef: null,
            roomData: null,
            unsubscribeRoom: null,
            isHost: false,
            pendingAction: null,
            roomCodeVisible: false,
            lastPhaseKey: null,
            renderKey: null,
            roleRevealed: false,
            timerRunning: false,
            timerStartTs: 0
        }
    };

    // ============================================================
    // DOM
    // ============================================================
    const screens = {
        modeMenu: document.getElementById('modeMenuScreen'),
        config: document.getElementById('configScreen'),
        onlineMenu: document.getElementById('onlineMenuScreen'),
        lobby: document.getElementById('lobbyScreen'),
        onlineDraw: document.getElementById('onlineDrawScreen'),
        onlineReveal: document.getElementById('onlineRevealScreen'),
        onlineAction: document.getElementById('onlineActionScreen'),
        onlineResults: document.getElementById('onlineResultsScreen'),
        onlineRoundEnd: document.getElementById('onlineRoundEndScreen'),
        onlineVote: document.getElementById('onlineVoteScreen'),
        onlineFinal: document.getElementById('onlineFinalScreen'),
        onlineWinner: document.getElementById('onlineWinnerScreen'),
        draw: document.getElementById('drawScreen'),
        action: document.getElementById('actionScreen'),
        results: document.getElementById('resultsScreen'),
        winner: document.getElementById('winnerScreen'),
        impReveal: document.getElementById('impRevealScreen'),
        impSort: document.getElementById('impSortScreen'),
        impRoundEnd: document.getElementById('impRoundEndScreen'),
        impVote: document.getElementById('impVoteScreen'),
        impFinal: document.getElementById('impFinalScreen')
    };

    const showScreen = createScreenSwitcher(screens, { scroll: true });

    // ============================================================
    // HELPERS
    // ============================================================

    function formatTargetTime(ms) {
        const roundedMs = Math.round(ms / 100) * 100;
        const totalTenths = Math.round(roundedMs / 100);
        const seconds = Math.floor(totalTenths / 10);
        const tenths = totalTenths % 10;
        const tenthsStr = String(tenths) + '0';
        return `${String(seconds).padStart(2, '0')}:${tenthsStr}`;
    }

    function formatPlayedTime(ms) {
        const totalCentis = Math.floor(ms / 10);
        const seconds = Math.floor(totalCentis / 100);
        const centis = totalCentis % 100;
        return `${String(seconds).padStart(2, '0')}:${String(centis).padStart(2, '0')}`;
    }

    function getMaxImpostors(playerCount) {
        if (playerCount < 3) return 0;
        if (playerCount <= 3) return 1;
        if (playerCount <= 6) return 2;
        return 3;
    }

    // ============================================================
    // CONFIG — MODO
    // ============================================================
    document.querySelectorAll('#configScreen .segment-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#configScreen .segment-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.mode = btn.dataset.mode;

            const scoreGroup = document.getElementById('scoreLimitGroup')?.closest('.form-group');
            if (scoreGroup) scoreGroup.classList.toggle('hidden', state.mode !== 'party');

            if (state.mode === 'party') {
                document.getElementById('partySetup').classList.remove('hidden');
                document.getElementById('impostorSetup').classList.add('hidden');
                document.getElementById('rulesParty').classList.remove('hidden');
                document.getElementById('rulesImpostor').classList.add('hidden');
            } else {
                document.getElementById('partySetup').classList.add('hidden');
                document.getElementById('impostorSetup').classList.remove('hidden');
                document.getElementById('rulesParty').classList.add('hidden');
                document.getElementById('rulesImpostor').classList.remove('hidden');
                refreshImpostorLimits();
            }
        });
    });

    // ============================================================
    // CONFIG — META DE PONTOS
    // ============================================================
    document.querySelectorAll('#scoreLimitGroup .chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#scoreLimitGroup .chip-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.targetScore = parseInt(btn.dataset.value, 10);
        });
    });

    // ============================================================
    // CONFIG — JOGADORES (party)
    // ============================================================
    const playerInput = document.getElementById('playerInput');
    const playerList = document.getElementById('playerList');

    function renderPlayerList() {
        rememberPlayerNames(state.players.map(p => p.name));
        playerList.innerHTML = '';
        state.players.forEach((p, i) => {
            const li = document.createElement('li');
            li.className = 'tag-item';
            li.innerHTML = `<span>${escapeHtml(p.name)}</span><button type="button" aria-label="Remover">&times;</button>`;
            li.querySelector('button').addEventListener('click', () => {
                state.players.splice(i, 1);
                renderPlayerList();
                renderPlayerListImp();
                refreshImpostorLimits();
            });
            playerList.appendChild(li);
        });
    }

    function addPlayer() {
        const val = playerInput.value.trim();
        if (!val) return;
        if (state.players.some(p => p.name.toLowerCase() === val.toLowerCase())) {
            showAlert('Já tem um jogador com esse nome!');
            return;
        }
        state.players.push({ name: val, score: 0 });
        playerInput.value = '';
        renderPlayerList();
        renderPlayerListImp();
        refreshImpostorLimits();
        playerInput.focus();
    }

    document.getElementById('addPlayerBtn').addEventListener('click', addPlayer);
    playerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addPlayer(); }
    });

    // ============================================================
    // CONFIG — JOGADORES (impostor)
    // ============================================================
    const playerInputImp = document.getElementById('playerInputImp');
    const playerListImp = document.getElementById('playerListImp');

    function renderPlayerListImp() {
        playerListImp.innerHTML = '';
        state.players.forEach((p, i) => {
            const li = document.createElement('li');
            li.className = 'tag-item';
            li.innerHTML = `<span>${escapeHtml(p.name)}</span><button type="button" aria-label="Remover">&times;</button>`;
            li.querySelector('button').addEventListener('click', () => {
                state.players.splice(i, 1);
                renderPlayerList();
                renderPlayerListImp();
                refreshImpostorLimits();
            });
            playerListImp.appendChild(li);
        });
    }

    function addPlayerImp() {
        const val = playerInputImp.value.trim();
        if (!val) return;
        if (state.players.some(p => p.name.toLowerCase() === val.toLowerCase())) {
            showAlert('Já tem um jogador com esse nome!');
            return;
        }
        state.players.push({ name: val, score: 0 });
        playerInputImp.value = '';
        renderPlayerList();
        renderPlayerListImp();
        refreshImpostorLimits();
        playerInputImp.focus();
    }

    document.getElementById('addPlayerImpBtn').addEventListener('click', addPlayerImp);
    playerInputImp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addPlayerImp(); }
    });

    // ============================================================
    // CONFIG — IMPOSTOR COUNT (limites)
    // ============================================================
    function refreshImpostorLimits() {
        const maxImp = getMaxImpostors(state.players.length);
        const chips = document.querySelectorAll('#impostorCountGroup .chip-btn');
        const hint = document.getElementById('impostorLimitHint');

        chips.forEach(chip => {
            const value = parseInt(chip.dataset.value, 10);
            const available = value <= maxImp;
            chip.disabled = !available;
            chip.style.display = available ? '' : 'none';
            if (!available) chip.classList.remove('active');
        });

        if (state.impImpostorCount > maxImp) state.impImpostorCount = Math.max(1, maxImp);

        chips.forEach(chip => {
            const value = parseInt(chip.dataset.value, 10);
            chip.classList.toggle('active', value === state.impImpostorCount);
        });

        if (state.players.length < 3) {
            hint.textContent = 'Adicione pelo menos 3 jogadores para iniciar.';
        } else {
            let msg = `Limite atual: até ${maxImp} impostor${maxImp > 1 ? 'es' : ''}.`;
            if (maxImp === 1) msg += ' Adicione 4+ jogadores para liberar 2.';
            else if (maxImp === 2) msg += ' Adicione 7+ jogadores para liberar 3.';
            hint.textContent = msg;
        }
    }

    document.querySelectorAll('#impostorCountGroup .chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.disabled) return;
            document.querySelectorAll('#impostorCountGroup .chip-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.impImpostorCount = parseInt(btn.dataset.value, 10);
        });
    });

    // ============================================================
    // INICIAR JOGO
    // ============================================================
    document.getElementById('startGameBtn').addEventListener('click', () => {
        if (state.mode === 'party') {
            if (state.players.length < 2) {
                showAlert('Adicione pelo menos 2 jogadores!');
                return;
            }
            state.players.forEach(p => p.score = 0);
            state.round = 1;
            startRound();
        } else {
            if (state.players.length < 3) {
                showAlert('Adicione pelo menos 3 jogadores!');
                return;
            }
            if (state.impImpostorCount >= state.players.length) {
                showAlert('O número de impostores deve ser menor que o número de jogadores!');
                return;
            }
            if (state.impImpostorCount > getMaxImpostors(state.players.length)) {
                showAlert('Número de impostores inválido.');
                return;
            }
            startImpostorGame();
        }
    });

    // ============================================================
    // ============== MODO REI DA FESTA ============================
    // ============================================================
    function startRound() {
        const minMs = 100;
        const maxMs = 10000;
        const rawMs = minMs + Math.random() * (maxMs - minMs);
        state.targetTimeMs = Math.round(rawMs / 100) * 100;

        const n = state.players.length;
        const startIdx = Math.floor(Math.random() * n);
        state.roundQueue = [];
        for (let i = 0; i < n; i++) {
            state.roundQueue.push(state.players[(startIdx + i) % n]);
        }
        state.queueIndex = 0;
        state.roundResults = [];
        state.revealedCount = 0;
        state.timerRunning = false;

        document.getElementById('drawRoundBadge').innerText = `Rodada ${state.round}`;
        document.getElementById('drawTimeDisplay').innerText = formatTargetTime(state.targetTimeMs);
        showScreen('draw');

        refreshIcons();
    }

    document.getElementById('startRoundBtn').addEventListener('click', () => {
        showActionScreenForCurrentPlayer();
    });

    function showActionScreenForCurrentPlayer() {
        const player = state.roundQueue[state.queueIndex];
        document.getElementById('roundBadge').innerText = `Rodada ${state.round}`;
        document.getElementById('targetTimeDisplay').innerText = formatTargetTime(state.targetTimeMs);
        document.getElementById('turnActorName').innerText = player.name;
        document.getElementById('turnSub').innerText = 'Passe o celular para ele(a)';

        const timerBtn = document.getElementById('timerBtn');
        timerBtn.classList.remove('running');
        document.getElementById('timerBtnLabel').innerText = 'PLAY';
        document.getElementById('actionHint').innerText = 'Toque para iniciar o cronômetro';

        showScreen('action');
    }

    function startTimer() {
        playBeep();
        state.timerRunning = true;
        state.timerStartTs = performance.now();
        document.getElementById('timerBtn').classList.add('running');
        document.getElementById('timerBtnLabel').innerText = 'STOP';
        document.getElementById('actionHint').innerText = 'Toque para parar no momento certo!';
    }

    function stopTimer() {
        if (!state.timerRunning) return;
        const elapsed = performance.now() - state.timerStartTs;
        state.timerRunning = false;
        document.getElementById('timerBtn').classList.remove('running');
        document.getElementById('timerBtnLabel').innerText = 'PLAY';

        const player = state.roundQueue[state.queueIndex];
        state.roundResults.push({ name: player.name, ms: Math.round(elapsed) });

        state.queueIndex++;

        if (state.queueIndex < state.roundQueue.length) {
            const nextPlayer = state.roundQueue[state.queueIndex];
            showTransition('A seguir', nextPlayer.name, 'Passe o celular', () => {
                showActionScreenForCurrentPlayer();
            });
        } else {
            showTransition('Todos jogaram!', 'Vamos ver os tempos', 'Ir para resultados', () => {
                showResults();
            });
        }
    }

    document.getElementById('timerBtn').addEventListener('click', () => {
        if (!state.timerRunning) startTimer();
        else stopTimer();
    });

    // Transição
    let transitioning = false;
    function showTransition(label, name, sub, callback) {
        if (transitioning) return;
        transitioning = true;
        document.getElementById('transitionLabel').innerText = label;
        document.getElementById('transitionName').innerText = name;
        document.getElementById('transitionSub').innerText = sub;
        const overlay = document.getElementById('transitionOverlay');
        overlay.classList.remove('hidden');
        void overlay.offsetWidth;
        overlay.classList.add('visible');
        setTimeout(() => {
            overlay.classList.remove('visible');
            setTimeout(() => {
                overlay.classList.add('hidden');
                transitioning = false;
                if (callback) callback();
            }, 350);
        }, 1300);
    }

    function showResults() {
        document.getElementById('resultsRoundBadge').innerText = `Rodada ${state.round}`;
        const list = document.getElementById('resultsList');
        list.innerHTML = '';
        document.getElementById('winnerBox').classList.add('hidden');
        document.getElementById('nextRoundBtn').classList.add('hidden');
        state.revealedCount = 0;

        state.roundResults.forEach((result, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'result-row';
            btn.dataset.index = index;
            btn.innerHTML = `
                <span class="result-name">${result.name}</span>
                <span class="result-time"><span class="hidden-time">⏱ ••:••</span></span>
            `;
            btn.addEventListener('click', () => revealResult(index, btn));
            list.appendChild(btn);
        });

        showScreen('results');
        refreshIcons();
    }

    function revealResult(index, btnElement) {
        if (btnElement.classList.contains('revealed')) return;
        const result = state.roundResults[index];
        btnElement.classList.add('revealed');
        btnElement.querySelector('.result-time').innerHTML = formatPlayedTime(result.ms);
        state.revealedCount++;
        if (state.revealedCount >= state.roundResults.length) finishRound();
    }

    function finishRound() {
        const target = state.targetTimeMs;
        const diffs = state.roundResults.map(r => ({
            name: r.name, ms: r.ms, diff: Math.abs(r.ms - target)
        }));
        const minDiff = Math.min(...diffs.map(d => d.diff));
        const winners = diffs.filter(d => d.diff === minDiff);

        winners.forEach(w => {
            const p = state.players.find(pl => pl.name === w.name);
            if (p) p.score += 1;
        });

        document.querySelectorAll('.result-row').forEach(row => {
            const idx = parseInt(row.dataset.index, 10);
            const r = state.roundResults[idx];
            if (winners.some(w => w.name === r.name)) {
                row.classList.add('is-winner');
                const timeEl = row.querySelector('.result-time');
                if (!timeEl.querySelector('.result-pts')) {
                    const pts = document.createElement('span');
                    pts.className = 'result-pts';
                    pts.innerText = '+1 pt';
                    timeEl.appendChild(pts);
                }
            }
        });

        document.getElementById('winnerBox').classList.remove('hidden');
        const winnerName = document.getElementById('roundWinnerName');
        const winnerDetail = document.getElementById('roundWinnerDetail');

        if (winners.length === 1) {
            winnerName.innerText = winners[0].name;
            winnerDetail.innerText = `Parou a ${formatPlayedTime(winners[0].ms)} — alvo era ${formatTargetTime(target)}`;
        } else {
            winnerName.innerText = winners.map(w => w.name).join(' & ');
            winnerDetail.innerText = `Empate! Ambos pararam a ${formatPlayedTime(winners[0].ms)} — alvo era ${formatTargetTime(target)}`;
        }

        const champion = state.players.find(p => p.score >= state.targetScore);
        const nextRoundBtn = document.getElementById('nextRoundBtn');

        if (champion) {
            if (window.confetti) confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
            setTimeout(() => triggerFinalVictory(champion), 1500);
        } else {
            nextRoundBtn.classList.remove('hidden');
            nextRoundBtn.onclick = () => { state.round++; startRound(); };
        }
        refreshIcons();
    }

    function triggerFinalVictory(champion) {
        showScreen('winner');
        document.getElementById('finalWinnerName').innerText = champion.name;
        const board = document.getElementById('finalScoreboard');
        board.innerHTML = '';
        const sorted = [...state.players].sort((a, b) => b.score - a.score);
        sorted.forEach(p => {
            const row = document.createElement('div');
            row.className = 'score-row' + (p.name === champion.name ? ' is-champion' : '');
            row.innerHTML = `<span>${escapeHtml(p.name)}</span><span>${p.score} pts</span>`;
            board.appendChild(row);
        });
        if (window.confetti) confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        refreshIcons();
    }

    document.getElementById('restartGameBtn').addEventListener('click', () => {
        state.players.forEach(p => p.score = 0);
        state.round = 1;
        startRound();
    });

    document.getElementById('backToConfigBtn').addEventListener('click', () => {
        state.players.forEach(p => p.score = 0);
        state.round = 1;
        state.roundQueue = [];
        state.queueIndex = 0;
        state.roundResults = [];
        state.timerRunning = false;
        showScreen('config');
    });

    // ============================================================
    // ============== MODO IMPOSTOR ===============================
    // ============================================================
    function startImpostorGame() {
        state.impRound = 1;
        state.impPlayAgain = false;
        state.impRoundTimes = [];
        state.impRoundResults = [];
        state.impVotes = {};
        startImpostorRound();
    }

    function startImpostorRound() {
        // O alvo e os impostores são sorteados uma única vez por partida.
        const minMs = 100;
        const maxMs = 10000;
        const rawMs = minMs + Math.random() * (maxMs - minMs);
        state.targetTimeMs = Math.round(rawMs / 100) * 100;

        const shuffled = shuffle([...state.players.map(p => p.name)]);
        state.impImpostorNames = shuffled.slice(0, state.impImpostorCount);

        state.impImpostorMargins = {};
        state.impImpostorNames.forEach(name => {
            state.impImpostorMargins[name] = generateMarginForTarget(state.targetTimeMs);
        });

        state.impRevealOrder = shuffle([...state.players.map(p => p.name)]);
        state.impRevealIndex = 0;

        renderImpostorReveal();
        showScreen('impReveal');
    }

    function generateMarginForTarget(targetMs) {
        // A faixa mostrada ao impostor sempre contém o tempo verdadeiro.
        const targetSec = targetMs / 1000;
        const lo = Math.min(5, Math.max(0, Math.floor(targetSec) - 2));
        const hi = lo + 5;
        return { lo, hi };
    }

    function formatMargin(margin) {
        return `de ${margin.lo} a ${margin.hi}s`;
    }

    function renderImpostorReveal() {
        const actorName = state.impRevealOrder[state.impRevealIndex];
        const isLast = state.impRevealIndex === state.impRevealOrder.length - 1;

        document.getElementById('impRevealBadge').innerText = `Rodada ${state.impRound}`;
        document.getElementById('impRevealActorName').innerText = actorName;

        const cardSecret = document.getElementById('impCardSecret');
        cardSecret.classList.remove('flipped');
        const back = document.getElementById('impCardBack');
        back.classList.remove('is-impostor');
        const secretContent = document.getElementById('impSecretContent');
        secretContent.classList.remove('is-impostor-text');
        const secretLabel = document.getElementById('impSecretLabel');
        const oldHint = back.querySelector('.card-back-hint');
        if (oldHint) oldHint.remove();

        const isImpostor = state.impImpostorNames.includes(actorName);
        if (isImpostor) {
            back.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            secretContent.innerText = 'IMPOSTOR';
            const hintEl = document.createElement('p');
            hintEl.className = 'card-back-hint';
            hintEl.innerText = `Faixa: ${formatMargin(state.impImpostorMargins[actorName])}`;
            back.appendChild(hintEl);
        } else {
            secretLabel.innerText = 'Tempo real';
            secretContent.innerText = formatTargetTime(state.targetTimeMs);
        }

        const nextBtn = document.getElementById('impNextPlayerBtn');
        nextBtn.classList.add('hidden');
        nextBtn.innerHTML = isLast
            ? '<i data-lucide="arrow-right"></i> Sortear quem começa'
            : '<i data-lucide="arrow-right"></i> Passar';
        refreshIcons();
    }

    // Click no card
    document.getElementById('impCardSecret').addEventListener('click', function() {
        if (this.classList.contains('flipped')) return;
        this.classList.add('flipped');
        document.getElementById('impNextPlayerBtn').classList.remove('hidden');
        refreshIcons();
    });

    let revealAdvancing = false;
    document.getElementById('impNextPlayerBtn').addEventListener('click', () => {
        if (revealAdvancing) return;
        revealAdvancing = true;

        const nextBtn = document.getElementById('impNextPlayerBtn');
        const card = document.getElementById('impCardSecret');
        nextBtn.classList.add('hidden');
        nextBtn.disabled = true;
        card.classList.remove('flipped');

        // A carta usa uma transição CSS de 0.6s.
        setTimeout(() => {
            state.impRevealIndex++;
            nextBtn.disabled = false;
            revealAdvancing = false;

            if (state.impRevealIndex >= state.impRevealOrder.length) {
                startImpostorSort();
            } else {
                renderImpostorReveal();
            }
        }, 650);
    });

    function startImpostorSort() {
        showScreen('impSort');
        const sortNameEl = document.getElementById('impSortName');
        const startBtn = document.getElementById('impStartRoundBtn');
        startBtn.classList.add('hidden');
        sortNameEl.classList.remove('picked');
        sortNameEl.classList.add('rolling');
        sortNameEl.innerText = '...';

        const totalDuration = 2500;
        const startTime = Date.now();
        let lastChange = 0;

        function roll() {
            const elapsed = Date.now() - startTime;
            if (elapsed >= totalDuration) {
                const picked = state.players[Math.floor(Math.random() * state.players.length)].name;
                state.impFirstSpeaker = picked;
                sortNameEl.classList.remove('rolling');
                sortNameEl.classList.add('picked');
                sortNameEl.innerText = picked;
                startBtn.classList.remove('hidden');
                if (window.confetti) confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
                return;
            }
            const remaining = totalDuration - elapsed;
            const interval = remaining < 500 ? 200 : (remaining < 1200 ? 130 : 80);
            if (Date.now() - lastChange >= interval) {
                const randomName = state.players[Math.floor(Math.random() * state.players.length)].name;
                sortNameEl.innerText = randomName;
                lastChange = Date.now();
            }
            requestAnimationFrame(roll);
        }
        roll();
    }

    document.getElementById('impStartRoundBtn').addEventListener('click', () => {
        // Monta fila a partir do sorteado
        const names = state.players.map(p => p.name);
        const startIdx = names.indexOf(state.impFirstSpeaker);
        state.impRoundQueue = [];
        for (let i = 0; i < names.length; i++) {
            state.impRoundQueue.push(names[(startIdx + i) % names.length]);
        }
        state.impQueueIndex = 0;
        state.impTimerRunning = false;
        showImpostorActionScreen();
    });

    function showImpostorActionScreen() {
        const actorName = state.impRoundQueue[state.impQueueIndex];
        state.impCurrentActor = actorName;

        document.getElementById('roundBadge').innerText = `Rodada ${state.impRound}`;
        document.getElementById('targetTimeDisplay').innerText = '???';
        document.getElementById('turnActorName').innerText = actorName;
        document.getElementById('turnSub').innerText = 'Passe o celular para ele(a)';

        const timerBtn = document.getElementById('timerBtn');
        timerBtn.classList.remove('running');
        document.getElementById('timerBtnLabel').innerText = 'PLAY';
        document.getElementById('actionHint').innerText = 'Toque para iniciar o cronômetro';

        showScreen('action');
    }

    // Botão unificado do timer — detecta modo
    document.getElementById('timerBtn').addEventListener('click', () => {
        if (state.mode === 'party') return; // party usa o listener já registrado

        // Impostor
        if (!state.impTimerRunning) {
            playBeep();
            state.impTimerRunning = true;
            state.impTimerStartTs = performance.now();
            document.getElementById('timerBtn').classList.add('running');
            document.getElementById('timerBtnLabel').innerText = 'STOP';
            document.getElementById('actionHint').innerText = 'Toque para parar no momento certo!';
        } else {
            const elapsed = performance.now() - state.impTimerStartTs;
            state.impTimerRunning = false;
            document.getElementById('timerBtn').classList.remove('running');
            document.getElementById('timerBtnLabel').innerText = 'PLAY';

            const actorName = state.impRoundQueue[state.impQueueIndex];
            state.impRoundTimes.push({
                round: state.impRound,
                name: actorName,
                ms: Math.round(elapsed)
            });

            state.impQueueIndex++;

            if (state.impQueueIndex < state.impRoundQueue.length) {
                // Mostra o tempo que ele colocou antes de passar
                showImpTimeReveal(actorName, Math.round(elapsed), () => {
                    showImpostorActionScreen();
                });
            } else {
                showImpTimeReveal(actorName, Math.round(elapsed), () => {
                    showImpostorRoundEnd();
                });
            }
        }
    });

    function showImpTimeReveal(name, ms, callback) {
        // Reaproveita o overlay de transição com o tempo
        const overlay = document.getElementById('transitionOverlay');
        document.getElementById('transitionLabel').innerText = name;
        document.getElementById('transitionName').innerText = formatPlayedTime(ms);
        document.getElementById('transitionSub').innerText = 'Tempo que você colocou';
        overlay.classList.remove('hidden');
        void overlay.offsetWidth;
        overlay.classList.add('visible');
        setTimeout(() => {
            overlay.classList.remove('visible');
            setTimeout(() => {
                overlay.classList.add('hidden');
                if (callback) callback();
            }, 350);
        }, 1500);
    }

    function showImpostorRoundEnd() {
        showScreen('impRoundEnd');
        document.getElementById('impRoundEndBadge').innerText = `Rodada ${state.impRound}`;

        const list = document.getElementById('impResultsList');
        list.innerHTML = '';

        for (let round = 1; round <= state.impRound; round++) {
            const roundEntries = state.impRoundTimes.filter(t => t.round === round);
            if (!roundEntries.length) continue;

            const heading = document.createElement('p');
            heading.className = 'panel-subtitle';
            heading.style.marginTop = round === 1 ? '0' : '0.75rem';
            heading.innerText = `Rodada ${round}`;
            list.appendChild(heading);

            roundEntries.forEach(t => {
                const row = document.createElement('div');
                row.className = 'result-row revealed';
                row.innerHTML = `
                    <span class="result-name"></span>
                    <span class="result-time">${formatPlayedTime(t.ms)}</span>
                `;
                row.querySelector('.result-name').textContent = t.name;
                list.appendChild(row);
            });
        }

        const addBtn = document.getElementById('impAddRoundBtn');
        const hint = document.getElementById('impRoundEndHint');
        const canAddMore = state.impRound < state.impMaxRounds;

        addBtn.disabled = !canAddMore;
        addBtn.style.opacity = canAddMore ? '1' : '0.4';
        hint.innerText = `Rodada ${state.impRound} de ${state.impMaxRounds}`;
    }

    document.getElementById('impAddRoundBtn').addEventListener('click', () => {
        if (state.impRound >= state.impMaxRounds) return;

        state.impRound++;
        state.impRoundQueue = [];
        state.impQueueIndex = 0;
        state.impTimerRunning = false;

        // Mantém alvo, impostores e faixas. Só sorteia quem começa a nova tentativa.
        startImpostorSort();
    });

    document.getElementById('impVoteBtn').addEventListener('click', () => {
        state.impVotes = {};
        state.impVoteOrder = shuffle(state.players.map(p => p.name));
        state.impVoteIndex = 0;
        showScreen('impVote');
        renderImpostorVote();
    });

    function renderImpostorVote() {
        const grid = document.getElementById('impVoteGrid');
        const voter = state.impVoteOrder[state.impVoteIndex];
        const title = document.getElementById('impVoteTitle');
        const timer = document.getElementById('impVoteTimer');
        const status = document.getElementById('impVoteStatus');

        grid.innerHTML = '';
        title.innerText = `Vez de ${voter}`;
        timer.innerText = 'Passe o celular para essa pessoa e escolha quem ela suspeita ser o impostor.';
        status.classList.add('hidden');

        state.players
            .filter(p => p.name !== voter)
            .forEach(p => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'vote-btn';
                btn.textContent = p.name;
                btn.addEventListener('click', () => {
                    if (Object.prototype.hasOwnProperty.call(state.impVotes, voter)) return;

                    state.impVotes[voter] = p.name;
                    status.classList.remove('hidden');
                    status.querySelector('span').textContent = 'Voto registrado';

                    const isLastVote = state.impVoteIndex === state.impVoteOrder.length - 1;
                    if (isLastVote) {
                        setTimeout(resolveImpostorVote, 650);
                        return;
                    }

                    const nextVoter = state.impVoteOrder[state.impVoteIndex + 1];
                    setTimeout(() => {
                        showTransition(
                            'Voto registrado',
                            nextVoter,
                            'Passe o celular para a próxima pessoa',
                            () => {
                                state.impVoteIndex++;
                                renderImpostorVote();
                            }
                        );
                    }, 500);
                });
                grid.appendChild(btn);
            });
    }

    function resolveImpostorVote() {
        const counts = {};
        Object.values(state.impVotes).forEach(name => {
            counts[name] = (counts[name] || 0) + 1;
        });

        const highestVotes = Math.max(0, ...Object.values(counts));
        const leaders = Object.keys(counts).filter(name => counts[name] === highestVotes);
        const empate = leaders.length !== 1;
        const escolhidoNome = empate ? null : leaders[0];
        const acertou = !empate && state.impImpostorNames.includes(escolhidoNome);

        const icon = document.getElementById('impFinalIcon');
        const title = document.getElementById('impFinalTitle');
        const sub = document.getElementById('impFinalSub');

        const voteLabel = document.getElementById('impFinalVoteLabel');
        voteLabel.innerText = empate
            ? `Empate na votação: ${leaders.join(', ')}`
            : `Mais votado: ${escolhidoNome} (${highestVotes} ${highestVotes === 1 ? 'voto' : 'votos'})`;

        const check = document.getElementById('impFinalCheck');
        check.innerText = empate
            ? 'A votação terminou empatada'
            : (acertou ? 'Ele era um dos impostores' : 'Ele não era impostor');

        document.getElementById('impFinalRealTime').innerText = formatTargetTime(state.targetTimeMs);

        const impLabel = state.impImpostorNames.length === 1 ? 'O impostor era' : 'Os impostores eram';
        document.getElementById('impFinalImpostorLabel').innerText = impLabel;

        const impContainer = document.getElementById('impFinalImpostors');
        impContainer.innerHTML = '';
        state.impImpostorNames.forEach(name => {
            const chip = document.createElement('span');
            chip.className = 'result-impostor-chip';
            chip.innerText = `${name} (${formatMargin(state.impImpostorMargins[name])})`;
            impContainer.appendChild(chip);
        });

        if (acertou) {
            icon.className = 'result-icon win';
            title.innerText = 'Vitória dos jogadores!';
            sub.innerText = 'A maioria identificou um dos impostores 🎉';
            if (window.confetti) confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        } else {
            icon.className = 'result-icon';
            title.innerText = 'Vitória do impostor!';
            sub.innerText = empate
                ? 'A votação empatou. O impostor venceu 😈'
                : 'O grupo escolheu a pessoa errada 😈';
        }

        showScreen('impFinal');
        refreshIcons();
    }

    document.getElementById('impPlayAgainBtn').addEventListener('click', () => {
        // Reseta e volta pro config do impostor
        state.impRound = 1;
        state.impPlayAgain = false;
        state.impImpostorNames = [];
        state.impImpostorMargins = {};
        state.impRoundTimes = [];
        state.impRoundQueue = [];
        state.impQueueIndex = 0;
        state.impVotes = {};
        state.impVoteOrder = [];
        state.impVoteIndex = 0;
        showScreen('config');
        // Reativa o modo impostor
        document.querySelectorAll('#configScreen .segment-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.mode === 'impostor');
        });
        state.mode = 'impostor';
        document.getElementById('partySetup').classList.add('hidden');
        document.getElementById('impostorSetup').classList.remove('hidden');
        document.getElementById('rulesParty').classList.add('hidden');
        document.getElementById('rulesImpostor').classList.remove('hidden');
        refreshImpostorLimits();
        refreshIcons();
    });

    // ============================================================
    // ============== MODO ONLINE =================================
    // ============================================================
    // Mesmo padrão dos outros jogos: sala com código de 6 caracteres,
    // Firebase Auth anônimo + Firestore em tempo real (onSnapshot).
    // Coleção: acerteotempo_rooms. O anfitrião avança as fases.
    const ONLINE_MAX_PLAYERS = 10;
    const ONLINE_CODE_LENGTH = 6;

    function onlinePlayers(room) {
        if (!room || !room.jogadores) return [];
        return Object.entries(room.jogadores).map(([uid, p]) => ({ uid, ...p }));
    }
    function onlineName(room, uid) {
        return room?.jogadores?.[uid]?.nome || '?';
    }
    function drawTargetMs() {
        const rawMs = 100 + Math.random() * (10000 - 100);
        return Math.round(rawMs / 100) * 100;
    }
    function showLoading(text = 'Carregando...') {
        document.getElementById('loadingText').innerText = text;
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }
    function hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    function askName(callback) {
        const nameModal = document.getElementById('nameModal');
        const nameInput = document.getElementById('nameInput');
        nameInput.value = savedMyName();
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
            rememberMyName(v); cleanup(); callback(v);
        };
        const onCancel = () => { cleanup(); callback(null); };
        nameInput.addEventListener('keydown', onKey);
        document.getElementById('confirmNameBtn').addEventListener('click', onConfirm);
        document.getElementById('cancelNameBtn').addEventListener('click', onCancel);
    }

    window.__acerteOnAuthUser = function onAuthUser(user) {
        if (user) {
            state.online.uid = user.uid;
            if (state.online.pendingAction) {
                const act = state.online.pendingAction;
                state.online.pendingAction = null;
                if (act.type === 'create') doCreateRoom(act.name);
                else if (act.type === 'join') doJoinRoom(act.code, act.name);
            }
        }
    };

    async function ensureAuth() {
        try {
            await ensureFirebase();
            state.online.uid = await signInAnon();
            return true;
        } catch (e) {
            showAlert('Erro de autenticação. Verifique se o login anônimo está ativado no Firebase.');
            console.error(e);
            return false;
        }
    }

    document.getElementById('modeLocalBtn').addEventListener('click', () => {
        state.gameMode = 'local';
        showScreen('config');
    });
    document.getElementById('modeOnlineBtn').addEventListener('click', async () => {
        state.gameMode = 'online';
        state.online.roomCodeVisible = false;
        showScreen('onlineMenu');
        const ok = await ensureAuth();
        if (!ok) { state.gameMode = null; showScreen('modeMenu'); }
    });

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
                const check = await getDoc(doc(db, 'acerteotempo_rooms', code));
                exists = check.exists();
                tries++;
            }
            if (exists) { hideLoading(); showAlert('Não foi possível gerar um código único.'); return; }
            const roomRef = doc(db, 'acerteotempo_rooms', code);
            await setDoc(roomRef, {
                codigo: code,
                criadorId: state.online.uid,
                criadoEm: serverTimestamp(),
                status: 'lobby',
                config: { modo: 'party', meta: 5, impostores: 1 },
                jogadores: {
                    [state.online.uid]: { nome: state.online.playerName, pronto: false }
                },
                jogo: null
            });
            state.online.roomCode = code;
            state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
            state.online.isHost = true;
            state.online.roomCodeVisible = false;
            hideLoading();
            listenToRoom(code);
        } catch (err) {
            hideLoading();
            console.error(err);
            showAlert('Erro ao criar sala: ' + err.message);
        }
    }

    document.getElementById('joinRoomBtn').addEventListener('click', () => {
        if (state.gameMode !== 'online') return;
        const code = document.getElementById('joinCodeInput').value.trim().toUpperCase();
        if (code.length !== ONLINE_CODE_LENGTH) { showAlert('Digite um código de 6 caracteres'); return; }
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
            const roomRef = doc(db, 'acerteotempo_rooms', code);
            const snap = await getDoc(roomRef);
            if (!snap.exists()) { hideLoading(); showAlert('Sala não encontrada'); return; }
            const roomData = snap.data();
            if (roomData.status !== 'lobby') { hideLoading(); showAlert('A partida já começou'); return; }
            const players = Object.values(roomData.jogadores || {});
            if (players.length >= ONLINE_MAX_PLAYERS) { hideLoading(); showAlert('Sala cheia'); return; }
            const meuNome = state.online.playerName.toLowerCase();
            if (players.some(p => p.nome && p.nome.toLowerCase() === meuNome)) {
                hideLoading(); showAlert('Já tem alguém com esse nome'); return;
            }
            await updateDoc(roomRef, {
                [`jogadores.${state.online.uid}`]: { nome: state.online.playerName, pronto: false }
            });
            state.online.roomCode = code;
            state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
            state.online.isHost = false;
            state.online.roomCodeVisible = false;
            hideLoading();
            listenToRoom(code);
        } catch (err) {
            hideLoading();
            console.error(err);
            showAlert('Erro ao entrar: ' + err.message);
        }
    }

    function listenToRoom(code) {
        if (state.online.unsubscribeRoom) state.online.unsubscribeRoom();
        const roomRef = doc(db, 'acerteotempo_rooms', code);
        state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
        state.online.unsubscribeRoom = onSnapshot(roomRef, (snap) => {
            if (state.gameMode !== 'online') return;
            if (!snap.exists()) {
                showAlert('A sala foi encerrada');
                cleanupOnline();
                showScreen('onlineMenu');
                return;
            }
            state.online.roomData = snap.data();
            state.online.isHost = state.online.roomData.criadorId === state.online.uid;
            if (!state.online.roomData.jogadores?.[state.online.uid]) {
                showAlert('Você foi removido da sala');
                cleanupOnline();
                showScreen('onlineMenu');
                return;
            }
            const status = state.online.roomData.status;
            if (status === 'lobby') renderLobby();
            else if (status === 'sorteio') renderOnlineDraw();
            else if (status === 'revelacao') renderOnlineReveal();
            else if (status === 'jogando') renderOnlineAction();
            else if (status === 'resultadoRodada') renderOnlineResults();
            else if (status === 'fimRodada') renderOnlineRoundEnd();
            else if (status === 'votacao') renderOnlineVote();
            else if (status === 'resultado') renderOnlineFinal();
            else if (status === 'fim') renderOnlineWinner();
            if (state.online.isHost) maybeAdvanceOnline(status);
        }, (err) => { console.error('Listener error:', err); });
    }

    function cleanupOnline() {
        if (state.online.unsubscribeRoom) state.online.unsubscribeRoom();
        state.online.playerName = null;
        state.online.roomCode = null;
        state.online.roomRef = null; try { sessionStorage.removeItem('rally:inRoom'); } catch (e) {}
        state.online.roomData = null;
        state.online.unsubscribeRoom = null;
        state.online.isHost = false;
        state.online.pendingAction = null;
        state.online.roomCodeVisible = false;
        state.online.lastPhaseKey = null;
        state.online.renderKey = null;
        state.online.timerRunning = false;
    }

    async function leaveRoom() {
        const ref = state.online.roomRef;
        const wasHost = state.online.isHost;
        const uid = state.online.uid;
        cleanupOnline();
        try {
            if (ref && wasHost) await deleteDoc(ref);
            else if (ref && uid) await updateDoc(ref, { [`jogadores.${uid}`]: deleteField() });
        } catch (e) { /* sala pode já ter sumido */ }
    }

    // ---------- LOBBY ----------
    function renderLobby() {
        showScreen('lobby');
        const room = state.online.roomData;
        const codeEl = document.getElementById('lobbyRoomCode');
        codeEl.innerText = state.online.roomCode;
        codeEl.classList.toggle('masked', !state.online.roomCodeVisible);
        const toggleBtn = document.getElementById('roomCodeToggle');
        toggleBtn.innerHTML = state.online.roomCodeVisible
            ? '<i data-lucide="eye-off"></i>' : '<i data-lucide="eye"></i>';
        toggleBtn.setAttribute('aria-label', state.online.roomCodeVisible ? 'Esconder código' : 'Mostrar código');

        const players = onlinePlayers(room);
        const config = room.config || { modo: 'party', meta: 5, impostores: 1 };
        const hostConfig = document.getElementById('hostConfig');
        if (state.online.isHost) {
            hostConfig.classList.remove('hidden');
            document.querySelectorAll('#onlineModeGroup .segment-btn').forEach(b =>
                b.classList.toggle('active', b.dataset.mode === config.modo));
            document.querySelectorAll('#onlineMetaGroupChips .chip-btn').forEach(b =>
                b.classList.toggle('active', parseInt(b.dataset.value, 10) === config.meta));
            const maxImp = getMaxImpostors(players.length);
            document.querySelectorAll('#onlineImpGroupChips .chip-btn').forEach(b => {
                const v = parseInt(b.dataset.value, 10);
                b.disabled = v > maxImp;
                b.style.display = v > maxImp ? 'none' : '';
                b.classList.toggle('active', v === Math.min(config.impostores, Math.max(1, maxImp)));
            });
            document.getElementById('onlineImpHint').textContent = players.length < 3
                ? 'O modo Impostor precisa de pelo menos 3 jogadores.'
                : `Limite atual: até ${maxImp} impostor${maxImp > 1 ? 'es' : ''}.`;
        } else {
            hostConfig.classList.add('hidden');
        }
        document.getElementById('onlineMetaGroup').classList.toggle('hidden', config.modo !== 'party');
        document.getElementById('onlineImpGroup').classList.toggle('hidden', config.modo !== 'impostor');

        document.getElementById('playerCount').innerText = `${players.length} / ${ONLINE_MAX_PLAYERS}`;
        const list = document.getElementById('playersList');
        list.innerHTML = '';
        players.forEach(p => {
            const li = document.createElement('li');
            li.className = 'player-item' + (p.uid === room.criadorId ? ' host' : '');
            li.innerHTML = `
                <span>${escapeHtml(p.nome)}${p.uid === room.criadorId ? ' 👑' : ''}</span>
                <span class="player-ready ${p.pronto ? 'ready' : 'not-ready'}">${p.pronto ? 'Pronto' : 'Aguardando'}</span>
            `;
            list.appendChild(li);
        });

        const startBtn = document.getElementById('startGameOnlineBtn');
        const readyBtn = document.getElementById('readyBtn');
        const me = room.jogadores[state.online.uid];
        const minPlayers = config.modo === 'impostor' ? 3 : 2;
        if (state.online.isHost) {
            startBtn.classList.remove('hidden');
            readyBtn.classList.add('hidden');
            const convidados = players.filter(p => p.uid !== state.online.uid);
            startBtn.disabled = !(convidados.every(p => p.pronto) && players.length >= minPlayers);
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
        refreshIcons();
    }

    document.getElementById('roomCodeToggle').addEventListener('click', () => {
        state.online.roomCodeVisible = !state.online.roomCodeVisible;
        renderLobby();
    });
    document.querySelectorAll('#onlineModeGroup .segment-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!state.online.isHost) return;
            await updateDoc(state.online.roomRef, {
                config: { ...state.online.roomData.config, modo: btn.dataset.mode }
            });
        });
    });
    document.querySelectorAll('#onlineMetaGroupChips .chip-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!state.online.isHost) return;
            await updateDoc(state.online.roomRef, {
                config: { ...state.online.roomData.config, meta: parseInt(btn.dataset.value, 10) }
            });
        });
    });
    document.querySelectorAll('#onlineImpGroupChips .chip-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!state.online.isHost || btn.disabled) return;
            await updateDoc(state.online.roomRef, {
                config: { ...state.online.roomData.config, impostores: parseInt(btn.dataset.value, 10) }
            });
        });
    });
    document.getElementById('readyBtn').addEventListener('click', async () => {
        const me = state.online.roomData?.jogadores?.[state.online.uid];
        if (!me) return;
        await updateDoc(state.online.roomRef, { [`jogadores.${state.online.uid}.pronto`]: !me.pronto });
    });
    document.getElementById('startGameOnlineBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        showLoading('Iniciando partida...');
        try { await startOnlineGame(); } finally { hideLoading(); }
    });

    // ---------- INICIAR / RODADAS ----------
    function onlineOrder(players) {
        const uids = players.map(p => p.uid);
        const startIdx = Math.floor(Math.random() * uids.length);
        return uids.map((_, i) => uids[(startIdx + i) % uids.length]);
    }

    async function startOnlineGame() {
        const room = state.online.roomData;
        const players = onlinePlayers(room);
        const config = room.config;
        const alvoMs = drawTargetMs();
        const jogadores = {};
        players.forEach(p => { jogadores[p.uid] = { nome: p.nome, pronto: true, viuPapel: false }; });

        if (config.modo === 'party') {
            const pontos = {};
            players.forEach(p => { pontos[p.uid] = 0; });
            await updateDoc(state.online.roomRef, {
                status: 'sorteio',
                jogadores,
                jogo: {
                    modo: 'party', rodada: 1, alvoMs, meta: config.meta,
                    ordem: onlineOrder(players), turno: 0, tempos: {}, pontos,
                    vencedores: [], campeao: null
                }
            });
        } else {
            const impostorCount = Math.min(config.impostores, getMaxImpostors(players.length));
            const shuffled = shuffle(players.map(p => p.uid));
            const impostorIds = shuffled.slice(0, impostorCount);
            const margens = {};
            impostorIds.forEach(uid => { margens[uid] = generateMarginForTarget(alvoMs); });
            await updateDoc(state.online.roomRef, {
                status: 'revelacao',
                jogadores,
                jogo: {
                    modo: 'impostor', rodada: 1, alvoMs, impostorIds, margens,
                    ordem: onlineOrder(players), turno: 0, tempos: [], votos: {},
                    resultado: null
                }
            });
        }
    }

    async function maybeAdvanceOnline(status) {
        const room = state.online.roomData;
        if (!room || !room.jogo) return;
        const jogo = room.jogo;
        const players = onlinePlayers(room);

        if (status === 'revelacao') {
            if (players.length && players.every(p => p.viuPapel)) {
                const key = 'revelacao-' + jogo.rodada;
                if (state.online.lastPhaseKey === key) return;
                state.online.lastPhaseKey = key;
                await updateDoc(state.online.roomRef, { status: 'jogando' });
            }
        } else if (status === 'jogando') {
            if (jogo.turno >= (jogo.ordem || []).length) {
                const key = `jogando-${jogo.modo}-${jogo.rodada}`;
                if (state.online.lastPhaseKey === key) return;
                state.online.lastPhaseKey = key;
                if (jogo.modo === 'party') {
                    const diffs = jogo.ordem.map(uid => ({
                        uid, ms: jogo.tempos[uid], diff: Math.abs(jogo.tempos[uid] - jogo.alvoMs)
                    }));
                    const minDiff = Math.min(...diffs.map(d => d.diff));
                    const vencedores = diffs.filter(d => d.diff === minDiff).map(d => d.uid);
                    const pontos = { ...jogo.pontos };
                    vencedores.forEach(uid => { pontos[uid] = (pontos[uid] || 0) + 1; });
                    const campeao = jogo.ordem.find(uid => pontos[uid] >= jogo.meta) || null;
                    await updateDoc(state.online.roomRef, {
                        status: 'resultadoRodada',
                        'jogo.pontos': pontos,
                        'jogo.vencedores': vencedores,
                        'jogo.campeao': campeao
                    });
                } else {
                    await updateDoc(state.online.roomRef, { status: 'fimRodada' });
                }
            }
        } else if (status === 'votacao') {
            const votos = jogo.votos || {};
            if (players.length && players.every(p => votos[p.uid] !== undefined)) {
                const key = 'votacao-' + jogo.rodada;
                if (state.online.lastPhaseKey === key) return;
                state.online.lastPhaseKey = key;
                const counts = {};
                Object.values(votos).forEach(uid => { counts[uid] = (counts[uid] || 0) + 1; });
                const highest = Math.max(0, ...Object.values(counts));
                const leaders = Object.keys(counts).filter(uid => counts[uid] === highest);
                const empate = leaders.length !== 1;
                const escolhido = empate ? null : leaders[0];
                await updateDoc(state.online.roomRef, {
                    status: 'resultado',
                    'jogo.resultado': {
                        empate, escolhido, votos: highest,
                        acertou: !empate && jogo.impostorIds.includes(escolhido)
                    }
                });
            }
        }
    }

    // ---------- SORTEIO (Rei da Festa) ----------
    function renderOnlineDraw() {
        showScreen('onlineDraw');
        const room = state.online.roomData;
        const jogo = room.jogo;
        document.getElementById('onlineDrawBadge').innerText = `Rodada ${jogo.rodada}`;
        document.getElementById('onlineDrawTime').innerText = formatTargetTime(jogo.alvoMs);
        document.getElementById('onlineStartRoundBtn').classList.toggle('hidden', !state.online.isHost);
        document.getElementById('onlineDrawWait').classList.toggle('hidden', state.online.isHost);
        refreshIcons();
    }
    document.getElementById('onlineStartRoundBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        await updateDoc(state.online.roomRef, { status: 'jogando' });
    });

    // ---------- REVELAÇÃO (Impostor) ----------
    function renderOnlineReveal() {
        showScreen('onlineReveal');
        const room = state.online.roomData;
        const jogo = room.jogo;
        const me = room.jogadores[state.online.uid];
        const key = 'reveal-' + jogo.rodada;
        document.getElementById('onlineRevealBadge').innerText = `Rodada ${jogo.rodada}`;
        document.getElementById('onlineRevealName').innerText = me.nome;

        if (state.online.renderKey !== key) {
            state.online.renderKey = key;
            state.online.roleRevealed = false;
            const card = document.getElementById('onlineCardSecret');
            card.classList.remove('flipped');
            const back = document.getElementById('onlineCardBack');
            back.classList.remove('is-impostor');
            const content = document.getElementById('onlineSecretContent');
            content.classList.remove('is-impostor-text');
            const label = document.getElementById('onlineSecretLabel');
            const oldHint = back.querySelector('.card-back-hint');
            if (oldHint) oldHint.remove();

            if (jogo.impostorIds.includes(state.online.uid)) {
                back.classList.add('is-impostor');
                content.classList.add('is-impostor-text');
                label.innerText = 'Você é';
                content.innerText = 'IMPOSTOR';
                const hintEl = document.createElement('p');
                hintEl.className = 'card-back-hint';
                hintEl.innerText = `Faixa: ${formatMargin(jogo.margens[state.online.uid])}`;
                back.appendChild(hintEl);
            } else {
                label.innerText = 'Tempo real';
                content.innerText = formatTargetTime(jogo.alvoMs);
            }
        }
        const confirmed = !!me.viuPapel;
        document.getElementById('onlineRevealConfirmBtn').classList.toggle(
            'hidden', confirmed || !state.online.roleRevealed);
        document.getElementById('onlineRevealWait').classList.toggle('hidden', !confirmed);
        refreshIcons();
    }
    document.getElementById('onlineCardSecret').addEventListener('click', function () {
        if (this.classList.contains('flipped')) return;
        this.classList.add('flipped');
        state.online.roleRevealed = true;
        const me = state.online.roomData?.jogadores?.[state.online.uid];
        if (!me?.viuPapel) document.getElementById('onlineRevealConfirmBtn').classList.remove('hidden');
        refreshIcons();
    });
    document.getElementById('onlineRevealConfirmBtn').addEventListener('click', async () => {
        document.getElementById('onlineRevealConfirmBtn').classList.add('hidden');
        document.getElementById('onlineRevealWait').classList.remove('hidden');
        await updateDoc(state.online.roomRef, {
            [`jogadores.${state.online.uid}.viuPapel`]: true
        });
    });

    // ---------- VEZ DO JOGADOR ----------
    function renderOnlineAction() {
        showScreen('onlineAction');
        const room = state.online.roomData;
        const jogo = room.jogo;
        const currentUid = jogo.ordem[jogo.turno];
        const isMine = currentUid === state.online.uid;
        const key = `action-${jogo.modo}-${jogo.rodada}-${jogo.turno}`;

        document.getElementById('onlineRoundBadge').innerText = `Rodada ${jogo.rodada}`;
        document.getElementById('onlineTargetDisplay').innerText =
            jogo.modo === 'party' ? formatTargetTime(jogo.alvoMs) : '???';
        document.getElementById('onlineTurnName').innerText = onlineName(room, currentUid);
        document.getElementById('onlineTurnSub').innerText = isMine
            ? 'É a sua vez!' : `Vez de ${onlineName(room, currentUid)} — aguarde`;

        if (state.online.renderKey !== key) {
            state.online.renderKey = key;
            state.online.timerRunning = false;
            const btn = document.getElementById('onlineTimerBtn');
            btn.classList.remove('running');
            btn.disabled = !isMine;
            document.getElementById('onlineTimerLabel').innerText = 'PLAY';
            document.getElementById('onlineActionHint').innerText = isMine
                ? 'Toque para iniciar o cronômetro'
                : 'O cronômetro é no celular de quem está jogando';
        }

        // Quem já jogou nesta rodada
        const done = document.getElementById('onlineDoneList');
        done.innerHTML = '';
        const entries = jogo.modo === 'party'
            ? jogo.ordem.filter(uid => jogo.tempos[uid] !== undefined)
                .map(uid => ({ uid, ms: jogo.tempos[uid] }))
            : (jogo.tempos || []).filter(t => t.rodada === jogo.rodada);
        entries.forEach(t => {
            const row = document.createElement('div');
            row.className = 'result-row revealed';
            row.innerHTML = `<span class="result-name"></span><span class="result-time">${formatPlayedTime(t.ms)}</span>`;
            row.querySelector('.result-name').textContent = onlineName(room, t.uid);
            done.appendChild(row);
        });
        refreshIcons();
    }

    document.getElementById('onlineTimerBtn').addEventListener('click', async () => {
        const room = state.online.roomData;
        if (!room || room.status !== 'jogando') return;
        const jogo = room.jogo;
        if (jogo.ordem[jogo.turno] !== state.online.uid) return;

        if (!state.online.timerRunning) {
            playBeep();
            state.online.timerRunning = true;
            state.online.timerStartTs = performance.now();
            document.getElementById('onlineTimerBtn').classList.add('running');
            document.getElementById('onlineTimerLabel').innerText = 'STOP';
            document.getElementById('onlineActionHint').innerText = 'Toque para parar no momento certo!';
            return;
        }
        const elapsed = Math.round(performance.now() - state.online.timerStartTs);
        state.online.timerRunning = false;
        const btn = document.getElementById('onlineTimerBtn');
        btn.classList.remove('running');
        btn.disabled = true;
        document.getElementById('onlineTimerLabel').innerText = 'PLAY';
        document.getElementById('onlineActionHint').innerText =
            `Você parou a ${formatPlayedTime(elapsed)}`;

        if (jogo.modo === 'party') {
            await updateDoc(state.online.roomRef, {
                [`jogo.tempos.${state.online.uid}`]: elapsed,
                'jogo.turno': jogo.turno + 1
            });
        } else {
            await updateDoc(state.online.roomRef, {
                'jogo.tempos': [...(jogo.tempos || []),
                    { rodada: jogo.rodada, uid: state.online.uid, ms: elapsed }],
                'jogo.turno': jogo.turno + 1
            });
        }
    });

    // ---------- RESULTADOS DA RODADA (Rei da Festa) ----------
    function renderOnlineResults() {
        showScreen('onlineResults');
        const room = state.online.roomData;
        const jogo = room.jogo;
        document.getElementById('onlineResultsBadge').innerText = `Rodada ${jogo.rodada}`;
        document.getElementById('onlineResultsSub').innerText =
            `Alvo era ${formatTargetTime(jogo.alvoMs)} — meta: ${jogo.meta} pts`;

        const list = document.getElementById('onlineResultsList');
        list.innerHTML = '';
        jogo.ordem.forEach(uid => {
            const row = document.createElement('div');
            row.className = 'result-row revealed' + (jogo.vencedores.includes(uid) ? ' is-winner' : '');
            row.innerHTML = `
                <span class="result-name"></span>
                <span class="result-time">${formatPlayedTime(jogo.tempos[uid])}${jogo.vencedores.includes(uid) ? '<span class="result-pts">+1 pt</span>' : ''} · ${jogo.pontos[uid] || 0} pts</span>
            `;
            row.querySelector('.result-name').textContent = onlineName(room, uid);
            list.appendChild(row);
        });

        const names = jogo.vencedores.map(uid => onlineName(room, uid));
        document.getElementById('onlineRoundWinnerName').innerText = names.join(' & ');
        document.getElementById('onlineRoundWinnerDetail').innerText = jogo.campeao
            ? `${onlineName(room, jogo.campeao)} atingiu a meta de ${jogo.meta} pontos!`
            : `Parou a ${formatPlayedTime(jogo.tempos[jogo.vencedores[0]])} — alvo era ${formatTargetTime(jogo.alvoMs)}`;

        const nextBtn = document.getElementById('onlineNextRoundBtn');
        nextBtn.classList.toggle('hidden', !state.online.isHost);
        nextBtn.innerHTML = jogo.campeao
            ? '<i data-lucide="trophy"></i> Ver o campeão'
            : '<i data-lucide="arrow-right"></i> Próxima Rodada';
        document.getElementById('onlineResultsWait').classList.toggle('hidden', state.online.isHost);
        refreshIcons();
    }
    document.getElementById('onlineNextRoundBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        const room = state.online.roomData;
        const jogo = room.jogo;
        if (jogo.campeao) {
            await updateDoc(state.online.roomRef, { status: 'fim' });
            return;
        }
        await updateDoc(state.online.roomRef, {
            status: 'sorteio',
            'jogo.rodada': jogo.rodada + 1,
            'jogo.alvoMs': drawTargetMs(),
            'jogo.ordem': onlineOrder(onlinePlayers(room)),
            'jogo.turno': 0,
            'jogo.tempos': {},
            'jogo.vencedores': []
        });
    });

    // ---------- FIM DE RODADA (Impostor) ----------
    function renderOnlineRoundEnd() {
        showScreen('onlineRoundEnd');
        const room = state.online.roomData;
        const jogo = room.jogo;
        document.getElementById('onlineRoundEndBadge').innerText = `Rodada ${jogo.rodada}`;
        const list = document.getElementById('onlineImpResultsList');
        list.innerHTML = '';
        for (let round = 1; round <= jogo.rodada; round++) {
            const entries = (jogo.tempos || []).filter(t => t.rodada === round);
            if (!entries.length) continue;
            const heading = document.createElement('p');
            heading.className = 'panel-subtitle';
            heading.style.marginTop = round === 1 ? '0' : '0.75rem';
            heading.innerText = `Rodada ${round}`;
            list.appendChild(heading);
            entries.forEach(t => {
                const row = document.createElement('div');
                row.className = 'result-row revealed';
                row.innerHTML = `<span class="result-name"></span><span class="result-time">${formatPlayedTime(t.ms)}</span>`;
                row.querySelector('.result-name').textContent = onlineName(room, t.uid);
                list.appendChild(row);
            });
        }
        const canAdd = jogo.rodada < state.impMaxRounds;
        const addBtn = document.getElementById('onlineAddRoundBtn');
        addBtn.disabled = !canAdd;
        addBtn.style.opacity = canAdd ? '1' : '0.4';
        document.getElementById('onlineRoundEndHint').innerText =
            `Rodada ${jogo.rodada} de ${state.impMaxRounds}`;
        document.getElementById('onlineRoundEndChoice').classList.toggle('hidden', !state.online.isHost);
        document.getElementById('onlineRoundEndWait').classList.toggle('hidden', state.online.isHost);
        refreshIcons();
    }
    document.getElementById('onlineAddRoundBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        const room = state.online.roomData;
        if (room.jogo.rodada >= state.impMaxRounds) return;
        await updateDoc(state.online.roomRef, {
            status: 'jogando',
            'jogo.rodada': room.jogo.rodada + 1,
            'jogo.ordem': onlineOrder(onlinePlayers(room)),
            'jogo.turno': 0
        });
    });
    document.getElementById('onlineVoteBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        await updateDoc(state.online.roomRef, { status: 'votacao', 'jogo.votos': {} });
    });

    // ---------- VOTAÇÃO (Impostor) ----------
    function renderOnlineVote() {
        showScreen('onlineVote');
        const room = state.online.roomData;
        const jogo = room.jogo;
        const votos = jogo.votos || {};
        const myVote = votos[state.online.uid];
        const total = onlinePlayers(room).length;
        document.getElementById('onlineVoteTitle').innerText = 'Quem é o impostor?';
        document.getElementById('onlineVoteSub').innerText =
            `${Object.keys(votos).length} de ${total} já votaram`;

        const key = 'vote-' + jogo.rodada + '-' + (myVote || '');
        if (state.online.renderKey === key) { refreshIcons(); return; }
        state.online.renderKey = key;
        const grid = document.getElementById('onlineVoteGrid');
        grid.innerHTML = '';
        onlinePlayers(room)
            .filter(p => p.uid !== state.online.uid)
            .forEach(p => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'vote-btn' + (myVote === p.uid ? ' selected' : '');
                btn.textContent = p.nome;
                btn.disabled = !!myVote;
                btn.addEventListener('click', async () => {
                    grid.querySelectorAll('.vote-btn').forEach(b => { b.disabled = true; });
                    btn.classList.add('selected');
                    document.getElementById('onlineVoteStatus').classList.remove('hidden');
                    await updateDoc(state.online.roomRef, {
                        [`jogo.votos.${state.online.uid}`]: p.uid
                    });
                });
                grid.appendChild(btn);
            });
        document.getElementById('onlineVoteStatus').classList.toggle('hidden', !myVote);
        refreshIcons();
    }

    // ---------- RESULTADO FINAL (Impostor) ----------
    function renderOnlineFinal() {
        showScreen('onlineFinal');
        const room = state.online.roomData;
        const jogo = room.jogo;
        const res = jogo.resultado || {};
        const icon = document.getElementById('onlineFinalIcon');
        const title = document.getElementById('onlineFinalTitle');
        const sub = document.getElementById('onlineFinalSub');

        document.getElementById('onlineFinalVoteLabel').innerText = res.empate
            ? 'A votação terminou empatada'
            : `Mais votado: ${onlineName(room, res.escolhido)} (${res.votos} ${res.votos === 1 ? 'voto' : 'votos'})`;
        document.getElementById('onlineFinalCheck').innerText = res.empate
            ? 'Ninguém foi escolhido'
            : (res.acertou ? 'Ele era um dos impostores' : 'Ele não era impostor');
        document.getElementById('onlineFinalRealTime').innerText = formatTargetTime(jogo.alvoMs);
        document.getElementById('onlineFinalImpostorLabel').innerText =
            jogo.impostorIds.length === 1 ? 'O impostor era' : 'Os impostores eram';

        const container = document.getElementById('onlineFinalImpostors');
        container.innerHTML = '';
        jogo.impostorIds.forEach(uid => {
            const chip = document.createElement('span');
            chip.className = 'result-impostor-chip';
            chip.innerText = `${onlineName(room, uid)} (${formatMargin(jogo.margens[uid])})`;
            container.appendChild(chip);
        });

        if (res.acertou) {
            icon.className = 'result-icon win';
            title.innerText = 'Vitória dos jogadores!';
            sub.innerText = 'A maioria identificou um dos impostores 🎉';
            if (window.confetti && state.online.renderKey !== 'final-confetti') {
                state.online.renderKey = 'final-confetti';
                confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
            }
        } else {
            icon.className = 'result-icon';
            title.innerText = 'Vitória do impostor!';
            sub.innerText = res.empate
                ? 'A votação empatou. O impostor venceu 😈'
                : 'O grupo escolheu a pessoa errada 😈';
        }
        document.getElementById('onlinePlayAgainBtn').classList.toggle('hidden', !state.online.isHost);
        document.getElementById('onlineFinalWait').classList.toggle('hidden', state.online.isHost);
        refreshIcons();
    }
    document.getElementById('onlinePlayAgainBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        await backToLobbyOnline();
    });

    // ---------- CAMPEÃO (Rei da Festa) ----------
    function renderOnlineWinner() {
        showScreen('onlineWinner');
        const room = state.online.roomData;
        const jogo = room.jogo;
        document.getElementById('onlineFinalWinnerName').innerText = onlineName(room, jogo.campeao);
        const board = document.getElementById('onlineFinalScoreboard');
        board.innerHTML = '';
        [...jogo.ordem]
            .sort((a, b) => (jogo.pontos[b] || 0) - (jogo.pontos[a] || 0))
            .forEach(uid => {
                const row = document.createElement('div');
                row.className = 'score-row' + (uid === jogo.campeao ? ' is-champion' : '');
                row.innerHTML = `<span>${escapeHtml(onlineName(room, uid))}</span><span>${jogo.pontos[uid] || 0} pts</span>`;
                board.appendChild(row);
            });
        if (window.confetti && state.online.renderKey !== 'winner-confetti') {
            state.online.renderKey = 'winner-confetti';
            confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        }
        document.getElementById('onlineWinnerActions').classList.toggle('hidden', !state.online.isHost);
        document.getElementById('onlineWinnerWait').classList.toggle('hidden', state.online.isHost);
        refreshIcons();
    }
    document.getElementById('onlineRestartBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        const room = state.online.roomData;
        const players = onlinePlayers(room);
        const pontos = {};
        players.forEach(p => { pontos[p.uid] = 0; });
        await updateDoc(state.online.roomRef, {
            status: 'sorteio',
            'jogo.rodada': 1,
            'jogo.alvoMs': drawTargetMs(),
            'jogo.ordem': onlineOrder(players),
            'jogo.turno': 0,
            'jogo.tempos': {},
            'jogo.pontos': pontos,
            'jogo.vencedores': [],
            'jogo.campeao': null
        });
    });
    document.getElementById('onlineBackLobbyBtn').addEventListener('click', async () => {
        if (!state.online.isHost) return;
        await backToLobbyOnline();
    });

    async function backToLobbyOnline() {
        const room = state.online.roomData;
        const jogadores = {};
        onlinePlayers(room).forEach(p => {
            jogadores[p.uid] = { nome: p.nome, pronto: false, viuPapel: false };
        });
        state.online.lastPhaseKey = null;
        state.online.renderKey = null;
        await updateDoc(state.online.roomRef, { status: 'lobby', jogadores, jogo: null });
    }

    // ============================================================
    // SAIR / VOLTAR
    // ============================================================
    const exitModal = document.getElementById('exitModal');
    document.querySelectorAll('[data-exit-btn]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const level = btn.dataset.backLevel;
            if (level === 'modeMenu') {
                exitModal.classList.remove('hidden');
            } else if (level === 'onlineMenu') {
                state.gameMode = null;
                showScreen('modeMenu');
            } else if (level === 'lobby') {
                await leaveRoom();
                showScreen('onlineMenu');
            } else if (state.gameMode === 'online') {
                // durante a partida online: confirma sair da sala
                exitModal.classList.remove('hidden');
            } else if (!screens.config.classList.contains('hidden')) {
                state.gameMode = null;
                showScreen('modeMenu');
            } else {
                showScreen('config');
            }
        });
    });
    document.getElementById('cancelExitBtn').addEventListener('click', () => {
        exitModal.classList.add('hidden');
    });
    document.getElementById('confirmExitBtn').addEventListener('click', async () => {
        if (state.gameMode === 'online' && state.online.roomRef) await leaveRoom();
        window.location.href = '../../index.html';
    });

    // ============================================================

    renderPlayerList();
    renderPlayerListImp();
    refreshImpostorLimits();

    console.log('🎉 Acerte o Tempo carregado com sucesso!');
});