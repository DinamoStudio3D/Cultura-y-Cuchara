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
button,input,select{border:1px solid #99afc6;border-radius:9px;color:#102e52;background:white;padding:10px;font:inherit;min-height:44px}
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
<input type="search" placeholder="Buscar negocio en las listas" aria-label="Buscar negocio en las listas" id="search">
<div id="lists"></div></div>
<div class="controls actions"><button id="agenda">Disponibilidad y reservas</button><button id="plans">Planes y vencimientos</button><button id="ads">Cobros de publicidad</button></div></main></dialog>`;
const by=id=>root.getElementById(id),dialog=root.querySelector('dialog'),period=by('period'),search=by('search');
let snapshot,version=0;
const clear=()=>{version++;snapshot=null;by('content').hidden=true;by('lists').replaceChildren();root.querySelector('.grid').replaceChildren();search.value=''};
by('close').onclick=()=>dialog.close();
dialog.onclose=clear;
auth.onAuthStateChanged(()=>{dialog.close();clear()});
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
   plans=[{name:'Café de muestra',history:[{at:now,amount:1000}],end:soon}];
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
    return {name:p.title||'Sin nombre',pending:key==='pending',end:s.plan&&s.plan!=='free'&&['active','expiring','expired'].includes(key)&&Number.isFinite(at)?day(at):null,history:(Array.isArray(s.paymentHistory)?s.paymentHistory:[]).map(r=>({at:planTime(r?.paidAt),amount:Math.round(Number(r?.amount)*100)}))};
   });
  }
  if(run!==version||uid!==auth.currentUser?.uid||!dialog.open)return;
  snapshot={plans,data,time:Date.now()};draw();
 }catch{if(run===version)by('status').textContent='No se pudo verificar el resumen completo. Espera a que carguen los planes y pulsa Actualizar.'}
}
period.onchange=search.oninput=draw;by('refresh').onclick=load;
button.onclick=()=>{if(!auth.currentUser)return;period.max=period.value=day(Date.now()).slice(0,7);dialog.showModal();dialog.scrollTop=0;load()};
by('agenda').onclick=()=>{dialog.close();document.getElementById('openReservations').click()};
by('plans').onclick=()=>{dialog.close();financeGo('all')};
by('ads').onclick=()=>{dialog.close();if(showAdminModule('festival')!==false){const d=document.getElementById('adDesk');d.open=true;d.scrollIntoView({block:'start'})}};
})();
