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
 const campaigns=(await db.doc('siteContent/customCampaigns').get()).data()?.items||[];
 const live=campaigns.filter(c=>c?.sponsoredHome===true&&c.active===true&&c.status==='published'&&c.title&&c.primaryButtonLabel&&c.primaryButtonUrl&&c.primaryButtonUrl!=='#'&&Date.parse(c.startDate)<=Date.now()&&Date.now()<=Date.parse(c.endDate));
 const ad=live.length?live.find(c=>c.id===b.id):b.id==='dinamo-home'?{primaryButtonUrl:'https://wa.me/'}:null;
 if(!ad)return;
 const click=b.kind==='click';
 const wa=click&&/^https?:\/\/(?:wa\.me|(?:api\.|www\.|web\.)?whatsapp\.com)(?:[/?#]|$)/i.test(ad.primaryButtonUrl);
 const stat=db.doc('adDaily/'+today+'_'+b.id);
 // Only daily, campaign-specific pseudonyms. No contact or raw IP in the reports.
 const seen=stat.collection('browsers').doc(digest(today+'/'+b.id+'/'+b.visitor));
 const {FieldValue}=require('firebase-admin/firestore');
 await db.runTransaction(async tx=>{
  const old=(await tx.get(seen)).data()||{};
  const inc=FieldValue.increment(1);
  const patch={day:today,campaign:b.id};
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
async function submitRequest(req,b){
 check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key)&&!b.website);
 check(clean(b.company,80)&&clean(b.person,70)&&typeof b.phone==='string'&&/^\+?[0-9]{8,15}$/.test(b.phone));
 check([1,2,3].includes(b.months)&&typeof b.details==='string'&&b.details.length<=350);
 check(b.start===''||(validDate(b.start)&&b.start>=day()&&b.start<'2099-01-01'));
 if(process.env.VERCEL_ENV!=='production')return {preview:true};
 const ip=digest(String(req.headers['x-real-ip']||req.socket?.remoteAddress||''));
 const now=Date.now();
 if(requestsPerIp.size>3000)requestsPerIp.clear();
 let limit=requestsPerIp.get(ip);
 if(!limit||limit.until<=now){limit={count:0,until:now+600000};requestsPerIp.set(ip,limit)}
 check(++limit.count<=6,429);
 const db=firestore(),ref=db.doc('adRequests/'+b.key);
 await db.runTransaction(async tx=>{
  const existing=await tx.get(ref);
  if(existing.exists)return;
  const rate=(await tx.get(db.doc('settings/homeAdRate'))).data()?.cents??2500;
  check(cents(rate)&&b.total===rate*b.months,409);
  tx.create(ref,{company:b.company.trim(),person:b.person.trim(),phone:b.phone,months:b.months,
   start:b.start,details:b.details.trim(),total:rate*b.months,status:'pending',received:now});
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
  check(lead&&lead.status===(b.status==='draft'?'approved':'pending'),409);
  const patch={status:b.status,reviewedBy:user.uid,reviewedAt:Date.now()};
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
 check(validDate(b.from)&&validDate(b.to)&&b.from<=b.to&&Date.parse(b.to)-Date.parse(b.from)<366*86400000);
 const ref=accounts.doc(b.id);
 const account=(await ref.get()).data();
 check(account?.viewerUid===uid&&await canSee(db,uid,account.viewerPlace,profile),403);
 const [catalog,days,payments]=await Promise.all([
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
 return {title:ad?.title||account.name,state,start:ad?.startDate?.slice(0,10),end:ad?.endDate?.slice(0,10),renew:account.renew,rows,receipts};
}
async function admin(req,b){
 const u=await authenticatedUser(req), db=firestore();
 if(u.admin!==true&&u.role!=='admin'&&!(u.email_verified&&u.email==='sukogames1996@gmail.com')){
  const user=(await db.doc('adminUsers/'+u.uid).get()).data();
  check(user?.active===true&&user.role==='admin',403);
 }
 const accounts=db.collection('adAccounts'), payments=db.collection('adPayments');
 const rate=db.doc('settings/homeAdRate');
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
  const [stats,clients,receipts,price,requests]=await Promise.all([
   db.collection('adDaily').where('day','>=',b.from).where('day','<=',b.to).get(),
   accounts.get(),payments.where('date','>=',year+'-01-01').where('date','<=',year+'-12-31').get(),rate.get(),db.collection('adRequests').get()
  ]);
  const rows=s=>s.docs.map(d=>({...d.data(),id:d.id}));
  return {requests:rows(requests).sort((a,b)=>b.received-a.received),stats:rows(stats),clients:rows(clients),payments:rows(receipts),rate:price.data()?.cents||2500};
 }
 check(process.env.VERCEL_ENV==='production',403);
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
  tx.create(ref,{campaign:b.id,amount:b.amount,date:b.date,reference:b.reference.trim(),by:u.uid,created:new Date()});
 });
 return {};
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
  check(req.method==='POST',405);
  check(req.headers['content-type']?.split(';')[0]==='application/json'&&JSON.stringify(req.body||{}).length<1800);
  check(req.headers['sec-fetch-site']==='same-origin',403);
  if(['myAds','myAdReport'].includes(req.body?.action))return res.status(200).json(await advertiser(req,req.body));
  if(req.body?.action==='apply')return res.status(200).json(await submitRequest(req,req.body));
  if(req.body?.action==='event'){
   if(process.env.VERCEL_ENV==='production')await record(req,req.body);
   return res.status(204).end();
  }
  return res.status(200).json(await admin(req,req.body||{}));
 }catch(e){return res.status([400,401,403,405,409,429].includes(e.status)?e.status:503).json({error:true})}
};
