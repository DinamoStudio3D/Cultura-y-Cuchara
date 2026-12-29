(()=>{
 const el=id=>document.getElementById('ad'+id);
 const desk=el('Desk');
 if(!desk)return;
 const money=n=>'$'+(n/100).toFixed(2);
 const date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Guayaquil'}).format(new Date());
 const preview=!['visitaloja.com','www.visitaloja.com'].includes(location.hostname);
 const say=t=>el('Msg').textContent=t;
 const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
 let data,rows=[],version=0,range,simulation=false;
 const sample=node('button','Ver ejemplo con datos simulados');
 if(preview){
  sample.type='button';
  sample.onclick=()=>{
   simulation=!simulation;
   sample.textContent=simulation?'Salir del ejemplo':'Ver ejemplo con datos simulados';
   load();
  };
  el('Filters').after(sample);
 }
 function example(from,to){
  const campaign=current()||'dinamo-home';
  const stats=[];
  for(let i=0;i<7 && Date.parse(to)-86400000*i>=Date.parse(from);i++){
   stats.push({campaign,day:new Date(Date.parse(to)-86400000*i).toISOString().slice(0,10),views:[95,115,68,91,106,72,88][i],clicks:10-i,clickers:9-i,whatsapp:7-i});
  }
  return {stats,rate:2500,pending:[{id:'test',campaign:'sample-shop',kind:'renew',amount:2500,date:to,months:1,reference:'Ejemplo'}],requests:[{id:'ejemplo-01',company:'Cafetería de muestra',phone:'Contacto ficticio',person:'Ejemplo',total:2500,start:date(),months:1,details:'Promoción de temporada',received:Date.now(),status:'pending'}],clients:[...[1,3,7].map(n=>({id:'example-'+n,name:'Ejemplo '+n,renew:new Date(Date.parse(date())+86400000*n).toISOString().slice(0,10)})),{id:'sample-shop',name:'Ejemplo · Cafetería',contact:'Simulado',renew:to}],payments:[{date:to,campaign:'sample-shop',amount:2500,reference:'Ejemplo'}]};
 }
 const current=()=>el('Pick').value;
 const campaigns=()=>customCampaigns.filter(c=>c.sponsoredHome===true);
 const selected=()=>simulation?null:campaigns().find(c=>c.id===current());
 function tiles(target,values){
  el(target).replaceChildren(...Object.entries(values).map(([name,value])=>{
   const t=node('div',name);t.className='adTile';t.append(node('strong',value));return t;
  }));
 }
 function table(target,heads,items,bar=false){
  const t=node('table',''),head=t.createTHead().insertRow(),body=t.createTBody();
  heads.forEach(h=>head.append(node('th',h)));
  const max=bar?Math.max(1,...items.map(r=>r[1])):1;
  for(const row of items){
   const tr=body.insertRow();
   row.forEach((v,i)=>{
    const td=tr.insertCell();td.textContent=v;
    if(bar&&i===1){const line=node('i','');line.style.width=v/max*100+'%';td.append(line)}
   });
  }
  el(target).replaceChildren(items.length?t:node('p','Sin registros para esta selección.'));
 }
 function options(){
  const last=current(),items=simulation?[]:campaigns();
  const names=new Map([['dinamo-home','DINAMO · Predeterminado']]);
  items.forEach(c=>names.set(c.id,c.name||c.title));
  data?.clients.forEach(c=>{if(!names.has(c.id))names.set(c.id,c.name+' · Archivado')});
  data?.stats.forEach(c=>{if(!names.has(c.campaign))names.set(c.campaign,c.campaign+' · Archivado')});
  el('Pick').replaceChildren(...[...names].map(([k,v])=>new Option(v,k)));
  el('Pick').value=names.has(last)?last:items[0]?.id||'dinamo-home';
 }
 function daysLeft(iso){return Math.round((Date.parse(iso)-Date.parse(date()))/86400000)}
 function reminder(iso){
  const n=daysLeft(iso);
  return n<0?'Vencida':n===0?'Vence hoy':n===1?'Vence mañana':n<=7?'Faltan '+n+' días':'Programada';
 }
 function drawAlerts(){
  if(!data)return;
  const list=el('Warnings');list.replaceChildren();
  const ending=simulation?[]:campaigns().filter(c=>c.active&&c.status==='published'&&c.endDate&&daysLeft(c.endDate.slice(0,10))>=0&&daysLeft(c.endDate.slice(0,10))<=7);
  if(ending.length)list.append(node('h4','Publicidad por vencer'));
  for(const c of ending)list.append(node('p',c.title+' · '+c.endDate.slice(0,10)+' · '+reminder(c.endDate.slice(0,10))));
  const due=data.clients.filter(c=>daysLeft(c.renew)<=7).sort((a,b)=>a.renew.localeCompare(b.renew));
  if(due.length)list.append(node('h4','Renovaciones por revisar'));
  for(const c of due)list.append(node('p',c.name+' · '+c.renew+' · '+reminder(c.renew)));
 }
 const labels={pending:'Pendiente',approved:'Aprobada',rejected:'Rechazada',draft:'Borrador creado'};
 function inbox(){
  const list=el('Leads');list.replaceChildren();
  const filter=el('Filter').value;
  const items=(data?.requests||[]).filter(r=>!filter||filter===r.status);
  if(!items.length)list.append(node('p','Sin solicitudes en esta selección.'));
  for(const r of items){
   const box=node('article','');box.className='adTile';box.style.marginBottom='12px';
   box.append(node('strong',r.company),node('p',labels[r.status]+' · '+r.id.slice(0,10).toUpperCase()+' · '+new Date(r.received).toLocaleDateString('es-EC',{timeZone:'America/Guayaquil'})),
    node('p',r.person+' · '+r.phone),node('p',money(r.total)+' · '+r.months+(r.months===1?' mes':' meses')+' · Inicio '+(r.start||'por acordar')),node('p',r.details));
   const actions=node('div','');actions.className='adRow';
   function action(label,next){
    const btn=node('button',label);btn.type='button';btn.disabled=preview&&!simulation;
    btn.onclick=async()=>{
     if(!confirm(label+' · '+r.company+'?'+(next==='draft'?' Quedará sin publicar.':'')))return;
     if(simulation){
      r.status=next;inbox();say('Simulación · '+labels[next]+'. No se guardaron cambios.');return;
     }
     if(preview)return;
     actions.querySelectorAll('button').forEach(n=>n.disabled=true);
     try{
      const result=await api({action:'review',key:r.id,status:next});
      if(result.items)loadCustomCampaigns({items:result.items});
      el('Filter').value=next;
      await load(labels[next]+'.');
      if(result.campaign&&data){
       el('Pick').value=result.campaign;render();
       say('Borrador creado. Revisa el título, las fechas, la imagen y el enlace antes de publicar.');
      }
     }catch{say('Actualiza la lista para verificar el estado de la solicitud.')}
    };
    actions.append(btn);
   }
   if(r.status==='pending'){action('Aprobar','approved');action('Rechazar','rejected')}
   if(r.status==='approved')action('Crear borrador de campaña','draft');
   if(r.campaign&&!simulation&&campaigns().some(c=>c.id===r.campaign)){
    const open=node('button','Editar campaña');open.type='button';open.onclick=()=>editCustomCampaign(r.campaign);actions.append(open);
   }
   box.append(actions);list.append(box);
  }
 }
 el('Filter').onchange=inbox;
 el('Pdf').onclick=async()=>{
  if(!rows.length||simulation||!data)return;
  const id=current();
  el('Pdf').disabled=true;
  try{await window.downloadAdReport({title:selected()?.title||el('Pick').selectedOptions[0].text,id,rows,range})}
  catch{say('No se pudo generar el PDF. Puedes descargar el CSV.')}
  finally{el('Pdf').disabled=simulation||!rows.length}
 };
 const badge=document.getElementById('festivalNavBtn');
 let lastDay='',alertGeneration=0;
 async function checkDue(){
  if(!badge||!auth.currentUser||document.hidden)return;
  const generation=++alertGeneration;
  try{
   const result=await api({action:'alerts'});
   if(generation!==alertGeneration||!auth.currentUser)return;
   lastDay=date();
   const count=result.dates.filter(d=>daysLeft(d)>=0&&daysLeft(d)<=7).length;
   el('Due').textContent=count?' · '+count+' por renovar':'';
   drawAlerts();
  }catch{lastDay=''}
 }
 const refreshDate=()=>{if(lastDay!==date())checkDue()};
 document.addEventListener('visibilitychange',refreshDate);
 setInterval(refreshDate,300000);
 let linkVersion=0;
 function viewerPanel(account){
  const version=++linkVersion;
  const box=el('Viewer'),list=el('ViewerChoice');
  box.hidden=!account||simulation;
  list.replaceChildren(new Option('Seleccionar cuenta y establecimiento',''));
  el('ViewerSave').disabled=true;
  el('ViewerRemove').hidden=!account?.viewerUid;
  el('ViewerRemove').disabled=preview;
  el('ViewerState').textContent=account?.viewerUid?'Acceso activo · '+account.viewerUid+' / '+account.viewerPlace:'Sin acceso asignado.';
  if(box.hidden)return;
  el('ViewerList').onclick=async()=>{
   try{
    const docs=await missionRewardMerchantsRef.where('active','==',true).get();
    if(version!==linkVersion)return;
    list.options.length=1;
    for(const doc of docs.docs){
     const profile=doc.data();
     for(const place of profile.placeIds||[]){
      const title=adminPlaces.find(p=>p.id===place)?.title||place;
      const label=[profile.businessName,profile.email||doc.id,title].filter(Boolean).join(' · ');
      list.add(new Option(label,JSON.stringify([doc.id,place])));
      if(account.viewerUid===doc.id&&account.viewerPlace===place)el('ViewerState').textContent='Acceso asignado a '+label;
     }
    }
    el('ViewerSave').disabled=true;
    if(list.options.length===1)el('ViewerState').textContent='No hay cuentas activas con establecimientos.';
   }catch{if(version===linkVersion)el('ViewerState').textContent='No se pudo consultar las cuentas.'}
  };
  list.onchange=()=>{el('ViewerSave').disabled=preview||!list.value};
  async function change(revoke){
   if(preview||simulation||version!==linkVersion||(!revoke&&!list.value))return;
   const [uid,place]=revoke?[null,null]:JSON.parse(list.value);
   if(!confirm(revoke?'¿Retirar el acceso a esta campaña?':'¿Compartir los pagos y estadísticas de '+account.name+' con '+list.selectedOptions[0].text+'? Esto sustituirá el acceso anterior.'))return;
   el('ViewerSave').disabled=el('ViewerRemove').disabled=true;
   try{
    await api({action:'viewer',id:account.id,uid,place});
    await load('Acceso actualizado.');
   }catch{
    if(version!==linkVersion)return;
    el('ViewerState').textContent='No se pudo confirmar el acceso. Actualiza y comprueba la cuenta.';
    el('ViewerRemove').disabled=preview;
   }
  }
  el('ViewerSave').onclick=()=>change(false);
  el('ViewerRemove').onclick=()=>change(true);
 }
 function render(){
  const id=current(),ad=selected();
  el('Edit').disabled=!ad||simulation;
  el('Period').textContent=ad?[ad.status==='published'&&ad.active?'Publicada':'Sin publicar',ad.startDate?.slice(0,10),ad.endDate?.slice(0,10)].join(' · '):'';
  if(!data)return;
  drawAlerts();inbox();drawTransfers();
  const year=range.to.slice(0,4),month=range.to.slice(0,7);
  rows=data.stats.filter(r=>r.campaign===id).sort((a,b)=>a.day.localeCompare(b.day)).map(r=>[r.day,r.views||0,r.clicks||0,r.clickers||0,r.whatsapp||0]);
  tiles('Totals',Object.fromEntries(['Vistas','Clics','Sesiones con clic por día (suma)','Clics a WhatsApp'].map((k,i)=>[k,rows.reduce((a,r)=>a+r[i+1],0)])));
  table('Chart',['Fecha','Vistas','Clics','Sesiones con clic','WhatsApp'],rows,true);
  el('Pdf').disabled=el('Export').disabled=!rows.length||simulation;
  const sum=prefix=>money(data.payments.filter(p=>p.date.startsWith(prefix)).reduce((a,p)=>a+p.amount,0));
  tiles('Income',{[month]:sum(month),[year]:sum(year)});
  table('Renewals',['Anunciante','Renovación','Seguimiento'],data.clients.slice().sort((a,b)=>a.renew.localeCompare(b.renew)).map(c=>[c.name,c.renew,reminder(c.renew)]));
  el('Rate').value=data.rate/100;
  el('Client').hidden=id==='dinamo-home';
  const account=data.clients.find(c=>c.id===id);
  viewerPanel(account);
  el('Name').value=account?.name||ad?.name||'';
  el('Contact').value=account?.contact||'';
  el('Renew').value=account?.renew||ad?.endDate?.slice(0,10)||'';
  el('Account').hidden=!ad;
  el('Payment').hidden=!account||!ad;
  el('Payment').style.display=account&&ad?'flex':'none';
  el('Amount').value=data.rate/100;el('Ref').value='';
  el('Date').value=el('Date').max=date();
  table('History',['Fecha','Referencia','Pago'],data.payments.filter(p=>p.campaign===id).map(p=>[p.date,p.reference,money(p.amount)]));
  el('Data').hidden=false;
  for(const btn of el('Data').querySelectorAll('form button'))btn.disabled=preview;
 }
 async function api(body){
  const token=await auth.currentUser.getIdToken();
  const r=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw new Error(String(r.status));
  return r.json();
 }
 async function load(msg=''){
  const seq=++version,from=el('From').value,to=el('To').value;
  el('Data').hidden=true;data=null;
  if(from>to||Date.parse(to)-Date.parse(from)>=366*86400000)return say('Elige un intervalo válido de hasta 366 días.');
  say('Consultando datos…');
  try{
   const result=simulation?example(from,to):await api({action:'report',from,to});
   if(seq!==version)return;
   data=result;range={from,to};options();render();
   say(simulation?'EJEMPLO · Todas las cifras y los pagos son ficticios.':preview?'Vista previa de solo lectura. Los pagos y las tarifas están bloqueados.':msg);
  }catch{if(seq===version){options();render();say(msg+' No se pudo consultar el informe. Revisa el acceso y vuelve a intentar.')}}
 }
 function bind(form,fields,prompt){
  el(form).onsubmit=async e=>{
   e.preventDefault();
   if(preview||!data||!confirm(prompt()))return;
   const btn=e.target.querySelector('button');btn.disabled=true;
   try{await api({id:current(),...fields()});await load('Guardado correctamente.');checkDue()}
   catch(err){say(err.message==='409'?(form==='BankForm'?'Primero resuelve las transferencias pendientes.':'Revisa si la referencia ya existe o hay un pago pendiente.'):'No se pudo confirmar el cambio. Actualiza antes de repetirlo.');btn.disabled=false}
   el('Msg').scrollIntoView({block:'center'});
  };
 }
 function drawTransfers(){
  const bank=data.bank||{};
  for(const [field,key] of Object.entries({BankName:'bank',BankType:'type',BankNumber:'number',BankHolder:'holder',BankId:'identification'}))el(field).value=bank[key]||'';
  const list=el('Transfers');list.replaceChildren();
  const items=data.pending||[];
  el('PendingTitle').textContent='Transferencias por revisar · '+items.length;
  for(const t of items){
   const box=node('article','');box.className='adTile';box.style.margin='12px 0';
   const name=data.clients.find(c=>c.id===t.campaign)?.name||t.campaign;
   box.append(node('strong',name),node('p',(t.kind==='renew'?'Renovación':'Pago inicial')+' · '+money(t.amount)+' · '+t.months+' mes(es)'),
    node('p',t.date+' · Referencia '+t.reference));
   const actions=node('div','');actions.className='adRow';
   const image=document.createElement('img');image.hidden=true;image.alt='Comprobante privado';image.style.cssText='max-width:100%;height:auto';
   const view=node('button','Ver comprobante'),approve=node('button','Aprobar pago'),reject=node('button','Rechazar');
   approve.disabled=true;reject.disabled=preview&&!simulation;
   view.disabled=preview&&!simulation;
   const notice=node('p','');
   view.onclick=async()=>{
    if(simulation){notice.textContent='Ejemplo sin comprobante real.';approve.disabled=false;return}
    if(image.src){image.hidden=!image.hidden;return}
    view.disabled=true;
    try{
     const result=await api({action:'proof',key:t.id});
     if(!box.isConnected)return;
     image.src='data:image/jpeg;base64,'+result.image;
     await image.decode();image.hidden=false;approve.disabled=preview;
    }catch{notice.textContent='No se pudo mostrar el comprobante. Actualiza la lista.'}
    finally{view.disabled=false}
   };
   async function decide(decision){
    const ok=decision==='approve';
    if(!confirm(ok?'¿Verificaste en el banco el abono de '+money(t.amount)+' de '+name+'? Se registrará el pago y se ajustará la vigencia.':'¿Rechazar sin cambiar pagos ni fechas?'))return;
    if(simulation){data.pending=[];drawTransfers();say('Simulación sin cambios reales.');return}
    if(preview)return;
    approve.disabled=reject.disabled=true;
    try{
     const result=await api({action:'decideTransfer',key:t.id,decision});
     if(result.items)loadCustomCampaigns({items:result.items});
     await load(ok?'Pago registrado. Revisa la vigencia de la campaña.':'Comprobante rechazado.');checkDue();
    }catch{notice.textContent='No se confirmó el cambio. Actualiza y revisa la referencia, la cuenta y las fechas antes de repetir.';reject.disabled=false}
   }
   approve.onclick=()=>decide('approve');reject.onclick=()=>decide('reject');
   actions.append(view,approve,reject);box.append(actions,image,notice);list.append(box);
  }
 }
 bind('BankForm',()=>({action:'bank',enabled:true,bank:el('BankName').value,type:el('BankType').value,number:el('BankNumber').value,holder:el('BankHolder').value,identification:el('BankId').value}),()=>'¿Habilitar estos datos de cobro para los anunciantes vinculados?');
 el('BankOff').onclick=async()=>{
  if(preview||!confirm('¿Eliminar los datos de cobro y desactivar las transferencias?'))return;
  try{await api({action:'bank',enabled:false});await load('Transferencias desactivadas.')}catch{say('Revisa si existen comprobantes pendientes antes de desactivar.')}
 };
 const amount=k=>Math.round(Number(el(k).value)*100);
 bind('Price',()=>({action:'rate',amount:amount('Rate')}),()=>'¿Publicar una mensualidad de '+money(amount('Rate'))+'?');
 bind('Account',()=>({action:'account',name:el('Name').value,contact:el('Contact').value,renew:el('Renew').value}),()=>'¿Guardar el contacto y la renovación de esta campaña?');
 bind('Payment',()=>({action:'payment',amount:amount('Amount'),date:el('Date').value,reference:el('Ref').value}),()=>'¿Confirmas que recibiste '+money(amount('Amount'))+' por '+(selected()?.title||el('Pick').selectedOptions[0]?.textContent||'esta campaña')+'?');
 el('Export').onclick=()=>{
  const csv=[['Fecha Loja','Vistas','Clics','Sesiones con clic','WhatsApp'],...rows].map(r=>r.join(',')).join('\r\n');
  const a=node('a','');a.download='publicidad-'+current()+'-'+range.from+'-'+range.to+'.csv';
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
 el('Pick').onchange=()=>simulation?load():render();
 el('Edit').onclick=()=>{if(selected())editCustomCampaign(current())};
 el('To').value=date();el('From').value=date().slice(0,8)+'01';
 el('Filters').onsubmit=e=>{e.preventDefault();load()};
 desk.ontoggle=()=>{if(desk.open){options();render();load()}};
 window.refreshAdDesk=()=>{if(desk.open&&!simulation){drawAlerts();const before=current();options();if(current()!==before)render()}};
 auth.onAuthStateChanged(user=>{linkVersion++;el('ViewerChoice').replaceChildren();el('ViewerState').textContent='';alertGeneration++;lastDay='';if(el('Due'))el('Due').textContent='';if(user)checkDue();version++;data=null;desk.open=false;el('Data').hidden=true;el('Pick').replaceChildren();['Warnings','Leads','History','Renewals','Chart','Totals','Income'].forEach(k=>el(k).replaceChildren());el('BankForm').reset();el('Transfers').replaceChildren();el('Account').reset();el('Payment').reset()});
})();
