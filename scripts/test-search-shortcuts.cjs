const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {find,maps}=require('../js/search-shortcuts.js'),D=require('../js/place-discovery.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const first=(q,en)=>find(q,en)[0]?.href;
test('words that are not a place lead to the section or guide that answers them',()=>{
 for(const [q,href] of [['Mapa','/#mapa'],['eventos','/#agenda'],['qué hacer','/que-hacer-en-loja'],['terminal','/guias/como-llegar-a-loja'],['taxi','/guias/como-llegar-a-loja'],['repe','/guias/que-comer-en-loja'],['clima','/guias/cuando-viajar-a-loja'],['niños','/guias/loja-con-ninos'],['el cisne','/guias/el-cisne'],['cantones','/cantones.html']])assert.equal(first(q),href,q);
 for(const [q,href] of [['things to do','/en/things-to-do-in-loja'],['airport','/en/guides/how-to-get-to-loja'],['weather','/en/guides/best-time-to-visit-loja'],['hiking','/en/routes']])assert.equal(first(q,true),href,q);
 for(const q of ['pizza','hotel','café','jipiro','bar'])assert.deepEqual(find(q),[],q);
});
test('guide links point to guides that exist',()=>{const guides=require('../js/travel-guides.cjs').GUIDES,ids=new Set((Array.isArray(guides)?guides.map(g=>g.slug||g.id):Object.keys(guides))),slugs=read('js/travel-guides-english.cjs');
 for(const [,id] of read('js/search-shortcuts.js').matchAll(/'\/guias\/([a-z-]+)'/g))assert.ok(ids.has(id),id);
 for(const [,id] of read('js/search-shortcuts.js').matchAll(/'\/en\/guides\/([a-z-]+)'/g))assert.ok(slugs.includes("slug:'"+id+"'"),id);});
test('what the guide does not have can be searched on Google Maps, safely',()=>{const item=maps('  pizza & <b> ');assert.equal(item.title,'Buscar «pizza & <b>» en Google Maps');assert.equal(new URL(item.href).searchParams.get('query'),'pizza & <b>, Loja, Ecuador');assert.equal(maps('a'),null);assert.doesNotMatch(read('js/place-search-suggestions.js'),/innerHTML/);});
test('English questions find food and lodging; bus is not any word starting with bus',()=>{const food={title:'Uno',category:'hueca'},hotel={title:'Dos',category:'hotel'},other={title:'Tres',desc:'Todo lo que buscas',category:'aliado'};
 assert.ok(D.matches(food,{query:'where to eat'}));assert.ok(!D.matches(hotel,{query:'where to eat'}));assert.ok(D.matches(hotel,{query:'where to stay'}));assert.ok(!D.matches({title:'Iglesia',desc:'You can stay for mass',category:'turismo'},{query:'where to stay'}));assert.ok(!D.matches(other,{query:'bus'}));});
