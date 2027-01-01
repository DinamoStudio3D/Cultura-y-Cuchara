/* Atajos del buscador: lo que la gente escribe y no es un lugar («mapa», «eventos», «terminal», «repe») lleva a la sección o guía que ya lo responde. */
(function (root) {
    'use strict';
    const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    /* [palabras, [título, detalle, enlace] en español, lo mismo en inglés] */
    const SHORTCUTS = [
        [/^(ver )?(el )?mapas?( de loja)?$|^(the )?maps?( of loja)?$/, ['Abrir el mapa', 'Todas las paradas en el mapa', '/#mapa'], ['Open the map', 'Every stop on the map', '/#mapa']],
        [/\b(eventos?|agenda|conciertos?|fiestas?|ferias?|festival(es)?|events?|concerts?|festivals?|fair)\b/, ['Agenda de Loja', 'Eventos y fiestas de cada año', '/#agenda'], ['What’s on in Loja', 'Events and yearly celebrations', '/#agenda']],
        [/\bque (hacer|ver|visitar)\b|\b(actividades|atractivos|things to (do|see)|what to (do|see)|activities|attractions|sightseeing)\b/, ['Qué hacer en Loja', 'Lugares y planes para tu visita', '/que-hacer-en-loja'], ['Things to do in Loja', 'Places and plans for your visit', '/en/things-to-do-in-loja']],
        [/\b(rutas?|itinerarios?|recorridos?|senderos?|caminatas?|routes?|itinerar(y|ies)|hik(e|es|ing)|trails?)\b/, ['Rutas por Loja', 'Recorridos listos para seguir', '/rutas'], ['Routes in Loja', 'Ready-made routes to follow', '/en/routes']],
        [/\b(terminal|bus|buses|aeropuerto|aerolineas?|vuelos?|avion|taxis?|como llegar|transporte|airport|flights?|plane|station|transport(ation)?|how to get)\b/, ['Cómo llegar a Loja', 'Avión, bus, auto y taxi', '/guias/como-llegar-a-loja'], ['How to get to Loja', 'Plane, bus, car and taxi', '/en/guides/how-to-get-to-loja']],
        [/\b(repe|cecinas?|tamal(es)?|humitas?|gallina|horchatas?|platos? tipicos?|comidas? tipicas?|que comer|gastronomia|typical (food|dishes)|local (food|dishes)|traditional food|what to eat)\b/, ['Qué comer en Loja', 'Platos y bebidas típicas', '/guias/que-comer-en-loja'], ['What to eat in Loja', 'Typical dishes and drinks', '/en/guides/what-to-eat-in-loja']],
        [/\b(clima|lluvias?|cuando (viajar|ir)|que llevar|weather|rain|when to (go|visit)|best time)\b/, ['Cuándo viajar a Loja', 'Clima, fiestas y qué llevar', '/guias/cuando-viajar-a-loja'], ['Best time to visit Loja', 'Weather, celebrations and packing', '/en/guides/best-time-to-visit-loja']],
        [/\b(ninos?|ninas?|familia|familiar|zoologico|kids?|children|family|zoo)\b/, ['Loja con niños', 'Parques, animales y planes en familia', '/guias/loja-con-ninos'], ['Loja with kids', 'Parks, animals and family plans', '/en/guides/loja-with-kids']],
        [/\b(cisne|romeria|churonita|santuario|virgen|pilgrimage|sanctuary)\b/, ['El Cisne y su romería', 'Cómo visitar el santuario', '/guias/el-cisne'], ['El Cisne', 'How to visit the sanctuary', '/en/guides/el-cisne']],
        [/\b(cantones|cantons)\b/, ['Los 16 cantones de Loja', 'Lugares de toda la provincia', '/cantones.html'], ['The 16 cantons of Loja', 'Places across the province', '/cantones.html']],
        [/\b(pasaporte|sellos?|premios?|passport|stamps?|rewards?)\b/, ['Pasaporte de Loja', 'Junta sellos en tus visitas', '/#pasaporte'], ['Loja passport', 'Collect stamps on your visits', '/#pasaporte']],
        [/\b(misiones|mision|chabaquito|missions?)\b/, ['Misiones de Chabaquito', 'Retos e insignias por visitar Loja', '/#misiones'], ['Chabaquito missions', 'Challenges and badges for exploring Loja', '/#misiones']]
    ];
    function find(query, english) {
        const text = normalize(query);
        if (text.length < 3) return [];
        return SHORTCUTS.filter(([words]) => words.test(text)).slice(0, 2).map(([, es, en]) => { const [title, detail, href] = english ? en : es; return { title, detail, href }; });
    }
    /* Lo que la guía todavía no tiene (una farmacia, un cajero…): mejor una salida útil que una página vacía. */
    function maps(query, english) {
        const text = String(query ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
        if (normalize(text).length < 3) return null;
        // Si la lista no cargó, no se puede afirmar que falte en la guía.
        const failed = typeof document === 'object' && !!document.documentElement?.classList?.contains('vl-places-failed');
        return { short: english ? `Search “${text}”` : `Buscar «${text}»`, title: english ? `Search “${text}” on Google Maps` : `Buscar «${text}» en Google Maps`, detail: failed ? (english ? 'On Google Maps · our list did not load' : 'En Google Maps · nuestra lista no cargó') : english ? 'On Google Maps · not in our guide yet' : 'En Google Maps · aún no está en la guía', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(text + ', Loja, Ecuador') };
    }
    const api = { find, maps };
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.VisitaLojaShortcuts = api;
})(typeof window === 'object' ? window : globalThis);
