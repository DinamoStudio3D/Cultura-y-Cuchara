/* Portada: lugares y rutas con foto, entre los accesos y la publicidad.
   Va en un shadow root para que las reglas generales de la portada no cambien sus colores. */
(() => {
  'use strict';
  const slot = document.getElementById('vlPaidHome');
  if (!slot) return;
  const P = '/assets/photos/', R = P + 'responsive/';
  const places = [
    ['/parada/catedral-de-loja', R + 'lugar-catedral-torre-640.webp', 'Catedral de Loja', 'Centro histórico', 'Loja Cathedral', 'Historic center'],
    ['/parada/vilcabamba', R + 'lugar-vilcabamba-640.webp', 'Vilcabamba', 'Valle de la Longevidad', 'Vilcabamba', 'Valley of Longevity'],
    ['/canton/saraguro', R + 'saraguro-sendero-roca-640.webp', 'Saraguro', 'Cultura viva y naturaleza', 'Saraguro', 'Living culture and nature'],
    ['/parada/parque-recreacional-jipiro', R + 'jipiro-pagoda-laguna-640.webp', 'Parque Jipiro', 'Un paseo junto a la laguna', 'Jipiro Park', 'A stroll by the lagoon'],
    ['/parada/cerro-mandango', R + 'lugar-mandango-cerro-640.webp', 'Cerro Mandango', 'Caminata con vista al valle', 'Mandango Hill', 'A hike with valley views'],
    ['/canton/puyango', R + 'bosque-puyango-640.webp', 'Puyango', 'Bosque petrificado', 'Puyango', 'Petrified forest']
  ];
  const routes = [
    ['centro-historico', R + 'loja-puerta-640.webp', 'El centro de Loja a pie', 'Media mañana · A pie', 'Downtown Loja on foot', 'Half a morning · On foot'],
    ['escapada-vilcabamba', R + 'lugar-mandango-sendero-640.webp', 'Escapada a Vilcabamba', 'Un día · En auto o bus', 'Vilcabamba getaway', 'A full day · By car or bus'],
    ['bosque-y-atardecer', R + 'atardecer-loja-640.webp', 'Del bosque nublado al atardecer', 'Un día · En auto', 'From cloud forest to sunset', 'A full day · By car']
  ];
  const guides = [
    ['que-comer-en-loja', R + 'repe-lojano-640.webp', 'Qué comer en Loja', 'Platos y bebidas típicas', 'What to eat in Loja', 'Local dishes and drinks', 'what-to-eat-in-loja'],
    ['cuando-viajar-a-loja', R + 'guayacanes-mangahurco-640.webp', 'Cuándo viajar a Loja', 'Clima, fiestas y qué llevar', 'Best time to visit Loja', 'Weather, festivals and packing', 'best-time-to-visit-loja'],
    ['loja-con-ninos', R + 'jipiro-pagoda-laguna-640.webp', 'Loja con niños', 'Parques, animales y paseos cortos', 'Loja with kids', 'Parks, animals and short walks', 'loja-with-kids']
  ];
  const words = {
    es: { label: 'Lugares y rutas de Loja', places: 'Lugares que enamoran', all: 'Ver todos', allHref: '/que-hacer-en-loja', routes: 'Rutas listas para salir', more: 'Ver rutas', guides: 'Guías para tu viaje', moreGuides: 'Ver guías', guideBase: '/guias', events: 'Próximos eventos', agenda: 'Ver agenda', stories: 'Historias de Loja', allStories: 'Ver todas', base: '/rutas', credits: 'Créditos de las fotos' },
    en: { label: 'Places and routes in Loja', places: 'Places to fall for', all: 'See all', allHref: '/en/things-to-do-in-loja', routes: 'Ready-made routes', more: 'See routes', guides: 'Travel guides', moreGuides: 'See guides', guideBase: '/en/guides', events: 'Upcoming events', agenda: 'See agenda', stories: 'Stories of Loja', allStories: 'See all', base: '/en/routes', credits: 'Photo credits' }
  };
  const css = `
    :host{display:block!important;min-width:0;max-width:100%;color:#123b66;font-family:inherit;text-align:left}
    *{box-sizing:border-box}a{color:inherit;text-decoration:none}
    a:focus-visible,.places:focus-visible{outline:3px solid #ffad42;outline-offset:3px}
    .head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:0 0 14px}
    h2{font-size:clamp(22px,2.2vw,28px);line-height:1.15;font-weight:800;letter-spacing:-.03em;margin:0;text-wrap:balance}
    h2::before{content:"";display:block;width:32px;height:3px;margin:0 0 12px;border-radius:3px;background:#d9962e}
    .band{padding:36px 0 22px;background:#f8f4ec;box-shadow:0 0 0 100vmax #f8f4ec;clip-path:inset(0 -100vmax)}
    .head a{flex:none;display:inline-flex;align-items:center;min-height:44px;margin-bottom:-9px;color:#075bb2;font-weight:700;font-size:15px}
    .head a:hover{text-decoration:underline;text-underline-offset:4px}
    .places{display:flex;gap:12px;margin:0 0 6px;padding:0;list-style:none;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;border-radius:20px}
    .places::-webkit-scrollbar{display:none}
    .places li{flex:0 0 min(68%,250px);scroll-snap-align:start}
    .place{position:relative;display:block;height:300px;border-radius:20px;overflow:hidden;background:#123b66;color:#fff}
    .place:focus-visible{outline-offset:-4px}
    .place img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}
    .place img[src*=jipiro]{object-position:82%}
    .place:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 42%,#041d3be6)}
    .place span{position:absolute;z-index:1;left:16px;right:16px;bottom:15px}
    .place b{display:block;font-size:20px;line-height:1.2;font-weight:800}.place small{display:block;margin-top:3px;font-size:14px;line-height:1.35;color:#e9f2fd}
    .routes{display:flex;gap:12px;margin:0;padding:0 0 2px;list-style:none;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;border-radius:20px}
    .routes::-webkit-scrollbar{display:none}.routes li{flex:0 0 min(80%,300px);scroll-snap-align:start}
    .route{display:flex;flex-direction:column;height:100%;background:#fff;border:1px solid #ebe3d4;border-radius:20px;overflow:hidden}
    .route:focus-visible{outline-offset:-4px}
    .route:hover{border-color:#075bb2}
    .route img{flex:none;width:100%;height:158px;object-fit:cover;background:#e4edf6;transition:transform .4s}.route>i{display:block;overflow:hidden}
    .route span{display:block;padding:14px 16px 16px}
    .route b{display:block;font-size:17px;line-height:1.25;font-weight:800}.route small{display:block;margin-top:4px;font-size:14px;line-height:1.35;color:#465f77}
    .head.stories{margin-top:26px}
    .events{display:grid;gap:12px;margin:0;padding:0;list-style:none}
    .event{display:flex;align-items:center;gap:14px;height:100%;min-height:92px;padding:14px;background:#fff;border:1px solid #ebe3d4;border-radius:20px}
    .event:hover{border-color:#075bb2}
    .event time{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;width:62px;height:62px;border-radius:14px;background:#f6ecd9;font-size:14px;font-weight:700;line-height:1.1}
    .event time b{font-size:24px;font-weight:800}
    .event span{min-width:0}.event span b{display:block;font-size:17px;line-height:1.25;font-weight:800;overflow-wrap:anywhere}
    .event small{display:block;margin-top:4px;font-size:14px;line-height:1.35;color:#465f77}
    .credits{display:flex;align-items:center;width:fit-content;min-height:44px;margin:0 0 0 auto;font-size:13px;color:#465f77;text-decoration:underline;text-underline-offset:3px}
    @media(min-width:768px){.places{margin-bottom:10px}.band{padding:56px 0 40px}.events{grid-template-columns:repeat(3,minmax(0,1fr))}.routes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.route img{height:clamp(150px,16vw,210px)}.places li{flex-basis:250px}}
    @media(min-width:1100px){.places{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}.place b{font-size:18px}}
    @media(hover:hover){.place:hover img,.route:hover img{transform:scale(1.05)}}
    @media(prefers-reduced-motion:reduce){.place img,.route img{transition:none}.place:hover img,.route:hover img{transform:none}}`;
  const host = document.createElement('div');
  host.id = 'homePlaces';
  host.setAttribute('role', 'region');
  const root = host.attachShadow({ mode: 'open' });
  // Rutas y guías van aparte para que la publicidad y las marcas queden más arriba.
  const plan = document.createElement('div');
  plan.id = 'homePlan';
  plan.setAttribute('role', 'region');
  const planRoot = plan.attachShadow({ mode: 'open' });
  let shown = '', stories = [], events = [];
  const safe = value => String(value || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const small = src => /^\/assets\/photos\/(atardecer-loja|loja-centro|loja-puerta|lugar-[a-z-]+)\.webp$/.test(src) ? src.replace(P, R).replace('.webp', '-640.webp') : src;
  // Solo aparece cuando hay eventos próximos cargados en el panel.
  const eventRow = (w, lang) => !events.length ? '' : `
      <div class="head stories"><h2>${w.events}</h2><a href="#agenda">${w.agenda}</a></div>
      <ul class="events" role="list">${events.map(e => {
        const day = new Date(e.date + 'T12:00:00-05:00'), format = options => new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-EC', { ...options, timeZone: 'America/Guayaquil' }).format(day);
        return `<li><a class="event" data-event="${safe(e.id)}" href="/?evento=${encodeURIComponent(e.id)}#agenda"><time datetime="${safe(e.date)}"><b>${format({ day: 'numeric' })}</b>${safe(format({ month: 'short' }).replace('.', ''))}</time><span><b>${safe((lang === 'en' && e.titleEn) || e.title)}</b><small>${safe([e.time, e.location].filter(Boolean).join(' · '))}</small></span></a></li>`;
      }).join('')}</ul>`;
  // Solo aparece cuando hay historias publicadas; la portada avisa con el evento de abajo.
  const storyRow = (w, lang, img) => !stories.length ? '' : `
      <div class="head stories"><h2>${w.stories}</h2><a href="#historias">${w.allStories}</a></div>
      <ul class="routes" role="list">${stories.slice(0, 3).map(s => `<li><a class="route" data-story="${safe(s.id)}" href="/?historia=${encodeURIComponent(s.id)}#historias"><i>${img(safe(small(s.cover)), 300, 158)}</i><span><b>${safe((lang === 'en' && s.titleEn) || s.title)}</b><small>${safe((lang === 'en' && s.introEn) || s.intro)}</small></span></a></li>`).join('')}</ul>`;
  function render() {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    if (lang === shown) return;
    shown = lang;
    const w = words[lang], at = lang === 'en' ? 4 : 2;
    const img = (src, width, height) => `<img src="${src}" alt="" width="${width}" height="${height}" loading="lazy" decoding="async">`;
    host.setAttribute('aria-label', w.label);
    root.innerHTML = `<style>${css}</style>
      <div class="head"><h2>${w.places}</h2><a href="${w.allHref}">${w.all}</a></div>
      <ul class="places" role="list">${places.map(p => `<li><a class="place" href="${p[0]}">${img(p[1], 250, 300)}<span><b>${p[at]}</b><small>${p[at + 1]}</small></span></a></li>`).join('')}</ul>`;
    plan.setAttribute('aria-label', w.routes);
    planRoot.innerHTML = `<style>${css}</style>
      <div class="band"><div class="head"><h2>${w.routes}</h2><a href="${w.base}">${w.more}</a></div>
      <ul class="routes" role="list">${routes.map(r => `<li><a class="route" href="${w.base}/${r[0]}"><i>${img(r[1], 300, 158)}</i><span><b>${r[at]}</b><small>${r[at + 1]}</small></span></a></li>`).join('')}</ul>
      <div class="head stories"><h2>${w.guides}</h2><a href="${w.guideBase}">${w.moreGuides}</a></div>
      <ul class="routes" role="list">${guides.map(g => `<li><a class="route" href="${w.guideBase}/${lang === 'en' ? g[6] : g[0]}"><i>${img(g[1], 300, 158)}</i><span><b>${g[at]}</b><small>${g[at + 1]}</small></span></a></li>`).join('')}</ul>${eventRow(w, lang)}${storyRow(w, lang, img)}
      <a class="credits" href="/creditos-fotos.html">${w.credits}</a></div>`;
  }
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const load = () => { stories = window.VisitaLojaHomeStories || []; shown = ''; render(); };
  window.addEventListener('visitaloja:stories', load);
  if (window.VisitaLojaHomeStories) load();
  const loadEvents = () => { events = window.VisitaLojaHomeEvents || []; shown = ''; render(); };
  window.addEventListener('visitaloja:events', loadEvents);
  if (window.VisitaLojaHomeEvents) loadEvents();
  [root, planRoot].forEach(part => part.addEventListener('click', event => {
    const chosen = event.target.closest('[data-event]');
    if (chosen && !event.ctrlKey && !event.metaKey && !event.shiftKey && typeof window.openAgendaEvent === 'function') {
      event.preventDefault();
      window.openAgendaEvent(chosen.dataset.event);
      return;
    }
    const link = event.target.closest('[data-story]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || typeof window.openStory !== 'function') return;
    event.preventDefault();
    window.openStory(link.dataset.story);
  }));
  // Orden de la portada: publicidad, lugares, marcas y después rutas y guías.
  slot.after(host, plan);
  const brands = () => { const group = document.getElementById('homeBrandsOverview'); if (group && group.previousElementSibling !== host) host.after(group); };
  brands();
  document.addEventListener('DOMContentLoaded', brands);
  addEventListener('load', brands);
})();
