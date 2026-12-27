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
/* Versión en inglés: mismos lugares y mismo orden que ROUTES. */
const ENGLISH={
 'centro-historico':{"title": "Downtown Loja on foot", "lead": "From the City Gate to San Sebastián, past churches, music and history.", "time": "Half a morning", "how": "On foot", "who": "First visit", "stops": ["Start at the castle-like building and climb to its lookout for a view over downtown.", "Step inside the heart of the historic center. From August 20 to November 1 it hosts the Virgin of El Cisne.", "Look for its two towers and, inside, the paintings by Friar Enrique Mideros.", "Find out why Loja is called the musical capital of Ecuador.", "Finish by the clock tower, where Loja declared its independence in 1820."], "tips": ["Check the museum’s opening hours and avoid visiting the churches during mass.", "Wear comfortable shoes and bring something for the rain.", "From San Sebastián you can keep walking to Lourdes Street."]},
 'loja-en-familia':{"title": "Loja with the family", "lead": "Animals, a lagoon and replicas of landmarks from around the world, in the north of the city.", "time": "A morning or an afternoon", "how": "By car or taxi", "who": "Great with kids", "stops": ["See Ecuador’s wildlife up close. Many of its animals were rescued or donated.", "Stroll by the lagoon and find the pagoda and the replica of Saint Basil’s Cathedral."], "tips": ["Check the zoo’s opening hours and entrance fee before you go.", "Jipiro’s public areas are free; boats and other rides may have a cost.", "Please don’t feed the animals."]},
 'escapada-vilcabamba':{"title": "Vilcabamba getaway", "lead": "A hike with valley views and an unhurried afternoon in the Valley of Longevity.", "time": "A full day", "how": "By car or bus", "who": "Nature and rest", "stops": ["Set out early. The round-trip hike takes three to four hours and has narrow stretches.", "Rest in the main square, in front of its colorful church, and find a café."], "tips": ["Ask in Vilcabamba about trail conditions and don’t go up in the rain.", "Go with someone and bring water, sunscreen and sturdy shoes.", "If you’d rather not hike, simply enjoy the town."]},
 'bosque-y-atardecer':{"title": "From cloud forest to sunset", "lead": "Nature in the morning and giants of the wind as the sun goes down.", "time": "A full day", "how": "By car", "who": "For mountain lovers", "stops": ["Start early in Cajanuma and choose a short trail through the cloud forest.", "On the way back to the city, take a break by the lagoon and the river.", "End the day with one of the most photographed sunsets in Loja."], "tips": ["Check park access and the state of the road to Cajanuma with the park.", "Bring warm and waterproof clothes: the weather changes fast and Villonaco is very windy.", "Watch the wind turbines from public areas and follow the signs."]}
};
const LABELS={
 es:{code:'es',locale:'es-EC',base:'/rutas',stops:'paradas',view:'Ver la ruta →',skip:'Ir al contenido',tagline:'Historias, sabores y destinos',home:'Inicio',homeAria:'VisitaLoja.com, inicio',other:'English',footer:'Hecho en Loja, con mucho talento.',credits:'Créditos de las fotos',index:'Rutas para conocer Loja',indexText:'Rutas listas para recorrer Loja: el centro a pie, un plan en familia, Vilcabamba y un atardecer en Villonaco, con paradas, fotos y mapa.',choose:'Elige tu plan',indexLead:'Paradas en orden, consejos y el recorrido listo para abrir en tu mapa.',empty:'Estamos preparando las rutas. Mientras tanto, <a href="/que-hacer-en-loja">mira qué hacer en Loja</a>.',open:'Abrir el recorrido en Google Maps ↗',place:'Conocer este lugar →',next:d=>`↓ Siguiente parada: a unos ${d} en línea recta`,summary:'paradas con fotos, consejos y mapa.',crumbs:'Ruta de navegación',all:'← Todas las rutas',map:'Mapa de las paradas',list:'Las paradas',tips:'Antes de salir',food:'Para comer cerca',far:d=>`A unos ${d} de la ruta →`,more:'Más rutas'},
 en:{code:'en',locale:'en-US',base:'/en/routes',stops:'stops',view:'See the route →',skip:'Skip to content',tagline:'Stories, flavors and places',home:'Home',homeAria:'VisitaLoja.com, home',other:'Español',footer:'Made in Loja, with plenty of talent.',credits:'Photo credits',index:'Routes to discover Loja',indexText:'Ready-made routes around Loja, Ecuador: downtown on foot, a family plan, Vilcabamba and a sunset at Villonaco, with stops, photos and a map.',choose:'Choose your plan',indexLead:'Stops in order, tips and the whole route ready to open in your map.',empty:'We are preparing the routes. Meanwhile, <a href="/">explore Visita Loja</a>.',open:'Open the route in Google Maps ↗',place:'About this place →',next:d=>`↓ Next stop: about ${d} in a straight line`,summary:'stops with photos, tips and a map.',crumbs:'Breadcrumb',all:'← All routes',map:'Map of the stops',list:'The stops',tips:'Before you go',food:'Food nearby',far:d=>`About ${d} from the route →`,more:'More routes'}
};
const labels=lang=>LABELS[lang==='en'?'en':'es'];
const name=(place,L)=>(L.code==='en'&&place.titleEn)||place.title;
// Quien eligió inglés en la web pasa a la página en inglés; el enlace de idioma cambia esa elección.
const languageScript=L=>`<script>try{const saved=localStorage.getItem('cyc_lang');${L.code==='es'?"if(saved==='en')location.replace(new URL(document.querySelector('link[hreflang=en]').href).pathname);":"if(!saved)localStorage.setItem('cyc_lang','en');"}}catch(_){}</script>`;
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
const distance=(m,locale='es-EC')=>m<1000?Math.max(50,Math.round(m/50)*50)+' m':(m/1000).toLocaleString(locale,{maximumFractionDigits:m<10000?1:0})+' km';
// Una parada oculta o sin ubicación desaparece de la ruta; con menos de dos, la ruta no se publica.
function resolve(source,places,lang){
 const english=lang==='en'?ENGLISH[source.id]:null,route=english?{...source,...english,stops:source.stops.map(([id],i)=>[id,english.stops[i]])}:source;
 const stops=route.stops.map(([id,text])=>{const place=places.find(p=>p.id===(id.startsWith('loc_')?id:T(id)));return place&&point(place).every(n=>Number.isFinite(n)&&n!==0)?{place,text}:null;}).filter(Boolean);
 if(stops.length<2)return null;
 const food=places.filter(p=>FOOD.includes(slug(p.category))&&point(p).every(Number.isFinite)).map(place=>({place,far:Math.min(...stops.map(s=>meters(s.place,place)))})).filter(x=>x.far<=1200).sort((a,b)=>a.far-b.far).slice(0,4);
 return{...route,stops,food};
}
const available=(places,lang)=>ROUTES.map(route=>resolve(route,places,lang)).filter(Boolean);
// A pie se muestra desde la primera parada; en vehículo, Google Maps parte de donde esté la persona.
function mapsURL(route){
 const points=route.stops.map(s=>point(s.place).join(',')),url=new URL('https://www.google.com/maps/dir/?api=1');
 url.searchParams.set('destination',points.at(-1));if(route.mode==='walking')url.searchParams.set('origin',points[0]);
 const middle=points.slice(route.mode==='walking'?1:0,-1);if(middle.length)url.searchParams.set('waypoints',middle.join('|'));
 url.searchParams.set('travelmode',route.mode);return url.href;
}
const image=(src,alt,sizes)=>src?`<img src="${esc(src)}"${photos.attrs(src,sizes)} alt="${esc(alt)}" loading="lazy" decoding="async" onerror="if(this.srcset)this.removeAttribute('srcset');else this.hidden=true">`:'';
const facts=(route,L)=>`<ul class="route-facts"><li>${esc(route.time)}</li><li>${esc(route.how)}</li><li>${route.stops.length} ${L.stops}</li></ul>`;
function card(route,L){
 const pics=route.stops.map(s=>photo(s.place)).filter(Boolean).slice(0,3);
 return `<a class="route-card" href="${L.base}/${route.id}"><div class="route-pics n${pics.length}">${pics.map(src=>image(src,'','(max-width:700px) 200px, 300px')).join('')}</div><div class="route-copy"><span class="eyebrow">${esc(route.who)}</span><h2>${esc(route.title)}</h2><p>${esc(route.lead)}</p>${facts(route,L)}<strong>${L.view}</strong></div></a>`;
}
function shell({title,description,id='',image:cover,schema,body,head='',L}){
 const tail=id&&'/'+id,url=BASE+L.base+tail,other=L.code==='en'?LABELS.es:LABELS.en;
 return `<!doctype html><html lang="${L.code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#075bb2"><title>${esc(title)} | VisitaLoja.com</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}"><link rel="alternate" hreflang="es" href="${BASE+LABELS.es.base+tail}"><link rel="alternate" hreflang="en" href="${BASE+LABELS.en.base+tail}"><link rel="alternate" hreflang="x-default" href="${BASE+LABELS.es.base+tail}">${languageScript(L)}<link rel="icon" href="/visita-loja-icon-512.png"><meta property="og:type" content="website"><meta property="og:site_name" content="VisitaLoja.com"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(cover||BASE+'/visita-loja-compartir.png')}"><meta name="twitter:card" content="summary_large_image">${head}<style>${css}</style><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head><body class="routes-page"><a class="skip-link" href="#contenido">${L.skip}</a><header class="site-header"><div class="wrap header-inner"><a href="/" class="brand" aria-label="${L.homeAria}"><img src="/assets/brand/visitaloja-official-384.webp" alt="VisitaLoja.com" width="66" height="66"><span>${L.tagline}<small>LOJA · ECUADOR</small></span></a><nav class="routes-nav"><a href="${other.base+tail}" hreflang="${other.code}" lang="${other.code}" onclick="try{localStorage.setItem('cyc_lang','${other.code}')}catch(_){}">${L.other}</a><a href="/" class="routes-home">${L.home}</a></nav></div></header><main id="contenido" class="wrap">${body}</main><footer><div class="wrap footer-inner"><a href="/" class="footer-brand">VisitaLoja.com</a><p>${L.footer}</p><a href="/creditos-fotos.html">${L.credits}</a></div></footer></body></html>`;
}
function index(places,lang){
 const L=labels(lang),list=available(places,L.code);
 return shell({L,title:L.index,description:L.indexText,image:list[0]&&photo(list[0].stops[1].place),schema:{'@context':'https://schema.org','@type':'CollectionPage',name:L.index,url:BASE+L.base,inLanguage:L.locale,mainEntity:{'@type':'ItemList',itemListElement:list.map((r,i)=>({'@type':'ListItem',position:i+1,name:r.title,url:BASE+L.base+'/'+r.id}))}},
  body:`<div class="routes-heading"><p class="eyebrow">${L.choose}</p><h1>${L.index}</h1><p>${L.indexLead}</p></div><div class="routes-grid">${list.map(route=>card(route,L)).join('')||'<p>'+L.empty+'</p>'}</div>`});
}
function detail(id,places,lang){
 const L=labels(lang),list=available(places,L.code),route=list.find(r=>r.id===id);if(!route)return null;
 const far=m=>distance(m,L.locale),go=`<a class="route-go" href="${esc(mapsURL(route))}" target="_blank" rel="noopener noreferrer">${L.open}</a>`;
 const pins=route.stops.map(s=>({n:name(s.place,L),p:point(s.place)}));
 const stops=route.stops.map((s,i)=>{const next=route.stops[i+1],src=photo(s.place);return `<li><article class="route-stop${src?'':' no-photo'}">${src?`<a class="stop-photo" href="${esc(href(s.place))}" tabindex="-1" aria-hidden="true">${image(src,'','(max-width:700px) 210px, 320px')}</a>`:''}<div><span class="stop-number">${i+1}</span><h3>${esc(name(s.place,L))}</h3><p>${esc(s.text)}</p><a href="${esc(href(s.place))}">${L.place}</a></div></article>${next?`<p class="stop-next">${L.next(far(meters(s.place,next.place)))}</p>`:''}</li>`;}).join('');
 return shell({L,id:route.id,title:route.title,description:route.lead+' '+route.stops.length+' '+L.summary,image:route.stops.map(s=>photo(s.place)).find(Boolean),head:'<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">',
  schema:{'@context':'https://schema.org','@type':'TouristTrip',name:route.title,description:route.lead,url:BASE+L.base+'/'+route.id,inLanguage:L.locale,itinerary:{'@type':'ItemList',itemListElement:route.stops.map((s,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'TouristAttraction',name:name(s.place,L),url:BASE+href(s.place),geo:{'@type':'GeoCoordinates',latitude:point(s.place)[0],longitude:point(s.place)[1]}}}))}},
  body:`<nav class="route-crumbs" aria-label="${L.crumbs}"><a href="${L.base}">${L.all}</a></nav><div class="routes-heading"><p class="eyebrow">${esc(route.who)}</p><h1>${esc(route.title)}</h1><p>${esc(route.lead)}</p>${facts(route,L)}${go}</div><div id="routeMap" class="route-map" role="region" aria-label="${L.map}" hidden></div><div class="route-layout"><section aria-labelledby="stops"><h2 id="stops">${L.list}</h2><ol class="route-stops">${stops}</ol></section><aside><section class="route-tips" aria-labelledby="tips"><h2 id="tips">${L.tips}</h2><ul>${route.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>${route.food.length?`<section class="route-food" aria-labelledby="food"><h2 id="food">${L.food}</h2>${route.food.map(x=>`<a href="${esc(href(x.place))}"><b>${esc(x.place.title)}</b><span>${L.far(far(x.far))}</span></a>`).join('')}</section>`:''}</aside></div><section class="route-more"><h2>${L.more}</h2>${list.filter(r=>r!==route).map(r=>`<a href="${L.base}/${r.id}"><b>${esc(r.title)}</b><span>${esc(r.time)} →</span></a>`).join('')}</section><script type="application/json" id="routePoints">${JSON.stringify(pins).replace(/</g,'\\u003c')}</script><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" defer></script><script src="/js/tourist-route-map.js?v=2" defer></script>`});
}
module.exports={languageScript,ROUTES,ENGLISH,LABELS,available,mapsURL,meters,distance,index,detail};
