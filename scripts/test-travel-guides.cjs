const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../js/travel-guides.cjs'),R=require('../js/tourist-routes.cjs'),api=require('../api/categoria-seo.js'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const call=async query=>{const out={headers:{},code:0,body:''};await api({query},{setHeader:(k,v)=>{out.headers[k]=v;},status(c){out.code=c;return this;},send(b){out.body=b;}});return out;};
test('cada guía está completa, cita fuentes y usa una foto del proyecto',()=>{
 assert.equal(new Set(M.GUIDES.map(g=>g.id)).size,M.GUIDES.length);
 for(const g of M.GUIDES){
  assert.match(g.id,/^[a-z0-9-]+$/);assert(g.description.length<=160,g.id);assert(g.answer&&g.credit&&g.sources.length,g.id);
  assert(fs.existsSync(path.join(root,g.photo)),g.photo);for(const s of g.sections)assert(s.rows?.length||s.items?.length,s.title);
  const html=M.detail(g.id);assert.equal((html.match(/<h1/g)||[]).length,1);assert(html.includes('rel="canonical" href="https://www.visitaloja.com/guias/'+g.id+'"'));
  JSON.parse(html.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,g.id);
 }
});
test('los enlaces entre guías y rutas existen',()=>{
 for(const g of M.GUIDES)for(const [href] of g.links){if(href.startsWith('/guias/'))assert(M.GUIDES.some(x=>'/guias/'+x.id===href),href);if(href.startsWith('/rutas/'))assert(R.ROUTES.some(x=>'/rutas/'+x.id===href),href);}
});
test('solo enlaza lugares publicados y escapa sus textos',()=>{
 assert(!M.detail('vilcabamba').includes('de esta guía<'));
 const html=M.detail('vilcabamba',[{id:'loc_turismo-vilcabamba',title:'<b>Vilcabamba</b>'}]);assert(html.includes('de esta guía<'));assert(html.includes('&lt;b&gt;Vilcabamba'));
});
test('se sirven, se listan y siguen en pie si no cargan las fichas',async()=>{
 const old=global.fetch,log=console.error;global.fetch=async()=>{throw Error('sin red');};console.error=()=>{};
 try{const ok=await call({guia:'el-cisne'});assert.equal(ok.code,200);assert.match(ok.headers['Cache-Control'],/s-maxage=60$/);assert.equal((await call({guia:'no-existe'})).code,404);const all=await call({guia:''});for(const g of M.GUIDES)assert(all.body.includes('/guias/'+g.id));}finally{global.fetch=old;console.error=log;}
 assert(JSON.parse(read('vercel.json')).rewrites.some(r=>r.source==='/guias/:guia'));assert.equal((read('index.html').match(/href="\/guias"/g)||[]).length,3);assert.match(read('api/sitemap.js'),/travel-guides/);
});
test('el inglés tiene la misma estructura, sus propias direcciones y vuelve a su par en español',async()=>{
 const spanish=/[¿¡]|\b(guía|lugares|antes|cómo|desde|también|hasta)\b/i;
 for(const g of M.GUIDES){const en=M.ENGLISH[g.id];assert(en,g.id);assert.equal(en.links.length,g.links.length);assert(en.description.length<=160,g.id);assert.equal(en.sections.length,g.sections.length);
  g.sections.forEach((s,i)=>{for(const k of ['rows','items'])assert.equal(en.sections[i][k]?.length,s[k]?.length,g.id+' '+s.title);assert.equal(Boolean(en.sections[i].note),Boolean(s.note));});
  assert.doesNotMatch(JSON.stringify({...en,links:[]}),spanish,g.id);
  const html=M.detail(g.id,[],'en');assert.match(html,/<html lang="en">/);assert(html.includes('hreflang="es" href="https://www.visitaloja.com/guias/'+g.id+'"'));assert(html.includes('rel="canonical" href="https://www.visitaloja.com/en/guides/'+en.slug+'"'));assert(M.detail(g.id).includes('hreflang="en" href="https://www.visitaloja.com/en/guides/'+en.slug+'"'));
  assert.doesNotMatch(html,/href="\/(guias|rutas|[a-z-]+-en-loja)[/"](?![^>]*hreflang="es")/);assert.equal(M.idOf(en.slug,'en'),g.id);
 }
 assert.deepEqual(Object.keys(M.LABELS.en),Object.keys(M.LABELS.es));assert.equal((await call({guia:'que-comer-en-loja',lang:'en'})).code,404);
 const all=JSON.parse(read('vercel.json')).rewrites.map(r=>r.source);assert(all.indexOf('/en/guides')>=0&&all.indexOf('/en/guides')<all.indexOf('/en/:categoria'));
});
