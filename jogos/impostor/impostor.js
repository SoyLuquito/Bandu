// Rally - Impostor (Party Game)
// Modo Local (Juntos) + Modo Online (Cada um no seu — Firebase)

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

const MAX_PLAYERS = 10;
const MIN_PLAYERS = 3;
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
            groups[hint].forEach(entry => result.push({ ...normalizeWord(entry), hint, cat }));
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
    const candidates = group.map(normalizeWord).filter(w => w.word !== realWord.word);
    const shuffled = shuffle(candidates);
    return Array.from({ length: count }, (_, i) => ({
        ...shuffled[i % shuffled.length], hint: realWord.hint, cat: realWord.cat
    }));
}
function getPlayersArray(roomData) {
    if (!roomData || !roomData.jogadores) return [];
    return Object.entries(roomData.jogadores).map(([uid, p]) => ({ uid, ...p }));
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
    rememberPlayerNames(state.local.players);
    localLists.player.innerHTML = '';
    state.local.players.forEach((name, i) => {
        const li = document.createElement('li');
        li.className = 'tag-item';
        li.innerHTML = `<span>${escapeHtml(name)}</span><button type="button" aria-label="Remover">&times;</button>`;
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
    if (state.local.players.includes(val)) { showAlert('Esse nome já foi adicionado!'); localInputs.player.focus(); return; }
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
    state.local.players = savedPlayerNames().slice(0, MAX_PLAYERS);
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
    refreshIcons();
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
    if (state.local.players.length < 3) { showAlert('Adicione pelo menos 3 jogadores!'); return; }
    if (state.local.impostorCount >= state.local.players.length) { showAlert('O número de impostores deve ser menor que o número de jogadores!'); return; }
    if (state.local.impostorCount > getMaxImpostors(state.local.players.length)) { showAlert('Número de impostores inválido.'); return; }
    if (state.local.selectedThemes.size === 0) { showAlert('Selecione pelo menos um tema!'); return; }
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
            setWordWithSubtitle(secretContent, fake.word, fake.subtitle);
        } else if (state.local.impostorMode === 'blind') {
            // NOVO: apenas o TEMA da rodada
            cardBack.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Tema da rodada';
            setWordWithSubtitle(secretContent, state.local.currentTheme);
            const hintEl = document.createElement('p');
            hintEl.className = 'card-back-hint';
            hintEl.innerText = 'Blefe! Descubra a palavra pelas dicas dos outros.';
            cardBack.appendChild(hintEl);
        } else {
            cardBack.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Você é';
            setWordWithSubtitle(secretContent, 'IMPOSTOR');
            if (state.local.impostorMode === 'hint') {
                const hintEl = document.createElement('p');
                hintEl.className = 'card-back-hint';
                hintEl.innerText = `Dica: ${state.local.currentWord.hint}`;
                cardBack.appendChild(hintEl);
            }
        }
    } else {
        secretLabel.innerText = 'Sua palavra';
        setWordWithSubtitle(secretContent, state.local.currentWord.word, state.local.currentWord.subtitle);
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
    setWordWithSubtitle(document.getElementById('resultWord'), state.local.currentWord.word, state.local.currentWord.subtitle);
    document.getElementById('resultImpostorLabel').innerText = impostorLabel;
    const container = document.getElementById('resultImpostors');
    container.innerHTML = '';
    state.local.impostorNames.forEach((name, i) => {
        const chip = document.createElement('span');
        chip.className = 'result-impostor-chip';
        if (state.local.impostorMode === 'infiltrated') {
            const fake = state.local.infiltratedWords[i];
            chip.innerText = fake ? `${name}: ${fake.word}` : name;
            if (fake?.subtitle) {
                const tag = document.createElement('span');
                tag.className = 'word-subtitle';
                tag.textContent = fake.subtitle;
                chip.appendChild(tag);
            }
        } else if (state.local.impostorMode === 'blind') {
            chip.innerText = `${name} (tema: ${state.local.currentTheme})`;
        } else {
            chip.innerText = name;
        }
        container.appendChild(chip);
    });
    refreshIcons();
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
        if (exists) { hideLoading(); showAlert('Não foi possível gerar um código único.'); return; }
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
        const roomRef = doc(db, 'impostor_rooms', code);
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
            [`jogadores.${state.online.uid}`]: { nome: state.online.playerName, pronto: false, pontos: 0 }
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

// ============================================================
// MODO ONLINE — LISTENER
// ============================================================
function listenToRoom(code) {
    if (state.online.unsubscribeRoom) state.online.unsubscribeRoom();
    const roomRef = doc(db, 'impostor_rooms', code);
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
        let palavra, palavraSubtitle = null;
        if (isImpostor) {
            if (config.impostorMode === 'infiltrated') {
                palavra = infiltratedWords[p.uid].word;
                palavraSubtitle = infiltratedWords[p.uid].subtitle || null;
            }
            else if (config.impostorMode === 'hint') palavra = `Dica: ${wordObj.hint}`;
            else palavra = `Tema: ${themeLabel}`;
        } else {
            palavra = wordObj.word;
            palavraSubtitle = wordObj.subtitle || null;
        }
        jogadoresAtualizados[p.uid] = {
            nome: p.nome,
            pronto: true,
            pontos: p.pontos || 0,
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
    state.online.nextRoundChoice = null;

    await updateDoc(state.online.roomRef, {
        status: 'revelacao',
        jogadores: jogadoresAtualizados,
        jogo: {
            rodadaAtual: 1,
            palavraReal: wordObj.word,
            palavraRealSubtitle: wordObj.subtitle || null,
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
            setWordWithSubtitle(secretContent, me.palavra, me.palavraSubtitle);
        } else if (mode === 'blind') {
            back.classList.add('is-impostor');
            secretContent.classList.add('is-impostor-text');
            secretLabel.innerText = 'Tema da rodada';
            setWordWithSubtitle(secretContent, room.jogo.temaReal);
            const hintEl = document.createElement('p');
            hintEl.className = 'card-back-hint';
            hintEl.innerText = 'Blefe! Descubra a palavra pelas dicas dos outros.';
            back.appendChild(hintEl);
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
    refreshIcons();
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
                <span class="write-round-name">${escapeHtml(p.nome)}</span>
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

    info.innerHTML = `<strong>Rodada ${rodadaAtual}</strong> · Vez de <strong>${escapeHtml(jogador?.nome || '?')}</strong>`;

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
    if (!word) { showAlert('Digite uma palavra!'); return; }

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

    refreshIcons();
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
    refreshIcons();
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

    setWordWithSubtitle(document.getElementById('onlineResultWord'), jogo.palavraReal || '?', jogo.palavraRealSubtitle);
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
            label += `: ${jogo.infiltratedWords[uid].word}`;
        } else if (jogo.impostorMode === 'hint' && jogo.dica) {
            label += ` (Dica: ${jogo.dica})`;
        } else if (jogo.impostorMode === 'blind' && jogo.temaReal) {
            label += ` (tema: ${jogo.temaReal})`;
        }
        chip.innerText = label;
        if (jogo.impostorMode === 'infiltrated' && jogo.infiltratedWords?.[uid]?.subtitle) {
            const tag = document.createElement('span');
            tag.className = 'word-subtitle';
            tag.textContent = jogo.infiltratedWords[uid].subtitle;
            chip.appendChild(tag);
        }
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
                <span class="write-round-name">${escapeHtml(p.nome)}</span>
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

console.log('🎉 Impostor carregado!');