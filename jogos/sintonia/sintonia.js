// Rally - Sintonia (Wavelength-like)
// Modo 1 dispositivo + Modo Online (Firebase)

import { escapeHtml, refreshIcons, createScreenSwitcher, generateRoomCode, savedMyName, rememberMyName, savedPlayerNames, rememberPlayerNames, showAlert, showConfirm } from '../../shared/ui.js';
import { initApoio } from '../../shared/apoio.js';
import { registerServiceWorker } from '../../shared/pwa.js';
import { loadFirebase, signInAnon } from '../../shared/firebase.js';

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

document.addEventListener('DOMContentLoaded', () => {
    refreshIcons();
});

// ============================================================
// CONSTANTES
// ============================================================
const MAX_PLAYERS = 8;
const MIN_PLAYERS = 2;
const CODE_LENGTH = 6;

// ============================================================
// TEMAS DO ESPECTRO
// ============================================================
const THEMES = [
    { left: 'Frio', right: 'Quente' },
    { left: 'Baixo', right: 'Alto' },
    { left: 'Feio', right: 'Bonito' },
    { left: 'Pobre', right: 'Rico' },
    { left: 'Vermelho', right: 'Azul' },
    { left: 'Brasil', right: 'Estados Unidos' },
    { left: 'Cachorro', right: 'Gato' },
    { left: 'Metal', right: 'Madeira' },
    { left: 'Hétero', right: 'Gay' },
    { left: 'Doce', right: 'Salgado' },
    { left: 'Fofo', right: 'Assustador' },
    { left: 'Útil', right: 'Inútil' },
    { left: 'Caro', right: 'Barato' },
    { left: 'Rápido', right: 'Lento' },
    { left: 'Cheiroso', right: 'Fedorento' },
    { left: 'Limpo', right: 'Sujo' },
    { left: 'Clássico', right: 'Moderno' },
    { left: 'Chique', right: 'Simples' },
    { left: 'Cidade', right: 'Campo' },
    { left: 'Verão', right: 'Inverno' },
    { left: 'Manhã', right: 'Madrugada' },
    { left: 'Sobremesa', right: 'Prato principal' },
    { left: 'Café', right: 'Cerveja' },
    { left: 'Romântico', right: 'Picante' },
    { left: 'Famoso', right: 'Desconhecido' },
    { left: 'Trabalho', right: 'Festa' },
    { left: 'Sério', right: 'Brincadeira' },
    { left: 'Fácil', right: 'Difícil' },
    { left: 'Triste', right: 'Feliz' },
    { left: 'Calmo', right: 'Estressante' },
    { left: 'Infantil', right: 'Adulto' },
    { left: 'Caseiro', right: 'Aventureiro' },
    { left: 'Cinema', right: 'Livro' },
    { left: 'Salgado doce', right: 'Azedo' },
    { left: 'Praia', right: 'Montanha' },
    { left: 'Santo', right: 'Pecador' },
    { left: 'Bêbado', right: 'Sóbrio' },
    { left: 'Fofoca', right: 'Verdade' },
    { left: 'Rir', right: 'Chorar' },
    { left: 'Silencioso', right: 'Barulhento' },
    { left: 'Curto', right: 'Longo' },
    { left: 'Redondo', right: 'Quadrado' },
    { left: 'Feliz pra cachorro', right: 'Triste pra caramba' },
    { left: 'Cringe', right: 'Descolado' },
    { left: 'Morno', right: 'Pegando fogo' }
];

// ============================================================
// ESTADO
// ============================================================
const state = {
    gameMode: null,

    local: {
        players: savedPlayerNames().slice(0, MAX_PLAYERS).map(nome => ({ nome, pontos: 0 })),
        targetScore: 30,
        masterIndex: 0,
        currentTheme: null,
        currentTarget: null,
        currentHint: '',
        currentMaster: null,
        guesses: {},
        guessOrder: [],
        guessIndex: 0,
        fase: 'config'
    },

    online: {
        uid: null,
        playerName: null,
        roomCode: null,
        roomRef: null,
        roomData: null,
        unsubscribeRoom: null,
        isHost: false,
        pendingAction: null
    }
};

// ============================================================
// DOM
// ============================================================
const screens = {
    home: document.getElementById('homeScreen'),
    onlineMenu: document.getElementById('onlineMenuScreen'),
    configLocal: document.getElementById('localConfigScreen'),
    lobby: document.getElementById('lobbyScreen'),
    master: document.getElementById('masterScreen'),
    guess: document.getElementById('guessScreen'),
    reveal: document.getElementById('revealScreen'),
    score: document.getElementById('scoreScreen')
};

const exitModal = document.getElementById('exitModal');
const nameModal = document.getElementById('nameModal');
const nameInput = document.getElementById('nameInput');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText = document.getElementById('loadingText');
const scoreModal = document.getElementById('scoreModal');

// ============================================================
// LOADING
// ============================================================
function showLoading(text = 'Carregando...') {
    loadingText.innerText = text;
    loadingOverlay.classList.remove('hidden');
}
function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

// ============================================================
// UTILITÁRIOS
// ============================================================

const showScreen = createScreenSwitcher(screens);

// ============================================================
// PONTUAÇÃO
// ============================================================
function pontosPorDistancia(dist) {
    if (dist <= 0.3) return 3;
    if (dist <= 0.6) return 2;
    if (dist <= 1.0) return 1;
    return 0;
}

function pontosMestre(melhorDistancia) {
    if (melhorDistancia <= 0.3) return 2;
    if (melhorDistancia <= 0.6) return 1;
    return 0;
}

// Mostrador semicircular estilo Wavelength: posicao 0 = esquerda, 10 = direita.
// O leque colorido mostra as faixas de pontos ao redor do alvo
// (3 no centro, 2 e 1 nas laterais), como no jogo de tabuleiro.
const DIAL_CX = 160, DIAL_CY = 176;
function dialPolar(pos, r) {
    const ang = (180 - pos * 18) * Math.PI / 180;
    return [DIAL_CX + r * Math.cos(ang), DIAL_CY - r * Math.sin(ang)];
}
function dialWedge(fromPos, toPos, rIn, rOut) {
    const [x1, y1] = dialPolar(fromPos, rOut);
    const [x2, y2] = dialPolar(toPos, rOut);
    const [x3, y3] = dialPolar(toPos, rIn);
    const [x4, y4] = dialPolar(fromPos, rIn);
    const large = (toPos - fromPos) * 18 > 180 ? 1 : 0;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} A${rOut},${rOut} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} L${x3.toFixed(1)},${y3.toFixed(1)} A${rIn},${rIn} 0 ${large} 0 ${x4.toFixed(1)},${y4.toFixed(1)} Z`;
}
function drawDial(id, { target = null, pointer = null, pins = [] } = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    let svg = '<svg viewBox="0 0 320 198" role="img" aria-label="Espectro">';
    // face do semicirculo
    svg += '<path d="M12,176 A148,148 0 0 1 308,176 Z" fill="#FFFDF6" stroke="#123E57" stroke-width="9"/>';
    // leque de pontos ao redor do alvo
    if (target !== null && target !== undefined) {
        const zones = [
            { half: 1.0, color: '#FFD43B', label: '1', labelOff: 0.8 },
            { half: 0.6, color: '#74C0FC', label: '2', labelOff: 0.45 },
            { half: 0.3, color: '#FF922B', label: '3', labelOff: 0 },
        ];
        zones.forEach(z => {
            const from = Math.max(0, target - z.half);
            const to = Math.min(10, target + z.half);
            svg += `<path d="${dialWedge(from, to, 60, 140)}" fill="${z.color}"/>`;
        });
        zones.forEach(z => {
            const offs = z.labelOff === 0 ? [0] : [-z.labelOff, z.labelOff];
            offs.forEach(off => {
                const pos = target + off;
                if (pos < 0.15 || pos > 9.85) return;
                const [x, y] = dialPolar(pos, 127);
                svg += `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#123E57">${z.label}</text>`;
            });
        });
    }
    // marcas de 0 a 10
    for (let i = 0; i <= 10; i++) {
        const [x1, y1] = dialPolar(i, 139);
        const [x2, y2] = dialPolar(i, i % 5 === 0 ? 128 : 133);
        svg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(18,62,87,0.35)" stroke-width="${i % 5 === 0 ? 2.5 : 1.5}"/>`;
    }
    // pinos dos palpites (revelacao)
    pins.forEach(pin => {
        const color = pin.pts >= 2 ? '#2F9E44' : (pin.pts === 1 ? '#E8A100' : '#FA5252');
        const [x, y] = dialPolar(pin.pos, 132);
        svg += `<line x1="${DIAL_CX}" y1="${DIAL_CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
        const [lx, ly] = dialPolar(pin.pos, 102);
        svg += `<g><rect x="${(lx - 19).toFixed(1)}" y="${(ly - 9).toFixed(1)}" width="38" height="18" rx="9" fill="#FFFFFF" stroke="${color}" stroke-width="2"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#123E57">${pin.label}</text></g>`;
    });
    // ponteiro (palpite)
    if (pointer !== null && pointer !== undefined) {
        const [x, y] = dialPolar(pointer, 134);
        svg += `<line x1="${DIAL_CX}" y1="${DIAL_CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#12B5A5" stroke-width="9" stroke-linecap="round"/>`;
        svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#12B5A5" stroke="#FFFFFF" stroke-width="3"/>`;
    }
    // base do aparelho + eixo vermelho
    svg += '<rect x="0" y="170" width="320" height="24" rx="9" fill="#123E57"/>';
    svg += `<circle cx="${DIAL_CX}" cy="${DIAL_CY}" r="21" fill="#FA5252" stroke="#FFFFFF" stroke-width="3"/>`;
    svg += `<circle cx="${DIAL_CX}" cy="${DIAL_CY}" r="6" fill="#C92A2A"/>`;
    svg += '</svg>';
    el.innerHTML = svg;
}

// Ponteiro arrastavel do palpite: arrastar ou tocar no semicirculo.
function setupGuessDial(onConfirm) {
    const wrap = document.getElementById('guessDial');
    wrap.dataset.pos = '5';
    drawDial('guessDial', { pointer: 5 });
    updateCoordsLabel(5);

    const confirmBtn = document.getElementById('guessConfirmBtn');
    const newConfirm = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);
    newConfirm.addEventListener('click', () => onConfirm(parseFloat(wrap.dataset.pos || '5')));

    let dragging = false;
    const setFromEvent = (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width * 320;
        const y = (e.clientY - rect.top) / rect.height * 198;
        let ang = Math.atan2(DIAL_CY - y, x - DIAL_CX) * 180 / Math.PI;
        ang = Math.max(0, Math.min(180, ang));
        const val = (180 - ang) / 18;
        wrap.dataset.pos = val.toFixed(2);
        drawDial('guessDial', { pointer: val });
        updateCoordsLabel(val);
    };
    wrap.onpointerdown = (e) => {
        dragging = true;
        wrap.setPointerCapture?.(e.pointerId);
        setFromEvent(e);
        e.preventDefault();
    };
    wrap.onpointermove = (e) => { if (dragging) setFromEvent(e); };
    wrap.onpointerup = () => { dragging = false; };
    wrap.onpointercancel = () => { dragging = false; };
}

function applyModeClass(mode) {
    document.body.classList.remove('mode-local', 'mode-online');
    if (mode === 'local') document.body.classList.add('mode-local');
    if (mode === 'online') document.body.classList.add('mode-online');
}

function updateCoordsLabel(val) {
    const el = document.getElementById('guessCoords');
    if (el) el.innerText = `Posição: ${Number(val).toFixed(1)}`;
}

function clearPinsAndHideDraggable() {
    drawDial('guessDial', { pointer: 5 });
}

// ============================================================
// PLACAR AO VIVO (todos os botões .score-btn)
// ============================================================
function openScoreModal() {
    renderLiveScore();
    scoreModal.classList.remove('hidden');
    refreshIcons();
}

document.querySelectorAll('.score-btn').forEach(btn => {
    btn.addEventListener('click', openScoreModal);
});

document.getElementById('closeScoreModalBtn').addEventListener('click', () => {
    scoreModal.classList.add('hidden');
});

function renderLiveScore() {
    const content = document.getElementById('liveScoreContent');
    content.innerHTML = '';

    let players = [];
    let nextMaster = null;

    if (state.gameMode === 'local') {
        players = state.local.players;
        nextMaster = state.local.players[state.local.masterIndex]?.nome || null;
    } else if (state.gameMode === 'online' && state.online.roomData) {
        const room = state.online.roomData;
        players = Object.entries(room.jogadores).map(([uid, p]) => ({ nome: p.nome, pontos: p.pontos || 0, uid }));
        const masterUid = room.ordemJogadores[room.masterIndex % room.ordemJogadores.length];
        nextMaster = room.jogadores[masterUid]?.nome || null;
    }

    const sorted = [...players].sort((a, b) => (b.pontos || 0) - (a.pontos || 0));
    sorted.forEach(p => {
        const isNext = p.nome === nextMaster;
        const row = document.createElement('div');
        row.className = 'score-row' + (isNext ? ' next-up' : '');
        row.innerHTML = `<span>${escapeHtml(p.nome)}${isNext ? ' <span class="next-badge">▶ Próximo mestre</span>' : ''}</span><span>${p.pontos || 0} pts</span>`;
        content.appendChild(row);
    });
}

// ============================================================
// AUTENTICAÇÃO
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
        showAlert('Erro de autenticação.');
        console.error(e);
        return false;
    }
}

// ============================================================
// MODAL DE NOME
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
        rememberMyName(v); cleanup();
        callback(v);
    };
    const onCancel = () => { cleanup(); callback(null); };

    nameInput.addEventListener('keydown', onKey);
    document.getElementById('confirmNameBtn').addEventListener('click', onConfirm);
    document.getElementById('cancelNameBtn').addEventListener('click', onCancel);
}

// ============================================================
// MENU INICIAL
// ============================================================
document.getElementById('modeLocalBtn').addEventListener('click', () => {
    state.gameMode = 'local';
    applyModeClass('local');
    initLocalGame();
});

document.querySelectorAll('[data-back-home]').forEach(btn => {
    btn.addEventListener('click', () => cleanupAndHome());
});

document.getElementById('modeOnlineBtn').addEventListener('click', () => {
    state.gameMode = 'online';
    applyModeClass('online');
    showScreen('onlineMenu');
});

// ============================================================
// MODO LOCAL
// ============================================================
function initLocalGame() {
    if (state.gameMode !== 'local') return;
    state.local = {
        players: [],
        targetScore: 30,
        masterIndex: 0,
        currentTheme: null,
        currentTarget: null,
        currentHint: '',
        currentMaster: null,
        guesses: {},
        guessOrder: [],
        guessIndex: 0,
        fase: 'config'
    };
    renderLocalConfig();
    showScreen('configLocal');
}

function renderLocalConfig() {
    if (state.gameMode !== 'local') return;
    showScreen('configLocal');
    const L = state.local;

    rememberPlayerNames(L.players.map(p => p.nome));
    const list = document.getElementById('localPlayerList');
    list.innerHTML = '';
    L.players.forEach((p, i) => {
        const li = document.createElement('li');
        li.className = 'tag-item';
        li.innerHTML = `<span>${escapeHtml(p.nome)}</span><button type="button">&times;</button>`;
        li.querySelector('button').addEventListener('click', () => {
            if (state.gameMode !== 'local') return;
            L.players.splice(i, 1);
            renderLocalConfig();
        });
        list.appendChild(li);
    });

    document.getElementById('localPlayerCount').innerText = `${L.players.length} / ${MAX_PLAYERS}`;
    document.querySelectorAll('#localScoreGroup .chip-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.value) === L.targetScore);
    });

    const startBtn = document.getElementById('localStartBtn');
    startBtn.disabled = L.players.length < MIN_PLAYERS;

    refreshIcons();
}

document.getElementById('localAddPlayerBtn').addEventListener('click', () => {
    if (state.gameMode !== 'local') return;
    const input = document.getElementById('localPlayerInput');
    const nome = input.value.trim();
    if (!nome) return;
    if (state.local.players.some(p => p.nome.toLowerCase() === nome.toLowerCase())) {
        showAlert('Já tem alguém com esse nome'); return;
    }
    if (state.local.players.length >= MAX_PLAYERS) return;
    state.local.players.push({ nome, pontos: 0 });
    input.value = '';
    renderLocalConfig();
    input.focus();
});

document.getElementById('localPlayerInput').addEventListener('keydown', (e) => {
    if (state.gameMode !== 'local') return;
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('localAddPlayerBtn').click(); }
});

document.querySelectorAll('#localScoreGroup .chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (state.gameMode !== 'local') return;
        state.local.targetScore = parseInt(btn.dataset.value, 10);
        renderLocalConfig();
    });
});

document.getElementById('localStartBtn').addEventListener('click', () => {
    if (state.gameMode !== 'local') return;
    if (state.local.players.length < MIN_PLAYERS) {
        showAlert(`Precisa de pelo menos ${MIN_PLAYERS} jogadores`); return;
    }
    state.local.masterIndex = 0;
    startLocalRound();
});

function startLocalRound() {
    if (state.gameMode !== 'local') return;
    const L = state.local;

    L.currentTheme = THEMES[Math.floor(Math.random() * THEMES.length)];
    L.currentTarget = Math.round((Math.random() * 8 + 1) * 10) / 10;
    L.currentHint = '';
    L.currentMaster = L.players[L.masterIndex].nome;
    L.guesses = {};
    const order = [];
    for (let i = 1; i < L.players.length; i++) {
        order.push(L.players[(L.masterIndex + i) % L.players.length].nome);
    }
    L.guessOrder = order;
    L.guessIndex = 0;
    L.fase = 'master';

    renderLocalMasterScreen();
}

function renderLocalMasterScreen() {
    if (state.gameMode !== 'local') return;
    showScreen('master');
    const L = state.local;

    document.getElementById('masterPlayerName').innerText = L.currentMaster;
    document.getElementById('masterSub').innerText = 'Passe o celular para ele(a)';

    const revealArea = document.getElementById('masterRevealArea');
    const revealBtn = document.getElementById('masterRevealBtn');
    const confirmBtn = document.getElementById('masterConfirmHintBtn');

    revealArea.classList.add('hidden');
    revealBtn.classList.remove('hidden');

    document.getElementById('masterInstructionText').innerText =
        'Dê uma dica em voz alta que fique perto do alvo — mas não óbvia demais!';

    document.getElementById('themeLeft').innerText = L.currentTheme.left;
    document.getElementById('themeRight').innerText = L.currentTheme.right;

    drawDial('masterDial', {});

    const newRevealBtn = revealBtn.cloneNode(true);
    revealBtn.parentNode.replaceChild(newRevealBtn, revealBtn);

    newRevealBtn.addEventListener('click', () => {
        if (state.gameMode !== 'local') return;
        revealArea.classList.remove('hidden');
        newRevealBtn.classList.add('hidden');

        drawDial('masterDial', { target: L.currentTarget });

        refreshIcons();
    });

    const newConfirm = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);
    newConfirm.innerHTML = '<i data-lucide="arrow-right"></i> Dica dada — continuar';

    newConfirm.addEventListener('click', () => {
        if (state.gameMode !== 'local') return;
        L.currentHint = '';
        L.fase = 'guess';
        L.guessIndex = 0;
        renderLocalGuessScreen();
    });

    refreshIcons();
}

function renderLocalGuessScreen() {
    if (state.gameMode !== 'local') return;
    showScreen('guess');
    const L = state.local;

    if (L.guessIndex >= L.guessOrder.length) {
        finalizeLocalRound();
        return;
    }

    const currentGuesser = L.guessOrder[L.guessIndex];
    document.getElementById('guessPlayerName').innerText = currentGuesser;
    document.getElementById('guessSub').innerText = `Passe o celular para ${currentGuesser}`;

    const revealArea = document.getElementById('guessRevealArea');
    const revealBtn = document.getElementById('guessRevealBtn');
    revealArea.classList.add('hidden');
    revealBtn.classList.remove('hidden');

    document.getElementById('guessThemeLeft').innerText = L.currentTheme.left;
    document.getElementById('guessThemeRight').innerText = L.currentTheme.right;
    document.getElementById('guessHintText').innerText = '';

    clearPinsAndHideDraggable();

    updateCoordsLabel(5);

    const newReveal = revealBtn.cloneNode(true);
    revealBtn.parentNode.replaceChild(newReveal, revealBtn);

    newReveal.addEventListener('click', () => {
        if (state.gameMode !== 'local') return;
        revealArea.classList.remove('hidden');
        newReveal.classList.add('hidden');

        initDraggableLine(currentGuesser);
        refreshIcons();
    });

    refreshIcons();
}

function initDraggableLine(guesserName) {
    const L = state.local;
    setupGuessDial((pos) => {
        if (state.gameMode !== 'local') return;
        L.guesses[guesserName] = pos;
        L.guessIndex++;
        renderLocalGuessScreen();
    });
}

function finalizeLocalRound() {
    if (state.gameMode !== 'local') return;
    const L = state.local;
    const target = L.currentTarget;
    const masterName = L.currentMaster;

    const roundResults = [];
    let melhorDist = Infinity;

    Object.entries(L.guesses).forEach(([nome, pos]) => {
        const dist = Math.abs(pos - target);
        const pts = pontosPorDistancia(dist);
        roundResults.push({ nome, pos, dist, pts });
        if (dist < melhorDist) melhorDist = dist;
    });

    const masterPoints = melhorDist === Infinity ? 0 : pontosMestre(melhorDist);

    roundResults.forEach(r => {
        const p = L.players.find(x => x.nome === r.nome);
        if (p) p.pontos += r.pts;
    });
    const master = L.players.find(x => x.nome === masterName);
    if (master) master.pontos += masterPoints;

    L.lastRoundResults = roundResults;
    L.lastMasterPoints = masterPoints;

    renderLocalRevealScreen();
}

function renderLocalRevealScreen() {
    if (state.gameMode !== 'local') return;
    showScreen('reveal');
    const L = state.local;
    const target = L.currentTarget;

    document.getElementById('revealThemeTitle').innerText = `${L.currentTheme.left} ↔ ${L.currentTheme.right}`;
    document.getElementById('revealHintLine').innerHTML =
        `Mestre: <strong>${L.currentMaster}</strong> (dica falada)`;

    document.getElementById('revealThemeLeft').innerText = L.currentTheme.left;
    document.getElementById('revealThemeRight').innerText = L.currentTheme.right;

    drawDial('revealDial', {
        target,
        pins: L.lastRoundResults.map(r => ({
            pos: r.pos, pts: r.pts,
            label: `${r.nome.charAt(0).toUpperCase()} +${r.pts}`
        }))
    });

    const scoresDiv = document.getElementById('roundScores');
    scoresDiv.innerHTML = '';

    const masterRow = document.createElement('div');
    masterRow.className = 'round-score-row master-row';
    masterRow.innerHTML = `<span>${L.currentMaster} (mestre)</span><span class="pts">+${L.lastMasterPoints}</span>`;
    scoresDiv.appendChild(masterRow);

    L.lastRoundResults.forEach(r => {
        const row = document.createElement('div');
        row.className = 'round-score-row pts-' + r.pts;
        row.innerHTML = `<span>${escapeHtml(r.nome)} <small style="color:var(--texto-suave)">(dist. ${r.dist.toFixed(1)})</small></span><span class="pts">+${r.pts}</span>`;
        scoresDiv.appendChild(row);
    });

    const nextBtn = document.getElementById('nextRoundBtn');
    const newNext = nextBtn.cloneNode(true);
    nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.classList.remove('hidden');
    document.getElementById('waitNextRoundMsg').classList.add('hidden');

    newNext.addEventListener('click', () => {
        if (state.gameMode !== 'local') return;
        const winner = L.players.find(p => p.pontos >= L.targetScore);
        if (winner) {
            return renderLocalScoreScreen(true);
        }
        L.masterIndex = (L.masterIndex + 1) % L.players.length;
        startLocalRound();
    });

    refreshIcons();
}

function renderLocalScoreScreen(finished) {
    if (state.gameMode !== 'local') return;
    showScreen('score');
    const L = state.local;

    const title = document.getElementById('scoreTitle');
    const sub = document.getElementById('scoreSubtitle');
    const trophy = document.getElementById('scoreTrophyIcon');
    const trophyWrap = document.getElementById('scoreTrophyWrap');

    if (finished) {
        const winner = [...L.players].sort((a, b) => b.pontos - a.pontos)[0];
        title.innerText = `${winner.nome} venceu!`;
        sub.innerText = `Chegou a ${winner.pontos} pontos`;
        trophyWrap.classList.add('finished');
        trophy.setAttribute('data-lucide', 'trophy');
        if (window.confetti) confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } else {
        title.innerText = 'Placar';
        sub.innerText = `Continue até alguém chegar a ${L.targetScore}`;
        trophyWrap.classList.remove('finished');
    }

    const board = document.getElementById('scoreBoard');
    board.innerHTML = '';
    const sorted = [...L.players].sort((a, b) => b.pontos - a.pontos);
    const nextMaster = L.players[L.masterIndex];
    sorted.forEach(p => {
        const isNext = p.nome === nextMaster?.nome && !finished;
        const row = document.createElement('div');
        row.className = 'score-row' + (isNext ? ' next-up' : '');
        row.innerHTML = `<span>${escapeHtml(p.nome)}${isNext ? ' <span class="next-badge">▶ Próximo mestre</span>' : ''}</span><span>${p.pontos} pts</span>`;
        board.appendChild(row);
    });

    const actions = document.getElementById('gameOverActions');
    const spectator = document.getElementById('spectatorMsg');
    if (finished) {
        actions.classList.remove('hidden');
        spectator.classList.add('hidden');
    } else {
        actions.classList.add('hidden');
        spectator.classList.add('hidden');
    }

    refreshIcons();
}

document.getElementById('rematchBtn').addEventListener('click', () => {
    if (state.gameMode !== 'local') return;
    state.local.players.forEach(p => p.pontos = 0);
    state.local.masterIndex = 0;
    startLocalRound();
});

document.getElementById('editConfigBtn').addEventListener('click', () => {
    if (state.gameMode !== 'local') return;
    initLocalGame();
});

document.getElementById('closeRoomBtn').addEventListener('click', () => {
    if (state.gameMode !== 'local') return;
    cleanupAndHome();
});

// ============================================================
// MODO ONLINE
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

async function doCreateRoom(name) {
    if (state.gameMode !== 'online') return;
    showLoading('Criando sala...');
    try {
        state.online.playerName = name.slice(0, 15);
        let code, exists = true, tries = 0;
        while (exists && tries < 10) {
            code = generateRoomCode();
            const check = await getDoc(doc(db, 'partidas_sintonia', code));
            exists = check.exists();
            tries++;
        }
        if (exists) { hideLoading(); showAlert('Não foi possível gerar um código.'); return; }

        const roomRef = doc(db, 'partidas_sintonia', code);
        await setDoc(roomRef, {
            codigo: code,
            criadorId: state.online.uid,
            criadoEm: serverTimestamp(),
            status: 'lobby',
            config: { metaPontos: 30 },
            jogadores: {
                [state.online.uid]: {
                    nome: state.online.playerName,
                    pronto: false,
                    pontos: 0,
                    palpite: null
                }
            },
            ordemJogadores: [state.online.uid],
            masterIndex: 0,
            currentTheme: null,
            currentTarget: null,
            currentHint: '',
            guesses: {},
            guessOrder: [],
            guessIndex: 0
        });

        state.online.roomCode = code;
        state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
        state.online.isHost = true;
        hideLoading();
        listenToRoom(code);
    } catch (err) {
        hideLoading();
        console.error(err);
        showAlert('Erro ao criar sala: ' + err.message);
    }
}

async function doJoinRoom(code, name) {
    if (state.gameMode !== 'online') return;
    showLoading('Entrando na sala...');
    try {
        state.online.playerName = name.slice(0, 15);
        const roomRef = doc(db, 'partidas_sintonia', code);
        const snap = await getDoc(roomRef);
        if (!snap.exists()) { hideLoading(); showAlert('Sala não encontrada'); return; }
        const roomData = snap.data();
        if (roomData.status !== 'lobby') { hideLoading(); showAlert('A partida já começou'); return; }
        const players = Object.entries(roomData.jogadores || {});
        if (players.length >= MAX_PLAYERS) { hideLoading(); showAlert('Sala cheia'); return; }

        const meuNome = state.online.playerName.toLowerCase();
        const dup = players.some(([, p]) => p.nome?.toLowerCase() === meuNome);
        if (dup) { hideLoading(); showAlert('Já tem alguém com esse nome'); return; }

        const ordemAtual = roomData.ordemJogadores || [];
        await updateDoc(roomRef, {
            [`jogadores.${state.online.uid}`]: {
                nome: state.online.playerName,
                pronto: false,
                pontos: 0,
                palpite: null
            },
            ordemJogadores: [...ordemAtual, state.online.uid]
        });

        state.online.roomCode = code;
        state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}
        state.online.isHost = false;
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
    const roomRef = doc(db, 'partidas_sintonia', code);
    state.online.roomRef = roomRef; try { sessionStorage.setItem('rally:inRoom', '1'); } catch (e) {}

    state.online.unsubscribeRoom = onSnapshot(roomRef, (snap) => {
        if (state.gameMode !== 'online') return;
        if (!snap.exists()) { showAlert('A sala foi encerrada'); cleanupAndHome(); return; }
        state.online.roomData = snap.data();
        state.online.isHost = state.online.roomData.criadorId === state.online.uid;

        const status = state.online.roomData.status;
        if (status === 'lobby') {
            renderOnlineLobby();
        } else {
            if (status === 'master') renderOnlineMaster();
            else if (status === 'guess') renderOnlineGuess();
            else if (status === 'reveal') renderOnlineReveal();
            else if (status === 'score') renderOnlineScore();
        }
    }, (err) => {
        console.error('Listener error:', err);
    });
}

function renderOnlineLobby() {
    if (state.gameMode !== 'online') return;
    showScreen('lobby');
    const room = state.online.roomData;

    document.getElementById('lobbyRoomCode').innerText = state.online.roomCode;

    const hostConfig = document.getElementById('hostConfig');
    if (state.online.isHost) {
        hostConfig.classList.remove('hidden');
        document.querySelectorAll('#onlineScoreGroup .chip-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.value) === room.config.metaPontos);
        });
    } else {
        hostConfig.classList.add('hidden');
    }

    const players = Object.entries(room.jogadores).map(([uid, p]) => ({ uid, ...p }));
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

    const startBtn = document.getElementById('startGameBtn');
    const readyBtn = document.getElementById('readyBtn');
    const me = room.jogadores[state.online.uid];

    if (state.online.isHost) {
        startBtn.classList.remove('hidden');
        readyBtn.classList.add('hidden');
        const convidados = players.filter(p => p.uid !== state.online.uid);
        const todosProntos = convidados.every(p => p.pronto);
        startBtn.disabled = !(todosProntos && players.length >= MIN_PLAYERS);
    } else {
        startBtn.classList.add('hidden');
        readyBtn.classList.remove('hidden');
        if (me?.pronto) {
            readyBtn.innerHTML = '<i data-lucide="x"></i> Cancelar Pronto';
            readyBtn.className = 'btn btn-secondary btn-block';
        } else {
            readyBtn.innerHTML = '<i data-lucide="check"></i> Estou Pronto';
            readyBtn.className = 'btn btn-primary btn-block';
        }
    }

    refreshIcons();
}

document.querySelectorAll('#onlineScoreGroup .chip-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        if (state.gameMode !== 'online' || !state.online.isHost) return;
        await updateDoc(state.online.roomRef, { 'config.metaPontos': parseInt(btn.dataset.value, 10) });
    });
});

document.getElementById('readyBtn').addEventListener('click', async () => {
    if (state.gameMode !== 'online') return;
    const me = state.online.roomData.jogadores[state.online.uid];
    if (!me) return;
    await updateDoc(state.online.roomRef, { [`jogadores.${state.online.uid}.pronto`]: !me.pronto });
});

document.getElementById('startGameBtn').addEventListener('click', async () => {
    if (state.gameMode !== 'online' || !state.online.isHost) return;
    const room = state.online.roomData;
    const players = Object.entries(room.jogadores);
    if (players.length < MIN_PLAYERS) { showAlert(`Precisa de pelo menos ${MIN_PLAYERS}`); return; }
    const convidados = players.filter(([uid]) => uid !== state.online.uid);
    if (!convidados.every(([, p]) => p.pronto)) { showAlert('Todos precisam estar prontos'); return; }
    showLoading('Iniciando partida...');
    try {
        await startOnlineRound();
    } finally { hideLoading(); }
});

async function startOnlineRound() {
    if (state.gameMode !== 'online' || !state.online.isHost) return;
    const room = state.online.roomData;
    const ordem = room.ordemJogadores;
    const masterUid = ordem[room.masterIndex % ordem.length];

    const tema = THEMES[Math.floor(Math.random() * THEMES.length)];
    const alvo = Math.round((Math.random() * 8 + 1) * 10) / 10;

    const idx = room.masterIndex % ordem.length;
    const guessOrder = [];
    for (let i = 1; i < ordem.length; i++) {
        guessOrder.push(ordem[(idx + i) % ordem.length]);
    }

    const jogadoresAtualizados = { ...room.jogadores };
    Object.keys(jogadoresAtualizados).forEach(uid => {
        jogadoresAtualizados[uid].palpite = null;
    });

    await updateDoc(state.online.roomRef, {
        status: 'master',
        currentTheme: tema,
        currentTarget: alvo,
        currentHint: '',
        guesses: {},
        guessOrder,
        guessIndex: 0,
        jogadores: jogadoresAtualizados
    });
}

function renderOnlineMaster() {
    if (state.gameMode !== 'online') return;
    showScreen('master');
    const room = state.online.roomData;
    const ordem = room.ordemJogadores;
    const masterUid = ordem[room.masterIndex % ordem.length];
    const masterNome = room.jogadores[masterUid]?.nome || '?';
    const euSouMestre = masterUid === state.online.uid;

    document.getElementById('masterPlayerName').innerText = masterNome;

    const revealArea = document.getElementById('masterRevealArea');
    const revealBtn = document.getElementById('masterRevealBtn');
    const hintInput = document.getElementById('masterHintInput');
    const confirmBtn = document.getElementById('masterConfirmHintBtn');

    document.getElementById('masterInstructionText').innerText =
        'Este é o alvo secreto. Digite uma dica que fique perto dele — mas não óbvia demais!';

    document.getElementById('themeLeft').innerText = room.currentTheme.left;
    document.getElementById('themeRight').innerText = room.currentTheme.right;
    drawDial('masterDial', {});

    if (!euSouMestre) {
        revealArea.classList.add('hidden');
        revealBtn.classList.remove('hidden');
        revealBtn.disabled = true;
        revealBtn.innerHTML = `<i data-lucide="hourglass"></i> ${escapeHtml(masterNome)} está pensando...`;
        document.getElementById('masterSub').innerText = `${masterNome} está escolhendo a dica`;
        refreshIcons();
        return;
    }

    document.getElementById('masterSub').innerText = 'Você é o mestre!';

    revealArea.classList.add('hidden');
    revealBtn.classList.remove('hidden');
    revealBtn.disabled = false;
    revealBtn.innerHTML = '<i data-lucide="eye"></i> Revelar alvo secreto';

    hintInput.value = '';
    hintInput.disabled = false;
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i data-lucide="arrow-right"></i> Enviar dica';

    const newReveal = revealBtn.cloneNode(true);
    revealBtn.parentNode.replaceChild(newReveal, revealBtn);

    newReveal.addEventListener('click', () => {
        if (state.gameMode !== 'online') return;
        revealArea.classList.remove('hidden');
        newReveal.classList.add('hidden');

        drawDial('masterDial', { target: room.currentTarget });

        refreshIcons();
        hintInput.focus();
    });

    const newInput = hintInput.cloneNode(true);
    hintInput.parentNode.replaceChild(newInput, hintInput);

    const newConfirm = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);

    newInput.addEventListener('input', () => {
        newConfirm.disabled = newInput.value.trim().length < 1;
    });
    newInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !newConfirm.disabled) {
            e.preventDefault();
            newConfirm.click();
        }
    });

    newConfirm.addEventListener('click', async () => {
        if (state.gameMode !== 'online') return;
        const v = newInput.value.trim();
        if (!v) return;
        await updateDoc(state.online.roomRef, {
            currentHint: v,
            status: 'guess',
            guessIndex: 0
        });
    });

    refreshIcons();
}

function renderOnlineGuess() {
    if (state.gameMode !== 'online') return;
    showScreen('guess');
    const room = state.online.roomData;

    if (room.guessIndex >= room.guessOrder.length) {
        if (state.online.isHost) finalizeOnlineRound();
        return;
    }

    const currentUid = room.guessOrder[room.guessIndex];
    const currentName = room.jogadores[currentUid]?.nome || '?';
    const euSouVez = currentUid === state.online.uid;

    document.getElementById('guessPlayerName').innerText = currentName;
    document.getElementById('guessThemeLeft').innerText = room.currentTheme.left;
    document.getElementById('guessThemeRight').innerText = room.currentTheme.right;
    document.getElementById('guessHintText').innerText = `"${room.currentHint}"`;
    const revealArea = document.getElementById('guessRevealArea');
    clearPinsAndHideDraggable();

    updateCoordsLabel(5);

    const revealBtn = document.getElementById('guessRevealBtn');

    if (!euSouVez) {
        revealArea.classList.add('hidden');
        revealBtn.classList.remove('hidden');
        revealBtn.disabled = true;
        revealBtn.innerHTML = `<i data-lucide="hourglass"></i> Vez de ${escapeHtml(currentName)}...`;
        document.getElementById('guessSub').innerText = `Aguarde ${currentName} palpitar`;
        refreshIcons();
        return;
    }

    document.getElementById('guessSub').innerText = 'Sua vez de palpitar!';
    revealArea.classList.add('hidden');
    revealBtn.classList.remove('hidden');
    revealBtn.disabled = false;
    revealBtn.innerHTML = '<i data-lucide="eye"></i> Ver dica e palpitar';

    const newReveal = revealBtn.cloneNode(true);
    revealBtn.parentNode.replaceChild(newReveal, revealBtn);

    newReveal.addEventListener('click', () => {
        if (state.gameMode !== 'online') return;
        revealArea.classList.remove('hidden');
        newReveal.classList.add('hidden');
        initOnlineDraggableLine();
        refreshIcons();
    });

    refreshIcons();
}

function initOnlineDraggableLine() {
    setupGuessDial(async (pos) => {
        if (state.gameMode !== 'online') return;
        const room = state.online.roomData;
        const guesses = { ...(room.guesses || {}) };
        guesses[state.online.uid] = pos;
        await updateDoc(state.online.roomRef, {
            guesses,
            guessIndex: room.guessIndex + 1
        });
    });
}

async function finalizeOnlineRound() {
    if (state.gameMode !== 'online' || !state.online.isHost) return;
    const room = state.online.roomData;
    const target = room.currentTarget;

    const masterUid = room.ordemJogadores[room.masterIndex % room.ordemJogadores.length];
    const masterName = room.jogadores[masterUid]?.nome || '?';

    const roundResults = [];
    let melhorDist = Infinity;

    Object.entries(room.guesses || {}).forEach(([uid, pos]) => {
        const nome = room.jogadores[uid]?.nome || '?';
        const dist = Math.abs(pos - target);
        const pts = pontosPorDistancia(dist);
        roundResults.push({ uid, nome, pos, dist, pts });
        if (dist < melhorDist) melhorDist = dist;
    });

    const masterPoints = melhorDist === Infinity ? 0 : pontosMestre(melhorDist);

    const jogadoresAtualizados = JSON.parse(JSON.stringify(room.jogadores));
    roundResults.forEach(r => {
        jogadoresAtualizados[r.uid].pontos = (jogadoresAtualizados[r.uid].pontos || 0) + r.pts;
    });
    jogadoresAtualizados[masterUid].pontos = (jogadoresAtualizados[masterUid].pontos || 0) + masterPoints;

    const meta = room.config.metaPontos;
    const winner = Object.entries(jogadoresAtualizados).find(([, p]) => p.pontos >= meta);

    await updateDoc(state.online.roomRef, {
        jogadores: jogadoresAtualizados,
        status: 'reveal',
        lastRoundResults: roundResults,
        lastMasterPoints: masterPoints,
        lastMasterName: masterName,
        vencedor: winner ? winner[1].nome : null
    });
}

function renderOnlineReveal() {
    if (state.gameMode !== 'online') return;
    showScreen('reveal');
    const room = state.online.roomData;

    document.getElementById('revealThemeTitle').innerText = `${room.currentTheme.left} ↔ ${room.currentTheme.right}`;
    document.getElementById('revealHintLine').innerHTML =
        `Dica: "<strong>${room.currentHint}</strong>" — ${room.lastMasterName || '?'}`;

    document.getElementById('revealThemeLeft').innerText = room.currentTheme.left;
    document.getElementById('revealThemeRight').innerText = room.currentTheme.right;

    drawDial('revealDial', {
        target: room.currentTarget,
        pins: (room.lastRoundResults || []).map(r => ({
            pos: r.pos, pts: r.pts,
            label: `${r.nome.charAt(0).toUpperCase()} +${r.pts}`
        }))
    });

    const scoresDiv = document.getElementById('roundScores');
    scoresDiv.innerHTML = '';

    const masterRow = document.createElement('div');
    masterRow.className = 'round-score-row master-row';
    masterRow.innerHTML = `<span>${escapeHtml(room.lastMasterName)} (mestre)</span><span class="pts">+${room.lastMasterPoints}</span>`;
    scoresDiv.appendChild(masterRow);

    (room.lastRoundResults || []).forEach(r => {
        const row = document.createElement('div');
        row.className = 'round-score-row pts-' + r.pts;
        row.innerHTML = `<span>${escapeHtml(r.nome)} <small style="color:var(--texto-suave)">(dist. ${r.dist.toFixed(1)})</small></span><span class="pts">+${r.pts}</span>`;
        scoresDiv.appendChild(row);
    });

    const nextBtn = document.getElementById('nextRoundBtn');
    const waitMsg = document.getElementById('waitNextRoundMsg');

    const newNext = nextBtn.cloneNode(true);
    nextBtn.parentNode.replaceChild(newNext, nextBtn);

    if (state.online.isHost) {
        newNext.classList.remove('hidden');
        waitMsg.classList.add('hidden');
        newNext.addEventListener('click', async () => {
            if (state.gameMode !== 'online') return;
            const room2 = state.online.roomData;
            if (room2.vencedor) {
                await updateDoc(state.online.roomRef, { status: 'score' });
                return;
            }
            const proximoIndex = (room2.masterIndex + 1) % room2.ordemJogadores.length;
            await updateDoc(state.online.roomRef, { masterIndex: proximoIndex });
            await startOnlineRound();
        });
    } else {
        newNext.classList.add('hidden');
        waitMsg.classList.remove('hidden');
    }

    refreshIcons();
}

function renderOnlineScore() {
    if (state.gameMode !== 'online') return;
    showScreen('score');
    const room = state.online.roomData;

    const players = Object.entries(room.jogadores).map(([uid, p]) => ({ uid, ...p }));
    const sorted = [...players].sort((a, b) => (b.pontos || 0) - (a.pontos || 0));
    const winner = sorted[0];

    const title = document.getElementById('scoreTitle');
    const sub = document.getElementById('scoreSubtitle');
    const trophyWrap = document.getElementById('scoreTrophyWrap');

    title.innerText = `${winner.nome} venceu!`;
    sub.innerText = `Chegou a ${winner.pontos} pontos`;
    trophyWrap.classList.add('finished');

    const board = document.getElementById('scoreBoard');
    board.innerHTML = '';
    sorted.forEach(p => {
        const row = document.createElement('div');
        row.className = 'score-row';
        row.innerHTML = `<span>${escapeHtml(p.nome)}</span><span>${p.pontos || 0} pts</span>`;
        board.appendChild(row);
    });

    const actions = document.getElementById('gameOverActions');
    const spectator = document.getElementById('spectatorMsg');
    if (state.online.isHost) {
        actions.classList.remove('hidden');
        spectator.classList.add('hidden');
    } else {
        actions.classList.add('hidden');
        spectator.classList.remove('hidden');
    }

    if (window.confetti) confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    refreshIcons();
}

document.getElementById('rematchBtn').addEventListener('click', async () => {
    if (state.gameMode !== 'online' || !state.online.isHost) return;
    const room = state.online.roomData;
    const jogadoresAtualizados = JSON.parse(JSON.stringify(room.jogadores));
    Object.keys(jogadoresAtualizados).forEach(uid => {
        jogadoresAtualizados[uid].pontos = 0;
        jogadoresAtualizados[uid].palpite = null;
    });
    await updateDoc(state.online.roomRef, {
        jogadores: jogadoresAtualizados,
        masterIndex: 0,
        vencedor: null
    });
    await startOnlineRound();
});

document.getElementById('editConfigBtn').addEventListener('click', async () => {
    if (state.gameMode !== 'online' || !state.online.isHost) return;
    const room = state.online.roomData;
    const jogadoresAtualizados = JSON.parse(JSON.stringify(room.jogadores));
    Object.keys(jogadoresAtualizados).forEach(uid => {
        jogadoresAtualizados[uid].pontos = 0;
        jogadoresAtualizados[uid].pronto = false;
        jogadoresAtualizados[uid].palpite = null;
    });
    await updateDoc(state.online.roomRef, {
        status: 'lobby',
        jogadores: jogadoresAtualizados,
        masterIndex: 0,
        vencedor: null
    });
});

document.getElementById('closeRoomBtn').addEventListener('click', async () => {
    if (state.gameMode !== 'online' || !state.online.isHost) return;
    if (!await showConfirm('Encerrar a sala para todos?', { confirmText: 'Encerrar', danger: true })) return;
    showLoading('Encerrando...');
    try { await deleteDoc(state.online.roomRef); } catch (e) {}
    hideLoading();
    cleanupAndHome();
});

// ============================================================
// SAIR
// ============================================================
document.querySelectorAll('[data-exit-btn]').forEach(btn => {
    btn.addEventListener('click', async () => {
        if (state.gameMode === 'local') {
            if (await showConfirm('Voltar ao menu principal?', { confirmText: 'Voltar' })) cleanupAndHome();
            return;
        }
        if (state.gameMode === 'online' && !state.online.roomCode) {
            window.location.href = '../../index.html';
            return;
        }
        if (state.gameMode === 'online' && state.online.roomCode) {
            exitModal.classList.remove('hidden');
            return;
        }
        window.location.href = '../../index.html';
    });
});

document.getElementById('cancelExitBtn').addEventListener('click', () => {
    exitModal.classList.add('hidden');
});

document.getElementById('confirmExitBtn').addEventListener('click', async () => {
    exitModal.classList.add('hidden');
    if (state.gameMode !== 'online') { cleanupAndHome(); return; }
    try {
        if (state.online.roomRef && state.online.roomData) {
            const players = Object.entries(state.online.roomData.jogadores || {});
            if (players.length <= 1) {
                await deleteDoc(state.online.roomRef);
            } else if (state.online.isHost) {
                const outros = players.filter(([uid]) => uid !== state.online.uid);
                if (outros.length > 0) {
                    await updateDoc(state.online.roomRef, {
                        criadorId: outros[0][0],
                        [`jogadores.${state.online.uid}`]: null,
                        ordemJogadores: state.online.roomData.ordemJogadores.filter(u => u !== state.online.uid)
                    });
                }
            } else {
                await updateDoc(state.online.roomRef, {
                    [`jogadores.${state.online.uid}`]: null,
                    ordemJogadores: state.online.roomData.ordemJogadores.filter(u => u !== state.online.uid)
                });
            }
        }
    } catch (e) { console.error(e); }
    cleanupAndHome();
});

function cleanupAndHome() {
    if (state.online.unsubscribeRoom) { state.online.unsubscribeRoom(); state.online.unsubscribeRoom = null; }

    state.gameMode = null;
    state.online.roomCode = null;
    state.online.roomData = null;
    state.online.roomRef = null; try { sessionStorage.removeItem('rally:inRoom'); } catch (e) {}
    state.online.isHost = false;

    exitModal.classList.add('hidden');
    nameModal.classList.add('hidden');
    scoreModal.classList.add('hidden');
    hideLoading();

    document.body.classList.remove('mode-local', 'mode-online');

    document.getElementById('joinCodeInput').value = '';

    showScreen('home');
    refreshIcons();
}

window.addEventListener('beforeunload', () => {
    if (state.gameMode === 'online' && state.online.roomRef && state.online.roomData) {
        const players = Object.entries(state.online.roomData.jogadores || {});
        if (players.length <= 1) {
            deleteDoc(state.online.roomRef).catch(() => {});
        } else {
            updateDoc(state.online.roomRef, {
                [`jogadores.${state.online.uid}`]: null
            }).catch(() => {});
        }
    }
});

// ============================================================

console.log('🎉 Sintonia carregado!');