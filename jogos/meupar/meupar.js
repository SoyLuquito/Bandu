// Rally - Quem é meu par? (Party Game)
// Modo Juntos (1 dispositivo, SEM votação) + Modo Online (com votação)

import { escapeHtml, refreshIcons, shuffle, createScreenSwitcher, generateRoomCode, savedMyName, rememberMyName, savedPlayerNames, rememberPlayerNames, setWordWithSubtitle, showAlert } from '../../shared/ui.js';
import { initApoio } from '../../shared/apoio.js';
import { registerServiceWorker } from '../../shared/pwa.js';
import { loadFirebase, signInAnon } from '../../shared/firebase.js';
import { HINT_GROUPS, THEME_LABELS, normalizeWord } from '../../shared/temas.js';

initApoio();
registerServiceWorker();

// Firebase sob demanda: o SDK só baixa ao entrar no modo online.
let db = null;
let auth = null;
let doc, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp;
let firebaseReady = null;
function ensureFirebase() {
    if (!firebaseReady) {
        firebaseReady = loadFirebase().then((fb) => {
            db = fb.db;
            auth = fb.auth;
            ({ doc, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp } = fb.firestore);
            fb.authFns.onAuthStateChanged(auth, onAuthUser);
        });
    }
    return firebaseReady;
}

// ============================================================
// CONSTANTES
// ============================================================

const MAX_PLAYERS = 14;
const MIN_PLAYERS = 5;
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
            const words = groups[hint].map(entry => ({ ...normalizeWord(entry), hint }));
            result.push({ hint, words });
        });
    });
    return result;
}
function getPlayersArray(roomData) {
    if (!roomData || !roomData.jogadores) return [];
    return Object.entries(roomData.jogadores).map(([uid, p]) => ({ uid, ...p }));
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

const showScreen = createScreenSwitcher(screens);
function showLoading(text = 'Carregando...') {
    loadingText.innerText = text;
    loadingOverlay.classList.remove('hidden');
}
function hideLoading() { loadingOverlay.classList.add('hidden'); }

document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();
});

// ============================================================
// MODAL NOME
// ============================================================
function askName(callback) {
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
    rememberPlayerNames(state.local.players);
    localLists.player.innerHTML = '';
    state.local.players.forEach((name, i) => {
        const li = document.createElement('li');
        li.className = 'tag-item';
        li.innerHTML = `<span>${escapeHtml(name)}</span><button type="button" aria-label="Remover">&times;</button>`;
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
    if (state.local.players.includes(val)) { showAlert('Esse nome já foi adicionado!'); localInputs.player.focus(); return; }
    if (state.local.players.length >= MAX_PLAYERS) { showAlert(`Máximo de ${MAX_PLAYERS} jogadores!`); return; }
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
    state.local.players = savedPlayerNames().slice(0, MAX_PLAYERS);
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
    refreshIcons();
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
    if (state.local.players.length < MIN_PLAYERS) { showAlert(`Adicione pelo menos ${MIN_PLAYERS} jogadores!`); return; }
    if (state.local.players.length > MAX_PLAYERS) { showAlert(`Máximo de ${MAX_PLAYERS} jogadores!`); return; }
    const rules = getImpostorRules(state.local.players.length);
    if (!rules) { showAlert('Número de jogadores inválido.'); return; }
    if (state.local.selectedThemes.size === 0) { showAlert('Selecione pelo menos um tema!'); return; }
    const nonImpostors = state.local.players.length - state.local.impostorCount;
    if (nonImpostors % 2 !== 0) {
        showAlert('Com essa quantidade de impostores, sobra um número ímpar de jogadores normais. Escolha outra opção.');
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
        showAlert('Não há dicas suficientes para essa quantidade de duplas. Tente outro tema ou menos jogadores.');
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
        state.local.pairs.push({ word: wordObj.word, subtitle: wordObj.subtitle, hint: wordObj.hint, players: pairPlayers });
        pairPlayers.forEach(name => {
            state.local.playerPairInfo[name] = { word: wordObj.word, subtitle: wordObj.subtitle, hint: wordObj.hint, pairIndex: i };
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
            setWordWithSubtitle(secretContent, info.word, info.subtitle);
        } else {
            cardBack.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            setWordWithSubtitle(secretContent, 'IMPOSTOR');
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
        setWordWithSubtitle(secretContent, info.word, info.subtitle);
    }

    nextBtn.classList.add('hidden');
    nextBtn.innerHTML = isLast
        ? '<i data-lucide="arrow-right"></i> Sortear quem começa'
        : '<i data-lucide="arrow-right"></i> Passar';
    refreshIcons();
}

const cardSecret = document.getElementById('cardSecret');
const CARD_FLIP_MS = 600;

cardSecret.addEventListener('click', () => {
    if (cardSecret.classList.contains('flipped')) return;
    cardSecret.classList.add('flipped');
    document.getElementById('nextPlayerBtn').classList.remove('hidden');
    refreshIcons();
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
            <div class="result-pair-names">${pair.players.map(n => `<strong>${escapeHtml(n)}</strong>`).join('')}</div>
            <div class="result-pair-word"><span class="word-label">Palavra:</span>${escapeHtml(pair.word)}${pair.subtitle ? `<span class="word-subtitle">${escapeHtml(pair.subtitle)}</span>` : ''}</div>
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
            <div class="result-pair-word"><span class="word-label">Palavra infiltrada:</span>${state.local.impostorNames.map(n => escapeHtml(state.local.impostorPairInfo[n].word) + (state.local.impostorPairInfo[n].subtitle ? `<span class="word-subtitle">${escapeHtml(state.local.impostorPairInfo[n].subtitle)}</span>` : '')).join(', ')}</div>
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

    refreshIcons();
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
function onAuthUser(user) {
    if (user) {
        state.online.uid = user.uid;
        if (state.online.pendingAction) {
            const act = state.online.pendingAction;
            state.online.pendingAction = null;
            if (act.type === 'create') doCreateRoom(act.name);
            else if (act.type === 'join') doJoinRoom(act.code, act.name);
        }
    }
}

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
        if (exists) { hideLoading(); showAlert('Não foi possível gerar um código único.'); return; }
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
    if (code.length !== CODE_LENGTH) { showAlert('Digite um código de 6 caracteres'); return; }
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
        if (!snap.exists()) { hideLoading(); showAlert('Sala não encontrada'); return; }
        const roomData = snap.data();
        if (roomData.status !== 'lobby') { hideLoading(); showAlert('A partida já começou'); return; }
        const players = Object.values(roomData.jogadores || {});
        if (players.length >= MAX_PLAYERS) { hideLoading(); showAlert('Sala cheia'); return; }
        const meuNome = state.online.playerName.toLowerCase();
        const nomeDuplicado = players.some(p => p.nome && p.nome.toLowerCase() === meuNome);
        if (nomeDuplicado) { hideLoading(); showAlert('Já tem alguém com esse nome'); return; }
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
    const roomRef = doc(db, 'meupar_rooms', code);
    state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
    state.online.unsubscribeRoom = onSnapshot(roomRef, (snap) => {
        if (state.gameMode !== 'online') return;
        if (!snap.exists()) {
            showAlert('A sala foi encerrada');
            cleanupAndHome();
            return;
        }
        state.online.roomData = snap.data();
        state.online.isHost = state.online.roomData.criadorId === state.online.uid;
        if (!state.online.roomData.jogadores || !state.online.roomData.jogadores[state.online.uid]) {
            showAlert('Você foi removido da sala');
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
    state.online.roomRef = null; try { sessionStorage.removeItem('rally:inRoom'); } catch (e) {}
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
            <span>${escapeHtml(p.nome)}${p.uid === room.criadorId ? ' 👑' : ''}</span>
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
    refreshIcons();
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
    refreshIcons();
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
        if (temas.length === 0) { showAlert('Selecione pelo menos um tema!'); return; }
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
    if (players.length < MIN_PLAYERS) { showAlert(`Precisa de pelo menos ${MIN_PLAYERS} jogadores`); return; }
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
    if (eligibleHints.length === 0) { showAlert('Não há dicas suficientes.'); return; }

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
        pairs.push({ word: wordObj.word, subtitle: wordObj.subtitle, hint: wordObj.hint, uids: pairUids });
        pairUids.forEach(uid => {
            uidPairInfo[uid] = { word: wordObj.word, subtitle: wordObj.subtitle, hint: wordObj.hint, pairIndex: i };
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
        let palavra, palavraSubtitle = null;
        if (isImpostor) {
            if (config.impostorMode === 'infiltrated') {
                palavra = uidImpostorInfo[p.uid].word;
                palavraSubtitle = uidImpostorInfo[p.uid].subtitle || null;
            }
            else if (config.impostorMode === 'hint') palavra = `Dica: ${chosenHint.hint}`;
            else palavra = 'IMPOSTOR';
        } else {
            palavra = uidPairInfo[p.uid].word;
            palavraSubtitle = uidPairInfo[p.uid].subtitle || null;
        }
        jogadoresAtualizados[p.uid] = {
            nome: p.nome,
            pronto: true,
            papel: isImpostor ? 'impostor' : 'jogador',
            palavra: palavra,
            palavraSubtitle: palavraSubtitle,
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
            setWordWithSubtitle(secretContent, me.palavra, me.palavraSubtitle);
        } else {
            back.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            setWordWithSubtitle(secretContent, 'IMPOSTOR');
            if (mode === 'hint') {
                const hintEl = document.createElement('p');
                hintEl.className = 'card-back-hint';
                hintEl.innerText = me.palavra;
                back.appendChild(hintEl);
            }
        }
    } else {
        secretLabel.innerText = 'Sua palavra';
        setWordWithSubtitle(secretContent, me.palavra, me.palavraSubtitle);
    }

    const newCard = cardSecret.cloneNode(true);
    cardSecret.parentNode.replaceChild(newCard, cardSecret);
    newCard.addEventListener('click', () => {
        if (newCard.classList.contains('flipped')) return;
        newCard.classList.add('flipped');
        state.online.roleRevealed = true;
        document.getElementById('onlineRevealConfirmBtn').classList.remove('hidden');
        refreshIcons();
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
    refreshIcons();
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
    refreshIcons();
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
            <span class="write-round-name">${escapeHtml(p.nome)}</span>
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

    info.innerHTML = `Vez de <strong>${escapeHtml(jogador?.nome || '?')}</strong>`;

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
    if (!word) { showAlert('Digite uma palavra!'); return; }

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
    refreshIcons();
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
        <div class="result-pair-names"><strong>${escapeHtml(jogo.dica || '—')}</strong></div>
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
            <div class="result-pair-word"><span class="word-label">Palavra:</span>${escapeHtml(g.word)}${g.subtitle ? `<span class="word-subtitle">${escapeHtml(g.subtitle)}</span>` : ''}</div>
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
            <div class="result-pair-word"><span class="word-label">Palavras infiltradas:</span>${impostorIds.map(u => escapeHtml(uidImpInfo[u]?.word || '?') + (uidImpInfo[u]?.subtitle ? `<span class="word-subtitle">${escapeHtml(uidImpInfo[u].subtitle)}</span>` : '')).join(', ')}</div>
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

    refreshIcons();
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

console.log('🎉 Quem é meu par? carregado!');