const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const {CONFIG,render}=require('../api/categoria-seo.js')._test,english=require('../js/category-english.cjs');
const items=[{id:'a',title:'Puerta de la Ciudad',titleEn:'City Gate',category:'turismo',desc:'Un lugar',descEn:'A place'},{id:'b',title:'Nota para Buena',titleEn:'Note for Buena',category:'urbana',desc:'Comida'}];
const keys=Object.keys(CONFIG),clean=html=>html.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g,'');
test('every guide has a complete English page paired with its Spanish one',()=>{
 assert.deepEqual(Object.keys(english.GUIDES).sort(),[...keys].sort());assert.equal(new Set(keys.map(english.path)).size,keys.length);
 for(const key of keys){
  assert.equal(english.keyOf(english.GUIDES[key].slug),key);
  const html=render(key,items,keys,'en'),es=render(key,items,keys);
  assert.match(html,/<html lang="en">/);assert.match(es,/<html lang="es">/);
  for(const page of [html,es]){assert(page.includes('hreflang="en" href="https://www.visitaloja.com'+english.path(key)+'"'));assert(page.includes('hreflang="es" href="https://www.visitaloja.com/'+key+'"'));for(const [,code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(code);}
  assert(html.includes('rel="canonical" href="https://www.visitaloja.com'+english.path(key)+'"'));
  assert.doesNotMatch(clean(html),/Explorar|Descubrir|Conoce este|Qué hacer|Antes de|Preguntas|undefined/);
  const links=[...clean(html).matchAll(/href="\/([a-z-]+-en-loja)"/g)].map(m=>m[1]);assert.deepEqual([...new Set(links)],[key],'solo el botón Español apunta a la versión en español');
  assert.match(html,/<h3>City Gate<\/h3>/);assert.match(html,/<h3>Nota para Buena<\/h3>/);
 }
});
test('unknown English guides are not found',async()=>{let code;await require('../api/categoria-seo.js')({query:{categoria:'hoteles-en-loja',lang:'en'}},{setHeader(){},status(n){code=n;return this},send(){return this}});assert.equal(code,404);});
test('things to do lists the city first and distant places last, in named groups',()=>{
 const {render,CONFIG}=require('../api/categoria-seo.js')._test,at=(title,lat,lng)=>({id:title,title,category:'turismo',lat,lng});
 const html=render('que-hacer-en-loja',[at('Bosque lejano',-3.87,-80.08),at('Catedral',-3.9966,-79.2017),at('Valle',-4.26,-79.22),at('Sin punto','','')],Object.keys(CONFIG));
 const order=['En la ciudad y muy cerca','<h3>Catedral','Para una escapada','<h3>Valle','Más lejos, en la provincia','<h3>Bosque lejano','<h3>Sin punto'].map(x=>html.indexOf(x));
 assert(order.every((x,i)=>x>0&&(!i||x>order[i-1])),order.join());
 assert.doesNotMatch(render('cafeterias-en-loja',[at('Café',-4,-79.2)],Object.keys(CONFIG)),/class="places-group"/);
});
