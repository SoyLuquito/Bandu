import {
    escapeHtml, refreshIcons, createScreenSwitcher,
    savedPlayerNames, rememberPlayerNames, showAlert, showConfirm
} from '../../shared/ui.js';
import { initApoio } from '../../shared/apoio.js';
import { registerServiceWorker } from '../../shared/pwa.js';

initApoio();
registerServiceWorker();

// ---------- Tabuleiro (estilo Hues and Cues: 30 x 16 = 480 cores) ----------
const COLS = 30;
const ROWS = 16;
const MAX_PLAYERS = 10;
const PLAYER_COLORS = ['#E03131', '#1971C2', '#2B8A3E', '#F08C00', '#9C36B5',
    '#0C8599', '#E64980', '#5F3DC4', '#66A80F', '#343A40'];

function cellColor(col, row) {
    // OKLCH: espaço perceptivo — casas vizinhas ficam igualmente
    // diferentes para o olho, sem regiões apertadas demais.
    const hue = 29 + col * (360 / COLS); // comeca no vermelho de verdade
    const t = row / (ROWS - 1);                    // 0 topo, 1 embaixo
    const light = 0.94 - t * 0.70;                 // 94% clarinho até 24% escuro
    let chroma = 0.035 + 0.135 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * t)), 0.8);
    // Reforco nos vermelhos/rosas, que ficavam apagados
    const hueDist = Math.min(Math.abs(hue - 29), 360 - Math.abs(hue - 29));
    chroma = Math.min(0.24, chroma * (1 + 0.55 * Math.exp(-Math.pow(hueDist / 55, 2))));
    return `oklch(${light.toFixed(3)} ${chroma.toFixed(3)} ${hue})`;
}

const state = {
    players: [],          // { name, color, score }
    rounds: 1,            // voltas
    turn: 0,              // índice global da rodada (quem dá a dica)
    cueIdx: 0,
    target: null,         // { col, row }
    phase: 1,             // 1 = dica de 1 palavra, 2 = dica de 2 palavras
    guessOrder: [],       // índices de quem marca, na ordem
    guessPos: 0,
    markers: [],          // { playerIdx, col, row, phase }
    selected: null
};

const screens = {
    home: document.getElementById('homeScreen'),
    config: document.getElementById('configScreen'),
    pass: document.getElementById('passScreen'),
    cue: document.getElementById('cueScreen'),
    guess: document.getElementById('guessScreen'),
    reveal: document.getElementById('revealScreen'),
    final: document.getElementById('finalScreen')
};
const showScreen = createScreenSwitcher(screens, { scroll: true });

const totalTurns = () => state.players.length * state.rounds;
const cuePlayer = () => state.players[state.cueIdx];
const roundLabel = () => `Rodada ${state.turn + 1} de ${totalTurns()}`;

// ---------- Configuração ----------
function renderPlayers() {
    const list = document.getElementById('playersList');
    list.innerHTML = state.players.map((p, i) => `
        <li>
            <span class="player-dot" style="background:${p.color}"></span>
            <span>${escapeHtml(p.name)}</span>
            <button type="button" class="remove-player" data-remove="${i}" aria-label="Remover ${escapeHtml(p.name)}">
                <i data-lucide="x"></i>
            </button>
        </li>`).join('');
    list.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.players.splice(Number(btn.dataset.remove), 1);
            state.players.forEach((p, i) => { p.color = PLAYER_COLORS[i]; });
            renderPlayers();
        });
    });
    document.getElementById('playersCount').textContent =
        `${state.players.length} / ${MAX_PLAYERS}`;
    rememberPlayerNames(state.players.map(p => p.name));
    refreshIcons();
}

function addPlayer() {
    const input = document.getElementById('playerNameInput');
    const name = input.value.trim();
    if (!name) return;
    if (state.players.length >= MAX_PLAYERS) {
        showAlert(`Máximo de ${MAX_PLAYERS} jogadores.`);
        return;
    }
    if (state.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        showAlert('Já tem um jogador com esse nome.');
        return;
    }
    state.players.push({ name, color: PLAYER_COLORS[state.players.length], score: 0 });
    input.value = '';
    input.focus();
    renderPlayers();
}

document.getElementById('addPlayerBtn').addEventListener('click', addPlayer);
document.getElementById('playerNameInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addPlayer();
});
document.getElementById('roundsRow').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rounds]');
    if (!btn) return;
    state.rounds = Number(btn.dataset.rounds);
    document.querySelectorAll('#roundsRow .segment-btn').forEach(b =>
        b.classList.toggle('active', b === btn));
});

document.getElementById('playBtn').addEventListener('click', () => showScreen('config'));
document.getElementById('exitBtn').addEventListener('click', () => {
    window.location.href = '../../index.html';
});
document.querySelector('[data-back="home"]').addEventListener('click', () => showScreen('home'));

document.getElementById('startBtn').addEventListener('click', () => {
    if (state.players.length < 3) {
        showAlert('Precisa de pelo menos 3 jogadores: um dá a dica e os outros marcam.');
        return;
    }
    state.players.forEach(p => { p.score = 0; });
    state.turn = 0;
    startTurn();
});

// ---------- Fluxo da rodada ----------
function startTurn() {
    state.cueIdx = state.turn % state.players.length;
    state.target = {
        col: Math.floor(Math.random() * COLS),
        row: Math.floor(Math.random() * ROWS)
    };
    state.phase = 1;
    state.markers = [];
    showPass({
        title: `Vez de ${cuePlayer().name}`,
        subtitle: 'Passe o celular para quem vai dar a dica. Só essa pessoa pode ver a cor secreta!',
        button: 'Sou eu, mostrar a cor',
        onConfirm: showCue
    });
}

let passAction = null;
function showPass({ title, subtitle, button, onConfirm }) {
    document.getElementById('passBadge').textContent = roundLabel();
    document.getElementById('passTitle').textContent = title;
    document.getElementById('passSubtitle').textContent = subtitle;
    document.getElementById('passBtn').innerHTML =
        `<i data-lucide="eye"></i> ${escapeHtml(button)}`;
    passAction = onConfirm;
    showScreen('pass');
    refreshIcons();
}
document.getElementById('passBtn').addEventListener('click', () => {
    if (passAction) passAction();
});

// Rótulo do pino: letras suficientes para diferenciar quem tem a mesma inicial
function markerLabel(playerIdx) {
    const name = state.players[playerIdx].name;
    for (let len = 1; len <= name.length; len++) {
        const prefix = name.slice(0, len).toLowerCase();
        const clash = state.players.some((p, i) =>
            i !== playerIdx && p.name.slice(0, len).toLowerCase() === prefix);
        if (!clash) return name.slice(0, len);
    }
    return name;
}

function axisLabel(text, kind, posPct) {
    const d = document.createElement('span');
    d.className = `axis-label axis-${kind}`;
    d.textContent = text;
    if (kind === 'col') d.style.left = `${posPct}%`;
    else d.style.top = `${posPct}%`;
    return d;
}

function buildBoard(el, { onTap = null, showTarget = false, showFrame = false } = {}) {
    el.innerHTML = '';
    for (let col = 0; col < COLS; col++) {
        el.appendChild(axisLabel(String(col + 1), 'col', ((col + 0.5) / COLS) * 100));
    }
    for (let row = 0; row < ROWS; row++) {
        el.appendChild(axisLabel(String.fromCharCode(65 + row), 'row', ((row + 0.5) / ROWS) * 100));
        for (let col = 0; col < COLS; col++) {
            const cell = document.createElement('div');
            cell.className = 'board-cell';
            cell.style.background = cellColor(col, row);
            cell.dataset.col = col;
            cell.dataset.row = row;
            if (showFrame && state.target) {
                const d = Math.max(Math.abs(col - state.target.col), Math.abs(row - state.target.row));
                if (d === 1) cell.classList.add('in-frame-2');
                else if (d === 2) cell.classList.add('in-frame-1');
            }
            if (showTarget && state.target && col === state.target.col && row === state.target.row) {
                cell.classList.add('target');
            }
            const here = state.markers.filter(m => m.col === col && m.row === row);
            if (here.length) {
                const wrap = document.createElement('div');
                wrap.className = 'cell-markers';
                wrap.innerHTML = here.map(m => {
                    const p = state.players[m.playerIdx];
                    return `<span class="cell-marker" style="background:${p.color}">${escapeHtml(markerLabel(m.playerIdx))}</span>`;
                }).join('');
                cell.appendChild(wrap);
            }
            if (onTap) cell.addEventListener('click', () => onTap(col, row, cell));
            el.appendChild(cell);
        }
    }
}

function showCue() {
    document.getElementById('cueBadge').textContent = roundLabel();
    document.getElementById('cueTitle').textContent =
        state.phase === 1 ? 'Sua cor secreta' : 'Segunda dica';
    document.getElementById('cueSubtitle').textContent = state.phase === 1
        ? `${cuePlayer().name}, dê uma dica de UMA palavra para essa cor — sem falar o nome dela!`
        : `${cuePlayer().name}, agora uma dica de DUAS palavras para a mesma cor.`;
    document.getElementById('targetSwatch').style.background =
        cellColor(state.target.col, state.target.row);
    buildBoard(document.getElementById('cueBoard'), { showTarget: true });
    showScreen('cue');
    refreshIcons();
}

document.getElementById('cueDoneBtn').addEventListener('click', () => {
    state.guessOrder = state.players
        .map((_, i) => i)
        .filter(i => i !== state.cueIdx);
    // Na segunda marcação, quem marcou primeiro vai por último.
    if (state.phase === 2 && state.guessOrder.length > 1) {
        state.guessOrder.push(state.guessOrder.shift());
    }
    state.guessPos = 0;
    nextGuesser();
});

function nextGuesser() {
    if (state.guessPos >= state.guessOrder.length) {
        if (state.phase === 1) {
            state.phase = 2;
            showPass({
                title: `Volta pra ${cuePlayer().name}`,
                subtitle: 'Todo mundo marcou! Passe o celular para quem deu a dica dar a segunda.',
                button: 'Sou eu, mostrar a cor',
                onConfirm: showCue
            });
        } else {
            showReveal();
        }
        return;
    }
    const idx = state.guessOrder[state.guessPos];
    showPass({
        title: `Vez de ${state.players[idx].name}`,
        subtitle: state.phase === 1
            ? 'Passe o celular e marque onde você acha que está a cor da dica.'
            : 'Passe o celular e marque de novo, com a segunda dica.',
        button: 'Sou eu, marcar',
        onConfirm: () => showGuess(idx)
    });
}

function renderLegend(el) {
    el.innerHTML = state.players.map((p, i) => i === state.cueIdx ? '' : `
        <span class="legend-item">
            <span class="player-dot" style="background:${p.color}"></span>${escapeHtml(p.name)}
        </span>`).join('');
}

function buildZoom(el) {
    const R = 4; // 9x9 ao redor da cor
    const c0 = Math.max(0, Math.min(COLS - (2 * R + 1), state.target.col - R));
    const r0 = Math.max(0, Math.min(ROWS - (2 * R + 1), state.target.row - R));
    el.style.gridTemplateColumns = `repeat(${2 * R + 1}, minmax(0, 1fr))`;
    el.innerHTML = '';
    for (let col = c0; col < c0 + 2 * R + 1; col++) {
        el.appendChild(axisLabel(String(col + 1), 'col', (((col - c0) + 0.5) / (2 * R + 1)) * 100));
    }
    for (let row = r0; row < r0 + 2 * R + 1; row++) {
        el.appendChild(axisLabel(String.fromCharCode(65 + row), 'row', (((row - r0) + 0.5) / (2 * R + 1)) * 100));
        for (let col = c0; col < c0 + 2 * R + 1; col++) {
            const cell = document.createElement('div');
            cell.className = 'board-cell';
            cell.style.background = cellColor(col, row);
            const d = Math.max(Math.abs(col - state.target.col), Math.abs(row - state.target.row));
            if (d === 1) cell.classList.add('in-frame-2');
            else if (d === 2) cell.classList.add('in-frame-1');
            if (col === state.target.col && row === state.target.row) cell.classList.add('target');
            if (d <= 2) {
                const pts = document.createElement('span');
                pts.className = 'cell-points';
                pts.textContent = d === 0 ? '★3' : d === 1 ? '2' : '1';
                cell.appendChild(pts);
            }
            const here = state.markers.filter(m => m.col === col && m.row === row);
            if (here.length) {
                const wrap = document.createElement('div');
                wrap.className = 'cell-markers';
                wrap.innerHTML = here.map(m => {
                    const pl = state.players[m.playerIdx];
                    return `<span class="cell-marker" style="background:${pl.color}">${escapeHtml(markerLabel(m.playerIdx))}</span>`;
                }).join('');
                cell.appendChild(wrap);
            }
            el.appendChild(cell);
        }
    }
}

function showGuess(playerIdx) {
    state.selected = null;
    document.getElementById('guessBadge').textContent = roundLabel();
    document.getElementById('guessTitle').textContent =
        `${state.players[playerIdx].name}, onde está a cor?`;
    document.getElementById('guessSubtitle').textContent =
        `Dica ${state.phase === 1 ? 'de uma palavra' : 'de duas palavras'} de ${cuePlayer().name}. Toque numa cor e confirme.`;
    const previewSwatch = document.getElementById('previewSwatch');
    const previewText = document.getElementById('previewText');
    previewSwatch.style.background = 'var(--bege-escuro)';
    previewText.textContent = 'Toque numa cor do tabuleiro';
    const confirmBtn = document.getElementById('confirmGuessBtn');
    confirmBtn.disabled = true;

    const board = document.getElementById('guessBoard');
    buildBoard(board, {
        onTap: (col, row, cell) => {
            board.querySelectorAll('.board-cell.selected')
                .forEach(c => c.classList.remove('selected'));
            cell.classList.add('selected');
            state.selected = { col, row };
            previewSwatch.style.background = cellColor(col, row);
            previewText.textContent = 'É essa? Pode trocar tocando em outra.';
            confirmBtn.disabled = false;
        }
    });
    renderLegend(document.getElementById('guessLegend'));
    showScreen('guess');
    refreshIcons();
}

document.getElementById('confirmGuessBtn').addEventListener('click', () => {
    if (!state.selected) return;
    state.markers.push({
        playerIdx: state.guessOrder[state.guessPos],
        col: state.selected.col,
        row: state.selected.row,
        phase: state.phase
    });
    state.guessPos++;
    nextGuesser();
});

// ---------- Revelação e pontos ----------
function markerPoints(m) {
    const d = Math.max(Math.abs(m.col - state.target.col), Math.abs(m.row - state.target.row));
    return d === 0 ? 3 : d === 1 ? 2 : d === 2 ? 1 : 0;
}

function showReveal() {
    const gains = state.players.map(() => 0);
    state.markers.forEach(m => {
        const pts = markerPoints(m);
        gains[m.playerIdx] += pts;
        if (pts > 0) gains[state.cueIdx] += 1;
    });
    state.players.forEach((p, i) => { p.score += gains[i]; });

    document.getElementById('revealBadge').textContent = roundLabel();
    document.getElementById('revealSubtitle').textContent =
        `A cor secreta de ${cuePlayer().name} está marcada no tabuleiro.`;
    buildZoom(document.getElementById('revealZoom'));
    renderLegend(document.getElementById('revealLegend'));
    buildBoard(document.getElementById('revealBoard'), { showTarget: true, showFrame: true });

    const order = state.players.map((p, i) => i)
        .sort((a, b) => state.players[b].score - state.players[a].score);
    document.getElementById('revealScores').innerHTML = order.map(i => {
        const p = state.players[i];
        return `<li>
            <span class="player-dot" style="background:${p.color}"></span>
            <span>${escapeHtml(p.name)}${i === state.cueIdx ? ' (dica)' : ''}</span>
            <span class="score-gain">+${gains[i]}</span>
            <span class="score-total">${p.score} pts</span>
        </li>`;
    }).join('');

    const isLast = state.turn + 1 >= totalTurns();
    document.getElementById('nextBtn').innerHTML = isLast
        ? '<i data-lucide="trophy"></i> Ver o resultado final'
        : '<i data-lucide="arrow-right"></i> Próxima rodada';
    showScreen('reveal');
    refreshIcons();
}

document.getElementById('nextBtn').addEventListener('click', () => {
    state.turn++;
    if (state.turn >= totalTurns()) showFinal();
    else startTurn();
});

function showFinal() {
    const order = state.players.map((p, i) => i)
        .sort((a, b) => state.players[b].score - state.players[a].score);
    const winner = state.players[order[0]];
    document.getElementById('finalSubtitle').textContent =
        `${winner.name} venceu com ${winner.score} pontos!`;

    const medals = ['🥇', '🥈', '🥉'];
    const podiumOrder = [order[1], order[0], order[2]].filter(i => i !== undefined);
    document.getElementById('podium').innerHTML = podiumOrder.map(i => {
        const place = order.indexOf(i) + 1;
        const p = state.players[i];
        return `<div class="podium-step podium-${place}">
            <span class="medal">${medals[place - 1]}</span>
            <span>${escapeHtml(p.name)}</span>
            <span class="podium-pts">${p.score} pts</span>
        </div>`;
    }).join('');

    document.getElementById('finalScores').innerHTML = order.map((i, pos) => {
        const p = state.players[i];
        return `<li class="${pos === 0 ? 'winner' : ''}">
            <span>${pos + 1}º</span>
            <span class="player-dot" style="background:${p.color}"></span>
            <span>${escapeHtml(p.name)}</span>
            <span class="score-total" style="margin-left:auto">${p.score} pts</span>
        </li>`;
    }).join('');

    showScreen('final');
    refreshIcons();
    if (window.confetti) {
        window.confetti({ particleCount: 140, spread: 75, origin: { y: 0.6 } });
    }
}

document.querySelectorAll('[data-exit-game]').forEach(btn => {
    btn.addEventListener('click', async () => {
        const ok = await showConfirm('Sair da partida atual e voltar ao início do jogo?', {
            title: 'Sair do jogo?', confirmText: 'Sair', cancelText: 'Continuar jogando', danger: true
        });
        if (ok) showScreen('home');
    });
});

document.getElementById('playAgainBtn').addEventListener('click', () => showScreen('config'));
document.getElementById('backHomeBtn').addEventListener('click', () => showScreen('home'));

// ---------- Diagrama de pontuação das regras ----------
(function buildScoreDiagram() {
    const el = document.getElementById('scoreDiagram');
    if (!el) return;
    const colors = { 3: '#E8590C', 2: '#F08C00', 1: '#FFC078', 0: '#E9ECEF' };
    let html = '';
    for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
            const d = Math.max(Math.abs(c), Math.abs(r));
            const pts = d === 0 ? 3 : d === 1 ? 2 : 1;
            html += `<div style="background:${colors[pts]}">${pts}</div>`;
        }
    }
    el.innerHTML = html;
})();

// ---------- Início ----------
state.players = savedPlayerNames().slice(0, MAX_PLAYERS)
    .map((name, i) => ({ name, color: PLAYER_COLORS[i], score: 0 }));
renderPlayers();
refreshIcons();
