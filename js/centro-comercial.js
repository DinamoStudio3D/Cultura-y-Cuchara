(()=>{
'use strict';
const day=ms=>new Date(ms-18000000).toISOString().slice(0,10);
const money=cents=>'$'+(cents/100).toFixed(2);
const sum=rows=>rows.reduce((a,x)=>a+x.amount,0);
const valid=n=>Number.isSafeInteger(n)&&n>0;
function summary(data,plans,month,now){
 const today=day(now),limit=day(now+7*86400000),cash=[],sales=[],review=[],due=[],balances=[];
 const names=new Map(data.accounts.map(x=>[x.id,x.name])),paid=new Map();
 const renew=(name,date,kind)=>{
  if(date&&/^\d{4}-\d\d-\d\d$/.test(date)&&date<=limit)due.push({name,date,kind:kind+(date<today?' · Vencido':' · Próximos 7 días')});
 };
 for(const a of data.accounts)renew(a.name,a.renew,'Publicidad');
 for(const r of data.payments){
  const name=names.get(r.campaign)||'Campaña sin ficha';
  if(!valid(r.amount)||!/^\d{4}-\d\d-\d\d$/.test(r.date)||r.date>today){review.push({name,kind:'Revisar cobro publicitario'});continue}
  paid.set(r.campaign,(paid.get(r.campaign)||0)+r.amount);
  cash.push({name,date:r.date,amount:r.amount,kind:'Publicidad'});
 }
 for(const p of plans){
  const name=p.name;
  if(p.pending)review.push({name,kind:'Plan pendiente · verificar cuota'});
  else renew(name,p.end,'Plan');
  if(p.history.length>=120)review.push({name,kind:'Historial limitado a 120 pagos'});
  for(const r of p.history){
   if(!Number.isFinite(r.at)||!valid(r.amount)||r.at>now){review.push({name,kind:'Revisar fecha o monto del plan'});continue}
   cash.push({name,date:day(r.at),amount:r.amount,kind:'Plan'});
  }
 }
 for(const x of data.sales){
  const name=x.name,kind=x.slot==='bienvenida'?'Anuncio flotante':'Banner de portada';
  if(!valid(x.total)){review.push({name,kind:kind+' · falta confirmar precio'});continue}
  if(Number.isFinite(x.at)&&x.at>0&&x.at<=now)sales.push({name,kind,date:day(x.at),amount:x.total});
  else review.push({name,kind:kind+' · sin fecha de aprobación'});
  if(!x.campaign||!names.has(x.campaign)){review.push({name,kind:kind+' · sin cuenta vinculada',amount:x.total});continue}
  const amount=x.total-(paid.get(x.campaign)||0);
  if(amount>0)balances.push({name,kind,amount});
 }
 for(const r of data.manual)review.push({name:r.name,kind:'Reserva manual · verificar acuerdo',date:r.end});
 const recent=(a,b)=>b.date.localeCompare(a.date);
 const rows=cash.filter(r=>r.date.startsWith(month)).sort(recent);
 return {rows,sales:sales.filter(x=>x.date.startsWith(month)).sort(recent),balances,review,due:due.sort((a,b)=>a.date.localeCompare(b.date)),annual:sum(cash.filter(r=>r.date.startsWith(month.slice(0,4))))};
}
if(typeof module==='object'&&module.exports){module.exports=summary;return}
const button=document.getElementById('openCommercial');
if(!button)return;
const demo=!['visitaloja.com','www.visitaloja.com'].includes(location.hostname);
const shell=document.createElement('div');document.body.append(shell);
const root=shell.attachShadow({mode:'open'});
root.innerHTML=`<style>
*{box-sizing:border-box;min-width:0}
dialog{width:min(970px,96vw);max-width:96vw;max-height:92dvh;border:none;padding:0;border-radius:18px;background:#f3f7fc;color:#0a2948;font:15px/1.45 system-ui;text-align:left;margin:auto}
dialog::backdrop{background:#030e20bb}header,.line,.controls{display:flex;align-items:center;justify-content:space-between;gap:10px}
header{background:#0a2545;color:white;padding:14px 20px;position:sticky;top:0;z-index:1}h2{font-size:20px;margin:0}
textarea{display:block;margin:12px 0;width:100%;resize:vertical}textarea,button,input,select{border:1px solid #99afc6;border-radius:9px;color:#102e52;background:white;padding:10px;font:inherit;min-height:44px}
button,summary{cursor:pointer;font-weight:700}button:hover{background:#dfecff}button:focus-visible,summary:focus-visible{outline:3px solid #e18824}
main{padding:clamp(12px,3vw,26px)}.controls{flex-wrap:wrap;justify-content:flex-start}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(188px,100%),1fr));gap:10px;margin:16px 0}
article,details{background:white;border:1px solid #cbd9ea;padding:14px;border-radius:12px;overflow-wrap:anywhere}
article:first-child{background:#103f70;color:white}article:last-child{background:#fff0d7;color:#673600}article strong{display:block;font-size:25px;letter-spacing:-.03em}
details{margin-top:10px}summary{padding:5px 0}.line{border-top:1px solid #d9e4ef;padding:11px 0}.line b{flex-shrink:0}
small{display:block;font-size:13px}p{color:#395473;margin:12px 0}#status{color:#723901;font-weight:700}
#search{width:100%}.actions{margin-top:16px}
</style><dialog aria-label="Centro comercial y financiero"><header><h2>Centro comercial y financiero</h2><button id="close">Cerrar ×</button></header>
<main><div class="controls"><label>Mes <input type="month" id="period"></label><button id="refresh">Actualizar</button></div>
<p role="status" id="status"></p><div id="content" hidden><div class="grid"></div>
<p>Los cobros incluyen pagos registrados de planes y publicidad. Las ventas corresponden a solicitudes publicitarias aprobadas con precio. El saldo actual descuenta pagos de la misma campaña, independientemente del mes.</p>
<div id="clients"></div><div id="welcome"></div><input style="margin-top:12px" type="search" placeholder="Buscar negocio en las listas" aria-label="Buscar negocio en las listas" id="search">
<div id="lists"></div></div>
<div class="controls actions"><button id="agenda">Disponibilidad y reservas</button><button id="plans">Planes y vencimientos</button><button id="ads">Cobros de publicidad</button></div></main></dialog>`;
const by=id=>root.getElementById(id),dialog=root.querySelector('dialog'),period=by('period'),search=by('search');
let snapshot,version=0;
const demoNotes=new Map();
const clear=()=>{by('welcome').replaceChildren();by("clients").replaceChildren();version++;snapshot=null;by('content').hidden=true;by('lists').replaceChildren();root.querySelector('.grid').replaceChildren();search.value=''};
by('close').onclick=()=>dialog.close();
dialog.onclose=clear;
auth.onAuthStateChanged(()=>{dialog.close();demoNotes.clear();clear()});
async function post(body){
 const token=await auth.currentUser.getIdToken();
 const res=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error();
 return res.json();
}
function clients(d,add){
 const box=by('clients');box.replaceChildren();
 const {plans,data}=snapshot;
 const directory=[];
 for(const p of plans){
  if(!p.id||!p.paidPlan&&!p.history.length)continue;
  directory.push({...p,key:p.id,kind:'plan',label:p.label,rows:p.history.filter(x=>Number.isFinite(x.at)&&valid(x.amount)).map(r=>({date:day(r.at),amount:r.amount}))});
 }
 for(const a of data.accounts){
  const sale=data.sales.find(x=>x.campaign===a.id);
  directory.push({name:a.name,key:a.id,kind:'advert',label:'Banner de portada',end:a.renew,rows:data.payments.filter(r=>r.campaign===a.id),sale});
 }
 for(const sale of data.sales.filter(x=>!x.campaign&&x.key)){
  directory.push({name:sale.name,key:sale.key,kind:'request',label:sale.slot==='bienvenida'?'Anuncio flotante':'Banner pendiente de vincular',end:sale.end,rows:[],sale});
 }
 const panel=add(box,'details','');
 add(panel,'summary','Historial de clientes · '+directory.length);
 add(panel,'p','Elige una ficha para consultar todos sus pagos y preparar un recordatorio. Cada contrato conserva su propio historial.');
 const select=add(panel,'select','');select.style.width='100%';select.setAttribute('aria-label','Elegir ficha de cliente');
 select.add(new Option('Seleccionar negocio',''));
 directory.sort((a,b)=>a.name.localeCompare(b.name,'es'));
 directory.forEach((p,i)=>select.add(new Option(p.name+' · '+p.label+' · '+(p.end||p.key.slice(-6)),String(i))));
 const body=add(panel,'div','');
 select.onchange=async()=>{
  body.replaceChildren();const p=directory[select.value];if(!p)return;
  const details=add(body,'div','');
  if(p.end)add(details,'p','Renovación o vencimiento · '+p.end);
  if(p.sale)add(details,'p','Valor aprobado · '+(valid(p.sale.total)?money(p.sale.total):'A confirmar'));
  add(details,'strong','Cobros registrados · '+money(sum(p.rows.filter(r=>valid(r.amount)))));
  for(const r of p.rows.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)))){
   if(valid(r.amount))add(details,'div',r.date+' · '+money(r.amount)).className='line';
  }
  const status=add(details,'p','Consultando seguimiento…');
  const key=p.kind+'_'+p.key;
  try{
   const history=demo?{items:demoNotes.get(key)||[],contact:''}:await post({action:'clientHistory',kind:p.kind,key:p.key});
   if(!details.isConnected)return;
   status.textContent=demo?'Ejemplo local. No se envían mensajes.':'';
   const phone=demo?'':reminderPhone(p.phone||String(history.contact).split('·').pop());
   const text=add(details,'textarea','');
   text.setAttribute('aria-label','Mensaje de renovación');text.rows=4;
   text.value='Hola, equipo de '+p.name+'. Les escribimos desde VisitaLoja por '+p.label+(p.end?' con fecha '+p.end:'')+'. ¿Les gustaría revisar la renovación?';
   if(phone){
    const send=add(details,'button','Preparar WhatsApp · '+phone);
    send.onclick=()=>window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(text.value),'_blank','noopener,noreferrer');
   }else if(!demo)add(details,'p','Sin número válido. Puedes copiar el mensaje.');
   const copy=add(details,'button','Copiar mensaje');
   copy.onclick=async()=>{try{await navigator.clipboard.writeText(text.value);copy.textContent='Copiado'}catch{text.focus();text.select()}};
   const field=add(details,'textarea','');field.placeholder='Observación interna o acuerdo con el cliente';field.maxLength=450;field.rows=3;field.setAttribute('aria-label','Observación interna');
   const save=add(details,'button','Guardar observación'),log=add(details,'div','');
   const renderNotes=items=>{log.replaceChildren();for(const n of items)add(log,'p',day(n.at)+' · '+n.text)};
   renderNotes(history.items);
   let nonce;
   field.oninput=()=>{nonce=null};
   save.onclick=async()=>{
    if(!field.value.trim())return;
    save.disabled=field.disabled=true;
    try{
     const value=field.value.trim();
     nonce=nonce||crypto.randomUUID();
     const notes=demo?[{text:value,at:Date.now()},...(demoNotes.get(key)||[]) ]:(await post({action:'clientNote',kind:p.kind,key:p.key,text:value,nonce})).items;
     if(demo)demoNotes.set(key,notes);
     renderNotes(notes);field.value='';nonce=null;status.textContent=demo?'Nota simulada para esta sesión.':'Observación guardada.';
    }catch{status.textContent='No se pudo confirmar. Reintenta sin cambiar la nota.'}
    finally{save.disabled=field.disabled=false}
   };
  }catch{status.textContent='Seguimiento no disponible. Vuelve a seleccionar la ficha.'}
 };
}
function welcome(){
 const box=by('welcome');box.replaceChildren();
 const panel=document.createElement('details');box.append(panel);
 panel.innerHTML='<summary>Anuncio flotante · Estadísticas y PDF</summary><p>Selecciona el mes arriba. Cada vista requiere al menos un segundo con la mitad del anuncio visible. Un clic no confirma un mensaje.</p><button>Consultar mes</button><div role="status"></div>';
 const btn=panel.querySelector('button'),output=panel.querySelector('div');
 btn.onclick=async()=>{
  const m=period.value,from=m+'-01',to=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).toISOString().slice(0,10);
  const range={from,to:to>day(Date.now())?day(Date.now()):to};
  btn.disabled=true;output.textContent='Consultando…';
  try{
   const {stats}=demo?{stats:[{day:from,title:'Ejemplo · Café de muestra',campaign:'demo',views:120,clicks:14,clickers:11,whatsapp:14}]}:await post({action:'welcomeReport',...range});
   if(!panel.isConnected)return;
   output.textContent=stats.length?'':'Sin eventos registrados en el período.';
   for(const id of new Set(stats.map(x=>x.campaign))){
    const records=stats.filter(x=>x.campaign===id);
    const rows=records.map(x=>[x.day,x.views,x.clicks,x.clickers,x.whatsapp]);
    const total=i=>rows.reduce((a,v)=>a+v[i],0),title=records[0].title;
    const article=document.createElement('article');
    article.innerHTML='<strong></strong><p></p><button>Descargar informe PDF</button>';
    article.querySelector('strong').textContent=title;
    article.querySelector('p').textContent=total(1)+' vistas · '+total(2)+' clics · '+total(4)+' a WhatsApp';
    const save=article.querySelector('button');
    save.onclick=async()=>{
     save.disabled=true;
     try{await window.downloadAdReport({title,range,rows,sample:demo,id:'flotante-'+id,welcome:true})}
     catch{save.textContent='Reintentar descarga'}
     finally{save.disabled=false}
    };
    output.append(article);
   }
  }catch{output.textContent='No pudimos verificar los datos. Vuelve a consultar.'}
  finally{btn.disabled=false}
 };
}
function draw(){
 if(!snapshot)return;
 const month=period.value;
 by('content').hidden=true;
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(month)||month>period.max){by('status').textContent='Selecciona un mes válido hasta el actual.';return}
 by('status').textContent=demo?'Simulación · Todos los negocios e importes de este resumen son ficticios.':'Consulta realizada a las '+new Date(snapshot.time).toLocaleTimeString('es-EC',{timeZone:'America/Guayaquil'})+' · Hora de Loja';
 const d=summary(snapshot.data,snapshot.plans,month,snapshot.time);
 const grid=root.querySelector('.grid'),lists=by('lists');
 const add=(parent,tag,label)=>{const n=document.createElement(tag);n.textContent=label;parent.append(n);return n};
 grid.replaceChildren();lists.replaceChildren();
 const subs=sum(d.rows.filter(x=>x.kind==='Plan'));
 for(const [label,total,note] of [
  ['Cobrado en el mes',sum(d.rows),'Planes '+money(subs)+' · Publicidad '+money(sum(d.rows)-subs)],
  ['Ventas de publicidad',sum(d.sales),'Aprobadas en el mes'],
  ['Cobrado en '+month.slice(0,4),d.annual,'Según el historial disponible'],
  ['Por cobrar · publicidad',sum(d.balances),'Solo campañas vinculadas']]){
  const card=add(grid,'article',label);add(card,'strong',money(total));add(card,'small',note);
 }
 const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const q=norm(search.value.trim());
 for(const [label,items] of [['Saldos pendientes de publicidad',d.balances],['Renovaciones vencidas o próximas',d.due],['Por revisar · sin sumar al saldo',d.review],['Cobros del mes',d.rows],['Ventas publicitarias del mes',d.sales]]){
  const rows=items.filter(x=>norm(x.name).includes(q));
  const box=add(lists,'details','');box.open=!!rows.length&&(!!q||items===d.balances||items===d.due);
  add(box,'summary',label+' · '+rows.length);
  if(!rows.length)add(box,'p',q?'Sin coincidencias.':'Sin registros.');
  for(const x of rows){
   const row=add(box,'div','');row.className='line';
   const text=add(row,'div',x.name);add(text,'small',[x.kind,x.date].filter(Boolean).join(' · '));
   if(x.amount)add(row,'b',money(x.amount));
  }
 }
 if(!by('clients').childElementCount)clients(d,add);
 by('content').hidden=false;
}
async function load(){
 clear();const run=version,uid=auth.currentUser?.uid,now=Date.now(),today=day(now);
 if(!uid)return;
 by('status').textContent='Consultando cobros y campañas…';
 try{
  let plans,data;
  if(demo){
   const soon=day(now+3*86400000);
   plans=[{id:'demo',label:'Plan Emprendo',name:'Café de muestra',history:[{at:now,amount:1000}],end:soon}];
   data={accounts:[{id:'demo',name:'Hotel de muestra',renew:soon}],payments:[{campaign:'demo',amount:1500,date:today}],sales:[{name:'Hotel de muestra',slot:'portada',total:2500,at:now,campaign:'demo'}],manual:[{name:'Panadería de muestra',end:soon}]};
  }else{
   const token=await auth.currentUser.getIdToken();
   const res=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'commercialOverview'}),signal:AbortSignal.timeout(20000)});
   if(!res.ok)throw Error();
   data=await res.json();
   for(let i=0;i<40&&financeSource!=='ready'&&financeSource!=='error'&&navigator.onLine;i++){
    if(run!==version)return;
    await new Promise(resolve=>setTimeout(resolve,250));
   }
   if(financeSource!=='ready'||!navigator.onLine)throw Error();
   plans=adminPlaces.map(p=>{
    const s=p.subscription||{},key=subscriptionCenterState(p).key;
    const at=planTime(s.endAt||s.endDate,true);
    return {id:p.id,label:subscriptionPlanName(s.plan),paidPlan:!!s.plan&&s.plan!=='free',phone:subscriptionContactFor(p).phone,name:p.title||'Sin nombre',pending:key==='pending',end:s.plan&&s.plan!=='free'&&['active','expiring','expired'].includes(key)&&Number.isFinite(at)?day(at):null,history:(Array.isArray(s.paymentHistory)?s.paymentHistory:[]).map(r=>({at:planTime(r?.paidAt),amount:Math.round(Number(r?.amount)*100)}))};
   });
  }
  if(run!==version||uid!==auth.currentUser?.uid||!dialog.open)return;
  snapshot={plans,data,time:Date.now()};welcome();draw();
 }catch{if(run===version)by('status').textContent='No se pudo verificar el resumen completo. Espera a que carguen los planes y pulsa Actualizar.'}
}
period.onchange=()=>{welcome();draw()};search.oninput=draw;by('refresh').onclick=load;
button.onclick=()=>{if(!auth.currentUser)return;period.max=period.value=day(Date.now()).slice(0,7);dialog.showModal();dialog.scrollTop=0;load()};
by('agenda').onclick=()=>{dialog.close();document.getElementById('openReservations').click()};
by('plans').onclick=()=>{dialog.close();financeGo('all')};
by('ads').onclick=()=>{dialog.close();if(showAdminModule('festival')!==false){const d=document.getElementById('adDesk');d.open=true;d.scrollIntoView({block:'start'})}};
})();
