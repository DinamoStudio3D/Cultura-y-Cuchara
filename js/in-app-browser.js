/* Google no permite iniciar sesión dentro del navegador de Instagram, Facebook, TikTok y similares.
   Si la página se abrió ahí, se explica cómo seguir en Chrome o Safari. Solo informa: el botón de Google sigue disponible. */
(function (root) {
    'use strict';
    const APPS = [[/Instagram/i, 'Instagram'], [/FBAN|FBAV|FB_IAB/i, 'Facebook'], [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'], [/Twitter/i, 'X'], [/Snapchat/i, 'Snapchat'], [/LinkedInApp/i, 'LinkedIn']];
    function detect(agent) {
        const ua = String(agent || ''), app = APPS.find(([test]) => test.test(ua));
        if (app) return { name: app[1], android: /Android/i.test(ua) };
        return /Android.*; wv\)/i.test(ua) ? { name: '', android: true } : null;
    }
    function chromeLink(href) {
        const url = new URL(href);
        return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url.href)};end`;
    }
    if (typeof module === 'object') { module.exports = { detect, chromeLink }; return; }

    const doc = root.document, found = detect(root.navigator.userAgent);
    if (!found) return;
    const CSS = ':host{display:block;margin:20px 0 0;text-align:left}:host([hidden]){display:none}section{box-sizing:border-box;padding:16px;border:1px solid #f0cf96;border-radius:16px;background:#fff5e3;color:#123b66;font:400 15px/1.45 Inter,system-ui,sans-serif}h4{margin:0 0 6px;font-size:16px;line-height:1.3}p{margin:0 0 12px;color:#465f77}div{display:flex;flex-wrap:wrap;gap:10px}a,button{box-sizing:border-box;display:inline-flex;flex:1 1 130px;align-items:center;justify-content:center;min-height:46px;padding:8px 12px;border:1px solid #075bb2;border-radius:12px;background:#fff;color:#075bb2;font:700 15px/1.2 Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer}a{background:#075bb2;color:#fff}:is(a,button):focus-visible{outline:3px solid #ffad42;outline-offset:2px}small{display:block;margin-top:10px;font-size:13px;color:#465f77;overflow-wrap:anywhere}small:empty{display:none}';

    async function copy(text) {
        try { await root.navigator.clipboard.writeText(text); return true; } catch (_) { /* Se intenta de la forma antigua. */ }
        const area = doc.createElement('textarea');
        area.value = text; area.readOnly = true; area.style.cssText = 'position:fixed;top:0;opacity:0';
        doc.body.append(area); area.select();
        let done = false;
        try { done = doc.execCommand('copy'); } catch (_) { done = false; }
        area.remove();
        return done;
    }
    function mount(button) {
        const host = doc.createElement('div'), shadow = host.attachShadow({ mode: 'open' });
        host.className = 'vl-in-app-notice';
        const make = (tag, text) => { const node = doc.createElement(tag); if (text) node.textContent = text; return node; };
        function draw() {
            const en = doc.documentElement.lang === 'en', where = found.name || (en ? 'this app' : 'esta aplicación'), browser = found.android ? 'Chrome' : 'Safari';
            const style = make('style', CSS), box = make('section'), row = make('div'), status = make('small');
            status.setAttribute('role', 'status');
            box.append(make('h4', en ? `To sign in with Google, open this page in ${browser}` : `Para ingresar con Google, abre esta página en ${browser}`),
                make('p', en ? `You are browsing inside ${where}, and Google does not allow signing in from here.` : `Estás dentro de ${where} y Google no permite ingresar desde aquí.`));
            if (found.android) { const link = make('a', en ? 'Open in Chrome' : 'Abrir en Chrome'); link.href = chromeLink(root.location.href); row.append(link); }
            const copyButton = make('button', en ? 'Copy link' : 'Copiar enlace');
            copyButton.type = 'button';
            copyButton.addEventListener('click', async () => {
                const done = await copy(root.location.href);
                status.textContent = done ? (en ? `Link copied. Open ${browser} and paste it.` : `Enlace copiado. Abre ${browser} y pégalo.`) : (en ? 'Write this address in your browser: ' : 'Escribe esta dirección en tu navegador: ') + root.location.host;
            });
            row.append(copyButton); box.append(row, status);
            shadow.replaceChildren(style, box);
        }
        draw();
        new root.MutationObserver(draw).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
        /* Con la sesión iniciada el botón se oculta, y el aviso con él. */
        const sync = () => { host.hidden = button.hidden || button.classList.contains('hidden'); };
        sync();
        new root.MutationObserver(sync).observe(button, { attributes: true, attributeFilter: ['class', 'hidden'] });
        button.before(host);
    }
    function start() { for (const id of ['googleSignInButton', 'googleBtn', 'walletGoogle', 'loginBtn']) { const button = doc.getElementById(id); if (button) mount(button); } }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
    else start();
})(typeof window === 'undefined' ? globalThis : window);
