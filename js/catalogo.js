(()=>{
'use strict';
const css=`
:host{display:block;background:#f3f6fb;color:#102847;font:15px/1.5 system-ui,sans-serif;scroll-margin-top:84px;text-align:left;color-scheme:light}
*{box-sizing:border-box}section{max-width:1140px;margin:auto;padding:42px 22px}
h2,h3,p{margin:0}h2{font-size:clamp(28px,4vw,42px);letter-spacing:-.045em;line-height:1.12;margin:7px 0 12px}
h3{font-size:22px;letter-spacing:-.03em}p{color:#405775}small{font-size:13px;color:#485d76}
.kicker{font-weight:850;font-size:12px;letter-spacing:.12em;color:#195887;text-transform:uppercase}
.tools,.actions{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin:22px 0 16px}
button,a,input,select{font:inherit;border:1px solid #bccbde;border-radius:11px;background:white;color:#102847;min-height:44px;padding:10px 14px}
button,a{font-size:14px;font-weight:750;cursor:pointer;text-decoration:none}
input{flex:1 1 280px;min-width:0;width:100%}select{max-width:100%;min-width:0}
:focus-visible{outline:3px solid #ed8c26;outline-offset:2px}
button:hover,a:hover{border-color:#1b5c98}
.stack{display:grid;gap:10px;margin-top:12px}
article{background:white;border:1px solid #cfdaea;border-radius:17px;min-width:0;overflow-wrap:anywhere}
article.open{border-color:#6396c9;box-shadow:0 8px 22px #1336570b}
.row{width:100%;display:grid;align-items:center;text-align:left;grid-template-columns:auto 1.3fr 1fr minmax(122px,.6fr) auto;gap:16px;padding:15px;border:0;border-radius:17px}
.row:hover,.open .row{background:#e8f1fc}
.row b{font-size:16px;display:block;line-height:1.3}.row small{font-weight:500;display:block;margin-top:3px}
.symbol{width:42px;height:42px;display:grid;place-items:center;border-radius:13px;background:#d9eaff;color:#144f91}
.symbol svg{width:24px;height:24px}
.ad .symbol{background:#ffe3ba;color:#7c4308}
.amount{font-size:18px;text-align:right;color:#0e477e}
.fold{font-size:21px;width:22px;text-align:center}
.detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);padding:22px;gap:26px;align-items:center}
.preview{border-radius:15px;overflow:hidden;min-width:0;background:#0b2444;color:#fff;padding:23px;position:relative}
.preview small{color:#ffcf8b;font-weight:800;letter-spacing:.09em;font-size:11px}
.preview h3{margin:7px 0}.preview p{color:#e3eeff}.preview img{display:block;width:calc(100% + 46px);height:155px;object-fit:cover;margin:-23px -23px 17px}
.preview img.trophy{object-fit:contain;background:#16131d;height:185px}
.preview .line{display:flex;justify-content:space-between;gap:14px;border-top:1px solid #55708e;padding-top:8px;margin-top:8px}
.preview .stamps{display:flex;gap:6px;margin:15px 0}.stamps span{border:1px dashed #ffcf8b;color:#ffcf8b;border-radius:50%;width:34px;height:34px;display:grid;place-items:center}
.stats{display:flex;gap:5px;align-items:end;height:70px;margin:15px 0}.stats i{flex:1;background:#ffbd68;border-radius:5px 5px 0 0}
.detail ul{padding-left:20px;margin:12px 0}.detail li{margin-bottom:5px}.actions{margin:15px 0 0}
.primary{background:#104577;color:white;border-color:#104577}
.note{margin-top:15px}.note a{display:inline-block;margin-top:10px}
@media(max-width:720px){section{padding:28px 14px}.row{grid-template-columns:auto 1fr auto;gap:6px 10px;padding:13px}.symbol{width:34px;height:34px;grid-row:1/3}.row b{font-size:15px}.row .where{grid-column:2}.where small,.amount small{display:inline}.amount small{margin-left:4px}.amount{grid-column:2;text-align:left;font-size:16px}.fold{grid-row:1/3;grid-column:3}.detail{grid-template-columns:1fr;padding:14px;gap:16px}.tools{gap:7px}.tools select{flex:auto;width:40%}.actions>*{flex:1 1 140px;text-align:center}.preview h3{font-size:19px}}
`;
const glyphs={
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM15 14v3h6v4m-7-1h2m4-6h1',
 card:'M2 5h20v14H2zM2 9h20M6 15h4m5 0h3',
 photo:'M2 4h20v16H2zM3 18l6-7 4 5 3-3 5 5M17 8h.1',
 video:'M2 5h14v14H2zM16 10l6-4v12l-6-4',
 chart:'M3 3v18h18M8 17v-6m5 6V5m5 12V8',
 ad:'M3 9v6h6l11 5V4L9 9H3M9 9v6M5 15l2 6h4l-2-6'
};
const offers=[
 ['ficha','Ficha y ubicación en el mapa','Presencia','pin',/ficha en|ubicación en el mapa/i,'Muestra tu negocio, horarios y ubicación para que el visitante pueda llegar.'],
 ['fidelidad','Tarjeta de fidelidad','Fidelización','card',/fidelidad/i,'Tus clientes acumulan sellos con sus visitas y pueden recibir un premio según tus condiciones.'],
 ['pasaporte','QR del Pasaporte de Paradas','Fidelización','pin',/QR para el Pasaporte/i,'Registra la visita en el pasaporte del usuario. Sirve para acumular sellos.'],
 ['menu','Menú digital con QR','Contenido','menu',/QR con carta|menú.*QR/i,'Permite consultar la carta completa en imagen al escanear el código de la mesa.'],
 ['logo','Logo en el mapa','Presencia','pin',/logo del negocio en el mapa/i,'Identifica tu ubicación con la marca del negocio. No implica prioridad pagada.'],
 ['productos','Productos destacados','Contenido','photo',/productos destacados/i,'Presenta productos con foto, descripción y precio en tu ficha.'],
 ['galeria','Galería de fotos','Contenido','photo',/fotografías en la galería/i,'Presenta tus instalaciones, platos o servicios desde la ficha.'],
 ['video','Video proporcionado por el negocio','Contenido','video',/vídeo proporcionado|video proporcionado/i,'Envía un video para revisión antes de integrarlo en tu ficha.'],
 ['produccion','Producción audiovisual','Contenido','video',/producción audiovisual|jornada mensual/i,'Coordina la producción con VisitaLoja. Las entregas se acuerdan antes de grabar.'],
 ['promocion','Promoción y pieza gráfica','Visibilidad','ad',/promoción destacada/i,'Difunde una oferta de tu negocio. Las condiciones y fechas se acuerdan contigo.'],
 ['rutas','Recomendaciones y rutas','Visibilidad','pin',/prioridad en recomendaciones/i,'Da más visibilidad al negocio en las recomendaciones y recorridos de la guía.'],
 ['campanas','Presencia en campañas estacionales','Visibilidad','ad',/presencia especial en portada|campaña estacional/i,'Coordina la participación en campañas de VisitaLoja. Confirma el alcance antes de contratar otro espacio en portada.'],
 ['estadisticas','Estadísticas de la ficha','Resultados','chart',/^estadísticas:/i,'Revisa el rendimiento de tu ficha y el historial que corresponde a tu plan.']
];
const money=v=>Number.isFinite(v)&&v>=0?'$'+v.toFixed(2).replace(/\.00$/,''):'Consultar';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const make=(tag,value='',cls='')=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e};
const visuals={
 portada:['Banner de portada','Inicio · Entre las recomendaciones y «Publica tu negocio».',
  '<div class="context">¿Qué hacer hoy en Loja?</div><div class="banner"><div><em>DINAMO · Marca destacada</em><h4>Trofeos personalizados</h4>Hechos en Loja para tu evento.<br><span>Cotizar por WhatsApp →</span></div><img src="/images/dinamo-jipiro-expo.svg" alt="Trofeos de DINAMO"></div><div class="context">Publica tu negocio</div>',
  'Tu anuncio comparte este espacio con otras marcas en rotación.'],
 bienvenida:['Anuncio flotante al entrar','Al entrar al sitio · Ventana sobre la página de inicio.',
  '<div class="veil"><div class="pop"><header>VisitaLoja.com <b>×</b></header><img src="/images/dinamo-jipiro-expo.svg" alt="Trofeos personalizados de DINAMO"><div><em>Anuncio especial</em><h4>Trofeos personalizados</h4>Diseñados en Loja por DINAMO.<br><span>Consultar disponibilidad</span><footer>Continuar navegando</footer></div></div></div>',
  'El visitante puede consultar tu oferta o cerrar la ventana para seguir navegando.'],
 premio:['Patrocinio de premios','Propuesta visual · Al completar las misiones de Chabaquito.',
  '<div class="award"><em>Misiones completadas</em><div class="steps">✓　✓　✓　✓　✓</div><div class="reward"><em>Patrocina tu negocio</em><h4>Un café de cortesía</h4>Presenta tu código en el local para disfrutar el premio.<br><span>Registrar y generar mi código</span><footer>Conocer al patrocinador ↗</footer></div></div>',
  'Ejemplo ilustrativo sujeto a confirmación. Tu negocio aporta el premio y acuerda las condiciones.']
};
class PlacementSample extends HTMLElement{
 static get observedAttributes(){return ['space']}
 connectedCallback(){this.render()}
 attributeChangedCallback(){if(this.isConnected)this.render()}
 render(){
  const root=this.shadowRoot||this.attachShadow({mode:'open'});
  const [title,place,markup,caption]=visuals[this.getAttribute('space')]||visuals.portada;
  root.innerHTML=`<style>
  :host{display:block;min-width:0;color:#102847;text-align:left;font:15px/1.45 system-ui,sans-serif}
  *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
  .top,header{display:flex;align-items:center;justify-content:space-between;gap:8px}
  button{background:#fff;color:#103f73;border:1px solid #9cb5ca;font:bold 13px system-ui;padding:9px 12px;border-radius:12px;min-height:44px;cursor:pointer;flex:none}
  button:hover{background:#ecf5ff}button:focus-visible{outline:3px solid #bd5600}
  p{font-size:14px;color:#374e68;margin:7px 0 12px}
  .stage{container-type:inline-size;border:1px solid #c4d5e6;border-radius:16px;overflow:hidden;background:#eaf1f9;font-size:13px}
  .context{background:white;color:#20456d;margin:12px;border-radius:9px;padding:10px 14px;font-weight:800}
  h4{font-size:clamp(18px,5cqw,27px);line-height:1.11;margin:6px 0 9px;letter-spacing:-.035em}
  em{font:800 10px system-ui;text-transform:uppercase;letter-spacing:.09em;color:#17568c}
  .banner,.award{background:#0a1d37;color:white}
  .banner{display:grid;grid-template-columns:1fr 45%;align-items:center;margin:12px;border-radius:12px;overflow:hidden}
  .banner>div,.award{padding:18px}.banner em,.award>em{color:#ffca79}
  img{width:100%;display:block;object-fit:contain}
  .banner img,.pop img{background:#17141e;max-height:210px}
  span{display:inline-block;margin-top:12px;border-radius:9px;font-weight:800;background:#ffbf70;color:#09213e;padding:9px 12px;font-size:12px}
  .veil{padding:18px;background:linear-gradient(#041831ad,#041831c9),url('/assets/photos/responsive/atardecer-loja-640.webp') center/cover}
  .pop{max-width:315px;background:white;border-radius:16px;overflow:hidden;margin:auto;box-shadow:0 10px 26px #00153470}
  header{padding:9px 15px;font-weight:800}header b{font-size:20px}
  .pop img{height:clamp(125px,35cqw,200px)}.pop>div,.reward{padding:15px}.pop span,.reward span{background:#104680;color:white}
  footer{color:#254f76;margin-top:10px;font-weight:700}
  .steps{font-weight:900;color:#ffcc77;padding:12px 0}.reward{background:white;color:#102847;border-radius:13px}
  dialog{margin:auto;border:none;padding:20px;background:white;color:#102847;border-radius:20px;width:min(720px,95vw);max-width:95vw;max-height:92dvh;overflow:auto}
  dialog::backdrop{background:#031326bf}
  dialog.floating{width:min(390px,94vw);padding:0;border-radius:18px;box-shadow:0 18px 70px #06182770}
  dialog.floating .pop{max-width:none}dialog.floating .pop img{height:clamp(120px,30dvh,235px)}
  .play{display:block;width:100%;background:#104680;color:white;border:0;margin:5px 0 12px}
  .play:hover{background:#082e58}.floating header{background:#eef5fc}.floating header button{border:0;border-radius:50%;width:44px;font-size:20px}
  .floating footer button{width:100%;border-color:#aec5dc}
  
  @container(max-width:470px){.banner{grid-template-columns:1fr}.banner img{grid-row:1;height:150px}.banner>div{padding:14px}.award,.veil{padding:12px}}
  </style><div class="top"><strong>Así se vería tu anuncio</strong><button type="button" aria-haspopup="dialog">Ampliar ↗</button></div>
  <p>${place}</p><div class="stage">${markup}</div><p>${caption}</p>
  <dialog aria-label="${title}"><div class="top"><strong>${title}</strong><button type="button">Cerrar ×</button></div><p>${place}</p><div class="stage"></div><p>${caption}</p></dialog>`;
  const dialog=root.querySelector('dialog');
  if(this.getAttribute('space')==='bienvenida'){
   const trigger=root.querySelector('button');
   trigger.className='play';trigger.textContent='▶  Probar anuncio flotante';
   root.querySelector('.stage').before(trigger);
   dialog.className='floating';
   dialog.innerHTML=root.querySelector('.pop').outerHTML;
   dialog.querySelector('header').innerHTML='VisitaLoja.com · Muestra <button type="button" aria-label="Cerrar muestra">×</button>';
   dialog.querySelector('footer').innerHTML='<button type="button">Continuar navegando</button>';
   dialog.querySelector('em').textContent='Ejemplo de anuncio de bienvenida';
   dialog.querySelector('span').textContent='Consultar disponibilidad · Ejemplo';
   dialog.querySelectorAll('button').forEach(b=>b.onclick=()=>dialog.close());
   dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
   trigger.onclick=()=>{dialog.showModal();dialog.scrollTop=0};
  }else{
  root.querySelector('button').onclick=()=>{dialog.querySelector('.stage').innerHTML=markup;dialog.showModal()};
  dialog.querySelector('button').onclick=()=>dialog.close();
  }
  if(!this.handled){this.handled=true;root.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.style.display='none'},true)}
 }
}
customElements.define('vl-placement',PlacementSample);
const sample=(key,title)=>{
 if(visuals[key]){const v=document.createElement('vl-placement');v.setAttribute('space',key);return v}
 const box=make('div','','preview');
 const img=(url,cls='')=>{const e=make('img','',cls);e.alt='';e.loading='lazy';e.src=url;box.append(e)};
 if(['galeria','productos','menu','promocion'].includes(key))img('/assets/photos/repe-lojano.webp');
 else if(['ficha','logo','produccion','video','rutas','campanas'].includes(key))img('/assets/photos/responsive/centro-loja-torre-reloj-640.webp');
 box.append(make('small','MUESTRA ILUSTRATIVA'));
 const line=(left,right)=>{const r=make('div','','line');r.append(make('span',left),make('b',right));box.append(r)};
 if(key==='fidelidad'||key==='pasaporte'){
  box.append(make('h3',key==='fidelidad'?'Café del Centro':'Mi pasaporte'));
  const row=make('div','','stamps');for(let i=0;i<5;i++)row.append(make('span',i<3?'✓':String(i+1)));
  box.append(row,make('p',key==='fidelidad'?'Ejemplo de premio al quinto sello: un café.':'3 de 5 paradas visitadas'));
 }else if(key==='menu'||key==='productos'){box.append(make('h3',key==='menu'?'Nuestra carta':'Especialidades'));line('Repe lojano','$3,50');line('Café filtrado','$1,50')}
 else if(key==='estadisticas'){box.append(make('h3','Actividad de la ficha'));const chart=make('div','','stats');for(const v of [20,38,30,60,50,70,85]){const bar=make('i');bar.style.height=v+'%';chart.append(bar)}box.append(chart);line('Visitas','120');line('Clics en WhatsApp','14')}
 else if(key==='promocion'){box.append(make('h3','Almuerzos de temporada'),make('p','De lunes a viernes · 12:00 a 15:00'))}
 else {box.append(make('h3',({video:'▶  Conoce nuestra cafetería',produccion:'▶  Del grano a la taza',rutas:'Ruta del café · Centro histórico',campanas:'Sabores de temporada',galeria:'Cocina tradicional lojana'})[key]||'Café del Centro'),make('p','Loja, Ecuador'))}
 return box;
};
class Catalog extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  this.admin=this.hasAttribute('internal');
  const root=this.attachShadow({mode:'open'});
  root.innerHTML='<style>'+css+'</style><section><div class="kicker">Visita Loja · Para negocios</div><h2>Servicios, precios y muestras</h2><p>Abre cada espacio para ver una muestra y su precio. Los beneficios incluidos en un plan se indican por separado.</p><div class="tools"><input type="search" placeholder="Buscar menú, video, plan…" aria-label="Buscar servicio o plan"><select aria-label="Filtrar servicios"><option value="">Todos los servicios</option></select><select aria-label="Periodo de los planes"><option value="monthly">Mensual</option><option value="annual">Anual</option></select></div><small role="status"></small><div class="stack"></div><div class="note"></div></section>';
  this.search=root.querySelector('input');[this.category,this.billing]=root.querySelectorAll('select');
  for(const c of ['Espacios publicitarios','Presencia','Contenido','Fidelización','Visibilidad','Resultados',...(this.admin?['QR internos','En estudio']:[])])this.category.add(new Option(c,c));
  this.stack=root.querySelector('.stack');this.status=root.querySelector('[role=status]');
  this.search.oninput=this.category.onchange=()=>{this.opened='';this.render()};
  this.billing.onchange=()=>{if(!this.admin)window.setBilling(this.billing.value);this.render()};
  this.readHash=()=>{if(this.admin||!location.hash.startsWith('#catalogo'))return;
   this.opened=location.hash.slice(10);this.more=!!this.opened;this.search.value='';this.category.value=this.opened==='publicidad'?'Espacios publicitarios':'';this.render();
   requestAnimationFrame(()=>{this.scrollIntoView({block:'start'});const item=this.stack.querySelector('.open');if(item&&item.getBoundingClientRect().top>innerHeight*0.55)item.scrollIntoView({block:'center'})});
  };
  if(!this.admin)window.addEventListener('hashchange',this.readHash);
 }
 async update(db,plans){
  this.plans=plans;
  const ticket=this.ticket=(this.ticket||0)+1;
  this.render();
  if(this.admin){
   this.qr=null;
   try{this.qr=(await db.collection('qrSubscriptionPlans').get()).docs.map(d=>d.data())}catch{this.qr=false}
  }
  try{const doc=await db.collection('settings').doc('homeAdRate').get();if(this.ticket!==ticket)return;this.rate=doc.exists?doc.data().cents/100:25}catch{if(this.ticket!==ticket)return;this.rate=null}
  try{
   const d=await db.collection('settings').doc('adSlotRates').get();
   if(this.ticket!==ticket)return;
   this.prices=d.data()||{};
  }catch{if(this.ticket!==ticket)return;this.prices={}}
  this.render();
 }
 render(){
  if(!this.plans)return;
  const period=this.billing.value,annual=period==='annual',suffix=annual?' al año':' al mes';
  const list=[];
  for(const [key,title,group,icon,re,desc] of offers){
   const plans=this.plans.filter(p=>p.benefits?.some(t=>re.test(t))).sort((a,b)=>a[period]-b[period]);
   if(!plans.length)continue;
   list.push({key,title,group,icon,desc,plans,lines:plans.map(p=>p.name+' · '+money(p[period])+suffix+' · '+p.benefits.find(t=>re.test(t))),cost:plans[0][period]===0?'Gratis':money(plans[0][period]),unit:plans[0][period]===0?'':suffix,where:'Desde '+plans[0].name});
  }
  const spaces=[
   ['bienvenida','Anuncio flotante al entrar',this.estimates?.bienvenida,'Anuncio de bienvenida en una ventana emergente sobre la página de inicio. El visitante puede cerrarla y seguir navegando.',['Imagen, título y mensaje breve','Botón opcional de WhatsApp','Fechas sujetas a programación y disponibilidad']],
   ['premio','Patrocinio de premios',this.estimates?.premio,'Tu negocio aporta un premio para una misión de Chabaquito.',['Nombre del patrocinador y enlace de contacto','Se acuerdan las condiciones, los cupos y la vigencia','El negocio cubre el costo de los premios']]
  ].map(([key,title,estimate,desc,lines])=>({key,title,estimate,quote:true,desc,lines,icon:'ad',group:'Espacios publicitarios',where:'Previa consulta',cost:'A cotizar',unit:''}));
  for(const item of spaces){
   const cents=this.prices?.[item.key];
   if(Number.isSafeInteger(cents)&&cents>0){
    item.cost=money(cents/100);item.unit=item.key==='premio'?' por campaña':' al mes';
    item.estimate=null;item.where='Sujeto a disponibilidad';
   }
  }
  list.unshift(...spaces.slice(1));
  list.unshift({key:'portada',title:'Anuncio en portada',group:'Espacios publicitarios',icon:'ad',where:'Contratación independiente',cost:money(this.rate),unit:Number.isFinite(this.rate)?' al mes':'',desc:'Promociona tu negocio en el inicio de VisitaLoja. El espacio se comparte con otras marcas.',lines:['Imagen, texto y enlace de contacto','Informe de vistas y clics en PDF','Si tienes Premium, confirma primero qué presencia en portada ya incluye tu plan.']});
  list.unshift(spaces[0]);
  const promoted=i=>['logo','productos','promocion','rutas','campanas'].includes(i.key);
  list.sort((a,b)=>(a.group==='Espacios publicitarios'?0:promoted(a)?1:2)-(b.group==='Espacios publicitarios'?0:promoted(b)?1:2));
  if(this.admin){
   for(const q of this.qr||[])list.push({key:'qr-'+list.length,title:q.name,group:'QR internos',icon:'menu',where:'Tarifa interna de QR',cost:money(q.priceUSD),unit:({monthly:' al mes',quarterly:' trimestral',yearly:' anual',one_time:' pago único'})[q.period]||'',desc:'Verifica el acuerdo antes de ofrecer extras del menú.',lines:['WhatsApp','Instagram','Logo'].map(k=>k+(q.benefits?.[k.toLowerCase()]?' incluido':' sin incluir'))});
   for(const title of ['Pin patrocinado en mapa','Posicionamiento preferencial en búsquedas','Cupones patrocinados'])list.push({key:'idea-'+list.length,title,group:'En estudio',icon:'pin',where:'Sin tarifa aprobada',cost:'No disponible',unit:'',desc:'Propuesta interna. No ofrecer como servicio contratado.',lines:[]});
  }
  const visible=list.filter(i=>(!this.category.value||this.category.value===i.group||(this.category.value==="Espacios publicitarios"&&promoted(i)))&&norm([i.title,i.group,i.where,i.desc,...i.lines].join(' ')).includes(norm(this.search.value.trim()))).sort((a,b)=>Number(norm(b.title).includes(norm(this.search.value.trim())))-Number(norm(a.title).includes(norm(this.search.value.trim()))));
  const limited=!this.admin&&!this.more&&!this.search.value&&!this.category.value&&visible.length>6;
  this.status.textContent=visible.length?'Mostrando '+(limited?6:visible.length)+' de '+list.length+' servicios · Los precios de los planes incluyen sus beneficios.':'No hay resultados. Prueba con otra palabra o categoría.';
  if(this.admin&&!this.qr)this.status.textContent+=this.qr===false?' No se pudieron consultar las tarifas QR.':' Consultando tarifas QR…';
  this.stack.replaceChildren();
  for(const item of limited?visible.slice(0,6):visible){
   const entry=make('article','',item.group==='Espacios publicitarios'?'ad':'');
   const row=make('button','','row');row.type='button';
   const icon=make('span','','symbol');icon.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[item.icon]+'"/></svg>';
   const title=make('span');title.append(make('b',item.title),make('small',item.group));
   const where=make('span',this.admin&&item.estimate?'Sugerencia interna · '+item.estimate:item.where,'where'),price=make('span',item.cost,'amount');price.append(make('small',item.unit));
   const fold=make('span','+','fold');row.append(icon,title,where,price,fold);entry.append(row);this.stack.append(entry);
   const toggle=open=>{
    row.setAttribute('aria-expanded',String(open));fold.textContent=open?'−':'+';
    entry.classList.toggle('open',open);
    entry.querySelector('.detail')?.remove();
    if(open)this.detail(entry,item,period);
   };
   row.onclick=()=>{
    const opening=!entry.classList.contains('open');
    const previous=this.stack.querySelector('.open');
    if(previous&&previous!==entry)previous.querySelector('button').click();
    this.opened=opening?item.key:'';
    toggle(opening);
    if(opening&&row.getBoundingClientRect().top<90)row.scrollIntoView({block:'center'});
   };
   toggle(this.opened===item.key);
  }
  const note=this.shadowRoot.querySelector('.note');note.replaceChildren();
  const link=make('a',this.admin?'Abrir catálogo público ↗':'Ver todos los planes y comparar →','primary');
  link.href=this.admin?'/planes.html#catalogo':'#planes';
  if(this.admin){link.target='_blank';link.rel='noopener'}
  if(limited){
   const more=make('button','Ver los '+list.length+' servicios');more.type='button';more.style.marginRight='10px';
   more.onclick=()=>{this.more=true;this.render();this.stack.children[6].querySelector('button').focus()};
   note.append(more);
  }
  note.append(link);
 }
 detail(entry,item,period){
  const box=make('div','','detail'),info=make('div');
  const internal=['QR internos','En estudio'].includes(item.group);
  if(!internal)box.append(sample(item.key,item.title));else box.style.gridTemplateColumns='1fr';
  info.append(make('p',item.desc));
  if(this.admin&&item.estimate)info.append(make('b','Propuesta interna · '+item.estimate+' · Sin aprobar'));
  const ul=make('ul');for(const t of item.lines)ul.append(make('li',t));info.append(ul);
  if(!internal){
   const actions=make('div','','actions');
   const ad=item.group==='Espacios publicitarios';
   const href=ad?'/publicidad.html?espacio='+item.key+'#request':'/sumar-negocio.html?plan='+encodeURIComponent(item.plans[0].id)+'&billing='+period;
   const cta=make('a',item.quote?(item.unit?'Consultar disponibilidad':'Pedir cotización'):ad?'Solicitar publicidad':'Solicitar '+item.plans[0].name,'primary');
   cta.href=href;if(this.admin){cta.target='_blank';cta.rel='noopener'}
   const copy=make('button','Copiar para compartir');copy.type='button';
   copy.onclick=async()=>{
    const url=location.origin+'/planes.html'+(period==='annual'&&!ad?'?periodo=anual':'')+'#catalogo-'+item.key;
    const text=[item.title+' · VisitaLoja',item.where+' · '+item.cost+item.unit,item.desc,url].join('\n');
    try{await navigator.clipboard.writeText(text);copy.textContent='Copiado ✓'}
    catch{const field=make('textarea');field.value=text;field.style.width='100%';field.rows=5;field.readOnly=true;actions.append(field);field.select()}
   };
   actions.append(cta,copy);info.append(actions);
  }
  box.append(info);entry.append(box);
 }
}
customElements.define('vl-catalog',Catalog);
})();
