const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../tienda.html'),'utf8'),isTest=eval(html.match(/const isTestProduct=(.+);\n/)[1]);
test('only products still named as a test are hidden',()=>{for(const name of ['Prueba 1','prueba',' PRUEBA 12 ','Test'])assert(isTest({name}),name);for(const name of ['Jarro Dinamo','Prueba de café','Testimonio',''])assert(!isTest({name}),name);});
test('an empty shop says so and drops hidden products from saved carts',()=>{assert.match(html,/!isTestProduct\(x\)&&/);assert.match(html,/if\(!products\.length\)return renderEmptyShop\(\)/);assert.match(html,/cart=cart\.filter\(item=>products\.some/);});
test('the shop uses the shared guide look and keeps every id its script needs',()=>{
 assert.match(html,/category-guides\.css/);assert.match(html,/\/css\/shop\.css\?v=/);assert.doesNotMatch(html,/public-colors\.css|cdnjs\.cloudflare/);
 for(const [,id] of html.matchAll(/getElementById\('([\w]+)'\)/g))assert(html.includes('id="'+id+'"'),id);
});
