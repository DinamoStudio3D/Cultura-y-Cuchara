(()=>{
 const panel=document.getElementById('myAdPanel');
 const field=k=>document.getElementById('ma'+k);
 const status=message=>field('Status').textContent=message;
 const date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Guayaquil'}).format(new Date());
 const fmt=s=>s?s.split('-').reverse().join('/'):'Por confirmar';
 const list=field('List');
 const preview=location.hostname.endsWith('.vercel.app');
 let generation=0,report;
 const node=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n};
 function clear(){
  report=null;field('Report').hidden=true;
  for(const id of ['Title','Dates','Totals','Payments'])field(id).replaceChildren();
 }
 async function call(user,body){
  const token=await user.getIdToken();
  const resp=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!resp.ok)throw new Error('unavailable');
  return resp.json();
 }
 async function refresh(){
  const seq=++generation,user=auth.currentUser;
  clear();
  const range={from:field('From').value,to:field('To').value},id=list.value;
  if(!user||!id)return;
  if(!range.from||!range.to||range.from>range.to||Date.parse(range.to)-Date.parse(range.from)>=366*86400000)return status('Elige un periodo válido de hasta 366 días.');
  status('Consultando tu campaña…');
  try{
   const demo=preview&&id==='@sample';
   const data=demo?{title:'Cafetería de ejemplo',state:'Simulación',start:range.from,end:range.to,renew:range.to,rows:[[range.from,124,16,12,8]],receipts:[{date:range.from,amount:2500}]}:
    await call(user,{action:'myAdReport',id,...range});
   if(seq!==generation||user!==auth.currentUser)return;
   status(demo?'Ejemplo de vista previa. Los datos son ficticios.':'Resultados del '+fmt(range.from)+' al '+fmt(range.to));
   field('Title').textContent=data.title;
   field('Dates').textContent=data.state+' · Vigencia del '+fmt(data.start)+' al '+fmt(data.end)+' · Renovación '+fmt(data.renew);
   ['Vistas','Clics','Sesiones con clic por día (suma)','Clics a WhatsApp'].forEach((label,i)=>{
    const tile=node('div',label);tile.className='maStat';
    tile.append(node('strong',data.rows.reduce((sum,r)=>sum+r[i+1],0)));field('Totals').append(tile);
   });
   if(!data.receipts.length)field('Payments').append(node('p','Todavía no hay pagos registrados.'));
   for(const payment of data.receipts)field('Payments').append(node('p',fmt(payment.date)+' · $'+(payment.amount/100).toFixed(2)+' USD'));
   report={title:data.title,id,range,rows:data.rows};
   field('PDF').hidden=demo||!data.rows.length;
   field('Report').hidden=false;
  }catch{if(seq===generation)status('No pudimos consultar esta campaña. Comprueba tu acceso y vuelve a intentar.')}
 }
 field('PDF').onclick=async()=>{
  if(!report||report.id==='@sample')return;
  field('PDF').disabled=true;
  try{await window.downloadAdReport(report)}catch{status('No se pudo generar el informe.')}
  finally{field('PDF').disabled=false}
 };
 field('Filters').onsubmit=e=>{e.preventDefault();refresh()};
 for(const key of ['From','To'])field(key).oninput=()=>{generation++;clear();status('Pulsa Consultar para actualizar el periodo.')};
 list.onchange=refresh;
 panel.ontoggle=()=>{if(panel.open)refresh();else{generation++;clear()}};
 auth.onAuthStateChanged(async user=>{
  const seq=++generation;
  panel.hidden=true;panel.open=false;clear();list.replaceChildren();status('');
  if(!user)return;
  field('From').value=date().slice(0,8)+'01';field('To').value=date();
  try{
   const data=await call(user,{action:'myAds'});
   if(seq!==generation||user!==auth.currentUser)return;
   for(const item of data.campaigns)list.add(new Option(item.name+' · '+item.id.slice(-6),item.id));
   if(preview)list.add(new Option('Ejemplo con datos ficticios','@sample'));
   panel.hidden=!list.options.length;
  }catch{
   if(seq===generation&&user===auth.currentUser&&preview){
    list.add(new Option('Ejemplo con datos ficticios','@sample'));panel.hidden=false;
   }
  }
 });
})();
