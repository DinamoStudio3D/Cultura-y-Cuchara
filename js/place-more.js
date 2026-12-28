/* Página de cada parada: otros lugares para seguir explorando, al final del contenido.
   Usa solo fotos ya publicadas en la portada y va en un shadow root para no mezclar estilos. */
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
  const chosen = places.filter(place => place[0] !== here).slice(0, 4);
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
    .routes{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:14px;padding:10px 18px;border:1px solid #123b66;border-radius:14px;background:#fff;font-size:15px;font-weight:700}
    .routes:hover{background:#eef5fc}
    .credits{display:flex;align-items:center;width:fit-content;min-height:44px;margin-top:4px;font-size:13px;color:#465f77;text-decoration:underline;text-underline-offset:3px}
    @media(min-width:800px){ul{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}img{height:170px}.routes{width:fit-content}}`;
  const render = () => {
    const en = document.documentElement.lang === 'en';
    const title = en ? 'Keep exploring Loja' : 'Sigue descubriendo Loja';
    host.setAttribute('aria-label', title);
    root.innerHTML = `<style>${css}</style><h2>${title}</h2><ul>${chosen.map(p => `<li><a class="place" href="${p[0]}"><img src="${R}${p[1]}" alt="" width="640" height="430" loading="lazy" decoding="async"><span><b>${p[en ? 4 : 2]}</b><small>${p[en ? 5 : 3]}</small></span></a></li>`).join('')}</ul><a class="routes" href="${en ? '/en/routes' : '/rutas'}">${en ? 'See ready-made routes' : 'Ver rutas listas para salir'}</a><a class="credits" href="/creditos-fotos.html">${en ? 'Photo credits' : 'Créditos de las fotos'}</a>`;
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
