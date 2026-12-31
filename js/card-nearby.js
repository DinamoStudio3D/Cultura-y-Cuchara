/* «Cerca de aquí» en la ficha de un lugar: los tres más próximos, para seguir el paseo sin volver a la lista. */
(function (root) {
    'use strict';
    const point = place => { if (place?.lat == null || place?.lng == null || String(place.lat).trim() === '' || String(place.lng).trim() === '') return null; const lat = Number(place.lat), lng = Number(place.lng); return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null; };
    function distance(a, b) {
        const rad = Math.PI / 180, dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
        return 12742 * Math.asin(Math.sqrt(h));
    }
    /* En la ficha de un negocio no se recomienda a su competencia (misma regla que en su página, api/parada.js). */
    const FOOD = /^(hueca|urbana|restaurante|cafe|cafeteria|heladeria|panaderia|bar)$/, kind = item => FOOD.test(String(item.category)) ? 'comida' : String(item.category);
    const rival = (place, item) => place.category !== 'turismo' && kind(place) === kind(item);
    /* Las marcas aliadas no son paradas para visitar: no se recomiendan aquí. */
    function near(place, places, limit = 3) {
        const from = point(place);
        if (!from) return [];
        const sorted = places.map((item, index) => ({ item, index, at: point(item) }))
            .filter(({ item, at }) => at && item.id !== place.id && item.category !== 'aliado' && !rival(place, item) && root.VisitaLojaDiscovery?.matches?.(item, {}) !== false)
            .map(({ item, index, at }) => ({ item, index, km: distance(from, at) }))
            .sort((a, b) => a.km - b.km);
        /* Lo de otra ciudad no es «cerca»: solo se ofrece cuando no hay nada más próximo. */
        const close = sorted.filter(({ km }) => km <= 15);
        return (close.length ? close : sorted).slice(0, limit);
    }
    function away(km, en) {
        const text = km < 0.95 ? Math.max(100, Math.round(km * 10) * 100) + ' m' : (km < 10 ? km.toFixed(1).replace(/\.0$/, '') : String(Math.round(km))).replace('.', en ? '.' : ',') + ' km';
        return en ? text + ' away' : 'A ' + text;
    }
    const KINDS = { turismo: 'Attraction', hotel: 'Hotel', cafe: 'Café', panaderia: 'Bakery', heladeria: 'Ice cream', bar: 'Bar', hueca: 'Local food', urbana: 'Food', restaurante: 'Restaurant' };
    const CSS = `:host{display:block!important;width:100%!important;align-self:stretch!important;order:90!important;grid-column:1/-1!important;margin:8px 0 0!important;color:#123b66;font-family:inherit}:host([hidden]){display:none!important}
*{box-sizing:border-box}h4{margin:0 0 10px;font-size:18px;line-height:1.25;font-weight:800;letter-spacing:-.02em}
ul{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:0;padding:0;list-style:none}
button{display:flex;align-items:center;gap:12px;width:100%;min-height:72px;padding:8px 12px 8px 8px;border:1px solid #e6dccb;border-radius:14px;background:#fff;color:#123b66;font:inherit;text-align:left;cursor:pointer}
button:hover{border-color:#075bb2}button:focus-visible{outline:3px solid #ffad42;outline-offset:2px}
.photo{flex:none;display:grid;place-items:center;width:56px;height:56px;overflow:hidden;border-radius:10px;background:#f6ecd9;color:#8a5a12}img{display:block;width:100%;height:100%;object-fit:cover}
.text{min-width:0;flex:1}b,small{display:block}b{font-size:15px;line-height:1.3;font-weight:700}small{margin-top:2px;font-size:13px;line-height:1.35;color:#465f77}
.go{flex:none;color:#075bb2}p{margin:8px 0 0;font-size:12px;line-height:1.4;color:#465f77}
@media(min-width:768px){ul{grid-template-columns:repeat(3,minmax(0,1fr))}}`;
    const PIN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    function render(place, places, language, open) {
        const card = document.getElementById('mapPreviewCard');
        if (!card) return;
        let host = document.getElementById('cardNearby');
        if (!host) { host = document.createElement('section'); host.id = 'cardNearby'; host.attachShadow({ mode: 'open' }); card.append(host); }
        const en = language === 'en', rows = near(place, places), make = (tag, name, text) => { const node = document.createElement(tag); if (name) node.className = name; if (text) node.textContent = text; return node; };
        host.hidden = !rows.length;
        if (!rows.length) { host.shadowRoot.replaceChildren(); return; }
        const title = rows[0].km > 15 ? (en ? 'Nearest places' : 'Lo más cercano') : (en ? 'Close to here' : 'Cerca de aquí');
        host.setAttribute('aria-label', title);
        const list = make('ul');
        for (const { item, index, km } of rows) {
            const button = make('button'), photo = make('span', 'photo'), text = make('span', 'text'), go = make('span', 'go', '›'), li = make('li');
            const gallery = root.VisitaLojaPlacePreviewMedia?.photosFirst(item, (Array.isArray(item.gallery) ? item.gallery : []).filter(entry => entry?.img)) || [];
            const pin = () => { photo.innerHTML = PIN; };
            if (/^(https:\/\/|\/(?!\/))/.test(String(gallery[0]?.img || ''))) {
                const image = make('img'); image.alt = ''; image.width = 56; image.height = 56; image.loading = 'lazy'; image.decoding = 'async';
                image.addEventListener('error', pin);
                if (root.VisitaLojaResponsivePhotos?.set) root.VisitaLojaResponsivePhotos.set(image, gallery[0].img, '56px'); else image.src = gallery[0].img;
                photo.append(image);
            } else pin();
            const kind = en ? KINDS[item.category] || item.tagEn : item.tag;
            text.append(make('b', '', (en && item.titleEn) || item.title), make('small', '', away(km, en) + (kind ? ' · ' + kind : '')));
            button.type = 'button'; go.setAttribute('aria-hidden', 'true'); button.append(photo, text, go);
            button.addEventListener('click', () => open(index));
            li.append(button); list.append(li);
        }
        host.shadowRoot.replaceChildren(make('style', '', CSS), make('h4', '', title), list, make('p', '', en ? 'Straight-line distances. The road can be longer.' : 'Distancias en línea recta. Por calle puede ser más.'));
    }
    const api = { near, away, distance, render };
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.VisitaLojaCardNearby = api;
})(typeof window === 'object' ? window : globalThis);
