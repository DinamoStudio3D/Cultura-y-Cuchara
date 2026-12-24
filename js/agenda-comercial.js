(()=>{
'use strict';
customElements.define('vl-agenda',class extends HTMLElement{
 connectedCallback(){
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  :host{display:block;color:#102847;background:#e5eef9;font:15px/1.45 system-ui;text-align:left;color-scheme:light}
  *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
  section{padding:20px clamp(12px,3vw,26px)}
  h2,h3,p{margin:0 0 6px}h2{font-size:23px}h3{font-size:17px}
  .fields,.cards{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:12px}
  label{flex:1 1 135px;font-weight:700}
  input,button{font:inherit;padding:9px;border-radius:10px;min-height:44px}
  input{display:block;width:100%;background:white;color:#112741;border:1px solid #879bb3}
  button{background:#103d70;color:white;border:0;cursor:pointer;font-weight:700}
  button:disabled{opacity:.65}.cards{align-items:stretch}
  article{background:white;flex:1 1 310px;padding:15px;border-radius:14px;border:1px solid #bacde6}
  strong{display:block;color:#114c86;margin-bottom:8px}.warn{color:#883405}
  small{display:block;color:#374d68;font-size:13px;margin:3px 0 9px}
  .item{border-top:1px solid #d5e1ec;padding-top:8px}
  .list{max-height:260px;overflow:auto;margin-bottom:8px}
  #control{margin-top:12px}select{display:block;background:white;color:#112741;width:100%;border-radius:9px;padding:12px;font:inherit}
  summary{cursor:pointer;color:#124778;font-weight:bold;padding:10px 0}
  #control .list{padding:10px 0}#control .list button{background:#862e26;margin-bottom:10px}
  [role=status]{color:#7d3206;font-weight:bold;margin-top:8px}
  </style>
  <section><h2>Reservas y tarifas</h2>
  <p>Consulta las fechas antes de ofrecer un espacio. Horario de Loja, ambos días incluidos.</p>
  <div class="fields"><label>Desde<input type="date"></label><label>Hasta<input type="date"></label><button type="button">Actualizar</button></div>
  <small id="stamp"></small>
  <article id="control">
  <p id="mode"></p>
  <label>Espacio<select></select></label>
  <div class="fields"><label>Negocio<input id="client" maxlength="90" placeholder="Nombre comercial"></label><button data-action="bookSlot">Reservar fechas seleccionadas</button></div>
  <p role="status"></p><div class="list"></div>
  <details><summary>Editar precio público</summary>
  <div class="fields"><label><span id="unit"></span><input id="price" type="number" min="0.01" max="100000" step="0.01" required></label>
  <button data-action="price">Publicar precio</button><button id="quote" data-action="quote">Volver a «A cotizar»</button></div></details>
  </article>
  <h3 style="margin-top:18px">Agenda de publicidad</h3><div class="cards" aria-live="polite"></div>
</section>`;
  const [from,to]=root.querySelectorAll('input'),cards=root.querySelector('.cards'),reload=root.querySelector('button'),stamp=root.querySelector('#stamp');
  const api=window.VisitaLojaPopupSchedule;
  const fmt=n=>Number.isFinite(n)?api.toInput(new Date(n).toISOString()).replace('T',' · '):'Sin límite';
  from.value=to.value=fmt(Date.now()).slice(0,10);
  const add=(parent,tag,text,cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e};
  const demo=!['visitaloja.com','www.visitaloja.com'].includes(location.hostname);
  const labels={bienvenida:'Anuncio de bienvenida',portada:'Banner de portada',alianza:'Marcas aliadas',premio:'Patrocinio de premios'};
  const area=root.querySelector('#control'),slot=area.querySelector('select'),price=area.querySelector('#price'),client=area.querySelector('#client'),msg=area.querySelector('[role=status]'),list=area.querySelector('.list');
  for(const [key,title] of Object.entries(labels))slot.add(new Option(title,key));
  let info=null,busy=false;
  const request=async body=>{
   if(demo)return info||{items:[],prices:{portada:2500}};
   const res=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers:{Authorization:'Bearer '+await this.token(),'Content-Type':'application/json'},body:JSON.stringify(body)});
   if(!res.ok)throw new Error(res.status===409?'Hay un conflicto de fechas, reserva o tarifa. Actualiza y revisa los datos.':'No se pudo confirmar la operación. Actualiza antes de volver a intentar.');
   return res.json();
  };
  function priceView(){
   const amount=info?.prices[slot.value];
   price.value=amount?(amount/100).toFixed(2):'';
   area.querySelector('#unit').textContent=slot.value==='premio'?'USD por campaña':'USD al mes';
   area.querySelector('#quote').hidden=slot.value==='portada';
  }
  slot.onchange=priceView;
  function bookings(){
   list.replaceChildren();
   for(const el of area.querySelectorAll('input,select,button'))el.disabled=!info||busy||reload.disabled;
   if(from.value>to.value||!from.value||!to.value){list.textContent='Fechas inválidas';return}
   if(!info){list.textContent='Reservas sin verificar. Actualiza la agenda.';return}
   const matches=info.items.filter(x=>x.start<=to.value&&x.end>=from.value).sort((a,b)=>a.start.localeCompare(b.start));
   if(!matches.length)list.textContent='Sin reservas comerciales en el período.';
   for(const x of matches){
    add(list,'b',labels[x.slot]+' · '+x.client,'item').style.display='block';
    add(list,'small',x.start+' → '+x.end);
    const cancel=add(list,'button','Cancelar reserva');cancel.disabled=busy||reload.disabled;
    cancel.onclick=()=>perform('cancelSlot',x);
   }
  }
  const perform=async(action,row)=>{
   if(!info||busy||reload.disabled)return;
   const key=slot.value,name=client.value.trim(),start=from.value,end=to.value;
   let body,question;
   if(action==='bookSlot'){
    if(!name||!start||!end||start>end||start<fmt(Date.now()).slice(0,10)){msg.textContent='Escribe el negocio y elige fechas desde hoy en adelante.';return}
    if(key==='bienvenida'&&(!queue||queue.items.some(x=>x.popupActive&&!(x.popupEndsAt&&Date.parse(x.popupEndsAt)<=Date.parse(start+'T00:00:00-05:00'))&&!(x.popupStartsAt&&Date.parse(x.popupStartsAt)>=Date.parse(end+'T00:00:00-05:00')+86400000)))){
     msg.textContent='Revisa el horario de bienvenida. Hay un anuncio o falta verificar la agenda.';return
    }
    if(info.items.some(x=>x.slot===key&&x.start<=end&&x.end>=start&&(key==='bienvenida'||x.client.toLowerCase()===name.toLowerCase()))){msg.textContent='Ya hay una reserva incompatible con esas fechas.';return}
    body={action,key:demo?'demo-'+Date.now():crypto.randomUUID(),slot:key,client:name,start,end};
    question='¿Reservar '+labels[key]+' para '+name+' del '+start+' al '+end+'?';
   }else if(action==='cancelSlot'){
    body={action,key:row.key};question='¿Cancelar la reserva de '+row.client+' del '+row.start+' al '+row.end+'? El anuncio publicado se mantiene.';
   }else{
    const amount=action==='quote'?null:Math.round(price.valueAsNumber*100);
    if(amount!==null&&(!price.checkValidity()||!Number.isSafeInteger(amount)||amount<1)){msg.textContent='Ingresa un precio positivo con máximo dos decimales.';return}
    body={action:'slotPrice',slot:key,amount,previous:info.prices[key]??null};
    question='¿Mostrar '+(amount?'$'+(amount/100).toFixed(2)+' '+(key==='premio'?'por campaña':'al mes'):'«A cotizar»')+' en '+labels[key]+'?';
   }
   if(!confirm((demo?'Simulación · ':'')+question))return;
   busy=true;reload.disabled=true;bookings();msg.textContent='Guardando…';
   try{
    await request(body);
    if(!this.isConnected)return;
    if(body.action==='bookSlot'){info.items.push(body);client.value=''}
    if(body.action==='cancelSlot')info.items=info.items.filter(x=>x.key!==body.key);
    if(body.action==='slotPrice'){
     info.prices[key]=body.amount;priceView();
     if(!demo&&this.catalog){
      this.catalog.rate=info.prices.portada/100;this.catalog.prices=info.prices;this.catalog.render();
     }
    }
    msg.textContent=demo?'Simulación realizada. No se guardaron cambios reales.':body.action==='slotPrice'?'Tarifa actualizada.':'Agenda actualizada.';
   }catch(e){msg.textContent=e.message;info=null}
   finally{busy=false;reload.disabled=false;draw()}
  };
  for(const button of area.querySelectorAll('[data-action]'))button.onclick=()=>perform(button.dataset.action);
  area.querySelector('#mode').textContent=demo?'Simulación local · Usa datos ficticios. Los cambios se descartan al cerrar.':'Las reservas son internas. Programa el anuncio por separado. Solo la bienvenida es exclusiva.';
  let queue,ads;
  function draw(){
   bookings();cards.replaceChildren();
   if(reload.disabled){cards.textContent='Consultando agenda…';return}
   if(!from.value||!to.value||from.value>to.value){cards.textContent='Elige un rango de fechas válido.';return}
   const now=Date.now(),start=Date.parse(from.value+'T00:00:00-05:00'),end=Date.parse(to.value+'T00:00:00-05:00')+86400000;
   function card(popup,source){
    const el=add(cards,'article','');
    add(el,'h3',popup?'Anuncio de bienvenida':'Banner de portada');
    const status=add(el,'strong','Sin verificar','warn');
    const list=add(el,'div','','list');
    add(el,'button',popup?'Gestionar bienvenida':'Gestionar portada y pagos').onclick=()=>{
     root.host.closest('dialog').close();
     if(showAdminModule(popup?'settings':'festival')===false)return;
     const target=document.getElementById(popup?'settingsPopupSection':'adDesk');
     if(!popup)target.open=true;
     requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    };
    if(!info)add(list,'small','Reservas sin verificar','warn');
    else if(info.items.some(x=>x.slot===(popup?'bienvenida':'portada')&&x.start<=to.value&&x.end>=from.value))add(list,'small','Hay reservas comerciales en estas fechas.','warn');
    if(!source)return;
    const paused=popup&&!source.active;
    let invalid=0;
    const hits=[];
    for(const c of source.items){
     if(popup?!c.popupActive:!(c.sponsoredHome===true&&c.active===true&&c.status==='published'))continue;
     const a=popup&&!c.popupStartsAt?-Infinity:Date.parse(popup?c.popupStartsAt:c.startDate);
     const b=popup&&!c.popupEndsAt?Infinity:Date.parse(popup?c.popupEndsAt:c.endDate);
     let valid=popup?api.state(c)!=='invalid'&&c.popupTitle.trim():c.title&&c.primaryButtonLabel&&c.primaryButtonUrl&&c.primaryButtonUrl!=='#';
     if(!popup&&valid){try{valid=['https:','http:'].includes(new URL(c.primaryButtonUrl,location.href).protocol)}catch{valid=false}}
     if(!valid||!(a<b)){invalid++;continue}
     if(a<end&&(popup?b>start:b>=start))hits.push({a,b,title:popup?c.popupTitle:c.title});
    }
    hits.sort((a,b)=>a.a-b.a);
    status.textContent=popup?(paused?'Publicación en pausa':hits.length?'Ocupado en parte o todo el período':invalid?'Sin verificar':'Sin anuncios programados en estas fechas'):hits.length?hits.length+' en rotación durante el período':invalid?'Sin verificar':'Sin campañas en el período · DINAMO por defecto';
    if(popup&&info?.items.some(x=>x.slot==='bienvenida'&&x.start<=to.value&&x.end>=from.value))status.textContent='Reservado en parte o todo el período';
    else if(!paused&&!invalid&&!hits.length)status.className='';
    if(invalid)add(list,'small','Revisar campañas con datos incompletos antes de vender ('+invalid+').','warn');
    if(paused)add(list,'small','Confirma la programación antes de reactivar la bienvenida.');
    for(const {a,b,title} of hits){
     const state=paused?'En pausa':now<a?'Programado':(popup?now>=b:now>b)?'Finalizado':b-now<=604800000?'Vence en 7 días o menos':'Vigente';
     add(list,'b',title,'item').style.display='block';
     add(list,'small',state+' · '+fmt(a)+' → '+fmt(b),state.startsWith('Vence')?'warn':'');
    }
   }
   card(true,queue);card(false,ads);
  }
  reload.onclick=async()=>{
   reload.disabled=true;stamp.textContent='';draw();
   const get=async(col,id)=>{const snap=await this.db.collection(col).doc(id).get({source:'server'});return snap.exists?snap.data():null};
   const [q,c,r]=await Promise.allSettled([(async()=>{
    const value=await get('settings','announcements');
    if(value===null){const old=await get('settings','main');return old?api.normalizeQueue({active:true,items:[old]}):null}
    return Array.isArray(value.items)?api.normalizeQueue(value):null
   })(),get('siteContent','customCampaigns'),request({action:'bookingInfo'})]);
   if(!this.isConnected)return;
   info=r.value||null;priceView();msg.textContent='';
   queue=q.value;ads=Array.isArray(c.value?.items)?c.value:null;
   reload.disabled=false;stamp.textContent='Última consulta · '+fmt(Date.now());draw();
  };
  from.onchange=()=>{if(from.value>to.value)to.value=from.value;draw()};
  to.onchange=draw;
  reload.click();
 }
});
})();
