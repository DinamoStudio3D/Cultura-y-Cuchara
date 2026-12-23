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
async function admin(req,b){
 const u=await authenticatedUser(req), db=firestore();
 if(u.admin!==true&&u.role!=='admin'&&!(u.email_verified&&u.email==='sukogames1996@gmail.com')){
  const user=(await db.doc('adminUsers/'+u.uid).get()).data();
  check(user?.active===true&&user.role==='admin',403);
 }
 const accounts=db.collection('adAccounts'), payments=db.collection('adPayments');
 const rate=db.doc('settings/homeAdRate');
 if(b.action==='report'){
  check(validDate(b.from)&&validDate(b.to)&&b.from<=b.to&&Date.parse(b.to)-Date.parse(b.from)<366*86400000);
  const year=b.to.slice(0,4);
  const [stats,clients,receipts,price]=await Promise.all([
   db.collection('adDaily').where('day','>=',b.from).where('day','<=',b.to).get(),
   accounts.get(),payments.where('date','>=',year+'-01-01').where('date','<=',year+'-12-31').get(),rate.get()
  ]);
  const rows=s=>s.docs.map(d=>({...d.data(),id:d.id}));
  return {stats:rows(stats),clients:rows(clients),payments:rows(receipts),rate:price.data()?.cents||2500};
 }
 check(process.env.VERCEL_ENV==='production',403);
 if(b.action==='rate'){
  check(cents(b.amount));await rate.set({cents:b.amount});return {};
 }
 check(id(b.id)&&b.id!=='dinamo-home');
 if(b.action==='account'){
  check(clean(b.name,90)&&clean(b.contact,120)&&validDate(b.renew));
  const ads=(await db.doc('siteContent/customCampaigns').get()).data()?.items||[];
  check(ads.some(a=>a.id===b.id&&a.sponsoredHome===true));
  await accounts.doc(b.id).set({name:b.name.trim(),contact:b.contact.trim(),renew:b.renew,by:u.uid});return {};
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
  if(req.body?.action==='event'){
   if(process.env.VERCEL_ENV==='production')await record(req,req.body);
   return res.status(204).end();
  }
  return res.status(200).json(await admin(req,req.body||{}));
 }catch(e){return res.status([400,401,403,405,409,429].includes(e.status)?e.status:503).json({error:true})}
};
