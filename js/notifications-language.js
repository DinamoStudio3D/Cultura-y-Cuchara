/* «Mis notificaciones» en inglés cuando la web está en inglés o el teléfono lo usa. El texto original está en notifications.html y js/notifications.js. */
(function (root) {
    'use strict';
    const TEXTS = {
        'Sabores · Historias · Destinos': 'Flavors · Stories · Destinations',
        '← Volver a VisitaLoja': '← Back to VisitaLoja',
        'VISITALOJA · A TU RITMO': 'VISITALOJA · AT YOUR OWN PACE',
        'Lo bueno de Loja, a tiempo': 'The best of Loja, right on time',
        'Recibe novedades, eventos y promociones de VisitaLoja en este dispositivo. Tú decides si quieres recibirlos.': 'Get news, events and promotions from VisitaLoja on this device. It is up to you.',
        'Comprobando tu sesión…': 'Checking your session…',
        'Entrar con Google': 'Sign in with Google',
        'Mis notificaciones': 'My notifications',
        'Comprobando este dispositivo…': 'Checking this device…',
        'Quiero recibir novedades, eventos y promociones generales de VisitaLoja en este dispositivo.': 'I want to receive news, events and general promotions from VisitaLoja on this device.',
        'Activar notificaciones': 'Turn on notifications',
        'Desactivar en este dispositivo': 'Turn off on this device',
        'Puedes desactivarlas aquí cuando quieras. El permiso del sistema se administra en los ajustes del navegador. No se envían avisos por correo ni por WhatsApp.': 'You can turn them off here at any time. The system permission is managed in your browser settings. We do not send notifications by email or WhatsApp.',
        'Consultar privacidad': 'Read about privacy',
        'Si usas iPhone o iPad': 'If you use an iPhone or iPad',
        'Abre VisitaLoja desde el icono instalado en la pantalla de inicio. Requiere iOS/iPadOS 16.4 o posterior.': 'Open VisitaLoja from the icon installed on your Home Screen. It requires iOS/iPadOS 16.4 or later.',
        'Acaba de llegar': 'Just arrived',
        'Ver en VisitaLoja →': 'See it on VisitaLoja →',
        /* Avisos de la página */
        'Entra con Google para gestionar tus notificaciones.': 'Sign in with Google to manage your notifications.',
        'Tú eliges qué recibir. No se activan sin tu permiso.': 'You choose what to receive. Nothing is turned on without your permission.',
        'Activadas en este dispositivo.': 'Turned on for this device.',
        'Suscripción activada en este dispositivo.': 'Turned on for this device.',
        'Desactivadas en este dispositivo.': 'Turned off on this device.',
        'Todavía no estás suscrito en este dispositivo.': 'You are not subscribed on this device yet.',
        'Todavía no están activadas en este dispositivo.': 'They are not turned on for this device yet.',
        'Notificaciones activadas. Puedes desactivarlas aquí cuando quieras.': 'Notifications are on. You can turn them off here at any time.',
        'Suscripción desactivada. Este dispositivo no recibirá avisos generales.': 'Subscription turned off. This device will not receive general notifications.',
        'Notificación recibida. Puedes abrirla debajo.': 'Notification received. You can open it below.',
        'Este navegador no permite activar notificaciones. Puedes desactivar una suscripción existente aquí. En iPhone/iPad usa la web instalada.': 'This browser does not support notifications. You can turn off an existing subscription here. On iPhone/iPad, use the installed web app.',
        'Este navegador no permite notificaciones. En iPhone/iPad abre la web instalada desde la pantalla de inicio.': 'This browser does not support notifications. On iPhone/iPad, open the installed web app from your Home Screen.',
        'No se concedió permiso. Puedes cambiarlo en los ajustes del navegador.': 'Permission was not granted. You can change it in your browser settings.',
        'No hay un dispositivo activo en esta sesión.': 'There is no active device in this session.',
        'No se pudo activar el dispositivo.': 'We could not turn on notifications for this device.',
        'Recarga para terminar de preparar el dispositivo.': 'Reload the page to finish setting up this device.',
        'No se pudo preparar el dispositivo.': 'We could not set up this device.',
        'No se pudo preparar el dispositivo. Recarga e inténtalo nuevamente.': 'We could not set up this device. Reload the page and try again.',
        'Las notificaciones no están configuradas.': 'Notifications are not available right now.',
        'Inicia sesión para continuar.': 'Sign in to continue.',
        'La sesión cambió. Recarga antes de continuar.': 'Your session changed. Reload the page before continuing.',
        'El servicio de notificaciones no responde en este momento. Inténtalo más tarde.': 'The notification service is not responding right now. Please try again later.',
        'No hay conexión con el servicio. Revisa tu internet e inténtalo otra vez.': 'We could not reach the service. Check your internet connection and try again.',
        'No se pudo completar la operación.': 'We could not complete that.',
        'Esta dirección de pruebas debe autorizarse en Firebase Authentication → Configuración → Dominios autorizados.': 'Google sign-in is not available at this address. Please open www.visitaloja.com.',
        /* Respuestas del servidor */
        'Inicia sesión para administrar tus notificaciones.': 'Sign in to manage your notifications.',
        'Debes aceptar recibir novedades y promociones de VisitaLoja.': 'You need to agree to receive news and promotions from VisitaLoja.',
        'Dispositivo inválido. Activa las notificaciones nuevamente.': 'This device is not valid. Turn on notifications again.',
        'Dispositivo inválido.': 'This device is not valid.',
        'Este navegador está asociado a otra cuenta. Desactívalo con esa cuenta primero.': 'This browser is linked to another account. Turn it off with that account first.',
        'Las notificaciones aún no están configuradas en esta versión.': 'Notifications are not available in this version yet.',
        'No se pudo completar la operación. Actualiza el historial antes de repetir un envío.': 'We could not complete that. Please try again later.'
    };
    function english(value) {
        const text = String(value).trim(), session = /^Sesión: (.+)$/.exec(text);
        return Object.hasOwn(TEXTS, text) ? TEXTS[text] : session ? 'Signed in as ' + session[1] : '';
    }
    function choose(saved, phone) { return saved === 'en' || saved === 'es' ? saved : /^en/i.test(phone || '') ? 'en' : 'es'; }
    if (typeof module === 'object') { module.exports = { TEXTS, english, choose }; return; }

    const doc = root.document;
    let saved = null;
    try { saved = root.localStorage.getItem('cyc_lang'); } catch (_) { /* Sin memoria: idioma del teléfono. */ }
    const lang = choose(saved, root.navigator.language);
    doc.documentElement.lang = lang;
    function translate(node) {
        const walker = doc.createTreeWalker(node, root.NodeFilter.SHOW_TEXT);
        for (let item = walker.nextNode(); item; item = walker.nextNode()) {
            /* El aviso recibido se muestra tal como lo escribió la administración. */
            if (item.parentElement?.closest('#pushReceivedTitle,#pushReceivedBody,script,select')) continue;
            const text = english(item.data);
            if (text) item.data = item.data.replace(item.data.trim(), () => text);
        }
    }
    function start() {
        const select = doc.getElementById('noticeLang');
        if (select) {
            select.value = lang;
            select.addEventListener('change', () => {
                try { root.localStorage.setItem('cyc_lang', select.value); } catch (_) { return; }
                root.location.reload();
            });
        }
        if (lang !== 'en') return;
        doc.title = 'My notifications · VisitaLoja';
        doc.querySelector('.notice-brand a')?.setAttribute('aria-label', 'Go to the VisitaLoja home page');
        translate(doc.body);
        const main = doc.querySelector('main');
        new root.MutationObserver(() => translate(main)).observe(main, { childList: true, characterData: true, subtree: true });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
    else start();
})(typeof window === 'undefined' ? globalThis : window);
