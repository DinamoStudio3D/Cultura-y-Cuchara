import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const category=require('../api/categoria-seo.js')._test;
const sv=stringValue=>({stringValue}), bv=booleanValue=>({booleanValue});
const doc=(id,extra={})=>({name:'projects/p/databases/(default)/documents/locales/'+id,fields:{title:sv(id),category:sv('hotel'),...extra}});
const records=[doc('visible'),doc('published',{publicationStatus:sv('published'),status:sv('active')}),doc('disabled',{active:bv(false)}),doc('hidden',{publicationStatus:sv('hidden')}),doc('draft',{publicationStatus:sv('draft')}),doc('archived',{status:sv('archived')}),doc('excluded',{tag:sv('motel')}),doc('burger',{category:sv('urbana')}),doc('array-cafe',{category:{arrayValue:{values:[sv('cafetería')]}}})];
async function invoke(handler,query={}){let code,body;const headers={};await handler({query},{setHeader:(k,v)=>headers[k]=v,status(n){code=n;return this},send(v){body=v;return this}});return {code,body,headers};}
async function withData(run){const original=globalThis.fetch;globalThis.fetch=async url=>String(url).endsWith(':runQuery')?{ok:true,json:async()=>[]}:{ok:true,json:async()=>({documents:records})};try{await run()}finally{globalThis.fetch=original}}
test('hidden and disabled places cannot enter public categories',()=>{assert(category.published({title:'Legacy'}));assert(category.published({publicationStatus:'published',status:'active'}));for(const place of [{active:false},{publicationStatus:'draft'},{publicationStatus:'hidden'},{publicationStatus:'active'},{status:'archived'},{tag:'motel'}])assert.equal(category.published(place),false,JSON.stringify(place));});
test('category and sitemap both support category arrays and exclude unpublished places',async()=>withData(async()=>{const result=await invoke(require('../api/categoria-seo.js'),{categoria:'hoteles-en-loja'});assert.equal(result.code,200);assert.match(result.body,/\/parada\/visible/);for(const name of ['disabled','hidden','draft','archived','excluded'])assert(!result.body.includes('/parada/'+name));const sitemap=await invoke(require('../api/sitemap.js'));assert.equal(sitemap.code,200);for(const path of ['/parada/visible','/parada/published','/cafeterias-en-loja','/hoteles-en-loja','/restaurantes-en-loja'])assert(sitemap.body.includes(path),path);for(const name of ['disabled','hidden','draft','archived','excluded'])assert(!sitemap.body.includes('/parada/'+name));}));
test('direct SEO routes return 404 for hidden or disabled records',async()=>withData(async()=>{for(const slug of ['disabled','hidden','draft','archived','excluded'])assert.equal((await invoke(require('../api/parada.js'),{slug})).code,404);const visible=await invoke(require('../api/parada.js'),{slug:'published'});assert.equal(visible.code,200);assert.match(visible.body,/https:\/\/www.visitaloja.com\/parada\/published/);}));
test('homepage exposes crawlable guide links and coherent brand data before JS',()=>{const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/<title>Visita Loja \| Turismo, gastronomía y qué visitar en Loja, Ecuador<\/title>/);assert(category.match({category:'urbana'},category.CONFIG['restaurantes-en-loja']));for(const path of ['hoteles-en-loja','restaurantes-en-loja','cafeterias-en-loja'])assert(html.includes('href="/'+path+'"'));const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));const site=schemas.flatMap(s=>s['@graph']||[s]).find(s=>s['@type']==='WebSite');assert.equal(site.name,'VisitaLoja.com');assert(site.alternateName.includes('Visita Loja'));assert.equal(site.url,'https://www.visitaloja.com/');});
const categoryIds={'hoteles-en-loja':'hotel','restaurantes-en-loja':'urbana','cafeterias-en-loja':'cafe','que-hacer-en-loja':'turismo','huecas-en-loja':'hueca','panaderias-en-loja':'panaderia','heladerias-en-loja':'heladeria','bares-en-loja':'bar','entretenimiento-en-loja':'entretenimiento','artesanias-en-loja':'artesania','marcas-aliadas-en-loja':'aliado'};
test('all eleven public categories have working routes, distinct metadata and server-rendered listings',async()=>{const original=globalThis.fetch;const config=JSON.parse(fs.readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));try{globalThis.fetch=async()=>({ok:true,json:async()=>({documents:Object.entries(categoryIds).map(([path,id])=>doc(path,{category:sv(id)}))})});for(const [path,id] of Object.entries(categoryIds)){assert(category.match({category:id},category.CONFIG[path]),path);assert(config.rewrites.some(r=>r.source==='/'+path&&r.destination==='/api/categoria-seo?categoria='+path));const r=await invoke(require('../api/categoria-seo.js'),{categoria:path});assert.equal(r.code,200);assert(r.body.includes('/parada/'+path),path);assert(r.body.includes('href="https://www.visitaloja.com/'+path+'"'));assert(r.body.includes('aria-current="page"'));const schema=JSON.parse(r.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);assert.equal(schema['@graph'][0].url,'https://www.visitaloja.com/'+path);}}finally{globalThis.fetch=original}});
test('empty categories remain navigable but noindex and absent from sitemap until a place is published',async()=>{const original=globalThis.fetch;try{let documents=[];globalThis.fetch=async url=>String(url).endsWith(':runQuery')?{ok:true,json:async()=>[]}:{ok:true,json:async()=>({documents})};const handler=require('../api/categoria-seo.js');let r=await invoke(handler,{categoria:'heladerias-en-loja'});assert.equal(r.code,200);assert.match(r.headers['X-Robots-Tag'],/noindex/);assert.match(r.body,/content="noindex,follow"/);assert.match(r.body,/Pronto habrá nuevas paradas/);let map=await invoke(require('../api/sitemap.js'));assert(!map.body.includes('/heladerias-en-loja'));documents=[doc('helado',{category:sv('heladeria'),publicationStatus:sv('draft')})];map=await invoke(require('../api/sitemap.js'));assert(!map.body.includes('/heladerias-en-loja'));documents[0].fields.publicationStatus=sv('published');r=await invoke(handler,{categoria:'heladerias-en-loja'});assert.equal(r.headers['X-Robots-Tag'],undefined);assert.match(r.body,/content="index,follow/);map=await invoke(require('../api/sitemap.js'));assert(map.body.includes('/heladerias-en-loja'));assert.equal((await invoke(handler,{categoria:'__proto__'})).code,404);}finally{globalThis.fetch=original}});
test('sitemap includes every populated category and no empty-only category',async()=>{const original=globalThis.fetch;try{globalThis.fetch=async url=>String(url).endsWith(':runQuery')?{ok:true,json:async()=>[]}:{ok:true,json:async()=>({documents:Object.entries(categoryIds).map(([path,id])=>doc(path,{category:sv(id)}))})};const r=await invoke(require('../api/sitemap.js'));assert.equal(r.code,200);for(const path of Object.keys(categoryIds))assert(r.body.includes('<loc>https://www.visitaloja.com/'+path+'</loc>'),path);}finally{globalThis.fetch=original}});

test('editorial city guide remains indexable without listings and enters sitemap once',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async url=>String(url).endsWith(':runQuery')?{ok:true,json:async()=>[]}:{ok:true,json:async()=>({documents:[]})};
  const result=await invoke(require('../api/categoria-seo.js'),{categoria:'que-hacer-en-loja'});
  assert.equal(result.code,200);assert.equal(result.headers['X-Robots-Tag'],undefined);
  assert.match(result.body,/content="index,follow,max-image-preview:large"/);
  for(const text of ['Puerta de la Ciudad','Plaza de San Sebastián','Parque Recreacional Jipiro','Qué hacer en Loja en un día'])assert(result.body.includes(text));
  assert.doesNotMatch(result.body,/Pronto habrá nuevas paradas/);
  const graph=JSON.parse(result.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const article=graph.find(x=>x['@type']==='Article');assert(article);assert.equal(article.author.name,'VisitaLoja.com');assert.equal(article.isBasedOn.length,2);
  const sitemap=await invoke(require('../api/sitemap.js'));assert.equal((sitemap.body.match(/<loc>https:\/\/www.visitaloja.com\/que-hacer-en-loja<\/loc>/g)||[]).length,1);
  const home=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert(home.includes('href="/que-hacer-en-loja"'));
 }finally{globalThis.fetch=original}
});

test('a stop page is readable before JavaScript: story, hours, address and photo, escaped and without a loader',async()=>{
 const original=globalThis.fetch;const map=fields=>({mapValue:{fields}});
 const photo=id=>map({img:sv('https://i.imgur.com/'+id+'.png')});
 try{
  globalThis.fetch=async()=>({ok:true,json:async()=>({documents:[doc('hotel-x',{title:sv('Hotel <X> $& Loja'),desc:sv('Historia "real" <script>'),hours:sv('24/7'),address:sv('Calle Colón'),category:sv('hotel'),gallery:{arrayValue:{values:[photo('cyge6I0'),photo('yerXQfl')]}},commerce:map({whatsapp:sv('+593 99 000 0000')})}),doc('vacio',{tag:sv('aliado')})]})});
  const body=(await invoke(require('../api/parada.js'),{slug:'hotel-x-loja'})).body;
  const node=id=>body.match(new RegExp('<(\\w+)[^>]*\\bid="'+id+'"[^>]*>([^<]*)'));
  assert.equal(node('title')[2],'Hotel &lt;X&gt; $&amp; Loja');assert.equal(node('story')[2],'Historia &quot;real&quot; &lt;script&gt;');
  assert.equal(node('hours')[2],'24/7');assert.equal(node('address')[2],'Calle Colón');
  assert.match(node('loading')[0],/class="[^"]*\bhidden\b/);assert.doesNotMatch(node('content')[0],/class="[^"]*\bhidden\b/);
  assert.match(node('heroImage')[0],/yerXQfl/);assert.match(node('logo')[0],/cyge6I0/);assert.doesNotMatch(node('logo')[0],/class="[^"]*\bhidden\b/);
  assert.match(body,/id="seoOgImage"[^>]*yerXQfl/);assert.match(node('whatsapp')[0],/wa\.me\/593990000000/);assert.match(node('dishBox')[0],/\bhidden\b/);
  const empty=(await invoke(require('../api/parada.js'),{slug:'vacio'})).body;
  assert.match(empty,/Consultar con el establecimiento/);assert.match(empty,/place-hero-without-photo relative/);assert.match(empty,/<a id="whatsapp"[^>]*class="hidden/);
 }finally{globalThis.fetch=original}
});
test('public information pages declare canonical and sharing data',()=>{for(const name of ['planes','sumar-negocio','aliados','cantones','mesa-turistica','tienda','publicidad']){const html=fs.readFileSync(new URL('../'+name+'.html',import.meta.url),'utf8');assert(html.includes('<link rel="canonical" href="https://www.visitaloja.com/'+name+'.html">'),name);assert.match(html,/property="og:image" content="https:\/\/www\.visitaloja\.com\//,name);}});

test('a public tourist place never offers loyalty cards nor business wording',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async url=>String(url).endsWith(':runQuery')?{ok:true,json:async()=>[]}:{ok:true,json:async()=>({documents:[doc('plaza',{category:sv('turismo')}),doc('hostal')]})};
  const tag=(body,id)=>body.match(new RegExp('<[^>]*\\bid="'+id+'"[^>]*>'))[0],hidden=value=>/class="[^"]*\bhidden\b/.test(value);
  const plaza=(await invoke(require('../api/parada.js'),{slug:'plaza'})).body,hostal=(await invoke(require('../api/parada.js'),{slug:'hostal'})).body;
  for(const id of ['visit','loyalty']){assert(hidden(tag(plaza,id)),id);assert(!hidden(tag(hostal,id)),id);}
  assert.match(plaza,/id="hours"[^>]*>Confirma antes de ir</);assert.match(hostal,/id="hours"[^>]*>Consultar con el establecimiento</);
 }finally{globalThis.fetch=original}
});
