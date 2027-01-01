const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function worker(net){
 const events={},stores=new Map(),keyOf=k=>new URL(typeof k==='string'?k:k.url,'https://x.test').href;
 const open=async name=>{if(!stores.has(name))stores.set(name,new Map());const m=stores.get(name);return{put:async(k,v)=>void m.set(keyOf(k),v),match:async k=>m.get(keyOf(k))?.clone(),delete:async k=>m.delete(keyOf(k)),keys:async()=>[...m.keys()].map(url=>({url}))}};
 const caches={open,keys:async()=>[...stores.keys()],delete:async k=>stores.delete(k),match:async()=>undefined};
 vm.runInNewContext(read('service-worker.js'),{self:{location:{origin:'https://x.test'},addEventListener:(n,f)=>events[n]=f,clients:{claim(){}},skipWaiting(){}},caches,fetch:(...a)=>net.fn(...a),URL,Response,Headers,Intl,Date,setTimeout:(f,ms)=>{const t=setTimeout(f,net.fast?5:ms);if(!net.fast)t.unref();return t},Promise,Number});
 const go=async p=>{let out;const waits=[];events.fetch({request:{method:'GET',url:'https://x.test'+p,mode:'navigate'},respondWith:r=>out=r,waitUntil:w=>waits.push(w)});const r=await out;await Promise.all(waits);return r};
 return{go,stores,events};
}
const page=t=>new Response(`<!doctype html><title>${t} | Visita Loja</title><body class="a"><h1>${t}</h1></body>`,{headers:{'content-type':'text/html'}}),down=async()=>{throw new TypeError('offline')};
test('a visited page opens without signal and says it is a copy',async()=>{const net={fn:async()=>page('Mandango &amp; más')},w=worker(net);assert.doesNotMatch(await(await w.go('/parada/mandango')).text(),/savedCopy/);net.fn=down;const r=await w.go('/parada/mandango?utm_source=x');assert.equal(r.status,200);const t=await r.text();assert.match(t,/<body class="a"><p role="status" id="savedCopy"/);assert.match(t,/Sin señal: esta copia se guardó el /);
 const other=await w.go('/parada/otra');assert.equal(other.status,503);const list=await other.text();assert.match(list,/href="&#47;parada&#47;mandango"|href="\/parada\/mandango"/);assert.match(list,/Mandango &#38; más/);});
test('server errors and endless waits fall back to the copy; a removed page is forgotten',async()=>{const net={fn:async()=>page('A')},w=worker(net);await w.go('/canton/loja');net.fn=async()=>new Response('x',{status:503});assert.match(await(await w.go('/canton/loja')).text(),/savedCopy/);net.fast=true;net.fn=()=>new Promise(()=>{});const slow=worker(net);net.fn=async()=>page('B');await slow.go('/guias/x');net.fn=()=>new Promise(()=>{});let out;slow.events.fetch({request:{method:'GET',url:'https://x.test/guias/x',mode:'navigate'},respondWith:r=>out=r,waitUntil(){}});assert.match(await(await out).text(),/savedCopy/);
 net.fn=async()=>new Response('no',{status:404,headers:{'content-type':'text/html'}});assert.equal((await w.go('/canton/loja')).status,404);net.fn=down;assert.equal((await w.go('/canton/loja')).status,503);});
test('private pages are never saved and the list has a limit',async()=>{const net={fn:async()=>page('P')},w=worker(net);for(const p of ['/admin.html','/confirmar-visitas.html','/fidelidad.html','/visita.html'])await w.go(p);assert.equal(w.stores.get('visita-loja-pages-v1')?.size||0,0);for(let i=0;i<45;i++)await w.go('/parada/p'+i);assert.equal(w.stores.get('visita-loja-pages-v1').size,40);assert.ok(!w.stores.get('visita-loja-pages-v1').has('https://x.test/parada/p0'));});
test('the database failing does not take the public pages down',async()=>{
 const original=globalThis.fetch,log=console.error;console.error=()=>{};try{const handler=require('../api/parada.js');const call=async slug=>{const o={h:{}};await handler({query:{slug}},{setHeader:(k,v)=>o.h[k]=v,status(c){o.code=c;return this},send(b){o.body=b}});return o};
 globalThis.fetch=async()=>({ok:false,status:429});let r=await call('parque');assert.equal(r.code,503);assert.match(r.body,/Volvemos en un momento/);assert.equal(r.h['Cache-Control'],'no-store');
 globalThis.fetch=async()=>({ok:true,json:async()=>({documents:[{name:'p/locales/loc_1',fields:{title:{stringValue:'Parque'},category:{stringValue:'turismo'}}}]})});r=await call('parque');assert.equal(r.code,200);assert.equal(r.h['Cache-Control'],'no-store');assert.match(r.body,/data-place="loc_1"/);
 globalThis.fetch=async()=>({ok:false,status:429});r=await call('parque');assert.equal(r.code,200);}finally{globalThis.fetch=original;console.error=log;}
 const html=read('negocio.html');assert.match(html,/doc\(known\)\.get/);assert.match(html,/window\.firebase\?\(firebase\.initializeApp/);});
test('arriving straight from Google saves that page without downloading the whole home',async()=>{
 const asked=[],net={fn:async u=>{asked.push(String(u.url||u));return page('Guía')}},w=worker(net),run=async(name,event={})=>{const waits=[];w.events[name]({...event,waitUntil:x=>waits.push(x)});await Promise.all(waits)};
 await run('install');assert.equal(asked.length,0);
 await run('message',{data:{type:'keep',page:'/guias/vilcabamba',files:['https://x.test/css/a.css','https://otro.test/b.js','https://x.test/api/x']}});
 assert.deepEqual(asked.sort(),['/guias/vilcabamba','https://x.test/css/a.css']);assert.ok(w.stores.get('visita-loja-pages-v1').size===1);
 asked.length=0;await run('message',{data:{type:'keep',page:'/admin.html',files:[]}});assert.deepEqual(asked,[]);
 await run('message',{data:{type:'keep',page:'/',files:[]}});assert.ok(asked.includes('./'));
 for(const f of ['js/travel-guides.cjs','js/tourist-routes.cjs','js/category-seo-view.cjs','canton.html','cantones.html','negocio.html'])assert.match(read(f),/js\/offline-copies\.js\?v=\d/,f);
 for(const f of ['admin.html','confirmar-visitas.html','fidelidad.html'])assert.doesNotMatch(read(f),/offline-copies/,f);
});
