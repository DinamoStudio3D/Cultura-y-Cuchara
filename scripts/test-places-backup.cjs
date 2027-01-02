const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const backup=require('../js/places-backup.js'),help=require('../js/places-help.js');
async function open(slug,fetch){
 const original=globalThis.fetch,log=console.error;console.error=()=>{};globalThis.fetch=fetch;const o={h:{}};
 try{delete require.cache[require.resolve('../api/parada.js')];await require('../api/parada.js')({query:{slug}},{setHeader:(k,v)=>o.h[k]=v,status(c){o.code=c;return this},send(b){o.body=b}});return o}finally{globalThis.fetch=original;console.error=log}
}
const full=async()=>({ok:false,status:429});
test('with the database at its limit every attraction opens with its own text, and it is never stored',async()=>{
 const slug=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 assert.equal(backup.all().length,26);
 for(const place of backup.all()){const o=await open(slug(place.title),full);assert.equal(o.code,200,place.title);assert.equal(o.h['Cache-Control'],'no-store');
  const saved=JSON.parse(o.body.match(/<script id="placeBackup" type="application\/json">([\s\S]*?)<\/script>/)[1]);assert.equal(saved.title,place.title);assert.equal(saved.id,place.id);}
});
test('businesses and attractions not published yet never come from the copy',async()=>{
 for(const place of backup.all())assert.equal(place.category,'turismo');
 for(const slug of ['sport-burger','hotel-carrion-loja','calle-lourdes','basilica-de-el-cisne','jardin-botanico-reinaldo-espinosa','no-existe'])assert.equal((await open(slug,full)).code,503,slug);
});
test('when the database answers, the copy is not used and a withdrawn attraction is gone',async()=>{
 const o=await open('catedral-de-loja',async()=>({ok:true,status:200,json:async()=>({documents:[]})}));assert.equal(o.code,404);
});
function home(){
 const html=read('index.html'),a=html.indexOf('            let placesConfirmed = false;'),b=html.indexOf("            window.addEventListener('offline',()=>setLocations"),timers=[],states=[];let next,fail;
 const ctx={locations:[],console:{error(){}},navigator:{onLine:true},setTimeout:f=>timers.push(f),setLocationsSyncStatus:s=>states.push(s),renderEverything(){},checkLiveEventsBanner(){},checkUrlParamForCheckin(){},scheduleSubscriptionRefresh(){},isPublicContent:()=>true,currentLocationId:null,history:{},categories:[],paidPlaceBenefits:{},db:{collection:()=>({onSnapshot:(_,n,f)=>{next=n;fail=f}})},window:{VisitaLojaLocalMedia:{withPhotos:x=>x,map:x=>x},VisitaLojaPlacesBackup:{load:async()=>backup.all()}}};
 vm.createContext(ctx);vm.runInContext(html.slice(a,b),ctx);const snap=(fromCache,list)=>({metadata:{fromCache},forEach:f=>list.forEach(x=>f({id:x.id,data:()=>x}))});
 return{ctx,states,timers,next:(c,l)=>next(snap(c,l)),fail:()=>fail(new Error('x'))};
}
const tick=()=>new Promise(r=>setImmediate(r));
test('the home page waits, shows attractions only, and the real list replaces them',async()=>{
 const h=home();h.next(true,[]);assert.equal(h.states.at(-1),'loading');h.timers[0]();await tick();assert.equal(h.ctx.locations.length,26);assert.equal(h.states.at(-1),'partial');
 h.next(true,[]);assert.equal(h.states.at(-1),'partial');
 h.next(false,[{id:'a',title:'Real'}]);assert.equal(h.ctx.locations.map(x=>x.id).join(),'a');assert.equal(h.states.at(-1),'ready');
 const e=home();e.fail();await tick();assert.equal(e.ctx.locations.length,26);
 const ok=home();ok.next(false,[]);ok.timers[0]();await tick();assert.equal(ok.ctx.locations.length,0);assert.equal(ok.states.at(-1),'ready');
 const off=home();off.ctx.navigator.onLine=false;off.timers[0]();await tick();assert.equal(off.ctx.locations.length,0);
});
test('the notice says what is missing in both languages',()=>{assert.match(help.partial(false),/solo los atractivos/);assert.match(help.partial(true),/only attractions/);assert.match(read('index.html'),/js\/places-backup\.js\?v=1/);});
async function page(query,fetch){const original=globalThis.fetch,log=console.error;console.error=()=>{};globalThis.fetch=fetch;const o={h:{}};const res={setHeader:(k,v)=>o.h[k]=v,status(c){o.code=c;return this},send(b){o.body=b},json(b){o.body=b}};try{await require('../api/categoria-seo.js')({query},res);return o}finally{globalThis.fetch=original;console.error=log}}
test('the 16 cantons, the routes and things to do stay open at the limit, without being stored',async()=>{
 const {CANTONS}=require('../js/chabaquito-place-config.js');
 for(const c of CANTONS){const o=await page({canton:c.id},full);assert.equal(o.code,200,c.id);assert.equal(o.h['Cache-Control'],'no-store');assert.match(o.body,/solo ves los atractivos/);assert.match(o.body,/id="cantonGuide" class="canton-guide" aria/);}
 for(const r of require('../js/tourist-routes.cjs').ROUTES)for(const lang of ['es','en']){const o=await page({ruta:r.id,lang},full);assert.equal(o.code,200,r.id);assert.equal(o.h['Cache-Control'],'no-store');}
 const todo=await page({categoria:'que-hacer-en-loja'},full);assert.equal(todo.code,200);assert.match(todo.body,/parada\/catedral-de-loja/);assert.equal(todo.h['Cache-Control'],'no-store');
 assert.equal((await page({categoria:'hoteles-en-loja'},full)).code,503);
 const guide=await page({guia:'vilcabamba'},full);assert.equal(guide.code,200);assert.match(guide.h['Cache-Control'],/s-maxage=60$/);
 const sum=await page({resumen:'cantones'},full);assert.equal(sum.code,200);assert.equal(sum.h['Cache-Control'],'no-store');assert.ok(sum.body.texts.loja.tagline);assert.ok(sum.body.places.loja.length);
 assert.ok(!JSON.stringify([todo.body,sum.body]).includes('sport-burger'));
});
test('an empty answer without server does not erase the places of a canton',()=>assert.match(read('js/canton-directory.js'),/metadata\?\.fromCache&&!snapshot\.docs\.length\)throw/));
