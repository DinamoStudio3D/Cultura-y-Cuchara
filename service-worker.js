const CACHE_NAME = 'visita-loja-shell-v110';
const LOCAL_SHELL = ['./js/popup-schedule.js?v=2', './css/place-digital-menu.css?v=1', './js/place-digital-menu.js?v=2', './css/place-discovery.css?v=2', './js/local-media.js?v=10','./js/place-discovery.js?v=5', './js/chabaquito-place-config.js?v=1', './css/video-gallery.css?v=2', './js/video-gallery-model.js?v=1', './js/video-gallery.js?v=3', './', './index.html', './css/site-utilities.css?v=1', './css/preview-core.css?v=2', './css/mobile-ui.css?v=65', './js/homepage-content.js?v=90', './js/home-places.js?v=3', './js/mobile-ui.js?v=69', './js/app-install.js?v=56', './js/public-color-contract.js?v=55', './manifest.webmanifest?v=6', './assets/photos/loja-puerta.webp', './assets/photos/loja-centro.webp', './assets/photos/repe-lojano.webp', './assets/photos/photo-unavailable.svg', './mascota-vive-loja.png', './visita-loja-icon-512.png', './visita-loja-maskable-512.png'];
const OFFLINE_HTML = '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sin conexión</title><body style="font-family:system-ui;background:#121212;color:white;text-align:center;padding:12vh 24px"><h1>Visita Loja</h1><p>No hay conexión en este momento. Inténtalo nuevamente cuando recuperes internet.</p></body></html>';

// Compatibilidad temporal: elimina únicamente la fila social antigua del bloque de contacto.
// El footer nuevo usa aria-label="Redes sociales oficiales de Visita Loja" y no se modifica.
function cleanLegacySocialRow(html) {
    return html.replace(/\s*<div class="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2" aria-label="Redes sociales de Visita Loja">[\s\S]*?<\/div>(?=\s*<\/div>)/i, '');
}

async function cleanNavigationResponse(response) {
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !type.includes('text/html')) return response;
    const html = cleanLegacySocialRow(await response.text());
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    return new Response(html, { status: response.status, statusText: response.statusText, headers });
}

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => Promise.allSettled(LOCAL_SHELL.map(path => cache.add(path)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;
    // Las API siempre van a la red; el audio y el vídeo piden rangos (206) que la caché no admite.
    if (url.pathname.startsWith('/api/') || request.headers?.has('range') || /\.(?:mp3|mp4|webm|ogg|wav|m4a)$/i.test(url.pathname)) return;
    // Clonar antes de devolver la respuesta: después el navegador ya consumió el cuerpo.
    const store = (key, response) => {
        const copy = response.clone();
        const saved = caches.open(CACHE_NAME).then(cache => cache.put(key, copy)).catch(() => {});
        event.waitUntil?.(saved);
    };
    if (request.mode === 'navigate') {
        const isHome = url.pathname === '/' || url.pathname.endsWith('/index.html');
        event.respondWith(fetch(request).then(async response => {
            const cleaned = isHome ? await cleanNavigationResponse(response) : response;
            if (isHome && cleaned.ok) store('./index.html', cleaned);
            return cleaned;
        }).catch(async () => {
            if (isHome) return (await caches.match('./index.html')) || (await caches.match('./')) || new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
            return new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }));
        return;
    }
    const cached = caches.match(request);
    const network = fetch(request).then(response => {
        if (response.status === 200) store(request, response);
        return response;
    });
    // Mantiene vivo el worker hasta actualizar la copia, aunque ya se haya respondido desde la caché.
    event.waitUntil(network.catch(() => {}));
    event.respondWith(cached.then(hit => hit || network));
});
