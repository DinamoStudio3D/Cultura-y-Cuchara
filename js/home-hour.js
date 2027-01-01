/* Portada: «Loja a esta hora». La foto, el título y las sugerencias siguen la hora de Ecuador.
   Los negocios salen de la guía publicada y solo si su horario escrito dice que están abiertos. */
(() => {
  'use strict';
  const slot = document.getElementById('vlPaidHome');
  if (!slot || document.getElementById('homeHour')) return;
  const F = '/assets/photos/hora/';
  // [enlace, foto, nombre, frase, nombre en inglés, frase en inglés]
  const spots = {
    jipiro: ['/parada/parque-recreacional-jipiro', 'jipiro', 'Parque Jipiro', 'Un paseo junto a la laguna', 'Jipiro Park', 'A stroll by the lagoon'],
    catedral: ['/parada/catedral-de-loja', 'catedral', 'Catedral de Loja', 'El corazón del centro histórico', 'Loja Cathedral', 'The heart of the historic center'],
    mandango: ['/parada/cerro-mandango', 'mandango', 'Cerro Mandango', 'Caminata con vista al valle', 'Mandango Hill', 'A hike with valley views'],
    puerta: ['/parada/puerta-de-la-ciudad', 'puerta', 'Puerta de la Ciudad', 'La foto clásica de Loja', 'City Gate', 'The classic Loja photo'],
    vilcabamba: ['/parada/vilcabamba', 'vilcabamba', 'Vilcabamba', 'Valle de la Longevidad', 'Vilcabamba', 'Valley of Longevity'],
    saraguro: ['/canton/saraguro', 'saraguro', 'Saraguro', 'Cultura viva y naturaleza', 'Saraguro', 'Living culture and nature'],
    villonaco: ['/parada/cerro-villonaco-y-sus-aerogeneradores', 'villonaco', 'Cerro Villonaco', 'El sol cae entre aerogeneradores', 'Villonaco Hill', 'Sunset among the wind turbines'],
    plaza: ['/parada/plaza-de-san-sebastian', 'san-sebastian', 'Plaza de San Sebastián', 'La torre del reloj y su plaza', 'San Sebastián Square', 'The clock tower and its square'],
    torre: ['/parada/plaza-de-san-sebastian', 'torre-noche', 'Plaza de San Sebastián', 'La torre del reloj, iluminada', 'San Sebastián Square', 'The clock tower, lit up'],
    domingo: ['/parada/iglesia-y-plaza-de-santo-domingo', 'santo-domingo', 'Santo Domingo', 'Sus dos torres, en pleno centro', 'Santo Domingo', 'Twin towers right downtown']
  };
  // desde: hora en que empieza; muestra: hora con la que se buscan negocios abiertos si se elige otro momento.
  const moments = [
    { id: 'manana', from: 5, sample: 9, es: 'Mañana', en: 'Morning', title: 'Buenos días. Loja huele a café.', titleEn: 'Good morning. Loja smells of coffee.', food: ['cafe', 'panaderia'], spots: ['jipiro', 'catedral', 'mandango', 'puerta'], color: '#0b3557' },
    { id: 'mediodia', from: 12, sample: 13, es: 'Mediodía', en: 'Midday', title: 'Mediodía. Hora de comer y salir.', titleEn: 'Midday. Time to eat and head out.', food: ['restaurante', 'hueca', 'urbana', 'cafe'], spots: ['vilcabamba', 'puerta', 'saraguro', 'catedral'], color: '#113f3c' },
    { id: 'tarde', from: 16, sample: 17, es: 'Tarde', en: 'Afternoon', title: 'Ahora toca ver caer el sol.', titleEn: 'Now it’s time to watch the sunset.', food: ['cafe', 'panaderia', 'heladeria'], spots: ['villonaco', 'plaza', 'jipiro', 'domingo'], color: '#2b2140' },
    { id: 'noche', from: 19, sample: 19.5, es: 'Noche', en: 'Night', title: 'La ciudad se enciende.', titleEn: 'The city lights up.', food: ['restaurante', 'hueca', 'cafe', 'urbana', 'bar', 'panaderia'], spots: ['torre', 'domingo', 'puerta', 'catedral'], color: '#0a1a30' }
  ];
  const en = () => document.documentElement.lang === 'en', say = (es, english) => en() ? english : es;
  const now = () => new Date(Date.now() - 18000000), hourNow = () => now().getUTCHours() + now().getUTCMinutes() / 60;
  const present = () => { const hour = hourNow(); return hour < moments[0].from ? 3 : moments.findLastIndex ? moments.findLastIndex(m => hour >= m.from) : [3, 2, 1, 0].find(i => hour >= moments[i].from); };
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const clock = hour => `${String(Math.floor(hour) % 24).padStart(2, '0')}:${String(Math.round(hour % 1 * 60)).padStart(2, '0')}`;
  const host = document.createElement('div');
  host.id = 'homeHour';
  host.setAttribute('role', 'region');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{display:block!important;min-width:0;margin:16px -16px 8px!important;color:#fff;font-family:Inter,system-ui,sans-serif;text-align:left}
    *{box-sizing:border-box}
    .scene{position:relative;isolation:isolate;overflow:hidden;padding:28px 16px 24px;color:#fff;background:var(--color);transition:background .6s}
    .sky{position:absolute;z-index:-1;inset:0 0 auto;height:430px;width:100%;object-fit:cover;opacity:0;transition:opacity .6s}.sky.on{opacity:1}
    .scene::before{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(#041d3b8c,#041d3b14 100px,#041d3b14 130px,var(--color) 390px)}
    .sky{z-index:-2}
    .time{display:flex;align-items:center;gap:8px;margin:0;font-size:16px;line-height:1.3;font-weight:700;color:#ffcf85;text-shadow:0 1px 6px #041d3bb3}
    h2{margin:112px 0 18px;color:#fff;font-size:clamp(30px,8.4vw,36px);line-height:1.08;font-weight:800;letter-spacing:-.035em;text-wrap:balance;text-shadow:0 2px 14px #041d3b99}
    ul{display:grid;gap:10px;margin:0 0 20px;padding:0;list-style:none}
    li a{display:flex;align-items:center;gap:12px;min-height:84px;padding:10px;border-radius:16px;background:#ffffff1f;color:#fff;text-decoration:none}
    li img{flex:none;width:64px;height:64px;border-radius:11px;object-fit:cover;background:#fff}li img.logo{object-fit:contain;padding:3px}
    li span{min-width:0}li b{display:block;font-size:17px;line-height:1.25;font-weight:800;letter-spacing:-.01em;overflow-wrap:anywhere}
    li small{display:block;margin-top:3px;font-size:15px;line-height:1.35;color:#e4edf6}li em{font-style:normal;font-weight:700;color:#ffcf85}
    .day{position:relative;display:grid;grid-template-columns:repeat(4,1fr);padding-top:14px}
    .day::before{content:"";position:absolute;top:12px;left:0;right:0;height:6px;border-radius:6px;background:linear-gradient(90deg,#9fd0ff,#ffe39a 38%,#ff9f5a 66%,#3d5a94)}
    .knob{position:absolute;top:0;left:calc(var(--at)*25% + 12.5%);width:30px;height:30px;margin-left:-15px;display:grid;place-items:center;border-radius:50%;background:#fff;color:#c47a12;box-shadow:0 2px 8px #041d3b80;transition:left .45s cubic-bezier(.2,.8,.3,1);pointer-events:none}
    button{min-height:56px;padding:20px 0 0;border:0;background:none;color:#e4edf6;font:600 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}
    button[aria-pressed=true]{color:#fff;font-weight:800}button:hover{color:#fff}
    .all{display:inline-flex;align-items:center;min-height:44px;margin-top:8px;color:#fff;font-size:15px;font-weight:700;text-decoration:underline;text-underline-offset:4px}
    .foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 16px}.foot small a{display:inline-flex;align-items:center;min-height:44px;color:inherit}.foot small{margin-top:8px;font-size:12px;color:#d5e0ec}
    :focus-visible{outline:3px solid #ffad42;outline-offset:3px}
    @media(hover:hover){li a:hover{background:#ffffff33}}
    @media(min-width:768px){
      :host{margin:24px 0 8px!important}.scene{border-radius:24px;padding:36px}
      .sky{height:100%}.scene::before{background:linear-gradient(90deg,#041d3b8c,#041d3b26 60%),linear-gradient(transparent 40%,var(--color))}
      .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:0 44px;min-height:400px}
      .say{align-self:end}h2{margin:10px 0 22px;font-size:clamp(34px,4vw,52px)}ul{align-self:end;margin:0}li a{background:#041d3bb3}
      .foot{grid-column:1/-1;margin-top:10px}}
    @media(min-width:768px) and (hover:hover){li a:hover{background:#0a3a68e6}}
    @media(prefers-reduced-motion:reduce){.scene,.sky,.knob{transition:none}}
  </style><div class="scene"><div class="skies"></div><div class="wrap"><div class="say"><p class="time"></p><h2 aria-live="polite"></h2><div class="day" role="group"><i class="knob"></i>${moments.map((m, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div></div><ul role="list"></ul><div class="foot"><a class="all"></a><small></small></div></div></div>`;
  const $ = selector => root.querySelector(selector), scene = $('.scene');
  const SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="#3d5a94" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  let chosen = null, visible = false, drawn = '';
  const guide = () => { try { return typeof locations !== 'undefined' && Array.isArray(locations) ? locations : []; } catch { return []; } };
  // Negocios de comida abiertos en ese momento (hoy), con la hora de cierre que ellos mismos publicaron.
  function open(moment, live) {
    const model = window.VisitaLojaDiscovery;
    if (!model?.writtenHours) return [];
    const at = now(), hour = live ? hourNow() : moment.sample, day = at.getUTCDay();
    if (!live) at.setUTCHours(Math.floor(hour), hour % 1 * 60, 0, 0);
    return guide().map(place => {
      const kind = [].concat(place.category).map(model.normalize).find(c => moment.food.includes(c));
      if (!kind || !model.matches(place, {}) || !model.openByWrittenHours(place, new Date(+at + 18000000))) return null;
      const range = model.writtenHours(place).find(r => r.end > r.start && r.days.includes(day) && hour >= r.start && hour < r.end);
      return { place, rank: moment.food.indexOf(kind), end: range?.end };
    }).filter(Boolean).sort((a, b) => a.rank - b.rank).slice(0, 2);
  }
  function business({ place, end }, live) {
    const media = window.VisitaLojaLocalMedia, photos = [place.customLogoUrl, ...(Array.isArray(place.gallery) ? place.gallery : []).map(item => item?.img)].filter(Boolean);
    const src = photos.find(item => item === place.customLogoUrl || media?.isLogo?.(item)) || photos[0], url = window.VisitaLojaPodcastMedia?.safeMediaUrl?.(String(src || '')) || '/assets/photos/photo-unavailable.svg';
    const until = end ? say('hasta las ', 'until ') + clock(end) : '';
    return `<li><a href="${safe(window.buildLocationShareUrl?.(place) || '/#establecimientos')}"><img class="logo" src="${safe(url)}"${window.VisitaLojaResponsivePhotos?.attrs(url, '64px') || ''} onerror="this.removeAttribute('srcset')" alt="" width="64" height="64" loading="lazy" decoding="async"><span><b>${safe((en() && place.titleEn) || place.title)}</b><small><em>${live ? say('Abierto ahora', 'Open now') : say('Abierto', 'Open')}</em>${until ? ' · ' + until : ''}</small></span></a></li>`;
  }
  function spot(id) {
    const s = spots[id], at = en() ? 4 : 2;
    return `<li><a href="${s[0]}"><img src="${F}${s[1]}-240.webp" alt="" width="64" height="64" loading="lazy" decoding="async"><span><b>${s[at]}</b><small>${s[at + 1]}</small></span></a></li>`;
  }
  function render() {
    const today = present(), index = chosen ?? today, moment = moments[index], live = index === today, late = live && (hourNow() >= 22 || hourNow() < 5);
    const shops = open(moment, live);
    $('.time').textContent = live ? say(`En Loja son las ${clock(hourNow())}`, `It’s ${clock(hourNow())} in Loja`) : say('Loja, hoy: ', 'Loja, today: ') + say(moment.es, moment.en).toLowerCase();
    const title = late ? say('Loja descansa. Planea tu mañana.', 'Loja is asleep. Plan your morning.') : say(moment.title, moment.titleEn);
    if ($('h2').textContent !== title) $('h2').textContent = title;
    scene.style.setProperty('--color', moment.color);
    scene.style.setProperty('--at', index);
    $('.knob').innerHTML = index === 3 ? MOON : SUN;
    root.querySelectorAll('button').forEach((button, i) => { button.textContent = say(moments[i].es, moments[i].en); button.setAttribute('aria-pressed', String(i === index)); });
    $('.day').setAttribute('aria-label', say('Elige un momento del día', 'Choose a time of day'));
    host.setAttribute('aria-label', say('Loja a esta hora', 'Loja right now'));
    const list = shops.map(item => business(item, live)).concat(moment.spots.map(spot)).slice(0, 4).join('');
    if (list !== drawn) { drawn = list; $('ul').innerHTML = list; }
    $('.all').textContent = say('Ver todos los lugares', 'See all places');
    $('.all').href = say('/que-hacer-en-loja', '/en/things-to-do-in-loja');
    $('.foot small').innerHTML = index === 1 ? `<a href="/creditos-fotos.html">${say('Créditos de las fotos', 'Photo credits')}</a>` : say('Foto: ', 'Photo: ') + 'Geovanny Muñoz';
    if (!visible) return;
    let sky = $(`.sky[data-id=${moment.id}]`);
    if (!sky) {
      sky = document.createElement('img');
      Object.assign(sky, { className: 'sky', alt: '', decoding: 'async' });
      sky.dataset.id = moment.id;
      sky.sizes = '100vw';
      sky.srcset = `${F}${moment.id}-800.webp 800w, ${F}${moment.id}-1440.webp 1440w`;
      sky.src = `${F}${moment.id}-1440.webp`;
      $('.skies').append(sky);
      sky.getBoundingClientRect();
    }
    root.querySelectorAll('.sky').forEach(item => item.classList.toggle('on', item === sky));
  }
  root.addEventListener('click', event => { const button = event.target.closest('button'); if (!button) return; const index = Number(button.dataset.i); chosen = index === present() ? null : index; render(); });
  root.addEventListener('error', event => { if (event.target.classList?.contains('logo')) event.target.src = '/assets/photos/photo-unavailable.svg'; }, true);
  slot.after(host);
  render();
  const seen = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { seen.disconnect(); visible = true; render(); } }, { rootMargin: '500px' });
  seen.observe(host);
  window.addEventListener('visitaloja:places-rendered', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  setInterval(() => { if (!document.hidden) render(); }, 30000);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
