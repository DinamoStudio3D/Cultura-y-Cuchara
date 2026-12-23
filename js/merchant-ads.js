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
  field('Pay').reset();field('Pay').onsubmit=null;field('Bank').replaceChildren();field('Transfer').open=false;
  report=null;field('Report').hidden=true;
  for(const id of ['Title','Dates','Totals','Payments'])field(id).replaceChildren();
 }
 async function call(user,body){
  const token=await user.getIdToken();
  const resp=await fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!resp.ok)throw new Error('unavailable');
  return resp.json();
 }
 async function picture(file){
  if(!file||file.size>8388608||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('format');
  const bmp=await createImageBitmap(file);
  try{
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   for(const limit of [1800,1400,1100]){
    const scale=Math.min(1,limit/Math.max(bmp.width,bmp.height));
    canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,0,0,canvas.width,canvas.height);
    const jpeg=canvas.toDataURL('image/jpeg',0.84).split(',')[1];
    if(jpeg.length<=650000)return jpeg;
   }
   throw Error('format');
  }finally{bmp.close()}
 }
 function transfer(data,demo,user,id,seq,range){
  const form=field('Pay'),bank=field('Bank'),info=field('PayState'),notice=field('Notice');
  form.reset();bank.replaceChildren();notice.textContent='';
  const last=data.history?.[0],renew=!!data.paid;
  field('PayTitle').textContent=renew?'Renovar publicidad':'Pago por transferencia';
  form.hidden=true;
  if(last?.status==='pending'){info.textContent='Comprobante en revisión. Te avisaremos aquí cuando se confirme.';return}
  const msg=last?.status==='rejected'?'Comprobante rechazado. ':last?.status==='approved'?'Pago aprobado. ':'';
  if(!demo&&!data.bank){info.textContent=msg+'Transferencias no disponibles. Contacta a VisitaLoja.';return}
  if(renew&&!['Finalizada','Programada','En portada'].includes(data.state)&&!demo){info.textContent=msg+'Consulta con VisitaLoja para reactivar la campaña.';return}
  const cost=()=>Number(field('Months').value)*(demo?2500:data.monthly);
  field('Months').onchange=()=>field('Cost').textContent='$'+(cost()/100).toFixed(2)+' USD';
  field('Months').onchange();
  if(demo){info.textContent='Simulación sin envío. No uses datos bancarios ni comprobantes reales.'}
  else{
   info.textContent=msg+'Transfiere el total y adjunta el comprobante. La vigencia se actualiza tras la revisión.';
   const a=data.bank;
   for(const line of [a.bank,a.type+' · '+a.number,'Titular · '+a.holder,'Cédula o RUC · '+a.identification])bank.append(node('p',line));
  }
  field('Paid').max=field('Paid').value=date();
  field('Proof').required=!demo;field('Proof').disabled=demo;
  field('Send').textContent=demo?'Simular envío':'Enviar comprobante';
  field('Send').disabled=preview&&!demo;
  form.hidden=false;
  let key='';
  form.oninput=()=>{key=''};
  form.onsubmit=async e=>{
   e.preventDefault();
   if(generation!==seq||user!==auth.currentUser||field('Send').disabled)return;
   if(demo){info.textContent='Ejemplo en revisión. No se enviaron datos.';form.hidden=true;return}
   if(preview)return;
   const proof=field('Proof').files[0];
   key ||= crypto.randomUUID().replaceAll('-','');
   const body={id,...range,action:'transfer',kind:renew?'renew':'initial',months:Number(field('Months').value),amount:cost(),reference:field('Ref').value.trim(),date:field('Paid').value,bankVersion:data.bank.version,key};
   field('Send').disabled=true;notice.textContent='Preparando comprobante…';
   try{
    body.image=await picture(proof);
    if(generation!==seq||user!==auth.currentUser)return;
    await call(user,body);
    if(generation===seq){form.reset();form.hidden=true;info.textContent='Comprobante recibido. Consulta su estado aquí.'}
   }catch(err){
    if(generation!==seq)return;
    field('Send').disabled=false;
    notice.textContent=err.message==='format'?'Revisa el formato y el tamaño de la imagen.':'No se pudo confirmar la recepción. Actualiza y revisa el estado antes de repetir el envío.';
   }
  };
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
   const data=demo?{paid:true,title:'Cafetería de ejemplo',state:'Simulación',start:range.from,end:range.to,renew:range.to,rows:[[range.from,124,16,12,8]],receipts:[{date:range.from,amount:2500}]}:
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
   transfer(data,demo,user,id,seq,range);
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
