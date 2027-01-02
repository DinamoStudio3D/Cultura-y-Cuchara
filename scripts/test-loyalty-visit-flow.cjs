'use strict';
// Recorre la visita con una base de datos simulada: nunca toca la real.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.env.SITE_ROOT||path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
function fake(data){
 window.__reads=[];const stamp=ms=>({toMillis:()=>ms,toDate:()=>new Date(ms)});
 const time=v=>v&&typeof v==='object'&&'ms'in v?stamp(v.ms):v,make=(id,raw)=>({id,exists:Boolean(raw),data:()=>raw&&Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,time(v)]))});
 const watchers={};window.__confirm=()=>{for(const [k,f]of Object.entries(watchers))f(make(k,{status:'confirmed'}))};
 const list=(name,filter)=>{const docs=Object.entries(data[name]||{}).filter(([,v])=>!filter||v[filter[0]]===filter[1]).map(([id,v])=>make(id,v));return{docs,forEach:f=>docs.forEach(f)}};
 const db={collection:name=>({get:async()=>{window.__reads.push(name+'/*');if(data.fail)throw Error('limit');return list(name)},where:(k,_,v)=>({get:async()=>list(name,[k,v])}),doc:id=>({get:async()=>{window.__reads.push(name+'/'+id);if(data.fail)throw Error('limit');return make(id,data[name]?.[id])},set:async v=>{(data[name]??={})[id]={...v,expiresAt:undefined}},onSnapshot:f=>{watchers[id]=f;return()=>{delete watchers[id]}}})})};
 const user={uid:'u1',displayName:'Visitante',email:''},auth={currentUser:user,onAuthStateChanged:f=>{setTimeout(()=>f(user),0);return()=>{}},signOut:async()=>{}};
 const firestore=()=>db;firestore.FieldValue={serverTimestamp:()=>null};firestore.Timestamp={fromMillis:stamp};
 window.firebase={apps:[],initializeApp:()=>({auth:()=>auth,firestore:()=>db,functions:()=>({httpsCallable:()=>async()=>({data:{}})})}),auth:Object.assign(()=>auth,{GoogleAuthProvider:function(){}}),firestore,functions:()=>({httpsCallable:()=>async()=>({data:{}})})};
}
async function open(browser,query,data,lang='es'){
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.SCALE||1)});page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));
 await page.addInitScript(({data,source,lang})=>{localStorage.setItem('cyc_lang',lang);(0,eval)('('+source+')')(data)},{data,source:fake.toString(),lang});
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='site.test')return route.fulfill({status:200,contentType:'text/javascript',body:''});const f=path.join(root,decodeURIComponent(u.pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return route.fulfill({status:404,body:''});return route.fulfill({status:200,contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await page.clock.install();await page.goto('http://site.test/fidelidad.html'+query);await page.clock.runFor(1500);return page;
}
const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil'}).format(new Date());
const base=()=>({locales:{cafe:{title:'Café Prueba',slug:'cafe-prueba'},otro:{title:'Otro'}},loyaltyPrograms:{cafe:{placeId:'cafe',active:true,targetVisits:10,maxVisitsPerDay:3,rewardTitle:'Café gratis',rewardValidityDays:30}},loyaltyCounters:{},loyaltyVisits:{},loyaltyRewardClaims:{}});
module.exports={open,base,day};
if(require.main===module){
 const {chromium}=require('playwright');let browser;test.before(async()=>{browser=await chromium.launch()});test.after(()=>browser.close());
 const text=(p,id)=>p.locator('#'+id).innerText();
 test('a QR visit reads only its own place, names it on the code and explains when it expires',async()=>{
  const p=await open(browser,'?place=cafe',base());assert.ok(!(await p.evaluate(()=>__reads)).includes('locales/*'));
  await p.click('#generateBtn');await p.clock.runFor(1500);assert.equal(await text(p,'codePlace'),'Café Prueba');
  await p.clock.runFor(601000);assert.match(await text(p,'message'),/El código venció/);assert.equal(await p.isEnabled('#generateBtn'),true);assert.deepEqual(p.errors,[]);await p.close();
 });
 test('links with the place name still work',async()=>{const p=await open(browser,'?place=cafe-prueba',base());assert.equal(await text(p,'placeName'),'Café Prueba');await p.close()});
 test('places without a reward never promise one and sold-out rewards say so',async()=>{
  const none=base();none.loyaltyPrograms={};let p=await open(browser,'?place=cafe',none);assert.match(await text(p,'placeRewardText'),/no tiene un premio activo/);assert.equal(await p.isVisible('#placeProgressLabel'),false);await p.close();
  const out=base();Object.assign(out.loyaltyPrograms.cafe,{stock:2,claimedCount:2});p=await open(browser,'?place=cafe',out,'en');assert.match(await text(p,'placeRewardText'),/run out/);await p.close();
 });
 test('after the stamp, the come-back-tomorrow notice appears once',async()=>{
  const d=base();d.loyaltyPrograms.cafe.maxVisitsPerDay=1;d.loyaltyCounters['u1_cafe']={userId:'u1',placeId:'cafe',visitCount:0};const p=await open(browser,'?place=cafe',d);await p.click('#generateBtn');await p.clock.runFor(1500);
  await p.evaluate(day=>{const old=firebase.initializeApp().firestore().collection;const c=firebase.initializeApp().firestore();c.collection=n=>n==='loyaltyCounters'?{doc:()=>({get:async()=>({exists:true,data:()=>({visitCount:1,lastVisitDay:day,dailyVisitCount:1})})})}:old(n);__confirm()},day);
  await p.clock.runFor(500);assert.equal((await text(p,'ready')).match(/Regresa mañana/g)?.length,1);await p.close();
 });
 test('a failed load offers to try again',async()=>{const p=await open(browser,'?place=cafe',{...base(),fail:true});assert.equal(await p.isVisible('#retryPlace'),true);await p.close()});
 test('wallet hides withdrawn businesses, links seasonal cards to the real page and marks canceled visits',async()=>{
  const d=base();d.loyaltyPrograms.fuera={placeId:'fuera',placeName:'Retirado',active:true,rewardTitle:'X'};
  d.loyaltyPrograms.cafe.seasons=[{id:'s1',title:'Navidad',active:true,startAt:'2020-01-01T00:00:00-05:00',endAt:'2099-01-01T00:00:00-05:00',rewardTitle:'Postre'}];
  d.loyaltyCounters.u1_cafe={userId:'u1',placeId:'cafe',visitCount:3,seasonalCards:{s1:{visitCount:2}}};
  d.loyaltyVisits={a:{userId:'u1',placeName:'Café Prueba',status:'reversed',confirmedAt:{ms:Date.now()}}};
  const p=await open(browser,'',d);const links=await p.locator('.loyalty-pass a[href^="parada/"]').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
  assert.deepEqual(links,['parada/cafe-prueba','parada/cafe-prueba']);assert.ok(!(await text(p,'walletList')).includes('Retirado'));assert.equal(await text(p,'walletPlaces'),'1');assert.match(await p.locator('#walletHistory').textContent(),/Anulada/);assert.deepEqual(p.errors,[]);await p.close();
 });
 test('the come-back-tomorrow notice is readable on its light box',async()=>{
  const d=base();d.loyaltyCounters.u1_cafe={userId:'u1',placeId:'cafe',visitCount:4,lastVisitDay:day,dailyVisitCount:1};const p=await open(browser,'',d);
  const fill=await p.locator('.loyalty-pass .loyalty-pass__next-stamp').evaluate(e=>getComputedStyle(e).webkitTextFillColor.match(/\d+/g).slice(0,3).map(Number));assert.ok(Math.max(...fill)<130,fill.join());await p.close();
 });
}
