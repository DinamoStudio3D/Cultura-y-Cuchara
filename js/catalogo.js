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
  .banner{background:#0a1d37;color:white}
  .banner{display:grid;grid-template-columns:1fr 45%;align-items:center;margin:12px;border-radius:12px;overflow:hidden}
  .banner>div{padding:18px}.banner em{color:#ffca79}
  img{width:100%;display:block;object-fit:contain}
  .banner img,.pop img{background:#17141e;max-height:210px}
  span{display:inline-block;margin-top:12px;border-radius:9px;font-weight:800;background:#ffbf70;color:#09213e;padding:9px 12px;font-size:12px}
  .veil{padding:18px;background:linear-gradient(#041831ad,#041831c9),url('/assets/photos/responsive/atardecer-loja-640.webp') center/cover}
  .pop{max-width:315px;background:white;border-radius:16px;overflow:hidden;margin:auto;box-shadow:0 10px 26px #00153470}
  header{padding:9px 15px;font-weight:800}header b{font-size:20px}
  .pop img{height:clamp(125px,35cqw,200px)}.pop>div{padding:15px}.pop span{background:#104680;color:white}
  footer{color:#254f76;margin-top:10px;font-weight:700}
  dialog{margin:auto;border:none;padding:20px;background:white;color:#102847;border-radius:20px;width:min(720px,95vw);max-width:95vw;max-height:92dvh;overflow:auto}
  dialog::backdrop{background:#031326bf}
  dialog.floating{width:min(390px,94vw);padding:0;border-radius:18px;box-shadow:0 18px 70px #06182770}
  dialog.floating .pop{max-width:none}dialog.floating .pop img{height:clamp(120px,30dvh,235px)}
  .play{display:block;width:100%;background:#104680;color:white;border:0;margin:5px 0 12px}
  .play:hover{background:#082e58}.floating header{background:#eef5fc}.floating header button{border:0;border-radius:50%;width:44px;font-size:20px}
  .floating footer button{width:100%;border-color:#aec5dc}
  
  @container(max-width:470px){.banner{grid-template-columns:1fr}.banner img{grid-row:1;height:150px}.banner>div{padding:14px}.veil{padding:12px}}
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
// El documento se construye exclusivamente desde la oferta pública.
async function publicPDF(db){
 const get=async key=>(await db.collection('settings').doc(key).get({source:'server'})).data()||{};
 const [settings,ad,slots,main]=await Promise.all(['subscriptions','homeAdRate','adSlotRates','main'].map(get));
 if(main.showSubscriptions===false)throw Error();
 const plans=(Array.isArray(settings.plans)?settings.plans:['free','impulse','featured','premium'].map(id=>({id}))).map(p=>window.VisitaLojaPlanOffer.upgrade(p)).filter(p=>p.active!==false).sort((a,b)=>a.monthly-b.monthly);
 const objects=['','',...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>')],pages=[];
 const put=o=>objects.push(o);
 const stream=(data,props='')=>'<< '+props+' /Length '+data.length+' >>\nstream\n'+data+'\nendstream';
 const photo=src=>new Promise(done=>{
  const img=new Image();img.crossOrigin='anonymous';
  const timer=setTimeout(()=>{img.onload=null;done(0)},4500);
  img.onerror=()=>{clearTimeout(timer);done(0)};
  img.onload=()=>{clearTimeout(timer);try{
   const c=document.createElement('canvas');c.width=960;c.height=640;
   const ctx=c.getContext('2d'),k=Math.max(960/img.naturalWidth,640/img.naturalHeight);
   ctx.drawImage(img,(960-img.naturalWidth*k)/2,(640-img.naturalHeight*k)/2,img.naturalWidth*k,img.naturalHeight*k);
   done(put(stream(atob(c.toDataURL('image/jpeg',.9).split(',')[1]),'/Type /XObject /Subtype /Image /Width 960 /Height 640 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode')));
  }catch{done(0)}};
  img.src=src;
 });
 const pics=await Promise.all(['/assets/photos/responsive/atardecer-loja-640.webp','/assets/photos/repe-lojano.webp','/images/dinamo-jipiro-expo.svg'].map(photo));
 const navy='0.035 0.14 0.26',blue='0.06 0.30 0.52',ice='0.93 0.96 0.99',gold='1 .77 .43',white='1 1 1';
 const measure=document.createElement('canvas').getContext('2d');
 let s='';
 function rect(x,y,w,h,c){s+=c+' rg '+[x,842-y-h,w,h].join(' ')+' re f\n'}
 function line(x,y,size,str,c=navy,b=false,width=510){
  const val=String(str).replace(/[–—]/g,'-').replace(/[^ -ÿ]/g,' ');
  measure.font=(b?'bold ':'')+'100px Arial';
  const pt=Math.min(size,width*98/Math.max(1,measure.measureText(val).width));
  s+='BT '+c+' rg /'+(b?'B':'R')+' '+pt.toFixed(2)+' Tf '+x+' '+(842-y)+' Td <'+Array.from(val,t=>t.charCodeAt(0).toString(16).padStart(2,'0')).join('')+'> Tj ET\n';
 }
 function image(i,x,y,w){if(pics[i])s+='q '+w+' 0 0 '+w*2/3+' '+x+' '+(842-y-w*2/3)+' cm /I'+i+' Do Q\n'}
 const date=new Date().toLocaleDateString('es-EC',{timeZone:'America/Guayaquil'});
 function header(title,sub,i){
  rect(0,0,595,186,navy);image(i,351,17,225);
  line(32,44,13,'VISITA LOJA    /    NEGOCIOS',gold,true);
  line(32,97,27,title,white,true,306);line(32,128,13,sub,white,false,300);
  line(32,158,10,'LOJA, ECUADOR    ·    '+date,gold,true);
 }
 function finish(){
  rect(32,785,531,1,blue);line(32,810,11,'www.visitaloja.com/planes.html',blue,true);
  line(246,810,11,'contacto@visitaloja.com');line(493,810,10,'USD   /   0'+(pages.length+1),blue,true);
  const data=put(stream(s));
  const images=pics.map((v,i)=>v?'/I'+i+' '+v+' 0 R':'').join(' ');
  pages.push(put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 3 0 R /B 4 0 R >> /XObject << '+images+' >> >> /Contents '+data+' 0 R >>'));s='';
 }
 for(let n=0;n<Math.max(1,plans.length);n+=5){
  header('Planes para tu negocio','Elige cómo aparecer en VisitaLoja.',0);
  line(34,224,13,'PLAN',blue,true);line(354,224,12,'MENSUAL',blue,true);line(470,224,12,'ANUAL',blue,true);
  plans.slice(n,n+5).forEach((p,i)=>{
   const y=242+i*91;rect(32,y,531,82,i%2?white:ice);
   line(46,y+29,19,p.name,navy,true,285);
   line(354,y+29,16,money(p.monthly),blue,true,98);line(470,y+29,16,money(p.annual),blue,true,85);
   line(46,y+59,12,(p.benefits||[]).slice(0,2).join('   ·   '),navy,false,492);
  });
  line(34,727,14,'¿Qué incluye cada plan?',blue,true);
  line(34,751,12,'En las siguientes páginas encontrarás los servicios y el plan inicial de cada uno.');finish();
 }
 const rows=offers.map(([key,title,group,icon,re,desc])=>({title,desc,p:plans.find(p=>p.benefits?.some(v=>re.test(v)))})).filter(r=>r.p);
 for(let n=0;n<rows.length;n+=7){
  header('Servicios incluidos','El precio corresponde al plan completo.',1);
  rows.slice(n,n+7).forEach(({title,desc,p},i)=>{
   const y=201+i*82;rect(32,y,531,77,i%2?white:ice);line(44,y+23,15,title,navy,true,318);line(368,y+23,11,'Desde '+p.name,blue,true,180);
   const cut=desc.length>78?desc.lastIndexOf(' ',78):desc.length;
   line(44,y+47,12,desc.slice(0,cut),navy,false,496);line(44,y+64,12,desc.slice(cut).trim(),navy,false,496);
  });finish();
 }
 header('Espacios publicitarios','Campañas sujetas a disponibilidad.',2);
 const amount=v=>Number.isSafeInteger(v)&&v>0?money(v/100)+' al mes':'A cotizar';
 line(32,225,19,'Anuncio flotante al entrar',navy,true);line(407,225,16,amount(slots.bienvenida),blue,true,153);
 rect(32,243,531,216,ice);rect(49,254,225,194,white);image(2,57,262,209);line(57,427,12,'Trofeos personalizados',navy,true);
 line(296,292,14,'Ventana de bienvenida',blue,true);
 ['Aparece al entrar al sitio.','Incluye imagen, título y mensaje.','El visitante puede consultar por','WhatsApp o seguir navegando.'].forEach((t,i)=>line(296,320+i*20,12,t));
 line(32,503,19,'Banner de portada',navy,true);line(407,503,16,amount(ad.cents??2500),blue,true,153);
 rect(32,525,531,150,navy);image(2,338,525,225);line(49,562,11,'DINAMO   ·   MARCA DESTACADA',gold,true);line(49,595,19,'Trofeos personalizados',white,true);line(49,626,12,'Hechos en Loja para tu evento.',white);line(49,653,11,'Cotizar por WhatsApp',gold,true);
 line(32,703,12,'El banner se alterna con otros anunciantes en la página de inicio.');
 line(32,735,13,'Solicita fechas en www.visitaloja.com/publicidad.html',blue,true);
 line(32,759,10,'Muestras ilustrativas de DINAMO. Confirma precios y disponibilidad antes de contratar.');finish();
 objects[0]='<< /Type /Catalog /Pages 2 0 R >>';objects[1]='<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map(v=>v+' 0 R').join(' ')+'] >>';
 let pdf='%PDF-1.4\n',xref='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
 objects.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 pdf+=xref+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF';
 const a=document.createElement('a');a.download='VisitaLoja-catalogo.pdf';a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,v=>v.charCodeAt(0))],{type:'application/pdf'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
const giftDemo=!['www.visitaloja.com','visitaloja.com'].includes(location.hostname);
const giftKey='vl-gift-proposals-v1';
const localGifts=()=>JSON.parse(sessionStorage.getItem(giftKey)||'[]');
const todayGift=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Guayaquil'}).format(new Date());
async function giftCall(body,token){
 const headers={'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 const r=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
 if(!r.ok)throw Error(String(r.status));
 return r.json();
}
class GiftProposals extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  :host([hidden]){display:none!important}:host{display:block;color:#102847;background:#f3f7fd;font:15px/1.5 system-ui;text-align:left;scroll-margin-top:90px}
  *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
  main{padding:clamp(14px,3vw,28px)}h2,h3,p{margin:0 0 10px}h2{line-height:1.14}small{font-size:13px;color:#405473}
  label{display:block;font-weight:700}button,input,textarea,select,a,summary{font:inherit;padding:10px 12px;border-radius:10px;color:#0b2850;background:white;border:1px solid #9aaec6;min-height:44px}
  input,textarea{width:100%;display:block;margin-top:5px;font-weight:400}textarea{resize:vertical}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:14px 0}
  .wide{grid-column:1/-1}button,summary,a{cursor:pointer;font-weight:700}
  summary,.submit{background:#103f70;color:white;border:none}summary{width:fit-content}
  .consent{display:flex;gap:10px;align-items:center;margin:14px 0;font-weight:500}
  input[type=checkbox]{width:21px;height:21px;min-height:0;flex:none;margin:0}
  .demo{padding:10px;background:#ffedcb;color:#673400;border-radius:10px}
  [role=status]{font-weight:700;color:#184f86;margin:10px 0}
  article{margin-top:14px;padding:16px;background:white;border:1px solid #cbdbe9;border-radius:15px}
  nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  button:disabled{opacity:.6;cursor:wait}a{display:inline-block}
  :focus-visible{outline:3px solid #cf6b06;outline-offset:3px}
  @media(max-width:610px){.grid{grid-template-columns:1fr}button,select{max-width:100%}}
  </style><main></main>`;
  this.main=root.querySelector('main');
  if(this.hasAttribute('internal'))this.manage();else this.propose();
 }
 propose(){
  this.main.innerHTML=`<h2>¿Quieres aportar un premio?</h2>
  <p>Tu negocio puede ofrecer consumos de cortesía sin pagar a VisitaLoja. Acordaremos contigo las condiciones antes de publicar la colaboración.</p>
  <details><summary>Proponer una colaboración gratuita</summary>
  <form><div class="grid">
  <label>Negocio<input name="company" required maxlength="80" autocomplete="organization"></label>
  <label>Persona de contacto<input name="person" required maxlength="70" autocomplete="name"></label>
  <label>WhatsApp<input name="phone" required type="tel" autocomplete="tel" maxlength="24" placeholder="Ej. 09 1234 5678"></label>
  <label>Cantidad de premios<input name="quantity" type="number" min="1" max="10000" value="1" required></label>
  <label class="wide">¿Qué recibe cada persona?<input name="gift" maxlength="140" required placeholder="Ej. Un desayuno para dos personas"></label>
  <label>Desde<input name="start" type="date" required></label><label>Hasta inclusive<input name="end" type="date" required></label>
  <label class="wide">Condiciones de canje (opcional)<textarea name="conditions" rows="3" maxlength="350" placeholder="Horarios, sucursal y restricciones"></textarea></label></div>
  <label class="consent"><input name="consent" type="checkbox" required>Autorizo a VisitaLoja a usar estos datos para gestionar la propuesta y contactarme.</label>
  <div role="status"></div><button class="submit" type="submit"></button>
  </form></details>`;
  const form=this.main.querySelector('form'),button=form.querySelector('button'),status=form.querySelector('[role=status]'),fields=form.elements;
  if(giftDemo)form.prepend(make('p','Prueba con datos ficticios. La propuesta quedará en esta pestaña.','demo'));
  button.textContent=giftDemo?'Probar propuesta':'Enviar propuesta gratuita';
  fields.start.min=fields.end.min=todayGift();
  fields.start.onchange=()=>{fields.end.min=fields.start.value||todayGift()};
  let key;
  form.oninput=()=>{key='';status.textContent=''};
  form.onsubmit=async e=>{
   e.preventDefault();
   if(button.disabled)return;
   const data=Object.fromEntries(new FormData(form));
   data.phone=data.phone.replace(/[\s()-]/g,'');data.quantity=Number(data.quantity);data.consent=fields.consent.checked;
   if(!/^\+?\d{8,15}$/.test(data.phone)||!data.gift.trim()||!data.person.trim()||!data.company.trim()){status.textContent='Revisa el nombre, el premio y el número de WhatsApp.';return}
   if(data.start<todayGift()||data.end<data.start){status.textContent='Revisa las fechas.';return}
   key||=crypto.randomUUID().replaceAll('-','');
   const lock=v=>Array.from(fields).forEach(n=>n.disabled=v);
   lock(true);status.textContent='Procesando…';
   try{
    if(giftDemo){
     const items=localGifts();
     if(!items.some(x=>x.key===key))sessionStorage.setItem(giftKey,JSON.stringify([{...data,key,status:'pending'},...items].slice(0,25)));
     status.textContent='Muestra guardada en esta pestaña. ';
     const link=make('a','Revisar en el panel →');link.href='/admin.html?module=cortesias';status.append(link);
    }else{
     const result=await giftCall({...data,key,action:'proposeGift'});
     if(!result.code)throw Error();
     status.textContent='Propuesta recibida · '+result.code+'. Te contactaremos antes de publicar el premio.';
    }
    button.hidden=true;
   }catch(err){lock(false);status.textContent=err.message==='429'?'Espera unos minutos antes de reintentar.':'No pudimos confirmar la recepción. Reintenta sin modificar los datos.'}
  };
 }
 manage(){
  this.main.innerHTML=`<h2>Premios y cortesías</h2><p>Acuerdos voluntarios sin tarifa. Cambiar el estado no publica premios, genera códigos ni envía mensajes.</p>
  <nav><select aria-label="Filtrar propuestas"></select><button>Actualizar</button></nav><div role="status"></div><div class="items"></div>`;
  const labels={pending:'Pendiente',talking:'En conversación',agreed:'Acordada',declined:'Descartada',closed:'Finalizada'};
  const moves={pending:{talking:'Iniciar seguimiento',declined:'Descartar'},talking:{agreed:'Confirmar acuerdo',declined:'Descartar'},declined:{pending:'Reabrir'},agreed:{closed:'Finalizar'},closed:{}};
  const select=this.main.querySelector('select'),refresh=this.main.querySelector('button'),list=this.main.querySelector('.items'),status=this.main.querySelector('[role=status]');
  select.add(new Option('Todas las propuestas',''));
  for(const [k,v] of Object.entries(labels))select.add(new Option(v,k));
  if(giftDemo)this.main.prepend(make('p','Simulación local · Datos de esta pestaña','demo'));
  let items=[],busy=false;
  const draw=()=>{
   list.replaceChildren();
   const visible=items.filter(x=>!select.value||x.status===select.value);
   if(!visible.length)list.textContent='Sin propuestas en esta vista.';
   for(const x of visible){
    const card=make('article'),nav=make('nav');
    card.append(make('small',labels[x.status]+' · '+x.key.slice(0,10).toUpperCase()),make('h3',x.company),make('p',x.quantity+' × '+x.gift),make('p',x.start+' → '+x.end),make('p',x.conditions||'Sin condiciones adicionales'),make('p',x.person+' · '+x.phone),nav);
    if(!giftDemo){
     const phone=reminderPhone(x.phone);
     if(phone){
      const link=make('a','Preparar WhatsApp');link.target='_blank';link.rel='noopener';link.href='https://wa.me/'+phone+'?text='+encodeURIComponent('Hola, '+x.person+'. Te escribimos desde VisitaLoja por la propuesta de '+x.company+'. ¿Podemos revisar las condiciones de la cortesía?');nav.append(link);
     }
    }
    for(const [next,label] of Object.entries(moves[x.status]||{})){
     const b=make('button',label);
     if(next==='agreed'&&x.end<todayGift()){nav.append(make('small','Vigencia terminada'));continue}
     b.onclick=()=>{if(!busy&&confirm('¿'+label+' · '+x.company+'?'))load(x,next)};nav.append(b);
    }
    list.append(card);
   }
  };
  const load=async(x,next)=>{
   if(busy)return;
   busy=refresh.disabled=select.disabled=true;status.textContent='Consultando…';
   try{
    if(giftDemo){
     items=localGifts();
     if(x){const prev=items.find(v=>v.key===x.key);if(prev?.status!==x.status)throw Error();prev.status=next;sessionStorage.setItem(giftKey,JSON.stringify(items))}
    }else{
     const token=await this.token();
     if(x)await giftCall({action:'giftReview',key:x.key,previous:x.status,status:next},token);
     if(!this.isConnected)return;
     items=(await giftCall({action:'giftList'},token)).items;
    }
    if(!this.isConnected)return;
    status.textContent=items.filter(x=>x.status==='pending').length+' pendientes';draw();
   }catch{items=[];list.replaceChildren();status.textContent='No se pudo verificar la lista. Pulsa Actualizar.'}
   finally{busy=refresh.disabled=select.disabled=false}
  };
  select.onchange=draw;refresh.onclick=()=>load();load();
 }
}
customElements.define('vl-gifts',GiftProposals);
class Catalog extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  this.admin=this.hasAttribute('internal');
  const root=this.attachShadow({mode:'open'});
  root.innerHTML='<style>'+css+'</style><section><div class="kicker">Visita Loja · Para negocios</div><h2>Servicios, precios y muestras</h2><p>Abre cada espacio para ver una muestra y su precio. Los beneficios incluidos en un plan se indican por separado.</p><div class="tools"><input type="search" placeholder="Buscar menú, video, plan…" aria-label="Buscar servicio o plan"><select aria-label="Filtrar servicios"><option value="">Todos los servicios</option></select><select aria-label="Periodo de los planes"><option value="monthly">Mensual</option><option value="annual">Anual</option></select></div><small role="status"></small><div class="stack"></div><div class="note"></div></section>';
  const pdf=make('button','Descargar catálogo PDF','primary');pdf.type='button';
  const notice=make('small');notice.setAttribute('role','alert');
  root.querySelector('.tools').before(pdf,notice);
  pdf.onclick=async()=>{
   pdf.disabled=true;pdf.textContent='Preparando PDF…';notice.textContent='';
   try{await publicPDF(this.db)}catch{notice.textContent=' No pudimos verificar los precios. Inténtalo de nuevo con conexión.'}
   finally{pdf.disabled=false;pdf.textContent='Descargar catálogo PDF'}
  };
  this.search=root.querySelector('input');[this.category,this.billing]=root.querySelectorAll('select');
  for(const c of ['Espacios publicitarios','Presencia','Contenido','Fidelización','Visibilidad','Resultados',...(this.admin?['QR internos','En estudio']:[])])this.category.add(new Option(c,c));
  if(!this.admin){
   this.gifts=document.createElement('vl-gifts');
   root.querySelector('section').append(this.gifts);
  }
  this.stack=root.querySelector('.stack');this.status=root.querySelector('[role=status]');
  this.search.oninput=this.category.onchange=()=>{this.opened='';this.render()};
  this.billing.onchange=()=>{if(!this.admin)window.setBilling(this.billing.value);this.render()};
  this.readHash=()=>{if(this.admin||!location.hash.startsWith('#catalogo'))return;
   if(location.hash==='#catalogo-cortesias'||location.hash==='#catalogo-premio'){
    this.search.value=this.category.value='';this.render();
    this.gifts.main.querySelector('details').open=true;
    requestAnimationFrame(()=>this.gifts.scrollIntoView({block:'start'}));return;
   }
   this.opened=location.hash.slice(10);this.more=!!this.opened;this.search.value='';this.category.value=this.opened==='publicidad'?'Espacios publicitarios':'';this.render();
   requestAnimationFrame(()=>{this.scrollIntoView({block:'start'});const item=this.stack.querySelector('.open');if(item&&item.getBoundingClientRect().top>innerHeight*0.55)item.scrollIntoView({block:'center'})});
  };
  if(!this.admin)window.addEventListener('hashchange',this.readHash);
 }
 async update(db,plans){
  this.db=db;this.plans=plans;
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
  ].map(([key,title,estimate,desc,lines])=>({key,title,estimate,quote:true,desc,lines,icon:'ad',group:'Espacios publicitarios',where:'Previa consulta',cost:'A cotizar',unit:''}));
  for(const item of spaces){
   const cents=this.prices?.[item.key];
   if(Number.isSafeInteger(cents)&&cents>0){
    item.cost=money(cents/100);item.unit=' al mes';
    item.estimate=null;item.where='Sujeto a disponibilidad';
   }
  }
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
  if(this.gifts)this.gifts.hidden=!!(this.category.value||this.search.value);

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
