const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const sv=stringValue=>({stringValue}),doc=(id,f)=>({name:'projects/p/databases/(default)/documents/locales/'+id,fields:Object.fromEntries(Object.entries({title:id,category:'turismo',publicationStatus:'published',...f}).map(([k,v])=>[k,sv(v)]))});
const reply=(o={h:{}})=>({o,res:{setHeader:(k,v)=>o.h[k]=v,status(c){o.code=c;return this},send(b){o.body=b},json(b){o.body=b}}});
test('opening places rereads only the asked one, and a withdrawn business disappears at once',async()=>{
 const original=globalThis.fetch,log=console.error;console.error=()=>{};let docs=Array.from({length:30},(_,i)=>doc('lugar-'+i)),reads=0,down=false;
 globalThis.fetch=async u=>{if(down)return{ok:false,status:429};const id=String(u).match(/locales\/([^?]+)/)?.[1];if(!id){reads+=docs.length;return{ok:true,json:async()=>({documents:docs})}}reads++;const d=docs.find(x=>x.name.endsWith('/'+id));return d?{ok:true,status:200,json:async()=>d}:{ok:false,status:404}};
 try{const handler=require('../api/parada.js'),get=async slug=>{const {o,res}=reply();await handler({query:{slug}},res);return o};
  assert.equal((await get('lugar-1')).code,200);assert.equal(reads,30);
  for(let i=2;i<12;i++)assert.equal((await get('lugar-'+i)).code,200);assert.equal(reads,40);
  docs[3]=doc('lugar-3',{desc:'Texto recién cambiado'});assert.match((await get('lugar-3')).body,/Texto recién cambiado/);
  docs[4]=doc('lugar-4',{publicationStatus:'draft'});assert.equal((await get('lugar-4')).code,404);
  docs=docs.filter(d=>!d.name.endsWith('/lugar-5'));assert.equal((await get('lugar-5')).code,404);
  docs.push(doc('nuevo'));assert.equal((await get('nuevo')).code,200);
  docs[6]=doc('lugar-7',{title:'Otro nombre'});assert.equal((await get('otro-nombre')).code,200);assert.equal((await get('lugar-7')).code,404);
  down=true;const kept=await get('lugar-8');assert.equal(kept.code,200);assert.equal(kept.h['Cache-Control'],'no-store');
 }finally{globalThis.fetch=original;console.error=log}
});
test('the cantons summary hides private places and is shared for ten minutes',async()=>{
 const original=globalThis.fetch,log=console.error;console.error=()=>{};
 try{const handler=require('../api/categoria-seo.js');
  globalThis.fetch=async u=>String(u).endsWith(':batchGet')?{ok:true,json:async()=>[{found:{name:'x/siteContent/canton_saraguro',fields:{tagline:sv('Tierra viva'),description:sv('largo')}}},{missing:'y'}]}:{ok:true,json:async()=>({documents:[doc('Laguna',{cantonId:'saraguro'}),doc('Oculto',{cantonId:'saraguro',publicationStatus:'draft'}),doc('Antiguo')]})};
  let {o,res}=reply();await handler({query:{resumen:'cantones'}},res);assert.equal(o.code,200);assert.match(o.h['Cache-Control'],/s-maxage=600/);
  assert.deepEqual(o.body.places.saraguro.map(x=>x[0]),['laguna']);assert.deepEqual(o.body.places.loja.map(x=>x[0]),['antiguo']);assert.equal(o.body.texts.saraguro.tagline,'Tierra viva');assert.equal(o.body.texts.saraguro.description,undefined);
  globalThis.fetch=async()=>({ok:false,status:429});({o,res}=reply());await handler({query:{resumen:'cantones'}},res);assert.equal(o.code,200);assert.equal(o.h['Cache-Control'],'no-store');
 }finally{globalThis.fetch=original;console.error=log}
});
test('home sections below ask for their data only when they come near',()=>{
 const html=read('index.html');for(const id of ['loja-tiempo','postales'])assert.match(html,new RegExp(`whenNear\\('${id}', \\(\\) =>`));
 const src=html.slice(html.indexOf('        function whenNear('),html.indexOf("        let lojaTimeList = safeReadJSON"));let fire,stopped=0,runs=0;
 const IO=function(f){fire=f;this.observe=()=>{};this.disconnect=()=>stopped++};const ctx={document:{getElementById:()=>({})},window:{IntersectionObserver:IO},IntersectionObserver:IO};vm.createContext(ctx);vm.runInContext(src,ctx);
 ctx.whenNear('x',()=>runs++);assert.equal(runs,0);fire([{isIntersecting:false}]);assert.equal(runs,0);fire([{isIntersecting:true}]);assert.equal(runs,1);assert.equal(stopped,1);
 delete ctx.window.IntersectionObserver;ctx.whenNear('x',()=>runs++);assert.equal(runs,2);
});
