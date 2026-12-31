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
    let current = null;
    return function showScreen(key) {
        Object.keys(screens).forEach(k => {
            if (k === key) screens[k].classList.remove('hidden');
            else screens[k].classList.add('hidden');
        });
        if (onShow) onShow(key);
        // So rola pra cima quando a tela realmente muda — re-render da
        // mesma tela (ex.: sala online atualizando) mantem a posicao.
        if (scroll && key !== current) window.scrollTo({ top: 0, behavior: 'smooth' });
        current = key;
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

// ===== Janelas do Rally (nada de alert/confirm do navegador) =====
let rallyDialogEl = null;
let rallyDialogQueue = Promise.resolve();

function rallyDialog({ title, message, confirmText, cancelText, danger }) {
    return new Promise((resolve) => {
        if (!rallyDialogEl) {
            rallyDialogEl = document.createElement('div');
            rallyDialogEl.className = 'rally-dialog-overlay hidden';
            rallyDialogEl.innerHTML = `
                <div class="rally-dialog-card" role="alertdialog" aria-modal="true">
                    <div class="rally-dialog-icon"><i data-lucide="message-circle"></i></div>
                    <h3 class="rally-dialog-title"></h3>
                    <p class="rally-dialog-message"></p>
                    <div class="rally-dialog-buttons">
                        <button type="button" class="btn btn-secondary rally-dialog-cancel"></button>
                        <button type="button" class="btn btn-primary rally-dialog-confirm"></button>
                    </div>
                </div>`;
            document.body.appendChild(rallyDialogEl);
        }
        const overlay = rallyDialogEl;
        const icon = overlay.querySelector('.rally-dialog-icon');
        icon.innerHTML = `<i data-lucide="${cancelText ? 'help-circle' : 'message-circle'}"></i>`;
        icon.classList.toggle('is-danger', !!danger);
        overlay.querySelector('.rally-dialog-title').textContent = title;
        overlay.querySelector('.rally-dialog-message').textContent = message;
        const confirmBtn = overlay.querySelector('.rally-dialog-confirm');
        const cancelBtn = overlay.querySelector('.rally-dialog-cancel');
        confirmBtn.textContent = confirmText;
        confirmBtn.className = 'btn rally-dialog-confirm ' + (danger ? 'btn-danger' : 'btn-primary');
        cancelBtn.textContent = cancelText || '';
        cancelBtn.classList.toggle('hidden', !cancelText);

        const close = (value) => {
            overlay.classList.add('hidden');
            confirmBtn.onclick = null;
            cancelBtn.onclick = null;
            overlay.onclick = null;
            document.removeEventListener('keydown', onKey);
            resolve(value);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') close(false);
            if (e.key === 'Enter') close(true);
        };
        confirmBtn.onclick = () => close(true);
        cancelBtn.onclick = () => close(false);
        overlay.onclick = (e) => { if (e.target === overlay) close(false); };
        document.addEventListener('keydown', onKey);

        overlay.classList.remove('hidden');
        refreshIcons();
        confirmBtn.focus();
    });
}

// Aviso bonito do Rally. Nao bloqueia o codigo: quem chamou segue a vida,
// e avisos seguidos entram na fila um atras do outro.
export function showAlert(message, title = 'Rally') {
    rallyDialogQueue = rallyDialogQueue.then(() =>
        rallyDialog({ title, message: String(message), confirmText: 'Entendi', cancelText: null }));
    return rallyDialogQueue;
}

// Confirmacao bonita do Rally: devolve Promise<boolean>.
export function showConfirm(message, { title = 'Tem certeza?', confirmText = 'Sim', cancelText = 'Cancelar', danger = false } = {}) {
    const result = rallyDialogQueue.then(() =>
        rallyDialog({ title, message: String(message), confirmText, cancelText, danger }));
    rallyDialogQueue = result.then(() => {});
    return result;
}
