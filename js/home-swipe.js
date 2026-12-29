/* Portada para deslizar: la foto de arriba pasa de un lugar a otro y abre su ficha. Usa solo fotos comprobadas de Loja y
   las fichas ya publicadas. Si este archivo falla, la portada anterior sigue funcionando. */
(() => {
  'use strict';
  const section = document.getElementById('inicio');
  if (!section || document.getElementById('homeSwipe')) return;
  const P = '/assets/photos/', R = P + 'responsive/';
  // [ficha, foto, nombre, nombre en inglés, autor, encuadre]
  const slides = [
    ['puerta-de-la-ciudad', 'loja-puerta', 'Puerta de la Ciudad', 'City Gate', '', '74% 12%'],
    ['catedral-de-loja', 'lugar-catedral-torre', 'Catedral de Loja', 'Loja Cathedral', 'Martín Vasco (CC BY-SA 4.0)', '50% 12%'],
    ['vilcabamba', 'lugar-vilcabamba', 'Vilcabamba', 'Vilcabamba', 'Burkhard Mücke (CC BY-SA 4.0)', '57% 50%'],
    ['parque-recreacional-jipiro', 'jipiro-pagoda-laguna', 'Parque Jipiro', 'Jipiro Park', 'Geovanny Muñoz', '84% 50%'],
    ['iglesia-y-plaza-de-santo-domingo', 'santo-domingo-torres', 'Santo Domingo', 'Santo Domingo', 'Juanjo Visuals', '33% 50%'],
    ['saraguro', 'saraguro-sendero-roca', 'Saraguro', 'Saraguro', '', '16% 50%'],
    ['bosque-petrificado-de-puyango', 'bosque-puyango', 'Puyango', 'Puyango', '', '45% 50%'],
    ['guayacanes-de-mangahurco', 'guayacanes-mangahurco', 'Mangahurco', 'Mangahurco', '', '30% 50%']
  ];
  const icon = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const NEXT = icon('<path d="M9 5l7 7-7 7"/>'), PREV = icon('<path d="M15 5l-7 7 7 7"/>');
  const host = document.createElement('div');
  host.id = 'homeSwipe';
  const root = host.attachShadow({ mode: 'open' });
  const en = () => document.documentElement.lang === 'en';
  const say = (es, english) => en() ? english : es;
  const set = src => window.VisitaLojaResponsivePhotos?.sources?.(P + src + '.webp') || '';
  root.innerHTML = `<style>
    :host{color:#fff!important;font-family:Inter,system-ui,sans-serif;text-align:left}
    *{box-sizing:border-box}
    .track{display:flex;height:100%;margin:0;padding:0;list-style:none;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;outline:0}
    .track::-webkit-scrollbar{display:none}
    li{flex:0 0 100%;height:100%;scroll-snap-align:start;scroll-snap-stop:always}
    a{position:relative;display:block;height:100%;overflow:hidden;background:#123b66;color:#fff;text-decoration:none}
    img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    a:after{content:"";position:absolute;inset:0;background:linear-gradient(#062b5059,#062b5000 32%,#062b5000 44%,#062b50a6 74%,#062b50)}
    .name{position:absolute;z-index:1;top:22px;left:16px;display:flex;align-items:center;gap:6px;min-height:40px;max-width:calc(100% - 92px);padding:6px 8px 6px 14px;border-radius:12px;background:#fff;color:#123b66}
    .name svg{flex:none}.name b{display:block;font-size:15px;line-height:1.25;font-weight:700}
    .name small{display:block;font-size:12px;line-height:1.3;color:#465f77}
    .bars{position:absolute;z-index:3;top:9px;left:16px;right:16px;display:flex;gap:5px;pointer-events:none}
    .bars span{flex:1;height:3px;border-radius:3px;background:#ffffff8c}.bars .on{background:#ffcf85}
    .arrows{display:none}
    :focus-visible{outline:3px solid #ffad42;outline-offset:-4px}
    @media(min-width:768px){
      a:after{background:linear-gradient(90deg,#062b50e0,#062b50a8 36%,#062b5000 72%),linear-gradient(0deg,#062b50,#062b50b3 26%,#062b5000 56%)}
      .bars{display:none}
      .name{top:auto;left:auto;right:calc(var(--side) + 120px);bottom:374px;max-width:none;min-height:44px}
      .arrows{position:absolute;z-index:4;right:var(--side);bottom:374px;display:flex;gap:8px}
      .arrows button{display:grid;place-items:center;width:44px;height:44px;padding:0;border:1px solid #ffffff59;border-radius:12px;background:#062b50b3;color:#fff;cursor:pointer}
      .arrows button:hover{background:#075bb2}
    }
    @media(min-width:768px) and (max-width:1100px){a:after{background:linear-gradient(90deg,#062b50e6,#062b5080 60%,#062b5026),linear-gradient(0deg,#062b50,#062b5000 56%)}.name{top:20px;bottom:auto;left:var(--side);right:auto}}
  </style><div class="bars" aria-hidden="true"></div><ul class="track"></ul><div class="arrows"><button class="prev" type="button">${PREV}</button><button class="next" type="button">${NEXT}</button></div>`;
  const track = root.querySelector('.track'), bars = root.querySelector('.bars');
  let index = 0;
  slides.forEach(([slug, photo, , , author, focus], i) => {
    bars.append(document.createElement('span'));
    const item = document.createElement('li');
    item.innerHTML = `<a href="/parada/${slug}"><img alt="" draggable="false" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} srcset="${set(photo)}" sizes="100vw" src="${R + photo}-640.webp" style="object-position:${focus}"><span class="name"><span><b></b><small></small></span>${NEXT}</span></a>`;
    if (author) item.querySelector('small').dataset.by = author; else item.querySelector('small').remove();
    track.append(item);
  });
  function refresh() {
    [...track.children].forEach((item, i) => {
      item.inert = i !== index;
      item.querySelector('b').textContent = say(slides[i][2], slides[i][3]);
      const by = item.querySelector('small');
      if (by) by.textContent = say('Foto: ', 'Photo: ') + by.dataset.by;
    });
    [...bars.children].forEach((bar, i) => bar.classList.toggle('on', i === index));
    track.setAttribute('aria-label', say('Lugares de Loja', 'Places in Loja'));
    root.querySelector('.prev').setAttribute('aria-label', say('Lugar anterior', 'Previous place'));
    root.querySelector('.next').setAttribute('aria-label', say('Lugar siguiente', 'Next place'));
  }
  const go = step => {
    const next = (index + step + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(next - index) > 1 ? 'instant' : 'smooth' });
  };
  const preload = () => { const after = track.children[index + 1]?.querySelector('img'); if (after) after.loading = 'eager'; };
  let frame = 0;
  track.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const now = Math.round(track.scrollLeft / (track.clientWidth || 1));
      if (now === index) return;
      index = now;
      preload();
      refresh();
    });
  }, { passive: true });
  root.addEventListener('keydown', event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1); } });
  root.querySelector('.prev').addEventListener('click', () => go(-1));
  root.querySelector('.next').addEventListener('click', () => go(1));
  addEventListener('resize', () => track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' }));
  addEventListener('load', preload);
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  refresh();
  section.prepend(host);
  document.documentElement.classList.add('vl-home-swipe');
})();
