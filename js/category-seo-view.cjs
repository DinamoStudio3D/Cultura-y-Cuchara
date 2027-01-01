'use strict';
const fs = require('node:fs');
const localMedia = require('./local-media.js');
const responsive = require('./responsive-photos.js');
// Las tarjetas son pequeñas: el navegador elige la versión liviana y conserva la original como respaldo.
const SIZES = '(max-width:767px) 170px, (max-width:1100px) 45vw, 400px';
function lighter(src, sizes = SIZES) {
  const canton = src.match(/^https:\/\/www\.visitaloja\.com(\/assets\/photos\/cantones\/[a-z]+)-720\.webp$/);
  if (canton) return ` srcset="${canton[1]}-320.webp 320w, ${canton[1]}-720.webp 720w" sizes="${sizes}"`;
  return responsive.attrs(src, sizes);
}
const css = fs.readFileSync(require.resolve('../css/category-guides.css'), 'utf8');
const lookCSS = fs.readFileSync(require.resolve('../css/category-look.css'), 'utf8');
const guideCSS = fs.readFileSync(require.resolve('../css/loja-city-guide.css'), 'utf8');
const BASE = 'https://www.visitaloja.com';
const shareImage = require('./share-image.cjs').tags, SHARE = {'restaurantes-en-loja': '/assets/photos/repe-lojano.webp'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain = value => String(value || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
// En el resumen corto los emojis estorban; en la ficha completa el texto del negocio queda como lo escribió.
const excerpt = value => { const text = plain(plain(value).replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[\u200D\uFE0F\u{1F3FB}-\u{1F3FF}]/gu, ' ')); if (text.length <= 230) return text; const cut = text.slice(0, 230); return cut.slice(0, cut.lastIndexOf(' ')) + '…'; };
const slug = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function imageURL(value) {
  if (!value || typeof value !== 'string') return '';
  try { const url = new URL(localMedia.url(value), BASE); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch (_) { return ''; }
}
const languageScript = require('./tourist-routes.cjs').languageScript;
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
const pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const editorial = {
  'hoteles-en-loja': {label:'Dónde descansar', short:'Hoteles', title:'Hoteles en Loja', lead:'Un buen descanso.\nUn nuevo destino.', note:'Encuentra tu lugar para descansar y sigue descubriendo la ciudad y la provincia.', tip:'Antes de reservar', help:'Consulta en la ficha la ubicación y los servicios del alojamiento. Confirma directamente con el establecimiento la disponibilidad, las tarifas y los horarios de entrada y salida.'},
  'restaurantes-en-loja': {label:'Sabores de nuestra tierra', short:'Restaurantes', title:'Restaurantes en Loja', lead:'El viaje también\nse disfruta a la mesa.', note:'Descubre dónde comer y encuentra una nueva parada para compartir.', tip:'Antes de ir', help:'Explora las propuestas de cada restaurante y revisa su ubicación. Consulta directamente los horarios, el menú y las opciones disponibles para el día de tu visita.'},
  'cafeterias-en-loja': {label:'Una pausa con sabor a Loja', short:'Cafeterías', title:'Cafeterías en Loja', lead:'Hay historias que\nempiezan con un café.', note:'Encuentra un rincón para conversar, hacer una pausa y disfrutar de Loja.', tip:'Disfruta tu próxima pausa', help:'Abre la ficha para conocer la cafetería y su ubicación. Confirma sus horarios y consulta su propuesta de café, bebidas y acompañamientos antes de visitarla.'},
  'que-hacer-en-loja': {label:'Lugares e historias', short:'Qué hacer', title:'Qué hacer en Loja', lead:'Sal a descubrir\nuna nueva historia.', note:'Explora los lugares publicados y planea tu próximo recorrido por Loja.', tip:'Prepara tu recorrido', help:'Revisa la ubicación y la información de cada lugar antes de salir. Confirma los horarios de acceso y las condiciones del recorrido con sus responsables.'}
};
const english = require('./category-english.cjs');
const UI = {
  es: {code:'es',locale:'es-EC',skipGuide:'Ir a la guía',skipPlaces:'Ir a los lugares',homeAria:'VisitaLoja.com, inicio',guideName:'Guía de viaje',other:'English',explore:'Explorar VisitaLoja',crumbs:'Ruta de navegación',home:'Inicio',credit:'Loja, Ecuador · Fotografía: Geovanny Muñoz',categories:'Explorar categorías',cantons:'Cantones',next:'Tu próxima parada en Loja',action:'Conoce este lugar',one:'lugar para descubrir',many:'lugares para descubrir',made:'Hecho para explorar',start:'Tu próxima parada empieza aquí.',emptyTitle:'Pronto habrá nuevas paradas por descubrir.',empty:'Estamos reuniendo lugares para esta categoría. Mientras tanto, explora las opciones disponibles o descubre los cantones de Loja.',discover:'Descubrir los cantones',map:'Explorar el mapa',more:'El viaje sigue',moreTitle:'Loja tiene más historias para ti.',moreText:'Descubre sus cantones, encuentra nuevos lugares y vive la provincia a tu manera.',footer:'Hecho en Loja, con mucho talento.',back:'Volver a la guía'},
  en: {code:'en',locale:'en-US',skipGuide:'Skip to the guide',skipPlaces:'Skip to the places',homeAria:'VisitaLoja.com, home',guideName:'Travel guide',other:'Español',explore:'Explore VisitaLoja',crumbs:'Breadcrumb',home:'Home',credit:'Loja, Ecuador · Photo: Geovanny Muñoz',categories:'Explore categories',cantons:'Cantons',next:'Your next stop in Loja',action:'About this place',one:'place to discover',many:'places to discover',made:'Made to explore',start:'Your next stop starts here.',emptyTitle:'New stops are coming soon.',empty:'We are gathering places for this category. Meanwhile, explore the available options or discover the cantons of Loja.',discover:'Discover the cantons',map:'Explore the map',more:'The journey continues',moreTitle:'Loja has more stories for you.',moreText:'Discover its cantons, find new places and enjoy the province your way.',footer:'Made in Loja, with plenty of talent.',back:'Back to VisitaLoja'}
};
// Qué hacer: primero lo que está en la ciudad y al final lo más lejano, medido en línea recta desde la Catedral.
const CENTER = [-3.9966, -79.2017], GROUPS = [
  {max: 12, es: 'En la ciudad y muy cerca', en: 'In the city and close by'},
  {max: 45, es: 'Para una escapada', en: 'For a day out'},
  {max: Infinity, es: 'Más lejos, en la provincia', en: 'Further away in the province'}
];
function away(x) {
  if (!Number.isFinite(x.lat) || !Number.isFinite(x.lng) || (!x.lat && !x.lng)) return Infinity;
  return Math.hypot((x.lat - CENTER[0]) * 111.2, (x.lng - CENTER[1]) * 111.2 * Math.cos(CENTER[0] * Math.PI / 180));
}
module.exports = function render(key, items, availableKeys, config, lang, extra = []) {
  // Dentro de cada grupo, los lugares que aún no tienen foto van al final.
  const zone = x => GROUPS.findIndex(g => away(x) <= g.max), bare = x => [x.heroImage, x.cover, x.image, ...(Array.isArray(x.gallery) ? x.gallery.map(g => g?.img || g) : [])].some(imageURL) ? 0 : 1;
  if (config[key].guide) items = [...items].sort((a, b) => zone(a) - zone(b) || bare(a) - bare(b) || (away(a) - away(b)) || 0);
  const en = lang === 'en', L = UI[en ? 'en' : 'es'], text = k => en ? english.GUIDES[k] : config[k]?.editorial || editorial[k];
  const link = k => en ? english.path(k) : '/' + k;
  const e = text(key), c = en ? {...config[key], title: e.metaTitle, description: e.description} : config[key], canonical = BASE + link(key);
  const spanish = '/' + key, englishPath = english.path(key), other = en ? spanish : englishPath, otherCode = en ? 'es' : 'en';
  // En inglés se traduce el nombre de los lugares turísticos, no el de los negocios.
  const placeName = x => plain((en && slug(x.category) === 'turismo' && x.titleEn) || x.title_es || x.title || x.id);
  const navigationKeys = [...new Set([...availableKeys, 'que-hacer-en-loja', key])];
  const advice = require('./category-planning.cjs')(key, L.code);
  const guide = c.guide ? (en ? english.cityGuide() : require('./loja-city-guide.cjs')()) : '';
  const card = x => {
    const name = placeName(x), href = '/parada/' + encodeURIComponent(slug(x.slug || x.title || x.id));
    const gallery = Array.isArray(x.gallery) ? x.gallery : [];
    const photos = [x.heroImage, ...gallery.map(g => typeof g === 'string' ? g : g?.img), x.cover, x.image, slug(x.category) === 'aliado' ? x.customLogoUrl : ''].filter(imageURL);
    // Primero una foto del lugar; el logo solo si no hay otra imagen. Las marcas aliadas siempre muestran su logo.
    const isLogo = src => src === x.customLogoUrl || localMedia.isLogo(src), partner = slug(x.category) === 'aliado', chosen = (partner ? photos.find(isLogo) : photos.find(src => !isLogo(src))) || photos[0], photo = imageURL(chosen), logo = Boolean(photo) && isLogo(chosen);
    const address = plain((en && x.addressEn) || x.address_es || x.address), summary = excerpt((en && x.descEn) || x.desc_es || x.desc);
    return `<article class="place-card"><a class="place-link" href="${esc(href)}"><div class="place-media${logo ? ' is-logo' : ''}">${photo ? `<img src="${esc(photo)}"${lighter(photo, items.length === 1 && x === items[0] ? '(max-width:767px) 92vw, 620px' : SIZES)} alt="${esc(name)}" loading="lazy" decoding="async" onerror="if(this.srcset)this.removeAttribute('srcset');else this.hidden=true">` : ''}<span class="photo-fallback" aria-hidden="true">${pin}<span>${L.next}</span></span></div><div class="place-details"><h3>${esc(name)}</h3>${address ? `<p class="address">${pin}<span>${esc(address)}</span></p>` : ''}${summary ? `<p class="summary">${esc(summary)}</p>` : ''}<span class="place-action">${L.action} ${arrow}</span></div></a></article>`;
  };
  const cards = items.map(card).join('');
  const also = extra.length ? `<h2 class="places-group">${en ? 'More places to eat and drink' : 'También para comer y tomar algo'}</h2><div class="places-grid">${extra.map(card).join('')}</div>` : '';
  const groups = c.guide ? GROUPS.map((g, i) => ({title: g[L.code], items: items.filter(x => { const km = away(x); return km <= g.max && (!i || km > GROUPS[i - 1].max); })})).filter(g => g.items.length) : [];
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'CollectionPage','@id':canonical+'#page',name:c.title,description:c.description,url:canonical,inLanguage:L.locale,isPartOf:{'@id':BASE+'/#website'},breadcrumb:{'@id':canonical+'#breadcrumb'},mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((x,i)=>({'@type':'ListItem',position:i+1,name:placeName(x),url:BASE+'/parada/'+encodeURIComponent(slug(x.slug||x.title||x.id))}))}},
    {'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'VisitaLoja.com',item:BASE+'/'},{'@type':'ListItem',position:2,name:e.title,item:canonical}]}
  ]};
  if(c.guide){
    schema['@graph'][0]['@type']='WebPage';
    schema['@graph'][0].mainEntity={'@id':canonical+'#guide'};
    schema['@graph'].push({'@type':'Article','@id':canonical+'#guide',headline:c.title,description:c.description,inLanguage:L.locale,mainEntityOfPage:{'@id':canonical+'#page'},author:{'@type':'Organization',name:'VisitaLoja.com',url:BASE+'/'},dateModified:'2026-10-22',isBasedOn:['https://www.loja.gob.ec/files/image/dependencias/Turismo/mapa_turistico_loja.pdf','https://repositorio.ame.gob.ec/canton-loja/']});
  }
  const count = items.length + ' ' + (key === 'marcas-aliadas-en-loja' ? (en ? (items.length === 1 ? 'brand' : 'brands') : (items.length === 1 ? 'marca aliada' : 'marcas aliadas')) : items.length === 1 ? L.one : L.many);
  return `<!doctype html><html lang="${L.code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#082d51"><meta name="robots" content="${(items.length || c.guide) ? 'index,follow,max-image-preview:large' : 'noindex,follow'}"><title>${esc(c.title)} | VisitaLoja.com</title><meta name="description" content="${esc(c.description)}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="es" href="${BASE + spanish}"><link rel="alternate" hreflang="en" href="${BASE + englishPath}"><link rel="alternate" hreflang="x-default" href="${BASE + spanish}">${languageScript(L)}<link rel="icon" href="/visita-loja-icon-512.png"><meta property="og:type" content="website"><meta property="og:site_name" content="VisitaLoja.com"><meta property="og:title" content="${esc(c.title)} | VisitaLoja.com"><meta property="og:description" content="${esc(c.description)}"><meta property="og:url" content="${canonical}">${shareImage(c.guide ? '/assets/photos/loja-puerta.webp' : SHARE[key] || (key === 'marcas-aliadas-en-loja' ? '' : '/assets/photos/atardecer-loja.webp'))}<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(c.title)} | VisitaLoja.com"><meta name="twitter:description" content="${esc(c.description)}"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script><style>${css}${c.guide ? guideCSS : ''}${lookCSS}</style></head><body class="guides-page">
<a class="skip-link" href="${c.guide&&!items.length?'#guia-loja':'#lugares'}">${c.guide&&!items.length ? L.skipGuide : L.skipPlaces}</a>
<header class="site-header"><div class="wrap header-inner"><a href="/" class="brand" aria-label="${L.homeAria}"><img src="/assets/brand/visitaloja-official-160.webp" alt="VisitaLoja.com" width="66" height="66"><span>VISITA LOJA<small>${L.guideName}</small></span></a><nav class="routes-nav"><a href="${other}" hreflang="${otherCode}" lang="${otherCode}" onclick="try{localStorage.setItem('cyc_lang','${otherCode}')}catch(_){}">${L.other}</a><a href="/" class="back-home" aria-label="${L.explore}">${L.explore} ${arrow}</a></nav></div></header>
<main><section class="hero" aria-labelledby="page-title"><img class="hero-photo" src="/assets/photos/atardecer-loja.webp"${responsive.attrs(BASE + '/assets/photos/atardecer-loja.webp', '100vw')} alt="" fetchpriority="high"><div class="hero-shade"></div><div class="wrap hero-content"><nav class="breadcrumbs" aria-label="${L.crumbs}"><a href="/">${L.home}</a><span aria-hidden="true">/</span><span>${esc(e.short)}</span></nav><h1 id="page-title">${esc(e.title)}</h1><p class="hero-lead">${esc(e.lead).replace(/\n/g,' ')}</p><span class="hero-credit">${L.credit}</span></div></section>
<div class="wrap"><nav class="category-nav" aria-label="${L.categories}">${navigationKeys.filter(text).map(k=>`<a href="${link(k)}"${k===key?' aria-current="page"':''}>${esc(text(k).short)} </a>`).join('')}<a href="/cantones.html">${L.cantons}</a></nav><script>(()=>{const a=document.querySelector('.category-nav [aria-current]');if(a)a.parentElement.scrollLeft=a.offsetLeft-16})()</script></div>
${c.guide&&!items.length?'':`<section id="lugares" class="wrap places-section" aria-labelledby="places-title"><div class="section-heading"><div><p class="eyebrow">${L.made}</p><h2 id="places-title">${L.start}</h2><p>${esc(e.note)}</p></div>${items.length ? `<span class="result-count">${esc(count)}</span>` : ''}</div>${groups.length>1?groups.map(g=>`<h3 class="places-group">${g.title}</h3><div class="places-grid">${g.items.map(card).join('')}</div>`).join(''):`<div class="places-grid${items.length===1?' single-place':''}">${cards || `<div class="empty-category"><h3>${L.emptyTitle}</h3><p>${L.empty}</p><a class="hero-button" href="/cantones.html">${L.discover} ${arrow}</a></div>`}</div>`}${also}<aside class="travel-note"><span class="note-icon" aria-hidden="true">${pin}</span><div><h2>${esc(e.tip)}</h2><p>${esc(e.help)}</p></div><a href="/#mapa">${L.map} ${arrow}</a></aside></section>`}
${guide}
${advice}
<section class="discover-more"><div class="wrap discover-inner"><div><p class="eyebrow">${L.more}</p><h2>${L.moreTitle}</h2><p>${L.moreText}</p></div><a href="/cantones.html" class="hero-button">${L.discover} ${arrow}</a></div></section></main>
<footer><div class="wrap footer-inner"><a href="/" class="footer-brand">VisitaLoja.com</a><p>${L.footer}</p><a href="/">${L.back} ${arrow}</a></div></footer><script src="/js/offline-copies.js?v=1" defer></script></body></html>`;
};
