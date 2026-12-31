// Rally — service worker (PWA).
// Cache da "casca" do site para instalar na tela inicial e jogar os modos
// locais sem internet. Ao publicar uma versão nova, suba o número abaixo
// junto com o SITE_VERSION do index.js para trocar o cache.
const CACHE = 'rally-v0.5.0-4';
const ASSETS = [
    "./",
    "./index.html",
    "./index.css",
    "./index.js",
    "./manifest.webmanifest",
    "./qrcode.svg",
    "./shared/base.css",
    "./shared/ui.js",
    "./shared/apoio.js",
    "./shared/firebase.js",
    "./shared/temas.js",
    "./shared/pwa.js",
    "./fonts/FuturaDisplay.ttf",
    "./icon-192.png",
    "./icon-512.png",
    "./sons/beep.mp3",
    "./sons/ringtone1.mp3",
    "./jogos/acerteotempo/acerteotempo.css",
    "./jogos/acerteotempo/acerteotempo.html",
    "./jogos/acerteotempo/acerteotempo.js",
    "./jogos/cidadedorme/cidadedorme.css",
    "./jogos/cidadedorme/cidadedorme.html",
    "./jogos/cidadedorme/cidadedorme.js",
    "./jogos/codinomes/codinomes.css",
    "./jogos/codinomes/codinomes.html",
    "./jogos/codinomes/codinomes.js",
    "./jogos/eununca/eununca.css",
    "./jogos/eununca/eununca.html",
    "./jogos/eununca/eununca.js",
    "./jogos/impostor/impostor.css",
    "./jogos/impostor/impostor.html",
    "./jogos/impostor/impostor.js",
    "./jogos/meupar/meupar.css",
    "./jogos/meupar/meupar.html",
    "./jogos/meupar/meupar.js",
    "./jogos/mimica/mimica.css",
    "./jogos/mimica/mimica.html",
    "./jogos/mimica/mimica.js",
    "./jogos/sintonia/sintonia.css",
    "./jogos/sintonia/sintonia.html",
    "./jogos/sintonia/sintonia.js",
    "./jogos/stop/stop.css",
    "./jogos/stop/stop.html",
    "./jogos/stop/stop.js"
];

// CDNs usados pelas páginas: entram no cache para os ícones funcionarem
// offline também. Se um CDN estiver fora do ar, a instalação segue sem ele.
const CDN_ASSETS = [
    'https://unpkg.com/lucide@0.575.0/dist/umd/lucide.min.js',
    'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js',
    'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;900&display=swap',
    'https://fonts.googleapis.com/css2?family=Jost:wght@900&family=Outfit:wght@400;700;900&display=swap'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE)
            .then((cache) => cache.addAll(ASSETS)
                .then(() => Promise.allSettled(CDN_ASSETS.map((url) => cache.add(url)))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET') return;
    // Firebase (salas online/feedback) sempre vai para a rede.
    if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('firebaseio.com')) return;

    // Páginas: rede primeiro (versão nova aparece na hora), cache de reserva.
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request)
                .then((res) => {
                    const copy = res.clone();
                    caches.open(CACHE).then((cache) => cache.put(event.request, copy));
                    return res;
                })
                .catch(() => caches.match(event.request).then((r) => r || caches.match('./index.html')))
        );
        return;
    }

    // CDNs (fontes/ícones/confetti): rede primeiro, cache só de reserva e
    // só de respostas boas — nunca guardar uma falha como se fosse o arquivo.
    if (url.origin !== self.location.origin) {
        event.respondWith(
            fetch(event.request)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
                    }
                    return res;
                })
                .catch(() => caches.match(event.request))
        );
        return;
    }

    // Arquivos do site: cache primeiro, atualiza atrás.
    event.respondWith(
        caches.match(event.request).then((cached) => {
            const network = fetch(event.request)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
                    }
                    return res;
                })
                .catch(() => cached);
            return cached || network;
        })
    );
});
