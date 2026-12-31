// Rally — service worker (PWA/offline).
// Suba o numero do cache junto com o SITE_VERSION a cada deploy.
//
// Estrategia: rede primeiro para tudo do proprio site (HTML/CSS/JS sempre
// frescos, sem misturar versao nova com arquivo velho do cache), com o
// cache como reserva offline. Firebase/Google APIs sempre rede.

const CACHE = 'rally-v0.5.0-31';

const PRECACHE = [
    './',
    './index.html',
    './index.css',
    './index.js',
    './manifest.webmanifest',
    './icon-192.png',
    './icon-512.png',
    './qrcode.svg',
    './fonts/FuturaDisplay.ttf',
    './sons/beep.mp3',
    './sons/ringtone1.mp3',
    './shared/base.css',
    './shared/ui.js',
    './shared/apoio.js',
    './shared/firebase.js',
    './shared/temas.js',
    './shared/pwa.js',
    './jogos/stop/stop.html',
    './jogos/stop/stop.css',
    './jogos/stop/stop.js',
    './jogos/acerteotempo/acerteotempo.html',
    './jogos/acerteotempo/acerteotempo.css',
    './jogos/acerteotempo/acerteotempo.js',
    './jogos/impostor/impostor.html',
    './jogos/impostor/impostor.css',
    './jogos/impostor/impostor.js',
    './jogos/mimica/mimica.html',
    './jogos/mimica/mimica.css',
    './jogos/mimica/mimica.js',
    './jogos/eununca/eununca.html',
    './jogos/eununca/eununca.css',
    './jogos/eununca/eununca.js',
    './jogos/codinomes/codinomes.html',
    './jogos/codinomes/codinomes.css',
    './jogos/codinomes/codinomes.js',
    './jogos/cidadedorme/cidadedorme.html',
    './jogos/cidadedorme/cidadedorme.css',
    './jogos/cidadedorme/cidadedorme.js',
    './jogos/sintonia/sintonia.html',
    './jogos/sintonia/sintonia.css',
    './jogos/sintonia/sintonia.js',
    './jogos/meupar/meupar.html',
    './jogos/meupar/meupar.css',
    './jogos/meupar/meupar.js',
    './jogos/corescomdicas/corescomdicas.html',
    './jogos/corescomdicas/corescomdicas.css',
    './jogos/corescomdicas/corescomdicas.js',
];

const CDN_PRECACHE = [
    'https://unpkg.com/lucide@0.575.0/dist/umd/lucide.min.js',
    'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js',
];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE);
        await cache.addAll(PRECACHE);
        await Promise.allSettled(CDN_PRECACHE.map((url) => cache.add(url)));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);

    // Firebase e APIs do Google: sempre rede, sem cache.
    if (url.hostname.includes('firebase') ||
        url.hostname.includes('googleapis') ||
        url.hostname.includes('gstatic')) {
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        try {
            const response = await fetch(request);
            if (response.ok) cache.put(request, response.clone());
            return response;
        } catch (e) {
            const cached = await cache.match(request, { ignoreSearch: true });
            if (cached) return cached;
            if (request.mode === 'navigate') {
                const home = await cache.match('./index.html');
                if (home) return home;
            }
            throw e;
        }
    })());
});
