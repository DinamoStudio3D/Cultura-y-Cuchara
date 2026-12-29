/* Página de cada parada: lo que queda más cerca, al final del contenido.
   El servidor calcula los cercanos (api/parada.js); si no hay al menos dos, usa la lista fija.
   Usa solo fotos ya publicadas en la web y va en un shadow root para no mezclar estilos. */
(() => {
  'use strict';
  const main = document.getElementById('content');
  if (!main || document.getElementById('placeMore')) return;
  const R = '/assets/photos/responsive/';
  const places = [
    ['/parada/catedral-de-loja', 'lugar-catedral-torre-640.webp', 'Catedral de Loja', 'Centro histórico', 'Loja Cathedral', 'Historic center'],
    ['/parada/parque-recreacional-jipiro', 'jipiro-pagoda-laguna-640.webp', 'Parque Jipiro', 'Un paseo junto a la laguna', 'Jipiro Park', 'A stroll by the lagoon'],
    ['/parada/vilcabamba', 'lugar-vilcabamba-640.webp', 'Vilcabamba', 'Valle de la Longevidad', 'Vilcabamba', 'Valley of Longevity'],
    ['/parada/cerro-mandango', 'lugar-mandango-cerro-640.webp', 'Cerro Mandango', 'Caminata con vista al valle', 'Mandango Hill', 'A hike with valley views'],
    ['/canton/saraguro', 'saraguro-sendero-roca-640.webp', 'Saraguro', 'Cultura viva y naturaleza', 'Saraguro', 'Living culture and nature']
  ];
  const here = decodeURIComponent(location.pathname).replace(/\/$/, '');
  let near = [];
  try { near = JSON.parse(document.getElementById('nearbyPlaces')?.textContent || '[]'); } catch { near = []; }
  if (!Array.isArray(near) || near.length < 2) near = [];
  const fixed = places.filter(place => place[0] !== here).slice(0, 4)
    .map(([href, img, title, text, titleEn, textEn]) => ({ href, img: R + img, title, text, titleEn, textEn }));
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const away = (km, en) => {
    if (typeof km !== 'number') return '';
    const text = km < 1 ? Math.max(100, Math.round(km * 10) * 100) + ' m' : (km < 10 ? String(km) : String(Math.round(km))).replace('.', en ? '.' : ',') + ' km';
    return `<em>${en ? text + ' away' : 'A ' + text}</em>`;
  };
  const host = document.createElement('section');
  host.id = 'placeMore';
  const root = host.attachShadow({ mode: 'open' });
  const css = `
    :host{display:block!important;max-width:1152px;margin:0 auto;padding:0 16px 44px;color:#123b66;font-family:inherit}
    *{box-sizing:border-box}a{color:inherit;text-decoration:none}
    a:focus-visible{outline:3px solid #ffad42;outline-offset:3px}
    h2{font-size:clamp(22px,2.4vw,28px);line-height:1.15;font-weight:800;letter-spacing:-.03em;margin:0 0 14px;text-wrap:balance}
    ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0;padding:0;list-style:none}
    .place{display:block;height:100%;overflow:hidden;background:#fff;border:1px solid #e6dccb;border-radius:18px}
    .place:hover{border-color:#075bb2}
    img{display:block;width:100%;height:130px;object-fit:cover;background:#e4edf6}
    img[src*=jipiro]{object-position:82%}
    span{display:block;padding:12px 14px 14px}b{display:block;font-size:16px;line-height:1.25;font-weight:800}
    small{display:block;margin-top:4px;font-size:14px;line-height:1.35;color:#465f77}
    em{display:block;margin-top:6px;font-size:14px;line-height:1.35;font-style:normal;font-weight:700;color:#075bb2}
    .note{margin:12px 0 0;font-size:13px;line-height:1.4;color:#465f77}
    @media(max-width:799px){li:nth-child(odd):last-child{grid-column:1/-1}}
    .routes{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:14px;padding:10px 18px;border:1px solid #123b66;border-radius:14px;background:#fff;font-size:15px;font-weight:700}
    .routes:hover{background:#eef5fc}
    .credits{display:flex;align-items:center;width:fit-content;min-height:44px;margin-top:4px;font-size:13px;color:#465f77;text-decoration:underline;text-underline-offset:3px}
    @media(min-width:800px){ul{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}img{height:170px}.routes{width:fit-content}}`;
  const render = () => {
    const en = document.documentElement.lang === 'en';
    const title = near.length ? (near[0].km > 15 ? (en ? 'Nearest places' : 'Lo más cercano') : (en ? 'Close to here' : 'Cerca de aquí')) : (en ? 'Keep exploring Loja' : 'Sigue descubriendo Loja');
    host.setAttribute('aria-label', title);
    root.innerHTML = `<style>${css}</style><h2>${title}</h2><ul>${(near.length ? near : fixed).map(p => `<li><a class="place" href="${esc(p.href)}"><img src="${esc(p.img)}" alt="" width="640" height="430" loading="lazy" decoding="async"><span><b>${esc(en ? p.titleEn || p.title : p.title)}</b><small>${esc(en ? p.textEn || p.text : p.text)}</small>${away(p.km, en)}</span></a></li>`).join('')}</ul>${near.length ? `<p class="note">${en ? 'Straight-line distances. The road can be longer.' : 'Distancias en línea recta. Por carretera puede ser más.'}</p>` : ''}<a class="routes" href="${en ? '/en/routes' : '/rutas'}">${en ? 'See ready-made routes' : 'Ver rutas listas para salir'}</a><a class="credits" href="/creditos-fotos.html">${en ? 'Photo credits' : 'Créditos de las fotos'}</a>`;
  };
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  main.append(host);

  // Textos largos: en el celular se ven las primeras líneas y «Leer más» muestra el resto.
  const story = document.getElementById('story');
  if (story) {
    const small = matchMedia('(max-width:767px)');
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'place-story-more';
    more.setAttribute('aria-controls', 'story');
    let open = false, shown = '';
    const label = () => {
      const en = document.documentElement.lang === 'en';
      more.textContent = open ? (en ? 'Show less' : 'Mostrar menos') : (en ? 'Read more' : 'Leer más');
      more.setAttribute('aria-expanded', String(open));
    };
    const fit = () => {
      if (story.textContent !== shown) { shown = story.textContent; open = false; }
      story.classList.remove('is-short');
      const long = small.matches && story.scrollHeight > 340;
      story.classList.toggle('is-short', long && !open);
      more.hidden = !long;
      label();
    };
    more.addEventListener('click', () => {
      open = !open;
      fit();
      if (!open) document.getElementById('placeStory')?.scrollIntoView({ block: 'start' });
    });
    story.after(more);
    fit();
    new MutationObserver(fit).observe(story, { childList: true, characterData: true, subtree: true });
    small.addEventListener('change', fit);
    window.addEventListener('load', fit, { once: true });
  }
})();
