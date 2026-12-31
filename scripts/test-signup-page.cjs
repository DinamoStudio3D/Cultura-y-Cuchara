const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../sumar-negocio.html'),'utf8');
test('the application form keeps its look, ids and every submitted field',()=>{
 assert.match(html,/\/css\/signup\.css\?v=/);assert.doesNotMatch(html,/cdnjs\.cloudflare|public-colors\.css/);
 for(const [,id] of html.matchAll(/(?:getElementById|field)\('([\w]+)'\)/g))assert(html.includes('id="'+id+'"'),id);
 for(const key of ['ownerName','ownerPhone','ownerEmail','businessName','category','description','address','hours','mapsUrl','socialUrl','imageUrl','requestedPlan','requestedPlanName','trackingCode'])assert.match(html,new RegExp('[{,]'+key+'[:,]'),key);
 for(const id of ['ownerName','ownerPhone','ownerEmail','businessName','businessCategory','businessDescription','businessAddress','applicationConsent'])assert.match(html,new RegExp('id="'+id+'"[^>]*required'),id);
 for(const id of ['businessHours','businessMaps','businessSocial','businessImage'])assert.doesNotMatch(html,new RegExp('id="'+id+'"[^>]*required'),id);
});
test('the status page uses the current brand and separates a lost connection from an unknown code',()=>{
 const page=fs.readFileSync(path.join(__dirname,'../estado-solicitud.html'),'utf8');
 assert.doesNotMatch(page,/VIVE|cdnjs\.cloudflare|public-colors\.css/);assert.match(page,/if\(!snapshot\.exists\)\{show\('neutral'/);assert.match(page,/catch\(_\)\{show\('error','<h2>No pudimos consultar/);assert.match(page,/url\.origin===location\.origin/);
 for(const [,id] of page.matchAll(/getElementById\('([\w]+)'\)/g))assert(page.includes('id="'+id+'"'),id);
});
test('the welcome search label has no patch behind it and the client login button is readable',()=>{
 const css=name=>fs.readFileSync(path.join(__dirname,'../css/'+name),'utf8');
 assert.match(css('mobile-welcome.css'),/\.vl-welcome-primary \* \{ background:transparent!important; \}/);
 assert.match(css('customer-workspace-v226.css'),/\.customer-login button\{[^}]*--vl-text:#10253b/);
 assert.doesNotMatch(fs.readFileSync(path.join(__dirname,'../fidelidad.html'),'utf8'),/las Previews/);
});
test('a lost connection never leaves the form stuck or empty',()=>{
 assert.match(html,/navigator\.onLine===false/);assert.match(html,/setTimeout\(\(\)=>\{notice\.textContent='Tu conexi/);assert.equal((html.match(/clearTimeout\(slow\)/g)||[]).length,2);
 assert.match(html,/await batch\.commit\(\);clearTimeout\(slow\);clearDraft\(\)/);assert.match(html,/addEventListener\('input',saveDraft\)/);
});
test('the review form also explains a slow connection',()=>{
 const page=fs.readFileSync(path.join(__dirname,'../opiniones.html'),'utf8');
 assert.match(page,/const slow=setTimeout\(/);assert.equal((page.match(/clearTimeout\(slow\)/g)||[]).length,2);
});
