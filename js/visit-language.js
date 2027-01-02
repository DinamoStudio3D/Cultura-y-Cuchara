/* Página de visita con QR en español o inglés: idioma elegido en el sitio o, si no hay, el del teléfono. */
(function (root) {
    'use strict';
    const TEXTS = {
        'Registrar visita': 'Check in',
        'Volver': 'Back',
        'Preparando tu visita…': 'Getting your visit ready…',
        'No pudimos abrir esta parada': 'We could not open this stop',
        'Volver a intentar': 'Try again',
        'Volver al sitio': 'Back to the site',
        'ESTÁS VISITANDO': 'YOU ARE VISITING',
        'Esta parada funciona sin encargado. Ingresa con tu cuenta para comprobar que estás en el lugar.': 'This stop has no attendant. Sign in so we can check that you are here.',
        'Ingresar con Google': 'Sign in with Google',
        'VISITA SIN ENCARGADO': 'SELF CHECK-IN',
        'Para validar la visita comprobaremos que estés dentro del radio seguro de 15 metros del punto registrado de esta parada.': 'To confirm your visit, we will check that you are within 15 meters (50 feet) of this stop.',
        'Comprobar mi ubicación': 'Check my location',
        'Tomaremos varias lecturas durante unos segundos para buscar la mejor precisión posible.': 'We will take several readings for a few seconds to find your most accurate location.',
        '¡CHABAQUITO LO REGISTRÓ!': 'CHABAQUITO CHECKED YOU IN!',
        '¡Nueva aventura!': 'A new adventure!',
        'XP ganado': 'XP earned',
        'XP total': 'Total XP',
        'Ver mis misiones e insignias': 'See my missions and badges',
        'Sesión iniciada.': 'You are signed in.',
        'Parada Visita Loja': 'Visita Loja stop',
        'El enlace no contiene una parada y un QR válidos. Escanea nuevamente el QR oficial de la parada.': 'This link does not include a valid stop and QR code. Please scan the official QR code at the stop again.',
        'No encontramos esta parada.': 'We could not find this stop.',
        'Esta parada requiere otro método de validación.': 'This stop uses a different check-in method.',
        'Este QR no corresponde a la configuración activa de esta parada. Escanea nuevamente el QR oficial.': 'This QR code is no longer active for this stop. Please scan the official QR code again.',
        'No pudimos cargar la parada. Revisa tu conexión a internet y vuelve a intentarlo: no hace falta escanear otra vez.': 'We could not load this stop. Check your internet connection and try again. You do not need to scan the code again.',
        'Se cerró la ventana de Google. Toca el botón para intentarlo otra vez.': 'The Google window was closed. Tap the button to try again.',
        'Ya hay una ventana de Google abierta. Complétala o ciérrala.': 'A Google window is already open. Finish signing in there or close it.',
        'Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes y toca el botón otra vez.': 'Your browser blocked the Google window. Allow pop-ups and tap the button again.',
        'No hay conexión a internet. Vuelve a intentarlo cuando tengas señal.': 'There is no internet connection. Try again when you have signal.',
        'Buscando señal GPS…': 'Looking for GPS signal…',
        'Comprobando la ubicación del teléfono…': 'Checking your phone’s location…',
        'Validando visita…': 'Confirming your visit…',
        'Verificando QR y proximidad de forma segura…': 'Checking the QR code and your location…',
        'Puedes repetir la comprobación si es necesario.': 'You can check again if you need to.',
        'Falta el punto GPS de esta parada': 'This stop has no GPS point yet',
        'El administrador debe guardar la ubicación exacta de la parada antes de habilitar visitas sin encargado.': 'The site team needs to save the exact location of this stop before self check-in can work.',
        'Ubicación no disponible': 'Location not available',
        'Este navegador no permite obtener la ubicación del teléfono.': 'This browser cannot read your phone’s location.',
        'Necesitamos una ubicación más precisa': 'We need a more accurate location',
        'Visita ya registrada': 'You have already checked in',
        'Esta visita ya estaba validada para tu cuenta. Tu progreso e insignias se mantienen sin duplicarse.': 'This visit was already confirmed for your account. Your progress and badges stay the same.',
        '¡Misión completada!': 'Mission complete!',
        '¡Visita validada!': 'Visit confirmed!',
        '¡Visita conseguida!': 'You made it!',
        'Chabaquito registró tu visita y actualizó el progreso de tus misiones.': 'Chabaquito recorded your visit and updated your missions.',
        'Sumaste experiencia por descubrir esta parada. Tu aventura continúa.': 'You earned experience for discovering this stop. Your adventure continues.',
        'La visita quedó validada y el progreso de tus misiones fue actualizado.': 'Your visit is confirmed and your missions are up to date.',
        'No pudimos comprobar tu ubicación': 'We could not check your location',
        'Verifica que la Ubicación/GPS del teléfono esté activada e inténtalo nuevamente.': 'Make sure Location/GPS is on in your phone and try again.',
        'Falló la conexión': 'The connection failed',
        'Tu ubicación está bien, pero no pudimos confirmar la visita. No cierres esta página y vuelve a intentarlo cuando tengas señal. Si ya se registró, no se repetirá.': 'Your location is fine, but we could not confirm the visit. Keep this page open and try again when you have signal. If it was already recorded, it will not be repeated.',
        'Permiso de ubicación bloqueado': 'Location permission is blocked',
        'VisitaLoja no tiene permiso para usar tu ubicación. Permite la ubicación y, si tu teléfono ofrece la opción, selecciona Ubicación precisa.': 'VisitaLoja does not have permission to use your location. Allow it and, if your phone offers the option, choose Precise location.',
        'Activa la ubicación del teléfono': 'Turn on your phone’s location',
        'No pudimos obtener una posición. Comprueba que Ubicación/GPS esté activada en tu teléfono y vuelve a intentarlo.': 'We could not get a position. Make sure Location/GPS is on in your phone and try again.',
        'No conseguimos señal suficiente': 'The GPS signal is too weak',
        'Comprueba que Ubicación/GPS esté activada. Si ya lo está, intenta nuevamente en una zona con mejor señal.': 'Make sure Location/GPS is on. If it is, try again where the signal is better.',
        'Esta visita ya fue registrada': 'This visit is already recorded',
        'Ya validaste esta parada recientemente. Podrás volver a registrarla después de 24 horas; tu XP y progreso actuales se mantienen.': 'You checked in here recently. You can check in again after 24 hours. Your XP and progress stay the same.',
        'Acércate un poco más a la parada': 'Move a little closer to the stop',
        'Para validar este QR debes estar físicamente en la parada, dentro del radio de seguridad de 15 metros.': 'To use this QR code you need to be at the stop, within 15 meters (50 feet).',
        'No se pudo validar la visita': 'We could not confirm the visit',
        'No se pudo validar la visita.': 'We could not confirm the visit.',
        'No se pudo verificar el QR escaneado.': 'We could not check the scanned QR code.',
        'La ubicación llegó tarde': 'Your location arrived too late',
        'Tu lectura GPS tardó demasiado en enviarse. Vuelve a comprobar tu ubicación, si puedes al aire libre.': 'Your GPS reading took too long to send. Check your location again, outdoors if you can.',
        'Esta parada todavía no está lista': 'This stop is not ready yet',
        'El código de este lugar necesita una revisión de nuestro equipo. No es un problema de tu teléfono.': 'Our team needs to review the code at this place. Nothing is wrong with your phone.',
        'El servicio no respondió como debía. Espera un momento y vuelve a intentarlo. Si ya se registró, no se repetirá.': 'The service did not respond properly. Wait a moment and try again. If your visit was already recorded, it will not be repeated.'
    };
    const PATTERNS = [
        [/^Hola, (.+)\.$/, 'Hello, $1.'],
        [/^Referencia para soporte: (.+)$/, 'Support reference: $1'],
        [/^Buscando mejor señal GPS… mejor precisión: ±(\d+) m$/, 'Looking for a better GPS signal… best accuracy: ±$1 m'],
        [/^Precisión GPS: ±(\d+) m\. Para validar la visita necesitamos ±(\d+) m o mejor\. Inténtalo al aire libre\.$/, 'GPS accuracy: ±$1 m. To confirm the visit we need ±$2 m or better. Try again outdoors.'],
        [/^Chabaquito registró tu visita y desbloqueaste (\d+) nueva\(s\) insignia\(s\)\.$/, 'Chabaquito recorded your visit. New badges unlocked: $1.'],
        [/^Desbloqueaste (\d+) nuevas? insignias?\. Sigue explorando Loja con Chabaquito\.$/, 'New badges unlocked: $1. Keep exploring Loja with Chabaquito.'],
        [/^No se pudo iniciar sesión con Google\. Vuelve a intentarlo\. \((.+)\)$/, 'We could not sign you in with Google. Please try again. ($1)']
    ];
    function english(value) {
        const text = String(value).trim();
        if (Object.hasOwn(TEXTS, text)) return TEXTS[text];
        const rule = PATTERNS.find(([test]) => test.test(text));
        return rule ? text.replace(rule[0], rule[1]) : '';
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
            /* El nombre del lugar se muestra tal como es. */
            if (item.parentElement?.closest('#loginPlace,#placeName,script,select')) continue;
            const text = english(item.data);
            if (text) item.data = item.data.replace(item.data.trim(), () => text);
        }
    }
    function start() {
        const select = doc.getElementById('visitLang');
        if (select) {
            select.value = lang;
            select.addEventListener('change', () => {
                try { root.localStorage.setItem('cyc_lang', select.value); } catch (_) { return; }
                root.location.reload();
            });
        }
        if (lang !== 'en') return;
        doc.title = 'Check in | Visita Loja';
        translate(doc.body);
        const main = doc.querySelector('main');
        new root.MutationObserver(() => translate(main)).observe(main, { childList: true, characterData: true, subtree: true });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
    else start();
})(typeof window === 'undefined' ? globalThis : window);
