/* Privacidad, Términos y Créditos en español o inglés. El texto en español es el original: si cambia allí, hay que actualizar aquí. */
(function (root) {
    'use strict';
    const TEXTS = {
        'Volver': 'Back',
        'Privacidad': 'Privacy',
        'Términos de uso': 'Terms of use',
        'Créditos de las fotos': 'Photo credits',
        'Regresar a Visita Loja': 'Back to Visita Loja',
        'Ver términos de uso': 'See the terms of use',
        /* Privacidad */
        'VERSIÓN 1.2 · 25 DE OCTUBRE DE 2026': 'VERSION 1.2 · OCTOBER 25, 2026',
        'Tu privacidad': 'Your privacy',
        'Usamos tus datos para que funcionen tu cuenta, Pasaporte, sellos y beneficios, y para enviarte los avisos que hayas aceptado.': 'We use your data to run your account, Passport, stamps and benefits, and to send you the notifications you have agreed to receive.',
        '¿Qué guardamos?': 'What do we store?',
        'Nombre, correo, teléfono, ciudad, fecha de nacimiento, cédula o pasaporte y tu actividad dentro de Visita Loja. En una visita también puede registrarse el consumo y número de comprobante.': 'Your name, email, phone number, city, date of birth, ID or passport number and your activity on Visita Loja. A visit may also include the amount spent and the receipt number.',
        '¿Quién puede verlo?': 'Who can see it?',
        'Cada negocio ve solamente la información necesaria de sus propios clientes. Nunca mostramos tu cédula o pasaporte al negocio y tu correo aparece parcialmente oculto.': 'Each business sees only the information it needs about its own customers. We never show your ID or passport number to a business, and your email address appears partly hidden.',
        '¿Para qué lo usamos?': 'What do we use it for?',
        'Para validar visitas, evitar sellos duplicados, entregar premios, mostrar beneficios y mantener segura la plataforma.': 'To confirm visits, prevent duplicate stamps, deliver rewards, show benefits and keep the platform secure.',
        'Notificaciones voluntarias': 'Optional notifications',
        'Si activas las notificaciones, guardamos el identificador de entrega de tu navegador, tu cuenta, la fecha y versión del consentimiento para enviarte novedades, eventos y promociones generales mediante Firebase Cloud Messaging. Cada dispositivo se activa por separado. Puedes retirar tu suscripción en': 'If you turn on notifications, we store your browser’s delivery identifier, your account, and the date and version of your consent so we can send you news, events and general promotions through Firebase Cloud Messaging. Each device is turned on separately. You can unsubscribe in',
        'Mis notificaciones': 'My notifications',
        '; al desactivarla, dejamos de usar y eliminamos su identificador de entrega. Conservamos el estado del consentimiento y el resultado técnico de los envíos para gestionar bajas y evitar duplicados. Un envío aceptado por Firebase no indica que hayas leído el aviso.': '; when you do, we stop using its delivery identifier and delete it. We keep the consent status and the technical result of each message to manage unsubscribes and prevent duplicates. A message accepted by Firebase does not mean you have read it.',
        'Tus opciones': 'Your choices',
        'Puedes corregir tus datos o solicitar que eliminemos tu cuenta desde “Mi cuenta”. Verificaremos tu identidad antes de hacerlo.': 'You can correct your data or ask us to delete your account from “My account”. We will verify your identity first.',
        'Funcionamiento de la plataforma': 'How the platform runs',
        'Visita Loja utiliza Google Firebase y Vercel para operar la plataforma.': 'Visita Loja uses Google Firebase and Vercel to run the platform.',
        /* Términos */
        'VERSIÓN 1.1 · 21 DE SEPTIEMBRE DE 2026': 'VERSION 1.1 · SEPTEMBER 21, 2026',
        'Al utilizar Visita Loja, aceptas las siguientes condiciones:': 'By using Visita Loja, you accept the following conditions:',
        'Uso responsable': 'Responsible use',
        'Debes proporcionar información verdadera y utilizar la plataforma de forma responsable. No compartas códigos de acceso, falsifiques visitas ni intentes obtener sellos, beneficios o premios de manera indebida.': 'You must provide true information and use the platform responsibly. Do not share access codes, fake visits or try to obtain stamps, benefits or rewards improperly.',
        'Visitas y sellos': 'Visits and stamps',
        'Cada negocio confirma la visita del cliente. Los programas pueden establecer límites diarios, metas, fechas de vigencia y condiciones específicas. Los sellos registrados por error o mediante un uso indebido podrán corregirse o eliminarse.': 'Each business confirms its customers’ visits. Programs may set daily limits, goals, validity dates and specific conditions. Stamps recorded by mistake or through improper use may be corrected or removed.',
        'Beneficios y premios': 'Benefits and rewards',
        'Los beneficios y premios dependen de las condiciones, la vigencia y la disponibilidad establecidas por cada negocio.': 'Benefits and rewards depend on the conditions, validity and availability set by each business.',
        'Información de los negocios': 'Business information',
        'Los horarios, precios, menús, promociones y demás información pueden cambiar. Cuando sea necesario, confirma los datos directamente con el negocio.': 'Opening hours, prices, menus, promotions and other information may change. When needed, check directly with the business.',
        'Seguridad de la cuenta': 'Account security',
        'Eres responsable de proteger el acceso a tu cuenta. Visita Loja podrá suspender temporalmente una cuenta o revisar sus movimientos cuando existan indicios de fraude, manipulación o uso indebido.': 'You are responsible for protecting access to your account. Visita Loja may temporarily suspend an account or review its activity when there are signs of fraud, manipulation or improper use.',
        'El tratamiento de tus datos personales se explica en nuestra': 'How we handle your personal data is explained in our',
        'Política de privacidad': 'Privacy policy',
        /* Créditos */
        'Gracias a quienes comparten sus fotografías de Loja. Estas imágenes son de uso libre con la licencia indicada. Solo cambiamos su tamaño y formato.': 'Thank you to everyone who shares their photos of Loja. These images are free to use under the license shown. We only changed their size and format.',
        'Torre del reloj de la Catedral de Loja': 'Clock tower of Loja Cathedral',
        'Fachada de la Catedral de Loja': 'Facade of Loja Cathedral',
        'Bromelia en el Parque Nacional Podocarpus': 'Bromeliad in Podocarpus National Park',
        'Iglesia y parque central de Vilcabamba': 'Church and main square of Vilcabamba',
        'Vista desde el sendero del Mandango': 'View from the Mandango trail',
        'El cerro Mandango desde Vilcabamba': 'Mandango hill seen from Vilcabamba',
        'Repe lojano': 'Repe, a traditional soup from Loja',
        'Licencia:': 'License:',
        'Ver original en Wikimedia Commons': 'See the original on Wikimedia Commons',
        'El atardecer de Loja y la laguna de Jipiro son fotografías de Geovanny Muñoz. La iglesia de Santo Domingo es de Juanjo Visuals. La Puerta de la Ciudad es de The lifted lorax, de dominio público. Las fotos de Saraguro y Puyango se usan con autorización de Visita Loja.': 'The photos of the Loja sunset and the Jipiro lagoon are by Geovanny Muñoz. The photo of Santo Domingo church is by Juanjo Visuals. The City Gate photo is by The lifted lorax, in the public domain. The photos of Saraguro and Puyango are used with authorization from Visita Loja.'
    };
    const TITLES = { 'Privacidad | Visita Loja': 'Privacy | Visita Loja', 'Términos | Visita Loja': 'Terms | Visita Loja', 'Créditos de las fotos | Visita Loja': 'Photo credits | Visita Loja' };
    function english(value) {
        const text = String(value).trim(), author = /^Autor: (.+)$/.exec(text);
        return Object.hasOwn(TEXTS, text) ? TEXTS[text] : author ? 'Author: ' + author[1] : '';
    }
    /* Los buscadores leen siempre la versión en español. */
    function choose(saved, phone, agent) { return saved === 'en' || saved === 'es' ? saved : /^en/i.test(phone || '') && !/bot|crawler|spider/i.test(agent || '') ? 'en' : 'es'; }
    if (typeof module === 'object') { module.exports = { TEXTS, TITLES, english, choose }; return; }

    const doc = root.document;
    let saved = null;
    try { saved = root.localStorage.getItem('cyc_lang'); } catch (_) { /* Sin memoria: idioma del teléfono. */ }
    const lang = choose(saved, root.navigator.language, root.navigator.userAgent);
    doc.documentElement.lang = lang;
    function start() {
        const select = doc.getElementById('legalLang');
        if (select) {
            select.value = lang;
            select.addEventListener('change', () => {
                try { root.localStorage.setItem('cyc_lang', select.value); } catch (_) { return; }
                root.location.reload();
            });
        }
        if (lang !== 'en') return;
        doc.title = TITLES[doc.title] || doc.title;
        const walker = doc.createTreeWalker(doc.body, root.NodeFilter.SHOW_TEXT);
        for (let item = walker.nextNode(); item; item = walker.nextNode()) {
            const text = english(item.data);
            if (text) item.data = item.data.replace(item.data.trim(), () => text);
        }
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
    else start();
})(typeof window === 'undefined' ? globalThis : window);
