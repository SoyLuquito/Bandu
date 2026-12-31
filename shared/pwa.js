// Rally — registra o service worker (PWA) uma vez por página.
// Com ele, o Rally pode ser instalado na tela inicial e os modos locais
// funcionam sem internet depois da primeira visita.
//
// Atualização: quando uma versão nova do site é publicada, o service
// worker novo assume e a página recarrega sozinha — exceto se a pessoa
// estiver dentro de uma sala online (flag rally:inRoom), para não cair
// da partida. Nesse caso a atualização vale na próxima abertura.
let registered = false;

export function registerServiceWorker() {
    if (registered || !('serviceWorker' in navigator)) return;
    registered = true;
    const swUrl = new URL('../sw.js', import.meta.url);

    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading) return;
        try {
            if (sessionStorage.getItem('rally:inRoom') === '1') return;
        } catch (e) { /* sem sessionStorage, segue */ }
        reloading = true;
        window.location.reload();
    });

    window.addEventListener('load', () => {
        navigator.serviceWorker.register(swUrl).then((registration) => {
            const check = () => registration.update().catch(() => {});
            setInterval(check, 5 * 60 * 1000);
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') check();
            });
        }).catch(() => {
            // Sem service worker o site funciona igual, só não fica offline.
        });
    });
}
