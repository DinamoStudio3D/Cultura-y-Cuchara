'use strict';
const fs = require('node:fs');
const localMedia = require('./local-media.js');
const css = fs.readFileSync(require.resolve('../css/category-guides.css'), 'utf8');
const guideCSS = fs.readFileSync(require.resolve('../css/loja-city-guide.css'), 'utf8');
const BASE = 'https://www.visitaloja.com';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain = value => String(value || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const excerpt = value => { const text = plain(value); if (text.length <= 230) return text; const cut = text.slice(0, 230); return cut.slice(0, cut.lastIndexOf(' ')) + '…'; };
const slug = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function imageURL(value) {
  if (!value || typeof value !== 'string') return '';
  try { const url = new URL(localMedia.url(value), BASE); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch (_) { return ''; }
}
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
const pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const editorial = {
  'hoteles-en-loja': {label:'Dónde descansar', short:'Hoteles', title:'Hoteles en Loja', lead:'Un buen descanso.\nUn nuevo destino.', note:'Encuentra tu lugar para descansar y sigue descubriendo la ciudad y la provincia.', tip:'Antes de reservar', help:'Consulta en la ficha la ubicación y los servicios del alojamiento. Confirma directamente con el establecimiento la disponibilidad, las tarifas y los horarios de entrada y salida.'},
  'restaurantes-en-loja': {label:'Sabores de nuestra tierra', short:'Restaurantes', title:'Restaurantes en Loja', lead:'El viaje también\nse disfruta a la mesa.', note:'Descubre dónde comer y encuentra una nueva parada para compartir.', tip:'Antes de ir', help:'Explora las propuestas de cada restaurante y revisa su ubicación. Consulta directamente los horarios, el menú y las opciones disponibles para el día de tu visita.'},
  'cafeterias-en-loja': {label:'Una pausa con sabor a Loja', short:'Cafeterías', title:'Cafeterías en Loja', lead:'Hay historias que\nempiezan con un café.', note:'Encuentra un rincón para conversar, hacer una pausa y disfrutar de Loja.', tip:'Disfruta tu próxima pausa', help:'Abre la ficha para conocer la cafetería y su ubicación. Confirma sus horarios y consulta su propuesta de café, bebidas y acompañamientos antes de visitarla.'},
  'que-hacer-en-loja': {label:'Lugares e historias', short:'Qué hacer', title:'Qué hacer en Loja', lead:'Sal a descubrir\nuna nueva historia.', note:'Explora los lugares publicados y planea tu próximo recorrido por Loja.', tip:'Prepara tu recorrido', help:'Revisa la ubicación y la información de cada lugar antes de salir. Confirma los horarios de acceso y las condiciones del recorrido con sus responsables.'}
};
module.exports = function render(key, items, availableKeys, config) {
  const c = config[key], e = c.editorial || editorial[key], canonical = BASE + '/' + key;
  const navigationKeys = [...new Set([...availableKeys, 'que-hacer-en-loja', key])];
  const advice = require('./category-planning.cjs')(key);
  const guide = c.guide ? require('./loja-city-guide.cjs')() : '';
  const cards = items.map((x, i) => {
    const name = plain(x.title_es || x.title || x.id), href = '/parada/' + encodeURIComponent(slug(x.slug || x.title || x.id));
    const gallery = Array.isArray(x.gallery) ? x.gallery : [];
    const photo = [x.heroImage, ...gallery.map(g => typeof g === 'string' ? g : g?.img), x.cover, x.image].map(imageURL).find(Boolean);
    const address = plain(x.address_es || x.address), summary = excerpt(x.desc_es || x.desc);
    return `<article class="place-card"><a class="place-link" href="${esc(href)}"><div class="place-media">${photo ? `<img src="${esc(photo)}" alt="${esc(name)}" loading="lazy" decoding="async" onerror="this.hidden=true">` : ''}<span class="photo-fallback" aria-hidden="true">${pin}<span>Tu próxima parada en Loja</span></span><span class="place-number">${String(i + 1).padStart(2, '0')}</span></div><div class="place-details"><span class="eyebrow">${esc(e.short)} · Loja, Ecuador</span><h3>${esc(name)}</h3>${address ? `<p class="address">${pin}<span>${esc(address)}</span></p>` : ''}${summary ? `<p class="summary">${esc(summary)}</p>` : ''}<span class="place-action">Conoce este lugar ${arrow}</span></div></a></article>`;
  }).join('');
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'CollectionPage','@id':canonical+'#page',name:c.title,description:c.description,url:canonical,inLanguage:'es-EC',isPartOf:{'@id':BASE+'/#website'},breadcrumb:{'@id':canonical+'#breadcrumb'},mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((x,i)=>({'@type':'ListItem',position:i+1,name:plain(x.title_es||x.title||x.id),url:BASE+'/parada/'+encodeURIComponent(slug(x.slug||x.title||x.id))}))}},
    {'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'VisitaLoja.com',item:BASE+'/'},{'@type':'ListItem',position:2,name:e.title,item:canonical}]}
  ]};
  if(c.guide){
    schema['@graph'][0]['@type']='WebPage';
    schema['@graph'][0].mainEntity={'@id':canonical+'#guide'};
    schema['@graph'].push({'@type':'Article','@id':canonical+'#guide',headline:c.title,description:c.description,inLanguage:'es-EC',mainEntityOfPage:{'@id':canonical+'#page'},author:{'@type':'Organization',name:'VisitaLoja.com',url:BASE+'/'},dateModified:'2026-10-22',isBasedOn:['https://www.loja.gob.ec/files/image/dependencias/Turismo/mapa_turistico_loja.pdf','https://repositorio.ame.gob.ec/canton-loja/']});
  }
  const count = items.length + (items.length === 1 ? ' lugar para descubrir' : ' lugares para descubrir');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#075bb2"><meta name="robots" content="${(items.length || c.guide) ? 'index,follow,max-image-preview:large' : 'noindex,follow'}"><title>${esc(c.title)} | VisitaLoja.com</title><meta name="description" content="${esc(c.description)}"><link rel="canonical" href="${canonical}"><link rel="icon" href="/visita-loja-icon-512.png"><meta property="og:type" content="website"><meta property="og:site_name" content="VisitaLoja.com"><meta property="og:title" content="${esc(c.title)} | VisitaLoja.com"><meta property="og:description" content="${esc(c.description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${BASE}/visitaloja-compartir-v2.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(c.title)} | VisitaLoja.com"><meta name="twitter:description" content="${esc(c.description)}"><meta name="twitter:image" content="${BASE}/visitaloja-compartir-v2.jpg"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script><style>${css}${c.guide ? guideCSS : ''}</style></head><body>
<a class="skip-link" href="${c.guide?'#guia-loja':'#lugares'}">${c.guide?'Ir a la guía':'Ir a los lugares'}</a>
<header class="site-header"><div class="wrap header-inner"><a href="/" class="brand" aria-label="VisitaLoja.com, inicio"><img src="/assets/brand/visitaloja-official-384.webp" alt="VisitaLoja.com" width="66" height="66"><span>Historias, sabores y destinos<small>LOJA · ECUADOR</small></span></a><a href="/" class="back-home">Explorar VisitaLoja ${arrow}</a></div></header>
<main><section class="hero" aria-labelledby="page-title"><img class="hero-photo" src="/assets/photos/atardecer-loja.webp" alt="" fetchpriority="high"><div class="hero-shade"></div><div class="wrap hero-content"><nav class="breadcrumbs" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-hidden="true">/</span><span>${esc(e.short)}</span></nav><p class="hero-label">${esc(e.label)}</p><h1 id="page-title">${esc(e.title)}</h1><p class="hero-lead">${esc(e.lead).replace(/\n/g,'<br>')}</p><a href="${c.guide?'#guia-loja':'#lugares'}" class="hero-button">${c.guide?'Prepara tu visita':'Encuentra tu próxima parada'} ${arrow}</a><span class="hero-credit">Loja, Ecuador · Fotografía: Geovanny Muñoz</span></div></section>
<div class="wrap"><nav class="category-nav" aria-label="Explorar categorías">${navigationKeys.filter(k=>config[k]?.editorial||editorial[k]).map(k=>`<a href="/${k}"${k===key?' aria-current="page"':''}>${esc((config[k].editorial||editorial[k]).short)} ${k===key?'<span aria-hidden="true">●</span>':arrow}</a>`).join('')}<a href="/cantones.html">Cantones ${arrow}</a></nav></div>
${guide}
${c.guide&&!items.length?'':`<section id="lugares" class="wrap places-section" aria-labelledby="places-title"><div class="section-heading"><div><p class="eyebrow">Hecho para explorar</p><h2 id="places-title">Tu próxima parada empieza aquí.</h2><p>${esc(e.note)}</p></div><span class="result-count">${esc(count)}</span></div><div class="places-grid${items.length===1?' single-place':''}">${cards || `<div class="empty-category"><h3>Pronto habrá nuevas paradas por descubrir.</h3><p>Estamos reuniendo lugares para esta categoría. Mientras tanto, explora las opciones disponibles o descubre los cantones de Loja.</p><a class="hero-button" href="/cantones.html">Descubrir los cantones ${arrow}</a></div>`}</div><aside class="travel-note"><span class="note-icon" aria-hidden="true">${pin}</span><div><h2>${esc(e.tip)}</h2><p>${esc(e.help)}</p></div><a href="/#mapa">Explorar el mapa ${arrow}</a></aside></section>`}
${advice}
<section class="discover-more"><div class="wrap discover-inner"><div><p class="eyebrow">El viaje sigue</p><h2>Loja tiene más historias para ti.</h2><p>Descubre sus cantones, encuentra nuevos lugares y vive la provincia a tu manera.</p></div><a href="/cantones.html" class="hero-button">Descubrir los cantones ${arrow}</a></div></section></main>
<footer><div class="wrap footer-inner"><a href="/" class="footer-brand">VisitaLoja.com</a><p>Hecho en Loja, con mucho talento.</p><a href="/">Volver a la guía ${arrow}</a></div></footer></body></html>`;
};
