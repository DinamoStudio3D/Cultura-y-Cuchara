/* Portada para deslizar: una foto grande por lugar. Usa solo fotos comprobadas de Loja y
   las fichas ya publicadas. Si este archivo falla, la portada anterior sigue funcionando. */
(() => {
  'use strict';
  const section = document.getElementById('inicio');
  if (!section || document.getElementById('homeSwipe')) return;
  const P = '/assets/photos/', R = P + 'responsive/';
  // [ficha, foto, ancho real, encuadre, título, texto, título inglés, texto inglés, autor]
  const slides = [
    ['catedral-de-loja', 'lugar-catedral-torre', 'Catedral de Loja', 'En pleno centro, frente al parque central', 'Loja Cathedral', 'Right downtown, facing the central park', 'Martín Vasco (CC BY-SA 4.0)', '50% 50%'],
    ['vilcabamba', 'lugar-vilcabamba', 'Vilcabamba', 'Un parque tranquilo y una iglesia de colores', 'Vilcabamba', 'A quiet square and a colorful church', 'Burkhard Mücke (CC BY-SA 4.0)', '57% 50%'],
    ['parque-recreacional-jipiro', 'jipiro-pagoda-laguna', 'Parque Jipiro', 'Laguna, sombra y paseo en familia', 'Jipiro Park', 'A lagoon, shade and a family stroll', 'Geovanny Muñoz', '84% 50%'],
    ['iglesia-y-plaza-de-santo-domingo', 'santo-domingo-torres', 'Santo Domingo', 'Dos torres en el centro de la ciudad', 'Santo Domingo', 'Twin towers in the city center', 'Juanjo Visuals', '33% 50%'],
    ['saraguro', 'saraguro-sendero-roca', 'Saraguro', 'Senderos, roca y cultura viva', 'Saraguro', 'Trails, rock and living culture', '', '16% 50%'],
    ['bosque-petrificado-de-puyango', 'bosque-puyango', 'Puyango', 'Camina por un bosque petrificado', 'Puyango', 'Walk through a petrified forest', '', '45% 50%'],
    ['guayacanes-de-mangahurco', 'guayacanes-mangahurco', 'Mangahurco', 'Cuando florecen los guayacanes, todo es amarillo', 'Mangahurco', 'When the guayacán trees bloom, it all turns yellow', '', '30% 50%'],
    ['puerta-de-la-ciudad', 'loja-puerta', 'Puerta de la Ciudad', 'Una torre con reloj que da la bienvenida', 'City Gate', 'A clock tower that welcomes you', '', '74% 50%']
  ];
  const icon = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const HEART = icon('<path d="M12 20.500C5.5 15 3 12 3 8.500a4.7 4.7 0 0 1 9-2 4.7 4.7 0 0 1 9 2c0 3.5-2.5 6.5-9 12z"/>'), SHARE = icon('<path d="M12 15V3M8 7l4-4 4 4M5 13v7h14v-7"/>'), PIN = icon('<path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'), NEXT = icon('<path d="M9 5l7 7-7 7"/>'), PREV = icon('<path d="M15 5l-7 7 7 7"/>');
  const host = document.createElement('div');
  host.id = 'homeSwipe';
  const root = host.attachShadow({ mode: 'open' });
  const en = () => document.documentElement.lang === 'en';
  const say = (es, english) => en() ? english : es;
  const set = src => window.VisitaLojaResponsivePhotos?.sources?.(P + src + '.webp') || '';
  root.innerHTML = `<style>
    :host{display:block!important;height:var(--swipe,560px)!important;position:relative!important;z-index:0!important;color:#fff!important;font-family:Inter,system-ui,sans-serif;text-align:left}
    *{box-sizing:border-box}
    .track{display:flex;height:100%;margin:0;padding:0;list-style:none;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;outline:0}
    .track::-webkit-scrollbar{display:none}
    .slide{position:relative;flex:0 0 100%;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;background:#123b66}
    .slide img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .slide:after{content:"";position:absolute;inset:0;background:linear-gradient(#041c3380,#041c3300 26%,#041c3300 46%,#041c33d9 84%,#062b50)}
    .text{position:absolute;z-index:1;left:20px;right:96px;bottom:100px}
    h2,p{color:#fff}h2{margin:0;font-size:clamp(34px,10vw,44px);line-height:1.04;font-weight:800;letter-spacing:-.03em;text-wrap:balance}
    p{margin:10px 0 0;font-size:17px;line-height:1.4}
    .go{position:absolute;z-index:2;left:20px;right:20px;bottom:28px;display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:14px;background:#fff;color:#123b66;font-size:17px;font-weight:700;text-decoration:none}
    .side{position:absolute;z-index:2;right:12px;bottom:100px;display:grid;gap:12px}
    .side button,.side a{display:grid;justify-items:center;gap:4px;width:68px;padding:0;border:0;background:none;color:#fff;font:600 13px/1.2 Inter,system-ui,sans-serif;text-decoration:none;text-align:center;cursor:pointer;text-shadow:0 1px 4px #041c33}
    .side i{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:#041c3399;border:1px solid #ffffff59}
    .side button[aria-pressed=true] i{background:#fff;color:#c62839}.side button[aria-pressed=true] path{fill:currentColor}
    .by{position:absolute;z-index:1;left:20px;bottom:7px;font-size:12px;line-height:1.3;color:#e9f2fd}
    .bars{position:absolute;z-index:3;top:86px;left:20px;right:20px;display:flex;gap:5px;pointer-events:none}
    .bars span{flex:1;height:4px;border-radius:4px;background:#ffffff73}.bars .on{background:#ffcf85}
    .arrow{display:none;position:absolute;z-index:3;top:50%;width:52px;height:52px;margin-top:-26px;place-items:center;border:1px solid #ffffff59;border-radius:50%;background:#041c3399;color:#fff;cursor:pointer}
    .hint{position:absolute;z-index:3;top:106px;left:20px;display:flex;align-items:center;gap:6px;padding:10px 12px 10px 16px;border-radius:14px;background:#fff;color:#123b66;font-size:15px;font-weight:700;pointer-events:none;transition:opacity .3s}
    .hint[hidden]{display:none}
    :focus-visible{outline:3px solid #ffad42;outline-offset:3px}
    @media(min-width:768px){
      .text{left:max(32px,calc((100vw - 1240px)/2));right:auto;max-width:620px;bottom:118px}h2{font-size:clamp(48px,5.4vw,76px)}p{font-size:20px}
      .go{left:max(32px,calc((100vw - 1240px)/2));right:auto;width:240px;bottom:44px}.by{left:auto;right:max(32px,calc((100vw - 1240px)/2));bottom:16px}
      .side{right:max(32px,calc((100vw - 1240px)/2));bottom:44px;display:flex;gap:16px}.bars{top:auto;bottom:22px;left:max(32px,calc((100vw - 1240px)/2));right:auto;width:340px}
      .slide:after{background:linear-gradient(90deg,#041c33bf,#041c3300 62%),linear-gradient(#041c3340,#041c3300 30%,#041c3300 52%,#062b50)}
      .arrow{display:grid}.prev{left:18px}.next{right:18px}.hint{display:none}
    }
    @media(prefers-reduced-motion:no-preference){.hint svg{animation:move 1.2s ease-in-out 4 alternate}@keyframes move{to{transform:translateX(5px)}}}
  </style><div class="bars" aria-hidden="true"></div><ul class="track" tabindex="0"></ul><button class="arrow prev" type="button">${PREV}</button><button class="arrow next" type="button">${NEXT}</button><div class="hint" aria-hidden="true"><span></span>${NEXT}</div>`;
  const track = root.querySelector('.track'), bars = root.querySelector('.bars'), hint = root.querySelector('.hint');
  let index = 0;
  const place = slug => { try { return locations.find(item => getLocationSlug(item) === slug); } catch { return null; } };
  const saved = slug => { const item = place(slug); try { return !!item && favoriteLocations.includes(item.id); } catch { return false; } };
  const notice = text => { try { showToast(text); } catch { /* sin avisos */ } };

  slides.forEach(([slug, photo, , , , , author, focus], i) => {
    bars.append(document.createElement('span'));
    const item = document.createElement('li');
    item.className = 'slide';
    item.innerHTML = `<img alt="" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} srcset="${set(photo)}" sizes="(max-width:767px) 640px, 100vw" src="${R + photo}-640.webp" style="object-position:${focus}"><div class="text"><h2></h2><p></p></div><div class="side"><button type="button" data-save aria-pressed="false"><i>${HEART}</i><span></span></button><button type="button" data-send><i>${SHARE}</i><span></span></button><a data-map target="_blank" rel="noopener noreferrer"><i>${PIN}</i><span></span></a></div><a class="go" href="/parada/${slug}"></a><span class="by"></span>`;
    item.querySelector('.by').textContent = author ? 'Foto: ' + author : '';
    item.querySelector('[data-save]').addEventListener('click', event => {
      const found = place(slug);
      if (!found) return notice(say('Un momento, estamos cargando los lugares.', 'One moment, places are loading.'));
      toggleFavoriteCard(event, found.id);
      refresh();
    });
    item.querySelector('[data-send]').addEventListener('click', async () => {
      const url = location.origin + '/parada/' + slug, title = item.querySelector('h2').textContent;
      if (navigator.share) { try { await navigator.share({ title: title + ' · Visita Loja', url }); } catch { /* cancelado */ } }
      else window.open('https://wa.me/?text=' + encodeURIComponent(title + ' ' + url), '_blank', 'noopener');
    });
    track.append(item);
  });
  function refresh() {
    [...track.children].forEach((item, i) => {
      const [slug, , title, text, titleEn, textEn] = slides[i], found = place(slug);
      item.setAttribute('aria-label', `${i + 1} / ${slides.length}`);
      item.inert = i !== index;
      item.querySelector('h2').textContent = say(title, titleEn);
      item.querySelector('p').textContent = say(text, textEn);
      item.querySelector('.go').textContent = say('Conocer este lugar', 'Discover this place');
      const save = item.querySelector('[data-save]'), on = saved(slug);
      save.setAttribute('aria-pressed', String(on));
      save.lastElementChild.textContent = on ? say('Guardado', 'Saved') : say('Guardar', 'Save');
      item.querySelector('[data-send] span').textContent = say('Enviar', 'Share');
      const map = item.querySelector('[data-map]');
      map.lastElementChild.textContent = say('Llegar', 'Directions');
      map.href = 'https://www.google.com/maps/dir/?api=1&destination=' + (found && Number(found.lat) ? `${found.lat},${found.lng}` : encodeURIComponent(title + ', Loja, Ecuador'));
    });
    [...bars.children].forEach((bar, i) => bar.classList.toggle('on', i === index));
    track.setAttribute('aria-label', say('Lugares de Loja para deslizar', 'Places in Loja, swipe to browse'));
    root.querySelector('.prev').setAttribute('aria-label', say('Lugar anterior', 'Previous place'));
    root.querySelector('.next').setAttribute('aria-label', say('Lugar siguiente', 'Next place'));
    hint.firstElementChild.textContent = say('Desliza', 'Swipe');
  }
  const go = step => {
    const next = (index + step + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(next - index) > 1 ? 'instant' : 'smooth' });
  };
  let frame = 0;
  track.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const now = Math.round(track.scrollLeft / (track.clientWidth || 1));
      if (now === index) return;
      index = now;
      hint.hidden = true;
      const after = track.children[index + 1]?.querySelector('img');
      if (after) after.loading = 'eager';
      refresh();
    });
  }, { passive: true });
  track.addEventListener('keydown', event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1); } });
  root.querySelector('.prev').addEventListener('click', () => go(-1));
  root.querySelector('.next').addEventListener('click', () => go(1));
  addEventListener('resize', () => track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' }));
  addEventListener('load', () => { const second = track.children[1].querySelector('img'); second.loading = 'eager'; });
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  const grid = document.getElementById('localesGrid');
  if (grid) new MutationObserver(refresh).observe(grid, { childList: true });
  refresh();
  section.prepend(host);
  document.documentElement.classList.add('vl-home-swipe');
})();
