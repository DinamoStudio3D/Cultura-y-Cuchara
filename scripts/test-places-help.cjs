const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {html,LINKS}=require('../js/places-help.js'),guides=require('../js/travel-guides.cjs');
test('the help card tells the truth about who failed, in both languages',()=>{
 assert.match(html(false,false),/El problema es nuestro/);assert.match(html(true,false),/on our side/);
 assert.match(html(false,true),/No hay señal/);assert.doesNotMatch(html(false,true),/problema es nuestro/);assert.match(html(true,true),/No signal/);
});
test('every suggested page exists even without the list of places',()=>{
 for(const [es,en] of LINKS){if(es.endsWith('.html')){assert.ok(fs.existsSync(path.join(__dirname,'..',es)));continue;}
  for(const [link,lang] of [[es,'es'],[en,'en']]){const id=guides.idOf(link.split('/').pop(),lang);assert.ok(id,link);assert.match(guides.detail(id,[],lang),/<h1/);}}
});
test('the page loads the card and the events notice no longer blames the phone',()=>{
 const page=read('index.html');assert.match(page,/js\/places-help\.js\?v=\d/);assert.match(page,/navigator\.onLine \? \(en \? 'It is on our side/);
 const maps=require('../js/search-shortcuts.js').maps;if(maps){globalThis.document={documentElement:{classList:{contains:()=>true}}};assert.match(maps('café',false).detail,/nuestra lista no cargó/);delete globalThis.document;assert.match(maps('café',false).detail,/aún no está en la guía/);}
});
