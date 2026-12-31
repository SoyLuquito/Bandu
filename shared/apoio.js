// Rally — modal "Apoie ou anuncie aqui", compartilhado por todas as páginas.
// Antes o HTML/CSS/JS deste modal era copiado em cada jogo. Agora cada página
// só tem os botões [data-ad-banner] e chama initApoio() uma vez.
// O QR Code do Pix (SVG leve, antes um PNG de 444 KB) só carrega quando a aba "Apoie o projeto" abre.

const CONTACT_EMAIL = 'contato.rallybr@gmail.com';
const QR_SRC = new URL('../qrcode.svg', import.meta.url).href;

let initialized = false;

export function initApoio() {
    if (initialized) return;
    initialized = true;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
    <div class="ad-overlay" id="adOverlay"></div>
    <div class="ad-modal" id="adModal" role="dialog" aria-modal="true" aria-labelledby="adModalTitle">
        <button class="ad-modal-close" id="adModalClose" aria-label="Fechar">✕</button>
        <h3 class="ad-modal-title" id="adModalTitle">Apoie ou anuncie aqui</h3>

        <div class="ad-tabs" role="tablist">
            <button type="button" class="ad-tab active" data-ad-tab="advertise" role="tab" aria-selected="true">
                Anuncie aqui
            </button>
            <button type="button" class="ad-tab" data-ad-tab="support" role="tab" aria-selected="false">
                Apoie o projeto
            </button>
        </div>

        <div class="ad-tab-panel" data-ad-panel="advertise">
            <p class="ad-modal-desc">
                Quer divulgar sua marca para quem joga com os amigos?
                Entre em contato pelo e-mail abaixo:
            </p>
            <div class="ad-email-box">
                <span class="ad-email-text" id="adEmailText">${CONTACT_EMAIL}</span>
                <button type="button" class="ad-copy-btn" id="adCopyBtn" aria-label="Copiar e-mail">
                    Copiar
                </button>
            </div>
            <p class="ad-copied-msg" id="adCopiedMsg">E-mail copiado!</p>
        </div>

        <div class="ad-tab-panel hidden" data-ad-panel="support">
            <p class="ad-modal-desc ad-modal-desc-left">
                O Rally é um projeto independente, feito por mim, para que todo mundo possa se divertir com os amigos de forma gratuita. Não pretendo cobrar pelo acesso, mas manter tudo funcionando e trazer novidades exige tempo e recursos.
            </p>
            <p class="ad-modal-desc ad-modal-desc-left">
                Se você gosta do projeto e quer ajudar a mantê-lo vivo, qualquer contribuição é muito bem-vinda! É só escanear o Pix QR Code abaixo e apoiar. Obrigado por fazer parte disso!
            </p>
            <div class="ad-qr-wrap">
                <img data-qr alt="QR Code para apoiar via Pix" class="ad-qr-img">
            </div>

            <p class="ad-pix-label">Chave Pix (e-mail):</p>
            <div class="ad-email-box">
                <span class="ad-email-text" id="adPixText">${CONTACT_EMAIL}</span>
                <button type="button" class="ad-copy-btn" id="adCopyPixBtn" aria-label="Copiar chave Pix">
                    Copiar
                </button>
            </div>
            <p class="ad-copied-msg" id="adCopiedPixMsg">Chave Pix copiada!</p>
        </div>
    </div>`;
    document.body.appendChild(wrap);

    const overlay = wrap.querySelector('#adOverlay');
    const modal = wrap.querySelector('#adModal');
    const tabs = wrap.querySelectorAll('.ad-tab');
    const panels = wrap.querySelectorAll('.ad-tab-panel');
    const copyBtn = wrap.querySelector('#adCopyBtn');
    const copiedMsg = wrap.querySelector('#adCopiedMsg');
    const copyPixBtn = wrap.querySelector('#adCopyPixBtn');
    const copiedPixMsg = wrap.querySelector('#adCopiedPixMsg');
    const qrImg = wrap.querySelector('[data-qr]');

    function selectTab(name) {
        tabs.forEach(t => {
            const active = t.dataset.adTab === name;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(p => {
            p.classList.toggle('hidden', p.dataset.adPanel !== name);
        });
        // QR só baixa quando alguém realmente abre a aba de apoio.
        if (name === 'support' && !qrImg.src) qrImg.src = QR_SRC;
    }

    function openAdModal() {
        overlay.classList.add('open');
        modal.classList.add('open');
    }

    function closeAdModal() {
        overlay.classList.remove('open');
        modal.classList.remove('open');
        selectTab('advertise');
        copyBtn.textContent = 'Copiar';
        copyBtn.classList.remove('copied');
        copiedMsg.classList.remove('show');
        copyPixBtn.textContent = 'Copiar chave';
        copyPixBtn.classList.remove('copied');
        copiedPixMsg.classList.remove('show');
    }

    document.querySelectorAll('[data-ad-banner]').forEach(btn => {
        btn.addEventListener('click', openAdModal);
    });
    wrap.querySelector('#adModalClose').addEventListener('click', closeAdModal);
    overlay.addEventListener('click', closeAdModal);
    tabs.forEach(tab => tab.addEventListener('click', () => selectTab(tab.dataset.adTab)));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAdModal();
    });

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (e) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    }

    function flashCopied(btn, msgEl, originalLabel) {
        btn.textContent = 'Copiado!';
        btn.classList.add('copied');
        msgEl.classList.add('show');
        setTimeout(() => {
            btn.textContent = originalLabel;
            btn.classList.remove('copied');
            msgEl.classList.remove('show');
        }, 2200);
    }

    copyBtn.addEventListener('click', async () => {
        const ok = await copyText(CONTACT_EMAIL);
        if (ok) flashCopied(copyBtn, copiedMsg, 'Copiar');
        else {
            copiedMsg.textContent = 'Não foi possível copiar. Selecione manualmente.';
            copiedMsg.classList.add('show');
        }
    });

    copyPixBtn.addEventListener('click', async () => {
        const ok = await copyText(CONTACT_EMAIL);
        if (ok) flashCopied(copyPixBtn, copiedPixMsg, 'Copiar chave');
        else {
            copiedPixMsg.textContent = 'Não foi possível copiar. Selecione manualmente.';
            copiedPixMsg.classList.add('show');
        }
    });
}
