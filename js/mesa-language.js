/* Página de la Mesa Turística en español o inglés, según el idioma elegido en el sitio. */
(function (root) {
    'use strict';
    const TEXTS = {
        'Volver al inicio': 'Back to home',
        'Institución de apoyo': 'Supporting institution',
        'Un espacio de articulación que reúne esfuerzos en favor del turismo lojano.': 'A shared space that brings efforts together for tourism in Loja.',
        'reconoce a la Mesa Turística de Loja como una institución fundamental de apoyo al proyecto.': 'recognizes the Mesa Turística de Loja, the local tourism board, as a key supporter of this project.',
        'Articulación': 'Working together',
        'Coordinación y trabajo conjunto entre actores vinculados al turismo.': 'Coordination and joint work among people and organizations in tourism.',
        'Promoción del destino': 'Promoting Loja',
        'Acciones para posicionar Loja, su identidad y oferta turística.': 'Actions to raise the profile of Loja, its identity and what it offers visitors.',
        'Apoyo y cooperación': 'Support and cooperation',
        'Acompañamiento a iniciativas para fortalecer el ecosistema turístico.': 'Support for initiatives that strengthen local tourism.',
        'Próxima actividad': 'Next activity',
        'Nuestra institución': 'Our institution',
        'Objetivos y trabajo': 'Goals and work',
        'Representación': 'Representation',
        'Directiva': 'Board',
        'Trabajo conjunto': 'Joint work',
        'Instituciones participantes': 'Participating institutions',
        'Agenda': 'Events',
        'Programación de la Mesa Turística': 'Mesa Turística events',
        'Próximamente publicaremos nuevas actividades.': 'New activities will be posted soon.',
        'Acción': 'Action',
        'Proyectos e iniciativas': 'Projects and initiatives',
        'Participa': 'Take part',
        'Convocatorias': 'Open calls',
        'Información institucional': 'Institutional information',
        'Documentos': 'Documents',
        'Actualidad': 'Latest',
        'Noticias y novedades': 'News and updates',
        'Galería': 'Gallery',
        'Contacto': 'Contact',
        'Más información': 'More information',
        'Más información →': 'More information →',
        'Mesa Turística de Loja · Institución de apoyo': 'Mesa Turística de Loja · Supporting institution',
        'Volver a la guía': 'Back to the guide',
        'Privacidad': 'Privacy'
    };
    const english = text => TEXTS[String(text).trim()] || '';
    if (typeof module === 'object') { module.exports = { TEXTS, english }; return; }

    const doc = root.document;
    let lang = 'es';
    try { if (root.localStorage.getItem('cyc_lang') === 'en') lang = 'en'; } catch (_) { /* Sin memoria: español. */ }
    doc.documentElement.lang = lang;

    function translate(node) {
        const walker = doc.createTreeWalker(node, root.NodeFilter.SHOW_TEXT);
        for (let item = walker.nextNode(); item; item = walker.nextNode()) {
            const text = english(item.data);
            if (text) item.data = item.data.replace(item.data.trim(), text);
        }
    }
    function start() {
        const select = doc.getElementById('mesaLang');
        if (select) {
            select.value = lang;
            select.addEventListener('change', () => {
                try { root.localStorage.setItem('cyc_lang', select.value); } catch (_) { return; }
                root.location.reload();
            });
        }
        if (lang !== 'en') return;
        doc.title = 'Mesa Turística de Loja, local tourism board | VisitaLoja.com';
        translate(doc.body);
        /* Lo que llega después desde el panel también se traduce si es un texto fijo. */
        new root.MutationObserver(() => translate(doc.querySelector('main'))).observe(doc.querySelector('main'), { childList: true, subtree: true });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
    else start();
})(typeof window === 'undefined' ? globalThis : window);
