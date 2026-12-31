// Rally — utilidades compartilhadas entre a home e os jogos.
// Antes cada jogo tinha sua própria cópia destas funções.

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) { /* ícone faltando não quebra o jogo */ }
    }
}

// Fisher-Yates numa cópia — não altera o array original.
export function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

// Alterna as telas (screen-wrap) de um jogo. `onShow` roda depois da troca,
// para o jogo ajustar o que depende da tela (ex.: botão de placar da Mímica).
export function createScreenSwitcher(screens, { scroll = false, onShow = null } = {}) {
    return function showScreen(key) {
        Object.keys(screens).forEach(k => {
            if (k === key) screens[k].classList.remove('hidden');
            else screens[k].classList.add('hidden');
        });
        if (onShow) onShow(key);
        if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    };
}

const CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export function generateRoomCode(length = 6) {
    let code = '';
    for (let i = 0; i < length; i++) {
        code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return code;
}

// ===== Nomes salvos (não redigitar a cada partida) =====
const NAMES_KEY = 'rally:playerNames';
const MY_NAME_KEY = 'rally:myName';

export function savedPlayerNames() {
    try {
        const names = JSON.parse(localStorage.getItem(NAMES_KEY) || '[]');
        return Array.isArray(names) ? names.filter(n => typeof n === 'string' && n.trim()) : [];
    } catch (e) {
        return [];
    }
}

export function rememberPlayerNames(names) {
    try {
        const clean = [...new Set((names || []).map(n => String(n).trim()).filter(Boolean))].slice(0, 20);
        localStorage.setItem(NAMES_KEY, JSON.stringify(clean));
    } catch (e) { /* sem localStorage, segue sem salvar */ }
}

// Mostra a palavra com a obra como tag menor embaixo (personagens).
export function setWordWithSubtitle(el, word, subtitle) {
    el.textContent = word;
    if (subtitle) {
        const tag = document.createElement('span');
        tag.className = 'word-subtitle';
        tag.textContent = subtitle;
        el.appendChild(tag);
    }
}

export function savedMyName() {
    try { return localStorage.getItem(MY_NAME_KEY) || ''; } catch (e) { return ''; }
}

export function rememberMyName(name) {
    try {
        if (name && name.trim()) localStorage.setItem(MY_NAME_KEY, name.trim());
    } catch (e) { /* idem */ }
}
