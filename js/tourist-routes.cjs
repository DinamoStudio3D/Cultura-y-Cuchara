'use strict';
/* Rutas turísticas: el orden y los consejos se escriben aquí; nombre, foto y ubicación salen de las fichas publicadas. */
const fs=require('node:fs'),media=require('./local-media.js'),photos=require('./responsive-photos.js');
const css=fs.readFileSync(require.resolve('../css/category-guides.css'),'utf8')+fs.readFileSync(require.resolve('../css/tourist-routes.css'),'utf8');
const BASE='https://www.visitaloja.com',FOOD=['cafe','urbana','panaderia','restaurante','hueca','heladeria'];
const T=id=>'loc_turismo-'+id;
const ROUTES=[
 {id:'centro-historico',title:'El centro de Loja a pie',lead:'De la Puerta de la Ciudad a San Sebastián, entre iglesias, música e historia.',time:'Media mañana',mode:'walking',how:'A pie',who:'Primera visita',stops:[
  ['puerta','Empieza en el edificio con aire de castillo y sube a su mirador para ver el centro desde arriba.'],
  ['catedral','Entra en el corazón del centro histórico. Del 20 de agosto al 1 de noviembre recibe a la Virgen de El Cisne.'],
  ['santo-domingo','Busca sus dos torres y, adentro, los lienzos de fray Enrique Mideros.'],
  ['museo-musica','Descubre por qué a Loja la llaman la capital musical del Ecuador.'],
  ['san-sebastian','Termina junto a la torre del reloj, donde Loja proclamó su independencia en 1820.']],
  tips:['Confirma el horario del museo y evita visitar las iglesias durante la misa.','Lleva calzado cómodo y algo para la lluvia.','Desde San Sebastián puedes seguir a pie hasta la calle Lourdes.']},
 {id:'loja-en-familia',title:'Loja en familia',lead:'Animales, una laguna y réplicas de otros países en el norte de la ciudad.',time:'Una mañana o una tarde',mode:'driving',how:'En auto o taxi',who:'Ideal con niños',stops:[
  ['zoologico','Conoce de cerca la fauna del país. Muchos de sus animales fueron rescatados o donados.'],
  ['loc_parque-recreacional-jipiro_1798270217162','Pasea junto a la laguna y encuentra la pagoda y la réplica de la Catedral de San Basilio.']],
  tips:['Confirma el horario y la entrada del zoológico antes de salir.','En Jipiro las áreas públicas son libres; los botes y otros juegos pueden tener costo.','No alimentes a los animales.']},
 {id:'escapada-vilcabamba',title:'Escapada a Vilcabamba',lead:'Caminata con vista al valle y una tarde sin prisa en el Valle de la Longevidad.',time:'Un día completo',mode:'driving',how:'En auto o bus',who:'Naturaleza y descanso',stops:[
  ['mandango','Sal temprano. La caminata de ida y vuelta toma entre tres y cuatro horas y tiene tramos angostos.'],
  ['vilcabamba','Descansa en el parque central, frente a su iglesia de colores, y busca un café.']],
  tips:['Pregunta en Vilcabamba por el estado del sendero y no subas con lluvia.','Ve con alguien y lleva agua, protector solar y calzado firme.','Si no quieres caminar, disfruta solo del pueblo.']},
 {id:'bosque-y-atardecer',title:'Del bosque nublado al atardecer',lead:'Naturaleza por la mañana y gigantes del viento al caer el sol.',time:'Un día completo',mode:'driving',how:'En auto',who:'Para amantes de la montaña',stops:[
  ['podocarpus','Empieza temprano en Cajanuma y elige un sendero corto por el bosque nublado.'],
  ['tebaida','De regreso a la ciudad, haz una pausa junto a la laguna y el río.'],
  ['villonaco','Cierra el día con uno de los atardeceres más fotografiados de Loja.']],
  tips:['Confirma con el parque el ingreso y el estado del camino a Cajanuma.','Lleva abrigo e impermeable: el clima cambia rápido y en Villonaco el viento es fuerte.','Mira los aerogeneradores desde los espacios públicos y respeta la señalización.']}
];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const href=place=>'/parada/'+encodeURIComponent(slug(place.slug||place.title||place.id));
const point=place=>[Number(place.lat),Number(place.lng)];
function photo(place){
 for(const item of [place.heroImage,...(Array.isArray(place.gallery)?place.gallery:[]).map(x=>x?.img),place.image]){
  try{const url=new URL(media.url(item),BASE);if(item&&url.protocol==='https:')return url.href;}catch(_){}
 }
 return'';
}
function meters(a,b){const r=Math.PI/180,[la,lo]=point(a),[lb,ln]=point(b),h=Math.sin((lb-la)*r/2)**2+Math.cos(la*r)*Math.cos(lb*r)*Math.sin((ln-lo)*r/2)**2;return 2*6371000*Math.asin(Math.sqrt(h));}
const distance=m=>m<1000?Math.max(50,Math.round(m/50)*50)+' m':(m/1000).toLocaleString('es-EC',{maximumFractionDigits:m<10000?1:0})+' km';
// Una parada oculta o sin ubicación desaparece de la ruta; con menos de dos, la ruta no se publica.
function resolve(route,places){
 const stops=route.stops.map(([id,text])=>{const place=places.find(p=>p.id===(id.startsWith('loc_')?id:T(id)));return place&&point(place).every(n=>Number.isFinite(n)&&n!==0)?{place,text}:null;}).filter(Boolean);
 if(stops.length<2)return null;
 const food=places.filter(p=>FOOD.includes(slug(p.category))&&point(p).every(Number.isFinite)).map(place=>({place,far:Math.min(...stops.map(s=>meters(s.place,place)))})).filter(x=>x.far<=1200).sort((a,b)=>a.far-b.far).slice(0,4);
 return{...route,stops,food};
}
const available=places=>ROUTES.map(route=>resolve(route,places)).filter(Boolean);
// A pie se muestra desde la primera parada; en vehículo, Google Maps parte de donde esté la persona.
function mapsURL(route){
 const points=route.stops.map(s=>point(s.place).join(',')),url=new URL('https://www.google.com/maps/dir/?api=1');
 url.searchParams.set('destination',points.at(-1));if(route.mode==='walking')url.searchParams.set('origin',points[0]);
 const middle=points.slice(route.mode==='walking'?1:0,-1);if(middle.length)url.searchParams.set('waypoints',middle.join('|'));
 url.searchParams.set('travelmode',route.mode);return url.href;
}
const image=(src,alt,sizes)=>src?`<img src="${esc(src)}"${photos.attrs(src,sizes)} alt="${esc(alt)}" loading="lazy" decoding="async" onerror="if(this.srcset)this.removeAttribute('srcset');else this.hidden=true">`:'';
const facts=route=>`<ul class="route-facts"><li>${esc(route.time)}</li><li>${esc(route.how)}</li><li>${route.stops.length} paradas</li></ul>`;
function card(route){
 const pics=route.stops.map(s=>photo(s.place)).filter(Boolean).slice(0,3);
 return `<a class="route-card" href="/rutas/${route.id}"><div class="route-pics n${pics.length}">${pics.map(src=>image(src,'','(max-width:700px) 200px, 300px')).join('')}</div><div class="route-copy"><span class="eyebrow">${esc(route.who)}</span><h2>${esc(route.title)}</h2><p>${esc(route.lead)}</p>${facts(route)}<strong>Ver la ruta →</strong></div></a>`;
}
function shell({title,description,path,image:cover,schema,body,head=''}){
 const url=BASE+path;
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#075bb2"><title>${esc(title)} | VisitaLoja.com</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}"><link rel="icon" href="/visita-loja-icon-512.png"><meta property="og:type" content="website"><meta property="og:site_name" content="VisitaLoja.com"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(cover||BASE+'/visita-loja-compartir.png')}"><meta name="twitter:card" content="summary_large_image">${head}<style>${css}</style><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head><body class="routes-page"><a class="skip-link" href="#contenido">Ir al contenido</a><header class="site-header"><div class="wrap header-inner"><a href="/" class="brand" aria-label="VisitaLoja.com, inicio"><img src="/assets/brand/visitaloja-official-384.webp" alt="VisitaLoja.com" width="66" height="66"><span>Historias, sabores y destinos<small>LOJA · ECUADOR</small></span></a><a href="/" class="routes-home">Inicio</a></div></header><main id="contenido" class="wrap">${body}</main><footer><div class="wrap footer-inner"><a href="/" class="footer-brand">VisitaLoja.com</a><p>Hecho en Loja, con mucho talento.</p><a href="/creditos-fotos.html">Créditos de las fotos</a></div></footer></body></html>`;
}
function index(places){
 const list=available(places);
 return shell({title:'Rutas para conocer Loja',description:'Rutas listas para recorrer Loja: el centro a pie, un plan en familia, Vilcabamba y un atardecer en Villonaco, con paradas, fotos y mapa.',path:'/rutas',image:list[0]&&photo(list[0].stops[1].place),schema:{'@context':'https://schema.org','@type':'CollectionPage',name:'Rutas para conocer Loja',url:BASE+'/rutas',inLanguage:'es-EC',mainEntity:{'@type':'ItemList',itemListElement:list.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.title,url:BASE+'/rutas/'+r.id}))}},
  body:`<div class="routes-heading"><p class="eyebrow">Elige tu plan</p><h1>Rutas para conocer Loja</h1><p>Paradas en orden, consejos y el recorrido listo para abrir en tu mapa.</p></div><div class="routes-grid">${list.map(card).join('')||'<p>Estamos preparando las rutas. Mientras tanto, <a href="/que-hacer-en-loja">mira qué hacer en Loja</a>.</p>'}</div>`});
}
function detail(id,places){
 const list=available(places),route=list.find(r=>r.id===id);if(!route)return null;
 const maps=mapsURL(route),go=`<a class="route-go" href="${esc(maps)}" target="_blank" rel="noopener noreferrer">Abrir el recorrido en Google Maps ↗</a>`;
 const pins=route.stops.map(s=>({n:s.place.title,p:point(s.place)}));
 const stops=route.stops.map((s,i)=>{const next=route.stops[i+1],src=photo(s.place);return `<li><article class="route-stop${src?'':' no-photo'}">${src?`<a class="stop-photo" href="${esc(href(s.place))}" tabindex="-1" aria-hidden="true">${image(src,'','(max-width:700px) 210px, 320px')}</a>`:''}<div><span class="stop-number">${i+1}</span><h3>${esc(s.place.title)}</h3><p>${esc(s.text)}</p><a href="${esc(href(s.place))}">Conocer este lugar →</a></div></article>${next?`<p class="stop-next">↓ Siguiente parada: a unos ${distance(meters(s.place,next.place))} en línea recta</p>`:''}</li>`;}).join('');
 return shell({title:route.title,description:route.lead+' '+route.stops.length+' paradas con fotos, consejos y mapa.',path:'/rutas/'+route.id,image:route.stops.map(s=>photo(s.place)).find(Boolean),head:'<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">',
  schema:{'@context':'https://schema.org','@type':'TouristTrip',name:route.title,description:route.lead,url:BASE+'/rutas/'+route.id,inLanguage:'es-EC',itinerary:{'@type':'ItemList',itemListElement:route.stops.map((s,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'TouristAttraction',name:s.place.title,url:BASE+href(s.place),geo:{'@type':'GeoCoordinates',latitude:point(s.place)[0],longitude:point(s.place)[1]}}}))}},
  body:`<nav class="route-crumbs" aria-label="Ruta de navegación"><a href="/rutas">← Todas las rutas</a></nav><div class="routes-heading"><p class="eyebrow">${esc(route.who)}</p><h1>${esc(route.title)}</h1><p>${esc(route.lead)}</p>${facts(route)}${go}</div><div id="routeMap" class="route-map" role="region" aria-label="Mapa de las paradas" hidden></div><div class="route-layout"><section aria-labelledby="stops"><h2 id="stops">Las paradas</h2><ol class="route-stops">${stops}</ol></section><aside><section class="route-tips" aria-labelledby="tips"><h2 id="tips">Antes de salir</h2><ul>${route.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>${route.food.length?`<section class="route-food" aria-labelledby="food"><h2 id="food">Para comer cerca</h2>${route.food.map(x=>`<a href="${esc(href(x.place))}"><b>${esc(x.place.title)}</b><span>A unos ${distance(x.far)} de la ruta →</span></a>`).join('')}</section>`:''}</aside></div><section class="route-more"><h2>Más rutas</h2>${list.filter(r=>r!==route).map(r=>`<a href="/rutas/${r.id}"><b>${esc(r.title)}</b><span>${esc(r.time)} →</span></a>`).join('')}</section><script type="application/json" id="routePoints">${JSON.stringify(pins).replace(/</g,'\\u003c')}</script><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" defer></script><script src="/js/tourist-route-map.js?v=1" defer></script>`});
}
module.exports={ROUTES,available,mapsURL,meters,distance,index,detail};
