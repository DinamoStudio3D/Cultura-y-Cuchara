// Isolated harness. Never loads Firebase or writes production data.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function setup(){
 const data=new Map();
 const doc=path=>({
  path,collection:name=>({doc:k=>doc(path+'/'+name+'/'+k)}),
  get:async()=>({exists:data.has(path),data:()=>data.get(path)}),
  update:async value=>data.set(path,{...data.get(path),...value}),
  set:async (value,opts)=>data.set(path,opts?.merge?{...data.get(path),...value}:value)
 });
 const db={doc,collection:name=>({doc:key=>doc(name+'/'+key),
  get:async()=>({docs:[...data].filter(([path])=>path.startsWith(name+'/')).map(([path,v])=>({id:path.split('/')[1],data:()=>v}))}),
  where:(field,op,value)=>({get:async()=>({docs:[...data].filter(([path,v])=>path.startsWith(name+'/')&&v[field]===value).map(([path,v])=>({id:path.split('/')[1],data:()=>v}))})})}),
  runTransaction:fn=>fn({delete:r=>data.delete(r.path),get:r=>r.get(),create:(r,v)=>r.set(v),set:(r,v)=>{
   const prev=data.get(r.path)||{};
   for(const k in v)prev[k]=v[k]==='INC'?(prev[k]||0)+1:v[k];
   data.set(r.path,prev);
  }})};
 const process={env:{VERCEL_ENV:'preview'}};
 const module={};
 const mocks={'node:crypto':require('node:crypto'),'firebase-admin/firestore':{FieldValue:{increment:()=>'INC'}},
  '../api/_firebase-admin':{firestore:()=>db,authenticatedUser:async r=>({admin:r.admin,uid:r.uid})}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../server/publicidad.js'),'utf8'),{module,process,require:n=>mocks[n]});
 async function send(body,admin=true,uid='test'){
  let result;
  await module.exports({method:'POST',admin,uid,body,headers:{'content-type':'application/json','sec-fetch-site':'same-origin'}},
   {setHeader(){},status(n){result=n;return this},end(){},json(v){send.response=v}});
  return result;
 }
 return {send,data,process};
}
test('No access for nonadmins, no changes on preview, amounts in cents only',async()=>{
 const {send,data,process}=setup();
 const rate={action:'rate',amount:2500};
 assert.equal(await send(rate),403);
 process.env.VERCEL_ENV='production';
 assert.equal(await send(rate,false),403);
 assert.equal(await send({...rate,amount:-1}),400);
 assert.equal(data.size,0);
 assert.equal(await send(rate),200);
 assert.equal(data.get('settings/homeAdRate').cents,2500);
});
test('Payments require an account and a distinct receipt per campaign',async()=>{
 const {send,data,process}=setup();process.env.VERCEL_ENV='production';
 const id='abc',payment={id,action:'payment',date:'2020-01-01',reference:'A1',amount:2500};
 assert.equal(await send(payment),400);
 data.set('siteContent/customCampaigns',{items:[{id,sponsoredHome:true}]});
 assert.equal(await send({action:'account',id,name:'Test',contact:'Example',renew:'2027-01-01'}),200);
 assert.equal(await send(payment),200);
 assert.equal(await send({...payment,reference:' a1 '}),409);
 assert.equal([...data.keys()].filter(k=>k.startsWith('adPayments/')).length,1);
});
test('Only active advertisements count. Two clicks in the same session count once as a session',async()=>{
 const {send,data,process}=setup();
 const b={action:'event',visitor:'a'.repeat(32),kind:'click',id:'dinamo-home'};
 await send(b);assert.equal(data.size,0);
 process.env.VERCEL_ENV='production';
 await send({...b,id:'unknown'});assert.equal(data.size,0);
 await send(b);await send(b);await send({...b,kind:'view'});
 const stat=[...data.values()].find(v=>v.campaign===b.id);
 assert.deepEqual([stat.views,stat.clicks,stat.clickers,stat.whatsapp],[1,2,1,2]);
});
const lead={action:'apply',key:'1'.repeat(32),months:2,total:5000,company:'Local',phone:'0991234567',person:'Cliente',start:'2030-01-31',details:'Oferta privada'};
test('Preview never persists a request and the server verifies the total',async()=>{
 const {send,process,data}=setup();
 assert.equal(await send(lead,false),200);assert.equal(data.size,0);
 process.env.VERCEL_ENV='production';
 assert.equal(await send({...lead,total:5},false),409);
 assert.equal(await send({...lead,phone:'invalid'},false),400);
 assert.equal(await send(lead,false),200);assert.equal(await send(lead,false),200);
 assert.equal(data.size,1);
});
test('Approval is private, conversion creates one inactive draft without private text',async()=>{
 const {send,process,data}=setup();process.env.VERCEL_ENV='production';
 await send(lead,false);
 const review={action:'review',key:lead.key,status:'approved'};
 assert.equal(await send(review,false),403);
 assert.equal(await send({...review,status:'draft'}),409);
 assert.equal(await send(review),200);
 assert.equal(data.size,1);
 assert.equal(await send({...review,status:'draft'}),200);
 const draft=data.get('siteContent/customCampaigns').items[0];
 assert.equal(draft.active,false);assert.equal(draft.status,'draft');
 assert.equal(draft.endDate,'2030-03-30T23:59:59-05:00');
 assert.equal(JSON.stringify(draft).includes(lead.phone),false);
 assert.equal(JSON.stringify(draft).includes(lead.details),false);
 assert.equal(await send({...review,status:'draft'}),409);
});
test('Rejected request cannot create a campaign',async()=>{
 const {send,process,data}=setup();process.env.VERCEL_ENV='production';await send(lead,false);
 const review={action:'review',key:lead.key,status:'rejected'};
 assert.equal(await send(review),200);
 assert.equal(await send({...review,status:'draft'}),409);
 assert.equal(data.size,1);
});
test('Advertisers see only linked campaigns and never receive references, contact or staff IDs',async()=>{
 const {send,data,process}=setup();process.env.VERCEL_ENV='production';
 const grant={action:'viewer',id:'spot',uid:'alice',place:'shop'};
 const report={action:'myAdReport',id:'spot',from:'2025-01-01',to:'2025-01-31'};
 data.set('adAccounts/spot',{name:'Shop',contact:'SECRET'});
 data.set('adAccounts/other',{name:'SECRET',viewerUid:'bob',viewerPlace:'shop'});
 for(const uid of ['alice','bob'])data.set('missionRewardMerchants/'+uid,{active:true,placeIds:['shop']});
 data.set('adPayments/r1',{campaign:'spot',date:'2025-01-03',amount:2500,reference:'SECRET',by:'SECRET'});
 data.set('adPayments/r2',{campaign:'other',date:'2025-01-03',amount:9999});
 data.set('adDaily/d',{campaign:'spot',day:'2025-01-04',views:24});
 assert.equal(await send(grant,false,'alice'),403);
 assert.equal(await send({...grant,place:'unrelated'}),403);
 assert.equal(await send(grant),200);
 assert.equal(await send({action:'myAds'},false,'alice'),200);
 assert.equal(send.response.campaigns.length,1);
 assert.equal(send.response.campaigns[0].id,'spot');
 assert.equal(await send(report,false,'bob'),403);
 assert.equal(await send(report,false,'alice'),200);
 assert.equal(send.response.rows[0][1],24);
 assert.equal(send.response.receipts.length,1);
 assert.equal(JSON.stringify(send.response).includes('SECRET'),false);
 data.set('businessAccess/alice_shop',{active:false});
 assert.equal(await send(report,false,'alice'),403);
 data.delete('businessAccess/alice_shop');
 assert.equal(await send({...grant,uid:null}),200);
 assert.equal(await send(report,false,'alice'),403);
 assert.equal(await send(grant),200);
 data.set('missionRewardMerchants/alice',{active:false,placeIds:['shop']});
 assert.equal(await send(report,false,'alice'),403);
});
function banking(){
 const env=setup(),{data}=env;
 data.set('missionRewardMerchants/alice',{active:true,placeIds:['shop']});
 data.set('adAccounts/spot',{viewerUid:'alice',viewerPlace:'shop',name:'Ejemplo',renew:'2040-02-01'});
 data.set('adPrivate/bank',{version:1,enabled:true,number:'private'});
 data.set('siteContent/customCampaigns',{items:[{id:'spot',active:true,status:'published',sponsoredHome:true,startDate:'2040-01-01T00:00:00-05:00',endDate:'2040-01-31T23:59:59-05:00'}]});
 env.request={action:'transfer',kind:'renew',key:'4'.repeat(32),id:'spot',months:1,amount:2500,reference:'ABC',date:'2025-01-01',bankVersion:1,image:'/9j/'+'a'.repeat(320)};
 env.approval={action:'decideTransfer',key:env.request.key,decision:'approve'};
 return env;
}
test('Proof is private, preview cannot write, renewal is idempotent and preserves campaign start',async()=>{
 const {send,process,data,request,approval}=banking();
 assert.equal(await send(request,false,'alice'),403);
 process.env.VERCEL_ENV='production';
 assert.equal(await send({...request,amount:5},false,'alice'),409);
 assert.equal(await send({...request,bankVersion:2},false,'alice'),409);
 assert.equal(await send({...request,image:'bad'},false,'alice'),400);
 assert.equal(await send(request,false,'bob'),403);
 assert.equal(await send(request,false,'alice'),200);
 assert.equal(await send(request,false,'alice'),200);
 assert.equal(await send({...request,key:'5'.repeat(32)},false,'alice'),409);
 assert.equal(await send({action:'proof',key:request.key},false,'alice'),403);
 assert.equal(await send({action:'proof',key:request.key}),200);
 assert.equal(await send(approval,false,'alice'),403);
 assert.equal(await send(approval),200);
 assert.equal(await send(approval),409);
 assert.equal(data.has('adProofs/'+request.key),false);
 assert.equal(data.has('adPending/spot'),false);
 const ad=data.get('siteContent/customCampaigns').items[0];
 assert.equal(ad.startDate,'2040-01-01T00:00:00-05:00');
 assert.equal(ad.endDate,'2040-02-29T23:59:59-05:00');
 assert.equal(data.get('adAccounts/spot').renew,'2040-03-01');
 assert.equal([...data.keys()].filter(k=>k.startsWith('adPayments/')).length,1);
 assert.equal(await send({...request,key:'6'.repeat(32)},false,'alice'),409);
});
test('Rejecting a transfer never changes dates or income',async()=>{
 const {send,process,data,request,approval}=banking();process.env.VERCEL_ENV='production';
 assert.equal(await send(request,false,'alice'),200);
 assert.equal(await send({...approval,decision:'reject'}),200);
 assert.equal(await send(approval),409);
 assert.equal(data.get('adAccounts/spot').renew,'2040-02-01');
 assert.equal([...data.keys()].some(k=>k.startsWith('adPayments/')),false);
 assert.equal(data.has('adProofs/'+request.key),false);
});
test('Payment on a draft does not publish it',async()=>{
 const {send,process,data,request,approval}=banking();process.env.VERCEL_ENV='production';
 const ad=data.get('siteContent/customCampaigns').items[0];
 ad.active=false;ad.status='draft';
 assert.equal(await send(request,false,'alice'),409);
 assert.equal(await send({...request,kind:'initial'},false,'alice'),200);
 assert.equal(await send(approval),200);
 assert.equal(data.get('siteContent/customCampaigns').items[0].active,false);
});
test('Reservas privadas, exclusividad, cancelación y rotación',async()=>{
 const {send,data,process}=setup();
 const a={action:'bookSlot',key:'a'.repeat(36),client:'Café',slot:'bienvenida',start:'2098-01-01',end:'2098-01-05'};
 const b={...a,key:'b'.repeat(36),client:'Hotel',start:a.end};
 assert.equal(await send(a),403);
 process.env.VERCEL_ENV='production';
 assert.equal(await send({action:'bookingInfo'},false),403);
 assert.equal(await send(a,false),403);
 assert.equal(await send({...a,start:'2098-02-30'}),400);
 data.set('settings/announcements',{active:true,items:[{popupActive:true,popupStartsAt:'2098-01-05T23:00:00-05:00'}]});
 assert.equal(await send(a),409);
 data.delete('settings/announcements');
 assert.equal(await send(a),200);
 assert.equal(await send(b),409);
 assert.equal(await send({action:'cancelSlot',key:a.key}),200);
 assert.equal(await send(b),200);
 assert.equal(await send({...a,slot:'portada',key:'c'.repeat(36)}),200);
 assert.equal(await send({...b,slot:'portada',key:'d'.repeat(36)}),200);
 assert.equal(await send({...b,slot:'portada',key:'e'.repeat(36)}),409);
 assert.equal(await send({action:'bookingInfo'}),200);
 assert.equal(send.response.items.length,3);
 assert.equal([...data.keys()].some(k=>k.startsWith('settings/')),false);
});
test('Tarifas sin sobrescrituras simultáneas ni datos privados',async()=>{
 const {send,data,process}=setup();
 process.env.VERCEL_ENV='production';
 const rate={action:'slotPrice',slot:'bienvenida',amount:1000,previous:null,client:'Privado'};
 assert.equal(await send(rate,false),403);
 assert.equal(await send(rate),200);
 assert.equal(await send({...rate,amount:2000}),409);
 assert.equal(JSON.stringify(data.get('settings/adSlotRates')),'{"bienvenida":1000}');
 assert.equal(await send({...rate,amount:null,previous:1000}),200);
 assert.equal(await send({...rate,slot:'portada',previous:2500,amount:null}),400);
 assert.equal(await send({...rate,slot:'portada',previous:2500}),200);
 assert.equal(data.get('settings/homeAdRate').cents,1000);
});
test('Aprobar una solicitud crea una sola reserva y respeta la agenda de bienvenida',async()=>{
 const {send,data,process}=setup();
 process.env.VERCEL_ENV='production';
 const a={...lead,slot:'bienvenida',start:'2098-03-01',months:1,end:'2098-03-31',total:null};
 const b={...a,key:'2'.repeat(32),company:'Otro'};
 const approve={action:'decideSlot',status:'approved',id:a.key};
 assert.equal(await send({...a,total:20}),409);
 assert.equal(await send({...a,end:'2098-04-01'}),400);
 assert.equal(await send(a,false),200);
 assert.equal(await send(b,false),200);
 assert.equal(await send(approve,false),403);
 assert.equal(await send({action:'review',key:a.key,status:'approved'}),409);
 assert.equal(await send({...approve,status:'changes'}),200);
 assert.equal(await send(approve),200);
 assert.equal(await send(approve),409);
 assert.equal(await send({...approve,id:b.key}),409);
 assert.equal(data.get('adRequests/'+b.key).status,'pending');
 assert.equal(data.get('adBookings/calendar').items.length,1);
 assert.equal(await send({action:'cancelSlot',key:'req-'+a.key}),200);
 assert.equal(data.get('adRequests/'+a.key).status,'cancelled');
 assert.equal(await send({...approve,id:b.key,status:'rejected'}),200);
 assert.equal(await send({...approve,id:b.key}),409);
});
test('Tarifas de bienvenida y portada se validan en el servidor',async()=>{
 const {send,data,process}=setup();
 process.env.VERCEL_ENV='production';
 data.set('settings/adSlotRates',{premio:2000});
 const prize={...lead,key:'3'.repeat(32),slot:'premio',months:1,start:'2098-03-01',end:'2098-03-15',total:2000};
 assert.equal(await send({...prize,total:null}),400);
 assert.equal(await send(prize,false),400);
 assert.equal(await send({...prize,action:'bookSlot',key:'e'.repeat(36),client:'Local'}),400);
 assert.equal(await send({action:'slotPrice',slot:'premio',previous:2000,amount:1000}),400);
 assert.equal(await send({...prize,slot:'bienvenida',total:null,end:'2098-03-31'}),200);
 const banner={...prize,key:'4'.repeat(32),slot:'portada',months:2,end:'2098-04-30',total:5000};
 assert.equal(await send(banner,false),200);
 assert.equal(await send({action:'decideSlot',status:'approved',id:banner.key}),200);
 assert.equal(await send({action:'bookingInfo'}),200);
 assert.equal(send.response.inbox.length,2);
 assert.equal(send.response.items[0].client,lead.company);
 assert.equal(data.has('siteContent/customCampaigns'),false);
 assert.equal(await send({action:'review',key:banner.key,status:'draft'}),200);
 assert.equal(data.get('siteContent/customCampaigns').items[0].active,false);
});
test('Las alianzas institucionales no son espacios comerciales',async()=>{
 const {send,process,data}=setup();
 process.env.VERCEL_ENV='production';
 const entry={slot:'alianza',start:'2098-03-01',end:'2098-03-31'};
 assert.equal(await send({...lead,...entry,months:1,total:null},false),400);
 assert.equal(await send({...entry,action:'bookSlot',client:'Ejemplo',key:'b'.repeat(36)}),400);
 assert.equal(await send({action:'slotPrice',slot:'alianza',previous:null,amount:1500}),400);
 assert.equal(data.size,0);
});
test('Resumen financiero privado sin teléfonos ni referencias de pago',async()=>{
 const {data,send}=setup();
 data.set('adAccounts/a',{name:'Local',contact:'Privado'});
 data.set('adPayments/p',{date:'2026-05-01',amount:1000,campaign:'a',reference:'Privado'});
 data.set('adRequests/1',{company:'Local',phone:'Privado',status:'draft',total:2500,campaign:'a',approvedAt:1000});
 data.set('adRequests/2',{company:'Otro',status:'pending',total:9000});
 const body={action:'commercialOverview'};
 assert.equal(await send(body,false),403);
 assert.equal(await send(body),200);
 assert.equal(send.response.sales.length,1);
 assert.equal(send.response.payments.length,1);
 assert.equal(JSON.stringify(send.response).includes('Privado'),false);
});
test('Cortes de Loja, pago parcial y reservas sin valor',()=>{
 const summary=require('../js/centro-comercial.js');
 const now=Date.parse('2027-01-01T05:20:00Z');
 const result=summary({accounts:[{id:'a',name:'Café',renew:'2027-01-06'}],payments:[{campaign:'a',date:'2026-12-31',amount:1000},{campaign:'a',date:'2027-01-01',amount:500}],sales:[{campaign:'a',total:2500,at:now-3600000},{total:null,at:now},{total:3000,at:now,campaign:null}],manual:[{name:'Local'}]},[{name:'Casa',history:[{at:now-3600000,amount:1200},{at:now,amount:700}]}],'2027-01',now);
 assert.equal(result.annual,1200);assert.equal(result.balances[0].amount,1000);
 assert.equal(result.rows.length,2);assert.equal(result.sales.length,1);
 assert.equal(result.due.length,1);assert.equal(result.review.length,3);
});
test('Notas privadas por contrato, sin duplicación al reintentar',async()=>{
 const {send,data,process}=setup();
 data.set('adAccounts/local',{contact:'0990000000'});
 const req={action:'clientNote',kind:'advert',key:'local',text:'Confirmar fecha',nonce:'a'.repeat(36)};
 assert.equal(await send(req),403);
 process.env.VERCEL_ENV='production';
 assert.equal(await send(req,false),403);
 assert.equal(await send(req),200);assert.equal(await send(req),200);
 assert.equal(send.response.items.length,1);
 assert.equal(await send({...req,action:'clientHistory'},false),403);
 assert.equal(await send({...req,key:'../local'}),400);
 assert.equal(data.get('adAccounts/local').items,undefined);
});
test('El flotante cuenta solo anuncios habilitados y separa los clics del banner',async()=>{
 const {send,data,process}=setup();
 process.env.VERCEL_ENV='production';
 const event={action:'event',id:'abc',placement:'welcome',kind:'view',visitor:'1'.repeat(32)};
 const item={id:'abc',popupActive:true,popupTitle:'Ejemplo',popupWhatsapp:'https://wa.me/593000000000'};
 data.set('settings/announcements',{active:false,items:[item]});
 assert.equal(await send(event,false),204);
 assert.equal(data.size,1);
 data.set('settings/announcements',{active:true,items:[item]});
 assert.equal(await send(event,false),204);
 assert.equal(await send({...event,kind:'click'},false),204);
 const daily=[...data.entries()].filter(([path])=>path.startsWith('welcomeDaily/')&&path.split('/').length===2);
 assert.equal(daily.length,1);
 assert.equal(daily[0][1].views,1);
 assert.equal(daily[0][1].clicks,1);
 assert.equal(daily[0][1].whatsapp,1);
 assert.equal([...data.keys()].some(k=>k.startsWith('adDaily/')),false);
 assert.equal(await send({action:'welcomeReport'},false),403);
});
test('Cortesías gratuitas privadas, con revisión manual sin generar reservas ni cobros',async()=>{
 const {send,data,process}=setup();
 const gift={action:'proposeGift',key:'d'.repeat(32),company:'Local',person:'Ejemplo',phone:'0991234567',gift:'Café',quantity:5,conditions:'De lunes a jueves',start:'2098-02-01',end:'2098-02-05',consent:true,amount:2000,status:'agreed'};
 assert.equal(await send(gift,false),200);assert.equal(data.size,0);
 process.env.VERCEL_ENV='production';
 for(const bad of [{quantity:-1},{consent:false},{end:'2097-12-01'}])assert.equal(await send({...gift,...bad},false),400);
 for(let i=0;i<2;i++)assert.equal(await send(gift,false),200);
 assert.equal(data.size,1);
 assert.equal(await send({action:'giftList'},false),403);
 assert.equal(await send({action:'giftList'}),200);
 assert.equal(send.response.items.length,1);
 assert.equal(send.response.items[0].amount,undefined);assert.equal(send.response.items[0].status,'pending');
 const next={action:'giftReview',key:gift.key,previous:'pending',status:'talking'};
 assert.equal(await send(next,false),403);
 assert.equal(await send({...next,status:'agreed'}),409);
 assert.equal(await send(next),200);assert.equal(await send(next),409);
 assert.equal(await send({...next,previous:'talking',status:'agreed'}),200);
 assert.equal(data.size,1);
 assert.equal(await send({action:'commercialOverview'}),200);
 assert.equal(send.response.sales.length,0);
});
