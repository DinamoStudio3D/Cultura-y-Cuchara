"use strict";
const {firestore, authenticatedUser}=require('../api/_firebase-admin');
const {createHash}=require('node:crypto');
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Guayaquil'}).format(new Date());
const validDate=s=>typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
const id=s=>typeof s==='string' && /^[\w-]{1,90}$/.test(s);
const cents=n=>Number.isSafeInteger(n)&&n>0&&n<=10000000;
const clean=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
const check=(ok,status=400)=>{if(!ok)throw Object.assign(new Error('Invalid request'),{status})};
const digest=s=>createHash('sha256').update(s).digest('hex');
const quota=new Map();
function allowed(req){
 const now=Date.now(), key=digest(String(req.headers['x-real-ip']||req.socket?.remoteAddress||''));
 if(quota.size>4000)quota.clear();
 let q=quota.get(key);
 if(!q||now>=q.until){q={until:now+60000,count:0};quota.set(key,q)}
 return ++q.count<=90;
}
async function record(req,b){
 check(id(b.id)&&['view','click'].includes(b.kind)&&typeof b.visitor==='string'&&/^[a-f0-9]{32}$/.test(b.visitor));
 check(allowed(req),429);
 const db=firestore(), today=day();
 const welcome=b.placement==='welcome';
 let ad,statKey;
 if(welcome){
  const q=await db.doc('settings/announcements').get();
  const data=q.exists?q.data():{active:true,items:[{...(await db.doc('settings/main').get()).data(),id:'legacy'}]};
  const now=Date.now();
  const current=data?.active===true&&Array.isArray(data.items)&&data.items.find(a=>a?.popupActive===true&&(!a.popupStartsAt||Date.parse(a.popupStartsAt)<=now)&&(!a.popupEndsAt||Date.parse(a.popupEndsAt)>now));
  if(!current||current.id!==b.id||(b.kind==='click'&&!current.popupWhatsapp))return;
  ad={title:String(current.popupTitle||'Anuncio de bienvenida').slice(0,120),primaryButtonUrl:current.popupWhatsapp};
  statKey=digest(JSON.stringify([current.id,ad.title,current.popupStartsAt,current.popupEndsAt])).slice(0,32);
 }else{
 const campaigns=(await db.doc('siteContent/customCampaigns').get()).data()?.items||[];
 const live=campaigns.filter(c=>c?.sponsoredHome===true&&c.active===true&&c.status==='published'&&c.title&&c.primaryButtonLabel&&c.primaryButtonUrl&&c.primaryButtonUrl!=='#'&&Date.parse(c.startDate)<=Date.now()&&Date.now()<=Date.parse(c.endDate));
 ad=live.length?live.find(c=>c.id===b.id):b.id==='dinamo-home'?{primaryButtonUrl:'https://wa.me/'}:null;
 statKey=b.id;
 }
 if(!ad)return;
 const click=b.kind==='click';
 const wa=click&&/^https?:\/\/(?:wa\.me|(?:api\.|www\.|web\.)?whatsapp\.com)(?:[/?#]|$)/i.test(ad.primaryButtonUrl);
 const stat=db.doc((welcome?'welcomeDaily/':'adDaily/')+today+'_'+statKey);
 // Only daily, campaign-specific pseudonyms. No contact or raw IP in the reports.
 const seen=stat.collection('browsers').doc(digest(today+'/'+b.id+'/'+b.visitor));
 const {FieldValue}=require('firebase-admin/firestore');
 await db.runTransaction(async tx=>{
  const old=(await tx.get(seen)).data()||{};
  const inc=FieldValue.increment(1);
  const patch={day:today,campaign:statKey,...(welcome?{title:ad.title}:{})};
  if(click){
   if((old.clicks||0)>=10)return;
   patch.clicks=inc;if(!old.clicks)patch.clickers=inc;if(wa)patch.whatsapp=inc;
  }else{
   if((old.views||0)>=30)return;
   patch.views=inc;
  }
  tx.set(stat,patch,{merge:true});
  tx.set(seen,{[click?'clicks':'views']:inc,expiresAt:new Date(Date.now()+172800000)},{merge:true});
 });
}
const requestsPerIp=new Map();
const adSlots=['bienvenida','portada'];
function limitSubmission(req){
 const ip=digest(String(req.headers['x-real-ip']||req.socket?.remoteAddress||''));
 const now=Date.now();
 if(requestsPerIp.size>3000)requestsPerIp.clear();
 let limit=requestsPerIp.get(ip);
 if(!limit||limit.until<=now){limit={count:0,until:now+600000};requestsPerIp.set(ip,limit)}
 check(++limit.count<=6,429);
 return now;
}
async function proposeGift(req,b){
 check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key)&&!b.website);
 check(clean(b.company,80)&&clean(b.person,70)&&clean(b.gift,140)&&typeof b.phone==='string'&&/^\+?[0-9]{8,15}$/.test(b.phone));
 check(Number.isInteger(b.quantity)&&b.quantity>=1&&b.quantity<=10000&&validDate(b.start)&&validDate(b.end)&&b.start>=day()&&b.end>=b.start);
 check(typeof b.conditions==='string'&&b.conditions.length<=350&&b.consent===true);
 if(process.env.VERCEL_ENV!=='production')return {preview:true};
 limitSubmission(req);
 const db=firestore(),ref=db.doc('giftProposals/'+b.key);
 await db.runTransaction(async tx=>{
  if((await tx.get(ref)).exists)return;
  tx.create(ref,{company:b.company.trim(),person:b.person.trim(),phone:b.phone,gift:b.gift.trim(),quantity:b.quantity,start:b.start,end:b.end,conditions:b.conditions.trim(),received:Date.now(),status:'pending',consent:true});
 });
 return {code:b.key.slice(0,10).toUpperCase()};
}
async function submitRequest(req,b){
 const modern=b.slot!==undefined;
 check([1,2,3].includes(b.months));
 if(modern){
  check(adSlots.includes(b.slot)&&validDate(b.start)&&validDate(b.end)&&b.end>=b.start);
  check(b.end===period(b.start,b.months).end);
 }
 check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key)&&!b.website);
 check(clean(b.company,80)&&clean(b.person,70)&&typeof b.phone==='string'&&/^\+?[0-9]{8,15}$/.test(b.phone));
 check([1,2,3].includes(b.months)&&typeof b.details==='string'&&b.details.length<=350);
 check(b.start===''||(validDate(b.start)&&b.start>=day()&&b.start<'2099-01-01'));
 if(process.env.VERCEL_ENV!=='production')return {preview:true};
 const now=limitSubmission(req);
 const db=firestore(),ref=db.doc('adRequests/'+b.key);
 await db.runTransaction(async tx=>{
  const existing=await tx.get(ref);
  if(existing.exists)return;
  const rate=!modern||b.slot==='portada'?(await tx.get(db.doc('settings/homeAdRate'))).data()?.cents??2500:
   (await tx.get(db.doc('settings/adSlotRates'))).data()?.[b.slot]??null;
  const total=rate===null?null:rate*b.months;
  check((rate===null||cents(rate))&&b.total===total,409);
  tx.create(ref,{company:b.company.trim(),person:b.person.trim(),phone:b.phone,months:b.months,
   ...(modern?{flow:'slots',slot:b.slot,end:b.end}:{}),
   start:b.start,details:b.details.trim(),total,status:'pending',received:now});
 });
 return {code:b.key.slice(0,10).toUpperCase()};
}
function period(start,months){
 const first=new Date(start+'T00:00:00Z');
 const next=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+months,1));
 const last=new Date(Date.UTC(next.getUTCFullYear(),next.getUTCMonth()+1,0));
 next.setUTCDate(Math.min(first.getUTCDate(),last.getUTCDate()));
 return {renew:next.toISOString().slice(0,10),end:new Date(+next-86400000).toISOString().slice(0,10)};
}
async function review(db,b,user){
 check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key)&&['approved','rejected','draft'].includes(b.status));
 const ref=db.doc('adRequests/'+b.key),catalog=db.doc('siteContent/customCampaigns');
 return db.runTransaction(async tx=>{
  const lead=(await tx.get(ref)).data();
  check(lead&&(lead.flow!=='slots'||(lead.slot==='portada'&&b.status==='draft'))&&lead.status===(b.status==='draft'?'approved':'pending'),409);
  const patch={status:b.status,reviewedBy:user.uid,reviewedAt:Date.now()};
  if(b.status==='approved')patch.approvedAt=patch.reviewedAt;
  if(b.status==='draft'&&!lead.approvedAt&&lead.reviewedAt)patch.approvedAt=lead.reviewedAt;
  let items;
  if(b.status==='draft'){
   const start=lead.start&&lead.start>day()?lead.start:day();
   const {renew,end}=period(start,lead.months);
   const doc=await tx.get(catalog);
   items=doc.exists?doc.data().items:[];
   const key='sponsor-'+b.key;
   check(Array.isArray(items)&&!items.some(i=>i.id===key||i.slug===key),409);
   // No free-form applicant text or private contacts in the public document.
   items=[...items,{id:key,slug:key,name:'Patrocinio '+b.key.slice(0,10).toUpperCase(),title:'Anuncio por revisar',
    sponsoredHome:true,status:'draft',active:false,order:items.length+1,description:'',
    startDate:start+'T00:00:00-05:00',endDate:end+'T23:59:59-05:00',primaryButtonLabel:'Más información',primaryButtonUrl:''}];
   tx.set(catalog,{items,updatedAt:new Date()},{merge:true});
   tx.create(db.doc('adAccounts/'+key),{name:lead.company,contact:lead.person+' · '+lead.phone,renew,by:user.uid});
   patch.campaign=key;
  }
  tx.set(ref,patch,{merge:true});
  return items?{items,campaign:patch.campaign}:{};
 });
}
async function canSee(db,uid,place,profile){
 if(!profile?.active||profile.active!==true||!Array.isArray(profile.placeIds)||!profile.placeIds.includes(place))return false;
 if(!/^[\w-]{1,180}$/.test(place)||typeof place!=='string')return false;
 const owner=await db.doc('businessAccess/'+uid+'_'+place).get();
 if(!owner.exists)return true;
 const access=owner.data();
 return access.active===true&&access.role==='owner'&&access.uid===uid&&access.placeId===place;
}
const bankInfo=db=>db.doc('adPrivate/bank');
const proofKey=r=>digest('bank|'+r.trim().toLowerCase());
const transferRef=(db,key)=>db.doc('adTransfers/'+key);
const validKey=k=>typeof k==='string'&&/^[a-f0-9]{32}$/.test(k);
async function submitTransfer(db,b,uid,account){
 check(process.env.VERCEL_ENV==='production',403);
 check(validKey(b.key)&&clean(b.reference,80)&&validDate(b.date)&&b.date<=day()&&[1,2,3].includes(b.months));
 check(typeof b.image==='string'&&b.image.length>=256&&b.image.length<=650000&&/^\/9j\/[A-Za-z0-9+/]+=*$/.test(b.image)&&b.image.length%4===0);
 check(['initial','renew'].includes(b.kind)&&allowedTransfer(b));
 const ref=transferRef(db,b.key),lock=db.doc('adPending/'+b.id),proof=db.doc('adProofs/'+b.key);
 return db.runTransaction(async tx=>{
  const existing=(await tx.get(ref)).data();
  if(existing){check(existing.uid===uid&&existing.campaign===b.id,409);return {status:existing.status}}
  const acc=(await tx.get(db.doc('adAccounts/'+b.id))).data();
  check(acc?.viewerUid===uid&&acc.viewerPlace===account.viewerPlace,403);
  const bank=(await tx.get(bankInfo(db))).data();
  check(bank?.enabled&&bank.version===b.bankVersion,409);
  const amount=((await tx.get(db.doc('settings/homeAdRate'))).data()?.cents??2500)*b.months;
  check(cents(amount)&&amount===b.amount,409);
  const ad=(await tx.get(db.doc('siteContent/customCampaigns'))).data()?.items?.find(c=>c.id===b.id&&c.sponsoredHome);
  check(ad&&(!acc.hasPayment||b.kind==='renew')&&(b.kind!=='renew'||ad.status==='published'&&ad.active),409);
  check(!(await tx.get(lock)).exists,409);
  check(!(await tx.get(db.doc('adBankReferences/'+proofKey(b.reference)))).exists,409);
  check(!(await tx.get(db.doc('adPayments/'+digest(b.id+'|'+b.reference.trim().toLowerCase())))).exists,409);
  tx.create(ref,{uid,campaign:b.id,reference:b.reference.trim(),date:b.date,amount,months:b.months,kind:b.kind,status:'pending',created:Date.now(),end:ad.endDate,start:ad.startDate,bankVersion:b.bankVersion});
  tx.create(lock,{key:b.key});
  tx.create(proof,{image:b.image});
  return {status:'pending'};
 });
}
function allowedTransfer(b){return !/[\x00-\x1f]/.test(b.reference)}
async function decideTransfer(db,b,adminId){
 check(validKey(b.key)&&['approve','reject'].includes(b.decision));
 const ref=transferRef(db,b.key);
 return db.runTransaction(async tx=>{
  const t=(await tx.get(ref)).data();
  check(t?.status==='pending',409);
  const lock=db.doc('adPending/'+t.campaign);
  check((await tx.get(lock)).data()?.key===b.key,409);
  let items;
  if(b.decision==='approve'){
   const receipt=db.doc('adPayments/'+digest(t.campaign+'|'+t.reference.toLowerCase()));
   const unique=db.doc('adBankReferences/'+proofKey(t.reference));
   const account=db.doc('adAccounts/'+t.campaign), catalog=db.doc('siteContent/customCampaigns');
   const client=(await tx.get(account)).data();
   const bank=(await tx.get(bankInfo(db))).data();
   check(bank?.version===t.bankVersion&&client?.viewerUid===t.uid,409);
   check(!(await tx.get(receipt)).exists&&!(await tx.get(unique)).exists,409);
   const ads=(await tx.get(catalog)).data()?.items||[];
   const ad=ads.find(c=>c.id===t.campaign&&c.sponsoredHome);
   check(ad&&ad.endDate===t.end&&ad.startDate===t.start,409);
   const renewal=t.kind==='renew';
   check(renewal?ad.active&&ad.status==='published':!client.hasPayment,409);
   const end=ad.endDate.slice(0,10),start=ad.startDate.slice(0,10);
   check(validDate(start)&&validDate(end));
   const next=new Date(Date.parse(end)+86400000).toISOString().slice(0,10);
   const base=renewal?(end>=day()?next:day()):(start>day()?start:day());
   const dates=period(base,t.months);
   check(validDate(dates.end)&&validDate(dates.renew));
   const keepStart=renewal&&end>=day()||!renewal&&ad.active&&ad.status==='published'&&end>=day();
   const newEnd=!renewal&&ad.status==='published'&&end>dates.end?end:dates.end;
   items=ads.map(a=>a.id!==t.campaign?a:{...a,startDate:keepStart?a.startDate:base+'T00:00:00-05:00',endDate:newEnd+'T23:59:59-05:00'});
   tx.set(catalog,{items,updatedAt:new Date()},{merge:true});
   tx.set(account,{hasPayment:true,renew:new Date(Date.parse(newEnd)+86400000).toISOString().slice(0,10)},{merge:true});
   tx.create(receipt,{campaign:t.campaign,amount:t.amount,reference:t.reference,date:t.date,by:adminId,created:new Date(),transfer:b.key});
   tx.create(unique,{key:b.key});
  }
  tx.set(ref,{status:b.decision==='approve'?'approved':'rejected',reviewedAt:Date.now(),by:adminId},{merge:true});
  tx.delete(lock);tx.delete(db.doc('adProofs/'+b.key));
  return items?{items}:{};
 });
}
async function advertiser(req,b){
 const {uid}=await authenticatedUser(req),db=firestore();
 const profile=(await db.doc('missionRewardMerchants/'+uid).get()).data();
 check(profile?.active===true,403);
 const accounts=db.collection('adAccounts');
 if(b.action==='myAds'){
  const linked=await accounts.where('viewerUid','==',uid).get();
  const visible=[];
  for(const entry of linked.docs){
   const a=entry.data();
   if(a.viewerUid===uid&&await canSee(db,uid,a.viewerPlace,profile))visible.push({id:entry.id,name:a.name});
  }
  return {campaigns:visible};
 }
 check(id(b.id)&&b.id!=='dinamo-home');

 const ref=accounts.doc(b.id);
 const account=(await ref.get()).data();
 check(account?.viewerUid===uid&&await canSee(db,uid,account.viewerPlace,profile),403);
 if(b.action==='transfer')return submitTransfer(db,b,uid,account);
 check(validDate(b.from)&&validDate(b.to)&&b.from<=b.to&&Date.parse(b.to)-Date.parse(b.from)<366*86400000);
 const [bankDoc,rateDoc,transfers,catalog,days,payments]=await Promise.all([
  bankInfo(db).get(),db.doc('settings/homeAdRate').get(),db.collection('adTransfers').where('campaign','==',b.id).get(),
  db.doc('siteContent/customCampaigns').get(),
  db.collection('adDaily').where('campaign','==',b.id).get(),
  db.collection('adPayments').where('campaign','==',b.id).get()
 ]);
 const ad=catalog.data()?.items?.find(c=>c.id===b.id&&c.sponsoredHome===true);
 const state=!ad?'Archivada':!ad.active||ad.status!=='published'?'Sin publicar':Date.now()<Date.parse(ad.startDate)?'Programada':Date.now()>Date.parse(ad.endDate)?'Finalizada':'En portada';
 const rows=days.docs.map(d=>d.data()).filter(d=>d.campaign===b.id&&d.day>=b.from&&d.day<=b.to)
  .map(d=>[d.day,d.views||0,d.clicks||0,d.clickers||0,d.whatsapp||0]).sort((a,b)=>a[0].localeCompare(b[0]));
 const receipts=payments.docs.map(d=>d.data()).filter(d=>d.campaign===b.id)
  .map(d=>({date:d.date,amount:d.amount})).sort((a,b)=>b.date.localeCompare(a.date));
 const bank=bankDoc.data();
 const history=transfers.docs.map(d=>d.data()).filter(t=>t.uid===uid).sort((a,b)=>b.created-a.created).map(t=>({amount:t.amount,date:t.date,status:t.status,kind:t.kind}));
 return {bank:process.env.VERCEL_ENV==='production'&&bank?.enabled&&ad?bank:null,monthly:rateDoc.data()?.cents??2500,history,paid:!!account.hasPayment||receipts.length>0,title:ad?.title||account.name,state,start:ad?.startDate?.slice(0,10),end:ad?.endDate?.slice(0,10),renew:account.renew,rows,receipts};
}
async function admin(req,b){
 const u=await authenticatedUser(req), db=firestore();
 if(u.admin!==true&&u.role!=='admin'&&!(u.email_verified&&u.email==='sukogames1996@gmail.com')){
  const user=(await db.doc('adminUsers/'+u.uid).get()).data();
  check(user?.active===true&&user.role==='admin',403);
 }
 const accounts=db.collection('adAccounts'), payments=db.collection('adPayments');
 const rate=db.doc('settings/homeAdRate');
 if(['clientHistory','clientNote'].includes(b.action)){
  check(['plan','advert','request'].includes(b.kind)&&typeof b.key==='string'&&/^[A-Za-z0-9_-]{1,140}$/.test(b.key));
  const path={plan:'locales',advert:'adAccounts',request:'adRequests'}[b.kind];
  const customer=db.doc(path+'/'+b.key),notes=db.doc('commercialNotes/'+b.kind+'_'+b.key);
  if(b.action==='clientNote'){
   check(process.env.VERCEL_ENV==='production',403);
   check(clean(b.text,450)&&typeof b.nonce==='string'&&/^[a-f0-9-]{36}$/.test(b.nonce));
   await db.runTransaction(async tx=>{
    check((await tx.get(customer)).exists,409);
    const prev=(await tx.get(notes)).data()?.items||[];
    if(prev.some(x=>x.nonce===b.nonce))return;
    check(prev.length<300,409);
    tx.set(notes,{items:[{nonce:b.nonce,at:Date.now(),by:u.uid,text:b.text.trim()},...prev]});
   });
  }
  const [doc,history]=await Promise.all([customer.get(),notes.get()]);
  check(doc.exists,409);
  const x=doc.data(),contact=b.kind==='request'?x.phone:b.kind==='advert'?x.contact:'';
  return {contact:contact||'',items:(history.data()?.items||[]).map(n=>({at:n.at,text:n.text}))};
 }
 if(b.action==='giftList'||b.action==='giftReview'){
  check(process.env.VERCEL_ENV==='production',403);
  if(b.action==='giftList'){
   const snapshot=await db.collection('giftProposals').get();
   return {items:snapshot.docs.map(d=>({...d.data(),key:d.id})).sort((a,b)=>b.received-a.received)};
  }
  check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key));
  const ref=db.doc('giftProposals/'+b.key);
  await db.runTransaction(async tx=>{
   const current=(await tx.get(ref)).data();
   check(current&&current.status===b.previous,409);
   const moves={pending:['talking','declined'],talking:['agreed','declined'],agreed:['closed'],declined:['pending'],closed:[]};
   check(moves[current.status]?.includes(b.status)&&!(b.status==='agreed'&&current.end<day()),409);
   tx.set(ref,{status:b.status,reviewedBy:u.uid,reviewedAt:Date.now()},{merge:true});
  });
  return {ok:true};
 }
 if(b.action==='welcomeReport'){
  check(validDate(b.from)&&validDate(b.to)&&b.from<=b.to&&Date.parse(b.to)-Date.parse(b.from)<=30*86400000);
  const docs=await db.collection('welcomeDaily').where('day','>=',b.from).where('day','<=',b.to).get();
  return {stats:docs.docs.map(d=>{const x=d.data();return {campaign:x.campaign,title:x.title,day:x.day,views:x.views||0,clicks:x.clicks||0,clickers:x.clickers||0,whatsapp:x.whatsapp||0}})};
 }
 if(b.action==='commercialOverview'){
  // Solo datos de conciliación. No se devuelven contactos ni comprobantes.
  const [ads,receipts,leads,calendar]=await Promise.all([
   accounts.get(),payments.get(),db.collection('adRequests').get(),db.doc('adBookings/calendar').get()
  ]);
  return {
   accounts:ads.docs.map(d=>{const x=d.data();return {id:d.id,name:x.name,renew:x.renew}}),
   payments:receipts.docs.map(d=>{const x=d.data();return {campaign:x.campaign,date:x.date,amount:x.amount}}),
   sales:leads.docs.filter(d=>['approved','draft'].includes(d.data().status)).map(d=>{
    const x=d.data();
    return {key:d.id,end:x.end||null,name:x.company,slot:x.slot||'portada',campaign:x.campaign||null,total:x.total??null,at:x.approvedAt||(!x.flow&&x.status==='draft'?null:x.status==='approved'?x.reviewedAt:null)};
   }),
   manual:(calendar.data()?.items||[]).filter(x=>!x.key.startsWith('req-')&&x.end>=day()&&adSlots.includes(x.slot)).map(x=>({name:x.client,end:x.end}))
  };
 }
 if(b.action==='proof'){
  check(process.env.VERCEL_ENV==='production',403);
  check(validKey(b.key));
  const doc=await db.doc('adProofs/'+b.key).get();
  check(doc.exists,409);
  return {image:doc.data().image};
 }
 if(b.action==='alerts'){
  const until=new Date(Date.parse(day())+7*86400000).toISOString().slice(0,10);
  const [due,catalog]=await Promise.all([accounts.where('renew','>=',day()).where('renew','<=',until).get(),db.doc('siteContent/customCampaigns').get()]);
  const dates=new Map(due.docs.map(d=>[d.id,d.data().renew]));
  for(const item of catalog.data()?.items||[]){
   const end=item?.endDate?.slice(0,10);
   if(item?.sponsoredHome&&item.active&&item.status==='published'&&end>=day()&&end<=until)
    dates.set(item.id,end);
  }
  return {dates:[...dates.values()]};
 }
 if(b.action==='report'){
  check(validDate(b.from)&&validDate(b.to)&&b.from<=b.to&&Date.parse(b.to)-Date.parse(b.from)<366*86400000);
  const year=b.to.slice(0,4);
  const [stats,clients,receipts,price,requests,bank,pending]=await Promise.all([
   db.collection('adDaily').where('day','>=',b.from).where('day','<=',b.to).get(),
   accounts.get(),payments.where('date','>=',year+'-01-01').where('date','<=',year+'-12-31').get(),rate.get(),db.collection('adRequests').get(),bankInfo(db).get(),db.collection('adTransfers').where('status','==','pending').get()
  ]);
  const rows=s=>s.docs.map(d=>({...d.data(),id:d.id}));
  return {bank:process.env.VERCEL_ENV==='production'?bank.data()||null:null,pending:process.env.VERCEL_ENV==='production'?rows(pending):[],requests:rows(requests).filter(x=>x.flow!=='slots'||(x.slot==='portada'&&['approved','draft'].includes(x.status))).sort((a,b)=>b.received-a.received),stats:rows(stats),clients:rows(clients),payments:rows(receipts),rate:price.data()?.cents||2500};
 }
 check(process.env.VERCEL_ENV==='production',403);
 // La agenda privada nunca se escribe en settings (lectura pública).
 const slots=adSlots;
 if(['bookingInfo','decideSlot','bookSlot','cancelSlot','slotPrice'].includes(b.action)){
  const ledger=db.doc('adBookings/calendar'),prices=db.doc('settings/adSlotRates');
  if(b.action==='slotPrice'){
   check(slots.includes(b.slot)&&(cents(b.amount)||(b.slot!=='portada'&&b.amount===null)));
   const banner=b.slot==='portada',ref=banner?rate:prices,key=banner?'cents':b.slot;
   await db.runTransaction(async tx=>{
    const prev=(await tx.get(ref)).data()?.[key]??(banner?2500:null);
    check(prev===b.previous,409);
    tx.set(ref,{[key]:b.amount},{merge:true});
   });
   return {};
  }
  if(b.action==='bookingInfo'){
   const [calendar,publicRates,banner]=await Promise.all([ledger.get(),prices.get(),rate.get()]);
   const inbox=await db.collection('adRequests').where('flow','==','slots').get();
   return {inbox:inbox.docs.map(d=>({...d.data(),key:d.id})).sort((a,b)=>b.received-a.received),items:(calendar.data()?.items||[]).filter(x=>x.end>=day()),prices:{...publicRates.data(),portada:banner.data()?.cents??2500}};
  }
  const decide=b.action==='decideSlot';
  if(decide){
   check(typeof b.id==='string'&&/^[a-f0-9]{32}$/.test(b.id)&&['approved','changes','rejected'].includes(b.status));
   b={action:b.action,id:b.id,status:b.status,key:'req-'+b.id};
  }else check(typeof b.key==='string'&&/^(?:req-[a-f0-9]{32}|[a-f0-9-]{36})$/.test(b.key));
  return db.runTransaction(async tx=>{
   const update={status:b.status,reviewedBy:u.uid,reviewedAt:Date.now()};
   if(b.status==='approved')update.approvedAt=update.reviewedAt;
   let ref;
   if(decide){
    ref=db.doc('adRequests/'+b.id);
    const lead=(await tx.get(ref)).data();
    check(lead?.flow==='slots'&&['pending','changes'].includes(lead.status)&&lead.status!==b.status,409);
    if(b.status!=='approved'){tx.set(ref,update,{merge:true});return {}}
    b={...b,client:lead.company,slot:lead.slot,start:lead.start,end:lead.end};
   }
   const items=((await tx.get(ledger)).data()?.items||[]).filter(x=>x.end>=day());
   const found=items.find(x=>x.key===b.key);
   const record=db.doc('adBookingHistory/'+b.key);
   if(b.action==='cancelSlot'){
    check(found,409);
    if(b.key.startsWith('req-'))tx.set(db.doc('adRequests/'+b.key.slice(4)),{status:'cancelled',cancelledAt:Date.now()},{merge:true});
    tx.set(record,{...found,cancelledBy:u.uid,cancelledAt:Date.now()});
    tx.set(ledger,{items:items.filter(x=>x.key!==b.key)});
    return {};
   }
   check(slots.includes(b.slot)&&clean(b.client,90)&&validDate(b.start)&&validDate(b.end)&&b.start>=day()&&b.end>=b.start);
   check(items.length<500&&!(await tx.get(record)).exists,409);
   check(!items.some(x=>x.slot===b.slot&&x.start<=b.end&&x.end>=b.start&&(b.slot==='bienvenida'||x.client.toLowerCase()===b.client.trim().toLowerCase())),409);
   if(b.slot==='bienvenida'){
    const doc=await tx.get(db.doc('settings/announcements'));
    const list=doc.exists?doc.data()?.items:[(await tx.get(db.doc('settings/main'))).data()||{}];
    const from=Date.parse(b.start+'T00:00:00-05:00'),until=Date.parse(b.end+'T00:00:00-05:00')+86400000;
    check(Array.isArray(list)&&list.every(x=>!x.popupActive||(x.popupEndsAt&&Date.parse(x.popupEndsAt)<=from)||(x.popupStartsAt&&Date.parse(x.popupStartsAt)>=until)),409);
   }
   const entry={key:b.key,slot:b.slot,client:b.client.trim(),start:b.start,end:b.end,createdBy:u.uid,createdAt:Date.now()};
   if(decide)tx.set(ref,update,{merge:true});
   tx.set(record,entry);tx.set(ledger,{items:[...items,entry]});
   return {entry};
  });
 }
 if(b.action==='bank'){
  check(typeof b.enabled==='boolean');
  check(!b.enabled||[b.bank,b.holder,b.number,b.type,b.identification].every(v=>clean(v,100)));
  const fields=b.enabled?{bank:b.bank.trim(),holder:b.holder.trim(),number:b.number.trim(),type:b.type.trim(),identification:b.identification.trim()}:{};
  await db.runTransaction(async tx=>{
   const waiting=await tx.get(db.collection('adTransfers').where('status','==','pending').limit(1));
   check(waiting.empty,409);
   tx.set(bankInfo(db),{...fields,enabled:b.enabled,version:Date.now()});
  });return {};
 }
 if(b.action==='decideTransfer')return decideTransfer(db,b,u.uid);
 if(b.action==='review')return review(db,b,u);
 if(b.action==='rate'){
  check(cents(b.amount));await rate.set({cents:b.amount});return {};
 }
 check(id(b.id)&&b.id!=='dinamo-home');
 if(b.action==='viewer'){
  const ref=accounts.doc(b.id);
  check((await ref.get()).exists);
  if(b.uid!==null){
   check(typeof b.uid==='string'&&/^[\w-]{1,128}$/.test(b.uid));
   const merchant=(await db.doc('missionRewardMerchants/'+b.uid).get()).data();
   check(await canSee(db,b.uid,b.place,merchant),403);
  }
  await ref.update({viewerUid:b.uid,viewerPlace:b.uid===null?null:b.place,viewerUpdatedBy:u.uid,viewerUpdatedAt:new Date()});
  return {};
 }
 if(b.action==='account'){
  check(clean(b.name,90)&&clean(b.contact,120)&&validDate(b.renew));
  const ads=(await db.doc('siteContent/customCampaigns').get()).data()?.items||[];
  check(ads.some(a=>a.id===b.id&&a.sponsoredHome===true));
  await accounts.doc(b.id).set({name:b.name.trim(),contact:b.contact.trim(),renew:b.renew,by:u.uid},{merge:true});return {};
 }
 check(b.action==='payment'&&cents(b.amount)&&validDate(b.date)&&b.date<=day()&&clean(b.reference,80));
 const ref=payments.doc(digest(b.id+'|'+b.reference.trim().toLowerCase()));
 await db.runTransaction(async tx=>{
  check((await tx.get(accounts.doc(b.id))).exists);
  check(!(await tx.get(ref)).exists,409);
  check(!(await tx.get(db.doc('adPending/'+b.id))).exists,409);
  check(!(await tx.get(db.doc('adBankReferences/'+proofKey(b.reference)))).exists,409);
  tx.set(accounts.doc(b.id),{hasPayment:true},{merge:true});
  tx.create(ref,{campaign:b.id,amount:b.amount,date:b.date,reference:b.reference.trim(),by:u.uid,created:new Date()});
 });
 return {};
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
  check(req.method==='POST',405);
  check(req.headers['content-type']?.split(';')[0]==='application/json'&&JSON.stringify(req.body||{}).length<(req.body?.action==='transfer'?655000:1800));
  check(req.headers['sec-fetch-site']==='same-origin',403);
  if(['myAds','myAdReport','transfer'].includes(req.body?.action))return res.status(200).json(await advertiser(req,req.body));
  if(req.body?.action==='proposeGift')return res.status(200).json(await proposeGift(req,req.body));
  if(req.body?.action==='apply')return res.status(200).json(await submitRequest(req,req.body));
  if(req.body?.action==='event'){
   if(process.env.VERCEL_ENV==='production')await record(req,req.body);
   return res.status(204).end();
  }
  return res.status(200).json(await admin(req,req.body||{}));
 }catch(e){return res.status([400,401,403,405,409,429].includes(e.status)?e.status:503).json({error:true})}
};
