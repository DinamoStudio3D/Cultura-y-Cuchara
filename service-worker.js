const CACHE_NAME = 'visita-loja-shell-v129';
const LOCAL_SHELL = ['./assets/vendor/fontawesome-6.4.0/css/all.min.css', './assets/vendor/leaflet-1.9.4/leaflet.css', './assets/vendor/leaflet-1.9.4/leaflet.js', './js/popup-schedule.js?v=2', './css/place-digital-menu.css?v=1', './js/place-digital-menu.js?v=2', './css/place-discovery.css?v=2', './js/local-media.js?v=10','./js/place-discovery.js?v=8', './js/chabaquito-place-config.js?v=1', './css/video-gallery.css?v=2', './js/video-gallery-model.js?v=1', './js/video-gallery.js?v=3', './index.html', './css/site-utilities.css?v=1', './css/preview-core.css?v=3', './css/mobile-ui.css?v=65', './js/homepage-content.js?v=90', './js/home-places.js?v=9', './js/mobile-ui.js?v=69', './js/app-install.js?v=56', './js/public-color-contract.js?v=55', './manifest.webmanifest?v=6', './assets/photos/photo-unavailable.svg', './mascota-vive-loja.png'];
const PAGES = 'visita-loja-pages-v1', MAX_PAGES = 40;
// Páginas públicas que se guardan al visitarlas para poder abrirlas sin señal. Nunca paneles ni cuentas.
const isPublicPage = path => /^\/(?:parada|canton|guias|rutas|en)(?:\/|$)/.test(path) || /^\/[a-z-]+-en-loja$/.test(path) || /^\/(?:cantones|mesa-turistica|aliados)\.html$/.test(path);
const escapeText = value => String(value).replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';');
const offlinePage = (pages = []) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#082d51"><title>Sin señal | Visita Loja</title><style>*{box-sizing:border-box}body{margin:0;background:#f8f4ec;color:#123b66;font:16px/1.5 system-ui,sans-serif}header{padding:18px 20px;background:#082d51;color:#fff;font-weight:800;letter-spacing:.04em}main{max-width:620px;margin:auto;padding:32px 20px 48px}h1{margin:0 0 8px;font-size:30px;line-height:1.15;letter-spacing:-.03em}h2{margin:32px 0 12px;font-size:20px}p{margin:0 0 20px;color:#465f77}a,button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;padding:12px 18px;border:1px solid #e6dccb;border-radius:16px;background:#fff;color:#123b66;font:700 16px/1.3 system-ui,sans-serif;text-align:left;text-decoration:none}button{justify-content:center;border-color:#ffcf85;background:#ffcf85;cursor:pointer}a:focus-visible,button:focus-visible{outline:3px solid #075bb2;outline-offset:2px}ul{display:grid;gap:10px;margin:0;padding:0;list-style:none}small{display:block;margin-top:28px;color:#465f77;font-size:14px}</style></head><body><header>VISITA LOJA</header><main><h1>No hay señal por aquí</h1><p>Esta página se abrirá cuando vuelva el internet.</p><button type="button" onclick="location.reload()">Volver a intentar</button>${pages.length ? '<h2>Sí puedes abrir sin señal</h2><ul>' + pages.map(page => `<li><a href="${escapeText(page.path)}">${escapeText(page.title)}<span aria-hidden="true">→</span></a></li>`).join('') + '</ul>' : ''}<small lang="en">No signal. ${pages.length ? 'You can open the pages above offline.' : 'This page will open when you are back online.'}</small></main><script>addEventListener('online',()=>location.reload())</script></body></html>`;

async function savePage(path, response) {
    const html = await response.text(), cache = await caches.open(PAGES);
    await cache.delete(path);
    await cache.put(path, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Saved-At': new Date().toISOString() } }));
    const keys = await cache.keys();
    for (const key of keys.slice(0, Math.max(0, keys.length - MAX_PAGES))) await cache.delete(key);
}
// La copia avisa que es una copia: un horario o un precio pudo cambiar desde entonces.
async function openSaved(saved, path) {
    const day = new Date(saved.headers.get('X-Saved-At')), english = path.startsWith('/en/');
    const when = Number.isNaN(day.getTime()) ? '' : new Intl.DateTimeFormat(english ? 'en-US' : 'es-EC', { day: 'numeric', month: 'long' }).format(day);
    const note = english ? `No signal: this copy was saved${when ? ' on ' + when : ''}. Hours and prices may have changed.` : `Sin señal: esta copia se guardó${when ? ' el ' + when : ''}. Los horarios y precios pueden haber cambiado.`;
    const html = (await saved.text()).replace(/<body[^>]*>/, tag => tag + `<p role="status" id="savedCopy" style="position:relative;z-index:60;margin:0;padding:12px 20px;background:#fff5e3;border-bottom:1px solid #f0cf96;color:#8a4b00;-webkit-text-fill-color:#8a4b00;font:600 14px/1.45 system-ui,sans-serif;text-align:center">${note}</p>`);
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
async function savedList() {
    const cache = await caches.open(PAGES), pages = [];
    for (const key of (await cache.keys()).reverse().slice(0, 12)) {
        const saved = await cache.match(key), title = saved && (await saved.text()).match(/<title>([^<]*)<\/title>/)?.[1];
        // El título ya viene escrito para HTML: se pasa a texto antes de volver a escribirlo.
        if (title) pages.push({ path: new URL(key.url).pathname, title: title.split(' | ')[0].replace(/&(amp|quot|lt|gt|#39);/g, (_, name) => ({ amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'" }[name])) });
    }
    return pages;
}
async function publicPage(event, url) {
    const path = url.pathname, saved = await caches.open(PAGES).then(cache => cache.match(path)).catch(() => undefined);
    const network = fetch(event.request).then(response => {
        if (response.ok && /text\/html/.test(response.headers.get('content-type') || '')) event.waitUntil?.(savePage(path, response.clone()).catch(() => {}));
        else if (saved && response.status === 404) event.waitUntil?.(caches.open(PAGES).then(cache => cache.delete(path)).catch(() => {}));
        return response;
    });
    if (!saved) return network;
    const copy = () => openSaved(saved.clone(), path);
    // Con señal muy débil no se espera para siempre: a los 8 segundos sale la copia.
    return Promise.race([network.then(response => response.status >= 500 ? copy() : response, copy), new Promise(resolve => setTimeout(resolve, 8000)).then(copy)]);
}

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

// La portada completa se guarda solo para quien la visita; quien llega directo a una guía no la descarga.
const HOME_COPY = LOCAL_SHELL.find(path => path.endsWith('index.html'));
const keepHome = mode => caches.open(CACHE_NAME).then(cache => Promise.allSettled(LOCAL_SHELL.map(async path => {
    if (mode === 'force-cache' && await cache.match(path)) return;
    const response = await fetch(path === HOME_COPY ? './' : path, { cache: mode });
    if (response.status === 200) await cache.put(path, response);
})));
self.addEventListener('install', event => {
    event.waitUntil(caches.match(HOME_COPY).then(had => had && keepHome('no-cache')).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME && key !== PAGES).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
// Archivos que la portada ya bajó antes de que este modo existiera; salen de la memoria del navegador, sin gastar datos.
self.addEventListener('message', event => {
    if (event.data?.type !== 'keep' || !Array.isArray(event.data.files)) return;
    const files = event.data.files.slice(0, 200).filter(file => { try { const url = new URL(file); return url.origin === self.location.origin && !url.pathname.startsWith('/api/'); } catch { return false; } });
    const page = String(event.data.page || ''), tasks = files.map(async file => {
        const cache = await caches.open(CACHE_NAME);
        if (await cache.match(file)) return;
        const response = await fetch(file, { cache: 'force-cache' });
        if (response.status === 200) await cache.put(file, response);
    });
    if (page === '/') tasks.push(keepHome('force-cache'));
    else if (isPublicPage(page)) tasks.push(fetch(page, { cache: 'force-cache' }).then(response => {
        if (response.ok && /text\/html/.test(response.headers.get('content-type') || '')) return savePage(page, response);
    }));
    event.waitUntil(Promise.allSettled(tasks));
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
        const offline = async () => new Response(offlinePage(await savedList().catch(() => [])), { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        if (isPublicPage(url.pathname)) { event.respondWith(publicPage(event, url).catch(offline)); return; }
        event.respondWith(fetch(request).then(async response => {
            const cleaned = isHome ? await cleanNavigationResponse(response) : response;
            if (isHome && cleaned.ok) store('./index.html', cleaned);
            return cleaned;
        }).catch(async () => {
            if (isHome) return (await caches.match('./index.html')) || (await caches.match('./')) || offline();
            return offline();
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
