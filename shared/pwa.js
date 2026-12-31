// Rally — registra o service worker (PWA) uma vez por página.
// Com ele, o Rally pode ser instalado na tela inicial e os modos locais
// funcionam sem internet depois da primeira visita.
let registered = false;

export function registerServiceWorker() {
    if (registered || !('serviceWorker' in navigator)) return;
    registered = true;
    const swUrl = new URL('../sw.js', import.meta.url);
    window.addEventListener('load', () => {
        navigator.serviceWorker.register(swUrl).catch(() => {
            // Sem service worker o site funciona igual, só não fica offline.
        });
    });
}
