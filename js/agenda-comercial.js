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
  </style>
  <section><h2>Agenda de publicidad</h2>
  <p>Consulta las fechas antes de ofrecer un espacio. Horario de Loja, ambos días incluidos.</p>
  <div class="fields"><label>Desde<input type="date"></label><label>Hasta<input type="date"></label><button type="button">Actualizar</button></div>
  <small id="stamp"></small><div class="cards" aria-live="polite"></div>
  <small>Marcas aliadas y premios requieren confirmación manual. Esta consulta no reserva fechas ni registra pagos.</small></section>`;
  const [from,to]=root.querySelectorAll('input'),cards=root.querySelector('.cards'),reload=root.querySelector('button'),stamp=root.querySelector('#stamp');
  const api=window.VisitaLojaPopupSchedule;
  const fmt=n=>Number.isFinite(n)?api.toInput(new Date(n).toISOString()).replace('T',' · '):'Sin límite';
  from.value=to.value=fmt(Date.now()).slice(0,10);
  const add=(parent,tag,text,cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e};
  let queue,ads;
  function draw(){
   cards.replaceChildren();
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
     if(popup)window.VisitaLojaAdminFold?.open('settingsPopupSection');else target.open=true;
     requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    };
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
    if(!paused&&!invalid&&!hits.length)status.className='';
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
   const [q,c]=await Promise.allSettled([(async()=>{
    const value=await get('settings','announcements');
    if(value===null){const old=await get('settings','main');return old?api.normalizeQueue({active:true,items:[old]}):null}
    return Array.isArray(value.items)?api.normalizeQueue(value):null
   })(),get('siteContent','customCampaigns')]);
   if(!this.isConnected)return;
   queue=q.value;ads=Array.isArray(c.value?.items)?c.value:null;
   reload.disabled=false;stamp.textContent='Última consulta · '+fmt(Date.now());draw();
  };
  from.onchange=()=>{if(from.value>to.value)to.value=from.value;draw()};
  to.onchange=draw;
  reload.click();
 }
});
})();
