/* Lugares turísticos redactados: llenan el formulario como borrador. Nada se guarda ni publica sin revisión. */
(function(root){
 'use strict';
 const PHOTO='https://www.visitaloja.com/assets/photos/';
 const CREDIT={es:'\n\nFotografía: Geovanny Muñoz.',en:'\n\nPhotography: Geovanny Muñoz.'};
 const places=[
  {id:'puerta',title:'Puerta de la Ciudad',titleEn:'City Gate (Puerta de la Ciudad)',icon:'fa-landmark',lat:-3.9897,lng:-79.2042,
   address:'Av. Gran Colombia, entrada norte al centro de Loja',hours:'Museo: Lun-Vie 08:00-21:00 · Sáb, Dom y feriados 09:00-21:00',
   dish:'Museo, mirador y torre del reloj · Entrada gratuita',dishEn:'Museum, viewpoint and clock tower · Free entry',
   desc:'La Puerta de la Ciudad es una de las imágenes más reconocidas de Loja. Este edificio con aire de castillo se levantó en 1998 sobre el puente Simón Bolívar, en el río Malacatos, y su diseño se inspira en el escudo de la ciudad.\n\nEn su interior hay salas de exposición, tienda de artesanías y cafetería. Desde su mirador puedes contemplar el centro de Loja. Es un buen punto para empezar a recorrerlo a pie.',
   descEn:'The Puerta de la Ciudad is one of the best-known images of Loja. This castle-like building was built in 1998 over the Simón Bolívar bridge, on the Malacatos river, and its design is inspired by the city’s coat of arms.\n\nInside you will find exhibition rooms, a craft shop and a café. Its viewpoint overlooks the city center. It is a good place to start exploring on foot.',
   photos:['loja-puerta.webp'],check:['Que el museo siga atendiendo en ese horario','Que la cafetería y la tienda sigan abiertas']},
  {id:'jipiro',title:'Parque Recreacional Jipiro',titleEn:'Jipiro Recreational Park',icon:'fa-tree',lat:-3.97197,lng:-79.2036,
   address:'Av. Salvador Bustamante Celi, norte de Loja',hours:'',credit:true,
   dish:'Laguna, réplicas del mundo y juegos · Áreas públicas gratuitas',dishEn:'Lagoon, world replicas and playgrounds · Free public areas',
   desc:'Jipiro es el gran parque del norte de Loja y un clásico para ir en familia. Alrededor de su laguna encontrarás una pagoda oriental, una réplica de la Catedral de San Basilio con toboganes y otras construcciones inspiradas en culturas del mundo.\n\nHay senderos, canchas y espacios verdes para pasar la tarde. El ingreso a las áreas públicas es libre; los botes y otras actividades pueden tener costo. Confirma sus horarios antes de ir.',
   descEn:'Jipiro is the great park of northern Loja and a family classic. Around its lagoon you will find an oriental pagoda, a replica of Saint Basil’s Cathedral with slides, and other buildings inspired by cultures of the world.\n\nThere are paths, sports courts and green areas for a relaxed afternoon. Public areas are free; boats and other activities may have a cost. Check their hours before you go.',
   photos:['jipiro-pagoda-laguna.webp','jipiro-laguna.webp'],check:['El horario del parque (hay varios publicados y no coinciden)','La dirección']},
  {id:'san-sebastian',title:'Plaza de San Sebastián',titleEn:'San Sebastián Square',icon:'fa-landmark',lat:-4.00154,lng:-79.2013,
   address:'Bolívar, Bernardo Valdivieso, Mercadillo y Lourdes, centro de Loja',hours:'Espacio público',credit:true,
   dish:'Torre del reloj, historia y vida lojana',dishEn:'Clock tower, history and local life',
   desc:'También llamada Plaza de la Independencia, aquí el pueblo lojano proclamó su independencia el 18 de noviembre de 1820. La recuerda la torre del reloj, de 32 metros de altura.\n\nJunto a la plaza está la iglesia de San Sebastián, dedicada al patrono de la ciudad. Es un lugar para sentarse, conversar y seguir a pie hacia la calle Lourdes.',
   descEn:'Also called Independence Square, this is where the people of Loja proclaimed their independence on November 18, 1820. The 32-meter clock tower commemorates it.\n\nNext to the square stands the church of San Sebastián, dedicated to the city’s patron saint. It is a place to sit, chat and continue on foot to Lourdes Street.',
   photos:['centro-loja-torre-reloj.webp'],check:[]},
  {id:'lourdes',title:'Calle Lourdes',titleEn:'Lourdes Street',icon:'fa-palette',lat:-4.0022,lng:-79.2022,
   address:'Calle Lourdes, entre Bolívar y Sucre, centro de Loja',hours:'Espacio público',
   dish:'Casas tradicionales de colores y artesanías',dishEn:'Colorful traditional houses and crafts',
   desc:'La calle Lourdes conserva uno de los conjuntos patrimoniales más queridos de Loja: casas tradicionales restauradas, fachadas de colores y piso empedrado.\n\nEl tramo entre Bolívar y Sucre se recorre con calma, mirando sus balcones y las artesanías de sus locales. Está a un paso de la Plaza de San Sebastián, así que puedes visitar las dos en el mismo paseo.',
   descEn:'Lourdes Street preserves one of Loja’s best-loved heritage areas: restored traditional houses, colorful façades and cobblestones.\n\nTake your time on the stretch between Bolívar and Sucre, with its balconies and craft shops. It is right by San Sebastián Square, so you can visit both on the same walk.',
   photos:[],check:['Que el punto del mapa caiga sobre la calle: es aproximado']},
  {id:'catedral',title:'Catedral de Loja',titleEn:'Loja Cathedral',icon:'fa-church',lat:-3.99656,lng:-79.20106,
   address:'Bernardo Valdivieso, entre José Antonio Eguiguren y 10 de Agosto, centro de Loja',hours:'',
   dish:'Fe, historia y Virgen de El Cisne',dishEn:'Faith, history and the Virgin of El Cisne',
   desc:'En el corazón del centro histórico, la Catedral ocupa el sitio donde, según la tradición, ya existía una iglesia hacia la fundación de la ciudad, en 1548. Es catedral desde 1862, cuando se creó la Diócesis de Loja.\n\nCada 20 de agosto recibe a la Virgen de El Cisne, que llega en romería y permanece aquí hasta el 1 de noviembre. Consulta los horarios de misa y visita, y respeta las celebraciones.',
   descEn:'In the heart of the historic center, the Cathedral stands where, by tradition, there was already a church around the founding of the city in 1548. It has been a cathedral since 1862, when the Diocese of Loja was created.\n\nEvery August 20 it welcomes the Virgin of El Cisne, who arrives in pilgrimage and stays here until November 1. Check mass and visiting times, and please respect the services.',
   photos:[],check:['El horario de visita','Que las fechas de la Virgen de El Cisne sigan igual']},
  {id:'botanico',title:'Jardín Botánico Reinaldo Espinosa',titleEn:'Reinaldo Espinosa Botanical Garden',icon:'fa-tree',lat:-4.03713,lng:-79.19895,
   address:'Vía a Vilcabamba, a unos 5 km del centro de Loja',hours:'',
   dish:'Más de mil especies de plantas y orquídeas',dishEn:'More than a thousand species of plants and orchids',
   desc:'El Jardín Botánico Reinaldo Espinosa pertenece a la Universidad Nacional de Loja. Lo fundó en 1949 el botánico que le da nombre y hoy reúne más de mil especies de plantas en unas siete hectáreas, con orquideario incluido.\n\nEs una visita tranquila para caminar, aprender y fotografiar la naturaleza del sur del Ecuador. Confirma el horario y el valor de la entrada antes de ir.',
   descEn:'The Reinaldo Espinosa Botanical Garden belongs to the National University of Loja. It was founded in 1949 by the botanist it is named after, and today it holds more than a thousand plant species on about seven hectares, including an orchid house.\n\nIt is a peaceful visit to walk, learn and photograph the nature of southern Ecuador. Check opening hours and the entrance fee before you go.',
   photos:[],check:['El horario y el precio','Que el punto del mapa caiga en la entrada: hay dos ubicaciones publicadas']}
 ];
 const normal=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function values(place){
  const credit=place.credit?CREDIT:{es:'',en:''};
  return{placeTitle:place.title,placeTitleEn:place.titleEn,placeCategory:'turismo',placeTag:'Atractivo turístico',placePublicationStatus:'draft',placeDesc:place.desc+credit.es,placeDescEn:place.descEn+credit.en,placeDish:place.dish,placeDishEn:place.dishEn,placeHours:place.hours,placeAddress:place.address,placeLat:String(place.lat),placeLng:String(place.lng),placeGallery:place.photos.map(name=>PHOTO+name).join('\n')};
 }
 const saved=(place,records)=>(records||[]).find(item=>normal(item.title)===normal(place.title));
 const mapUrl=place=>`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
 const api={places,values,saved,mapUrl};
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof document==='undefined')return;
 const el=id=>document.getElementById(id);
 let host,records=[];
 function use(id){
  const place=places.find(item=>item.id===id);if(!place||saved(place,records))return;
  if(typeof adminUnsavedChanges!=='undefined'&&adminUnsavedChanges&&!confirm('Tienes cambios sin guardar. ¿Quieres descartarlos y abrir este lugar?'))return;
  resetPlaceForm();
  for(const [field,value] of Object.entries(values(place)))if(el(field))el(field).value=value;
  root.VisitaLojaVisitValidationAdminIntegration?.setCanton('loja');
  togglePlacePinRequirement();
  root.VisitaLojaPlaceWorkspace?.loadIcon(place.icon,'icon');
  root.VisitaLojaPlaceGallery?.refresh();
  el('placeFormTitle').textContent='Lugar listo: '+place.title;
  const pending=[...place.check,...(place.photos.length?[]:['Agregar al menos una foto en «Fotos y audioguías»'])];
  el('placeFormMessage').textContent='Ya está lleno y empieza como borrador. '+(pending.length?'Revisa: '+pending.join('; ')+'. ':'')+'Para que se vea en la web, cambia el estado a «Publicado» y pulsa «Guardar parada».';
  el('placeFormMessage').className='text-sm text-cyan-100';
  setAdminUnsavedChanges(true);
 }
 function render(list){
  if(Array.isArray(list))records=list;
  if(!host||!document.contains(host)){const browser=document.querySelector('.admin-places-browser');if(!browser)return;host=document.createElement('section');host.id='preparedPlaces';host.setAttribute('aria-labelledby','preparedPlacesTitle');host.className='rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-4 mb-5';host.addEventListener('click',event=>{const button=event.target.closest('[data-prepared-place]');if(button)use(button.dataset.preparedPlace);});browser.prepend(host);}
  const left=places.filter(place=>!saved(place,records));host.hidden=!left.length;
  host.innerHTML=left.length?`<h3 id="preparedPlacesTitle" class="font-black text-lg">Lugares turísticos listos para revisar</h3><p class="text-sm text-gray-300 mt-1 mb-3">Textos en español e inglés ya escritos. Ábrelos, revísalos y guárdalos. Desaparecen de aquí al guardarlos.</p><div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">${left.map(place=>`<article class="rounded-xl border border-white/15 p-3 flex flex-col gap-2"><b>${place.title}</b><span class="text-xs text-gray-300">${place.photos.length?'Con foto':'Falta tu foto'} · <a class="underline" href="${mapUrl(place)}" target="_blank" rel="noopener noreferrer">Ver punto en el mapa</a></span><button type="button" data-prepared-place="${place.id}" class="bg-emerald-400 text-black font-black rounded-xl px-4 py-2.5 text-sm mt-auto">Revisar y guardar</button></article>`).join('')}</div>`:'';
 }
 root.VisitaLojaPreparedPlaces={...api,render,use};
 // El directorio se monta en DOMContentLoaded; la lista llega después desde renderAdminPlaces().
})(typeof window==='object'?window:globalThis);
