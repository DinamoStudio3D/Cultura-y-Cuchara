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
  return {stats,rate:2500,clients:[{id:'sample-shop',name:'Ejemplo · Cafetería',contact:'Simulado',renew:to}],payments:[{date:to,campaign:'sample-shop',amount:2500,reference:'Ejemplo'}]};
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
 function render(){
  const id=current(),ad=selected();
  el('Edit').disabled=!ad||simulation;
  el('Period').textContent=ad?[ad.status==='published'&&ad.active?'Publicada':'Sin publicar',ad.startDate?.slice(0,10),ad.endDate?.slice(0,10)].join(' · '):'';
  if(!data)return;
  const year=range.to.slice(0,4),month=range.to.slice(0,7);
  rows=data.stats.filter(r=>r.campaign===id).sort((a,b)=>a.day.localeCompare(b.day)).map(r=>[r.day,r.views||0,r.clicks||0,r.clickers||0,r.whatsapp||0]);
  tiles('Totals',Object.fromEntries(['Vistas','Clics','Sesiones con clic por día (suma)','Clics a WhatsApp'].map((k,i)=>[k,rows.reduce((a,r)=>a+r[i+1],0)])));
  table('Chart',['Fecha','Vistas','Clics','Sesiones con clic','WhatsApp'],rows,true);
  el('Export').disabled=!rows.length||simulation;
  const sum=prefix=>money(data.payments.filter(p=>p.date.startsWith(prefix)).reduce((a,p)=>a+p.amount,0));
  tiles('Income',{[month]:sum(month),[year]:sum(year)});
  table('Renewals',['Anunciante','Renovación','Seguimiento'],data.clients.slice().sort((a,b)=>a.renew.localeCompare(b.renew)).map(c=>[c.name,c.renew,c.renew<date()?'Pendiente':Date.parse(c.renew)-Date.parse(date())<=604800000?'En 7 días o menos':'Programada']));
  el('Rate').value=data.rate/100;
  el('Client').hidden=id==='dinamo-home';
  const account=data.clients.find(c=>c.id===id);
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
   try{await api({id:current(),...fields()});await load('Guardado correctamente.')}
   catch(err){say(err.message==='409'?'Ese comprobante ya está registrado.':'No se pudo confirmar el cambio. Actualiza antes de repetirlo.');btn.disabled=false}
   el('Msg').scrollIntoView({block:'center'});
  };
 }
 const amount=k=>Math.round(Number(el(k).value)*100);
 bind('Price',()=>({action:'rate',amount:amount('Rate')}),()=>'¿Publicar una mensualidad de '+money(amount('Rate'))+'?');
 bind('Account',()=>({action:'account',name:el('Name').value,contact:el('Contact').value,renew:el('Renew').value}),()=>'¿Guardar el contacto y la renovación de esta campaña?');
 bind('Payment',()=>({action:'payment',amount:amount('Amount'),date:el('Date').value,reference:el('Ref').value}),()=>'¿Confirmas que recibiste '+money(amount('Amount'))+' por '+selected()?.title+'?');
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
 window.refreshAdDesk=()=>{if(desk.open&&!simulation){const before=current();options();if(current()!==before)render()}};
 auth.onAuthStateChanged(()=>{version++;data=null;desk.open=false;el('Data').hidden=true;el('Pick').replaceChildren();['History','Renewals','Chart','Totals','Income'].forEach(k=>el(k).replaceChildren());el('Account').reset();el('Payment').reset()});
})();
