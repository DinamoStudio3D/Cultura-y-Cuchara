const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),tags=[...html.slice(html.indexOf('id="main-content"')).matchAll(/\n *<section\b[^>]*\bid="([^"]+)"[^>]*>/g)];
test('sections that the home keeps closed are closed from the first moment, and the home ones are not',()=>{
 const home=['inicio','registeredBrands','banco-de-loja-destacado'],closed=tags.filter(m=>/ data-mobile-away/.test(m[0])).map(m=>m[1]);
 for(const id of ['mapa','agenda','pasaporte','misiones','postales','loja-en-imagenes','patrocinadores','categorias'])assert.ok(closed.includes(id),id);
 for(const id of home)assert.ok(!closed.includes(id),id);
});
test('whoever closes them also opens them: the page toggles every section on each change',()=>{
 const open=/for \(const root of roots\(\)\) \{\s*const visible = home \? homeIds\.has\(root\.id\) : root === selected;\s*root\.toggleAttribute\('data-mobile-away', !visible\);/;
 assert.match(html,open);assert.match(read('js/mobile-browse.js'),open);
 assert.match(read('css/alive-preview.css'),/html\.vl-alive-preview\.vl-section-portal body \[data-mobile-away\]\{display:none!important\}/);
});
