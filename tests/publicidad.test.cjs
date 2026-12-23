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
  set:async value=>data.set(path,value)
 });
 const db={doc,collection:name=>({doc:key=>doc(name+'/'+key)}),
  runTransaction:fn=>fn({get:r=>r.get(),create:(r,v)=>r.set(v),set:(r,v)=>{
   const prev=data.get(r.path)||{};
   for(const k in v)prev[k]=v[k]==='INC'?(prev[k]||0)+1:v[k];
   data.set(r.path,prev);
  }})};
 const process={env:{VERCEL_ENV:'preview'}};
 const module={};
 const mocks={'node:crypto':require('node:crypto'),'firebase-admin/firestore':{FieldValue:{increment:()=>'INC'}},
  '../api/_firebase-admin':{firestore:()=>db,authenticatedUser:async r=>({admin:r.admin,uid:'test'})}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../server/publicidad.js'),'utf8'),{module,process,require:n=>mocks[n]});
 async function send(body,admin=true){
  let result;
  await module.exports({method:'POST',admin,body,headers:{'content-type':'application/json','sec-fetch-site':'same-origin'}},
   {setHeader(){},status(n){result=n;return this},end(){},json(){}});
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
