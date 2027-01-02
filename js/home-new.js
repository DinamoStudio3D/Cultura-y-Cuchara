/* Portada renovada: foto grande de Loja, accesos sobrios y los lugares por delante.
   Las fotos de arriba son las del panel (#heroSlidesContainer); las de los lugares, las ya publicadas en sus fichas. */
(() => {
  'use strict';
  const section = document.getElementById('inicio'), form = section?.querySelector('.vl-welcome-search'), hub = document.getElementById('mobileExploreHub');
  if (!section || !form || !hub || document.getElementById('homeHero')) return;
  const en = () => document.documentElement.lang === 'en', say = (es, english) => en() ? english : es;
  const line = body => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const links = [
    ['#categorias', 'Paradas', 'Places', '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.400 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>'],
    ['#mapa', 'Mapa', 'Map', '<path d="M9 4 3.500 6v14L9 18l6 2 5.500-2V4L15 6 9 4zM9 4v14M15 6v14"/>'],
    ['#agenda', 'Agenda', 'Events', '<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>'],
    ['#pasaporte', 'Pasaporte', 'Passport', '<rect x="5" y="3" width="14" height="18" rx="2.500"/><circle cx="12" cy="10.500" r="3.200"/><path d="M9 17.500h6"/>'],
    ['#multimedia', 'Fotos', 'Photos', '<path d="M4 8h3l1.700-2.500h6.600L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.300"/>'],
    ['/cantones.html', 'Cantones', 'Cantons', '<path d="M3 19 9 8l4 6.500 2.500-4L21 19z"/><circle cx="17" cy="6" r="1.800"/>']
  ];
  const P = '/assets/photos/responsive/';
  // [ficha, foto, ancho de la original, nombre, frase, nombre en inglés, frase en inglés, encuadre]
  const places = [
    ['iglesia-y-plaza-de-santo-domingo', 'santo-domingo-torres', 'Santo Domingo', 'Dos torres en pleno centro', 'Santo Domingo', 'Twin towers downtown', '14% 50%'],
    ['parque-recreacional-jipiro', 'jipiro-laguna', 'Parque Jipiro', 'Un paseo junto a la laguna', 'Jipiro Park', 'A stroll by the lagoon', '50% 50%'],
    ['catedral-de-loja', 'lugar-catedral-torre', 'Catedral de Loja', 'El corazón del centro', 'Loja Cathedral', 'The heart of downtown', '50% 40%'],
    ['vilcabamba', 'lugar-vilcabamba', 'Vilcabamba', 'El valle de la longevidad', 'Vilcabamba', 'The valley of longevity', '50% 50%'],
    ['plaza-de-san-sebastian', 'centro-loja-torre-reloj', 'San Sebastián', 'La torre del reloj', 'San Sebastián', 'The clock tower', '50% 35%'],
    ['cerro-mandango', 'lugar-mandango-sendero', 'Cerro Mandango', 'Caminata con vista al valle', 'Mandango Hill', 'A hike with valley views', '50% 50%'],
    ['puerta-de-la-ciudad', 'loja-puerta', 'Puerta de la Ciudad', 'El castillo que recibe a todos', 'City Gate', 'The castle that welcomes everyone', '62% 50%']
  ];
  const FONT = 'Inter,system-ui,sans-serif';

  // ---------- Foto grande ----------
  const hero = document.createElement('div');
  hero.id = 'homeHero';
  const top = hero.attachShadow({ mode: 'open' });
  top.innerHTML = `<style>
    :host{display:block!important;position:relative;color:#fff;font-family:${FONT};text-align:left;background:#fff}
    *{box-sizing:border-box}
    .pics{position:absolute;z-index:0;inset:0;overflow:hidden;background:#123b66}
    .photo{position:relative;display:flex;flex-direction:column;justify-content:flex-end;height:min(82svh,700px);min-height:520px;padding:96px 20px 74px}
    .photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}.photo img.on{opacity:1}
    .pics::after{content:"";position:absolute;z-index:1;inset:0;background:linear-gradient(#041d3b99,#041d3b1a 24%,#041d3b00 42%,#041d3bb8 82%,#041d3bd9)}
    .in{position:relative;z-index:2;width:100%;max-width:1240px;margin:0 auto}
    p,h1{margin:0;-webkit-text-fill-color:currentColor}
    .kick{font-size:13px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#ffcf85}
    h1{margin:8px 0 18px;font-size:clamp(42px,12.4vw,54px);line-height:1;font-weight:800;letter-spacing:-.045em;color:#fff;text-wrap:balance;text-shadow:0 2px 24px #041d3b66}
    .sub{display:none}
    .credit{margin-top:12px;font-size:12px;color:#e4edf6}
    nav{position:relative;z-index:1;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;max-width:1240px;margin:-40px 16px 28px;padding:10px;border-radius:24px;background:#fff;box-shadow:0 14px 40px #123b6624}
    a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:84px;border-radius:16px;color:#123b66;font-size:14px;font-weight:700;text-decoration:none}
    a svg{color:#d9962e}
    a:focus-visible{outline:3px solid #ffad42;outline-offset:-3px}
    @media(hover:hover){a:hover{background:#f8f4ec}}
    @media(min-width:768px){
      .photo{height:min(88vh,800px);min-height:560px;padding:120px 32px 128px}
      .pics::after{background:linear-gradient(90deg,#041d3bbf,#041d3b73 42%,#041d3b00 72%),linear-gradient(#041d3b99,#041d3b00 24%,#041d3b00 60%,#041d3b99)}
      h1{font-size:clamp(64px,7.2vw,104px);max-width:11ch;margin:12px 0 16px}
      .sub{display:block;max-width:46ch;margin-bottom:26px;font-size:19px;line-height:1.5;color:#f1f5fa}
      .find{max-width:600px}
      nav{grid-template-columns:repeat(6,1fr);margin:-62px auto 28px;width:calc(100% - 64px);padding:14px}a{min-height:96px;font-size:15px}
    }
    @media(prefers-reduced-motion:reduce){.photo img{transition:none}}
  </style><div class="photo"><div class="pics"></div><div class="in"><p class="kick"></p><h1></h1><p class="sub"></p><div class="find"><slot></slot></div><p class="credit"></p></div></div><nav></nav>`;
  const $ = selector => top.querySelector(selector), photo = $('.pics');
  const sources = () => [...document.querySelectorAll('#heroSlidesContainer img.hero-slide')].filter(image => image.getAttribute('src'));
  let index = 0, shown = '';
  function paint() {
    const list = sources();
    if (!list.length) return;
    const from = list[index % list.length], src = from.getAttribute('src');
    if (src === shown) return;
    shown = src;
    const image = new Image(), setup = window.__vlHeroCarouselSettings || {}, small = innerWidth < 768 && setup.mobilePosition !== 'same' && setup.mobilePosition;
    image.alt = ''; image.decoding = 'async'; image.sizes = '100vw';
    // La Puerta de la Ciudad se encuadra en su torre; las demás, como diga el panel.
    image.style.objectPosition = small || (/loja-puerta/.test(src) && innerWidth < 768 ? '76% 50%' : setup.position || '50% 50%');
    if (from.getAttribute('srcset')) image.srcset = from.getAttribute('srcset');
    image.onload = () => {
      if (shown !== src) return;
      photo.prepend(image); void image.offsetWidth; image.classList.add('on');
      photo.querySelectorAll('img').forEach(old => { if (old !== image) { old.classList.remove('on'); setTimeout(() => old.remove(), 1300); } });
      const author = /por (.+)$/.exec(from.alt || '');
      $('.credit').textContent = author ? say('Foto: ', 'Photo: ') + author[1] : '';
    };
    image.src = src;
  }
  const calm = () => document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('low-data-mode') || !hero.getClientRects().length || scrollY > innerHeight;
  setInterval(() => { if (!calm()) { index++; paint(); } }, 7000);
  new MutationObserver(() => { shown = ''; paint(); }).observe(document.getElementById('heroSlidesContainer') || section, { childList: true });
  hero.append(form);
  section.prepend(hero);

  // ---------- Lugares ----------
  const picks = document.createElement('div');
  picks.id = 'homePicks';
  picks.setAttribute('role', 'region');
  const body = picks.attachShadow({ mode: 'open' });
  body.innerHTML = `<style>
    :host{display:block!important;min-width:0;margin:0 -16px!important;padding:0 0 44px;color:#123b66;font-family:${FONT};text-align:left;background:#fff}
    *{box-sizing:border-box}
    header{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:4px 20px;padding:0 20px;margin-bottom:18px}
    h2{margin:0;font-size:clamp(30px,8vw,46px);line-height:1.05;font-weight:800;letter-spacing:-.04em}
    header p{flex-basis:100%;margin:6px 0 0;font-size:16px;line-height:1.45;color:#465f77}
    ul{display:flex;gap:12px;margin:0;padding:0 20px 8px;list-style:none;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:20px;scrollbar-width:none}
    ul::-webkit-scrollbar{display:none}
    li{flex:0 0 min(74vw,300px);scroll-snap-align:start}
    li a{position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-height:390px;padding:20px;overflow:hidden;border-radius:24px;background:#123b66;color:#fff;text-decoration:none}
    img{position:absolute;z-index:-2;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .7s cubic-bezier(.2,.7,.2,1)}
    li a::after{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(#041d3b00 45%,#041d3bd1)}
    b{font-size:24px;line-height:1.1;font-weight:800;letter-spacing:-.025em}
    span{margin-top:6px;font-size:15px;line-height:1.35;color:#eef4fa}
    .foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 20px;padding:14px 20px 0}
    .all{display:inline-flex;align-items:center;min-height:50px;padding:0 24px;border-radius:999px;background:#123b66;color:#fff;font-size:16px;font-weight:700;text-decoration:none}
    .credits{display:inline-flex;align-items:center;min-height:44px;color:#465f77;font-size:13px}
    :focus-visible{outline:3px solid #ffad42;outline-offset:3px}
    @media(hover:hover){li a:hover img{transform:scale(1.05)}.all:hover{background:#075bb2}}
    @media(min-width:768px){
      :host{margin:0!important;padding:48px 0 72px}header,.foot{padding-left:0;padding-right:0}header{margin-bottom:28px}header p{font-size:18px}
      ul{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:264px;gap:16px;padding:0;overflow:visible}
      li a{min-height:0}li:first-child{grid-column:span 2;grid-row:span 2}li:first-child b{font-size:38px}li:first-child span{font-size:18px}
      li:nth-child(5){grid-column:span 1}li:nth-child(6),li:nth-child(7){grid-column:span 2}
      .foot{padding-top:24px}
    }
    @media(prefers-reduced-motion:reduce){img{transition:none}}
  </style><header><h2></h2><p></p></header><ul role="list"></ul><div class="foot"><a class="all" href="#categorias"></a><a class="credits" href="/creditos-fotos.html"></a></div>`;
  const q = selector => body.querySelector(selector);
  function text() {
    $('.kick').textContent = 'Loja, Ecuador';
    $('h1').textContent = say('Loja se vive despacio.', 'Loja, at your own pace.');
    $('.sub').textContent = say('Plazas, montañas, café y música en el sur del Ecuador. ¿Por dónde empezamos?', 'Squares, mountains, coffee and music in southern Ecuador. Where shall we start?');
    $('nav').setAttribute('aria-label', say('Secciones de la guía', 'Guide sections'));
    $('nav').innerHTML = links.map(([href, es, english, icon]) => `<a href="${href}">${line(icon)}${say(es, english)}</a>`).join('');
    q('h2').textContent = say('Imperdibles de Loja', 'Loja must-sees');
    q('header p').textContent = say('Siete lugares para empezar a conocerla.', 'Seven places to start exploring.');
    q('ul').innerHTML = places.map(([slug, file, es, esText, english, enText, at]) => `<li><a href="/parada/${slug}"><img src="${P + file}-640.webp" srcset="${P + file}-640.webp 640w, ${P + file}-960.webp 960w" sizes="(max-width:767px) 520px, 600px" alt="" loading="lazy" decoding="async" style="object-position:${at}"><b>${say(es, english)}</b><span>${say(esText, enText)}</span></a></li>`).join('');
    q('.all').textContent = say('Ver todos los lugares', 'See all places');
    q('.credits').textContent = say('Créditos de las fotos', 'Photo credits');
  }
  text();
  paint();
  new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  hub.prepend(picks);
  const force = (element, rules) => { for (const [name, value] of Object.entries(rules)) element.style.setProperty(name, value, 'important'); };
  for (const child of section.children) if (child !== hero && !/^(SCRIPT|STYLE)$/.test(child.tagName)) force(child, { display: 'none' });
  force(section, { padding: '0', margin: '0', 'min-height': '0', background: '#fff', 'max-width': 'none' });
  force(form, { margin: '0', width: '100%', 'max-width': '100%' });

  // ---------- Cabecera transparente sobre la foto; azul al bajar o al entrar en una sección ----------
  const bar = document.querySelector('nav.glass-nav'), page = document.documentElement;
  function header() {
    const height = bar.offsetHeight, over = scrollY < 24 && hero.getClientRects().length > 0;
    section.style.setProperty('margin-top', -height + 'px', 'important');
    if (bar.dataset.over === String(over)) return;
    bar.dataset.over = String(over);
    if (over) force(bar, { background: 'transparent', 'border-color': 'transparent', 'box-shadow': 'none', 'backdrop-filter': 'none' });
    else for (const name of ['background', 'border-color', 'box-shadow', 'backdrop-filter']) bar.style.removeProperty(name);
  }
  if (bar) {
    bar.style.setProperty('transition', 'background .25s');
    addEventListener('scroll', header, { passive: true });
    addEventListener('resize', header);
    new MutationObserver(header).observe(page, { attributes: true, attributeFilter: ['class'] });
    header();
  }
})();
