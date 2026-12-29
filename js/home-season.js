/* Portada: franja de temporada de los guayacanes. Aparece y se retira sola según la fecha de Ecuador. */
(() => {
  'use strict';
  // Del 15 de diciembre al 10 de febrero: la floración suele caer en esos meses, pero depende de las lluvias (en 2026 también hubo una en septiembre).
  const FROM = 1215, TO = 210;
  const inSeason = time => { const d = new Date(time - 18000000), day = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); return day >= FROM || day <= TO; };
  const slot = document.getElementById('vlPaidHome');
  if (!slot || !inSeason(Date.now()) || document.getElementById('homeSeason')) return;
  const P = '/assets/photos/guayacanes-mangahurco.webp', S = '/assets/photos/responsive/guayacanes-mangahurco-640.webp';
  const host = document.createElement('div');
  host.id = 'homeSeason';
  host.setAttribute('role', 'region');
  const root = host.attachShadow({ mode: 'open' });
  const render = () => {
    const en = document.documentElement.lang === 'en', say = (es, english) => en ? english : es;
    host.setAttribute('aria-label', say('Temporada de guayacanes', 'Guayacán season'));
    root.innerHTML = `<style>
      :host{display:block!important;min-width:0;margin:24px 0!important;color:#123b66;font-family:Inter,system-ui,sans-serif;text-align:left}
      *{box-sizing:border-box}
      article{overflow:hidden;border:1px solid #e6dccb;border-radius:22px;background:#f8f4ec;color:#123b66}
      img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:#e8c04a}
      .text{padding:22px 20px 20px}
      p{margin:0;font-size:16px;line-height:1.55;color:#465f77}
      .when{font-size:15px;font-weight:700;color:#8a5a08}
      h2{margin:6px 0 10px;font-size:clamp(27px,7.4vw,32px);line-height:1.12;font-weight:800;letter-spacing:-.03em;text-wrap:balance}
      .links{display:flex;flex-wrap:wrap;align-items:center;gap:6px 20px;margin-top:18px}
      a{display:inline-flex;align-items:center;min-height:48px;color:#075bb2;font-size:16px;font-weight:700;text-underline-offset:4px}
      .main{padding:0 22px;border-radius:14px;background:#ffcf85;color:#123b66;text-decoration:none}
      :focus-visible{outline:3px solid #ffad42;outline-offset:3px}
      @media(hover:hover){.main:hover{background:#ffc266}}
      @media(min-width:768px){article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}img{height:100%;min-height:340px;aspect-ratio:auto}.text{align-self:center;padding:36px 40px}h2{font-size:clamp(32px,3.2vw,42px)}p{font-size:17px}}
    </style><article><img src="${P}" srcset="${S} 640w, ${P} 720w" sizes="(min-width:768px) 560px, 92vw" width="720" height="402" loading="lazy" decoding="async" alt="${say('Guayacanes en flor en Mangahurco, Zapotillo', 'Guayacán trees in bloom in Mangahurco, Zapotillo')}"><div class="text"><p class="when">${say('Depende de las lluvias', 'It depends on the rains')}</p><h2>${say('¿Irás a ver los guayacanes?', 'Going to see the guayacán bloom?')}</h2><p>${say('El bosque seco de Mangahurco suele pintarse de amarillo entre diciembre y febrero, pero no tiene fecha fija: en 2026 también floreció en septiembre. Pregunta al Municipio de Zapotillo antes de viajar.', 'The dry forest of Mangahurco usually turns yellow between December and February, but the bloom has no fixed date: in 2026 it also bloomed in September. Ask the Municipality of Zapotillo before you travel.')}</p><div class="links"><a class="main" href="/parada/guayacanes-de-mangahurco">${say('Planear el viaje', 'Plan the trip')}</a><a href="/canton/zapotillo">${say('Conocer Zapotillo', 'Discover Zapotillo')}</a></div></div></article>`;
  };
  render();
  slot.before(host);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
