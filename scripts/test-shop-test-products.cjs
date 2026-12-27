const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../tienda.html'),'utf8'),isTest=eval(html.match(/const isTestProduct=(.+);\n/)[1]);
test('only products still named as a test are hidden',()=>{for(const name of ['Prueba 1','prueba',' PRUEBA 12 ','Test'])assert(isTest({name}),name);for(const name of ['Jarro Dinamo','Prueba de café','Testimonio',''])assert(!isTest({name}),name);});
test('an empty shop says so and drops hidden products from saved carts',()=>{assert.match(html,/!isTestProduct\(x\)&&/);assert.match(html,/if\(!products\.length\)return renderEmptyShop\(\)/);assert.match(html,/cart=cart\.filter\(item=>products\.some/);});
test('the shop uses the shared guide look and keeps every id its script needs',()=>{
 assert.match(html,/category-guides\.css/);assert.match(html,/\/css\/shop\.css\?v=/);assert.doesNotMatch(html,/public-colors\.css|cdnjs\.cloudflare/);
 for(const [,id] of html.matchAll(/getElementById\('([\w]+)'\)/g))assert(html.includes('id="'+id+'"'),id);
});
test('products without a fixed price use WhatsApp and never the cart',()=>{
 const askPrice=eval(html.match(/const askPrice=(.+);\n/)[1]);assert(askPrice({priceOnRequest:true}));for(const x of [{},{priceOnRequest:false},{price:0}])assert(!askPrice(x));
 assert.match(html,/askPrice\(p\)\|\|Number\(p\.stock\)<=0\)return/);
});
test('the first mug shows its real data until it is renamed in the panel',()=>{
 const mug=eval('('+html.match(/const MUG=(\{.+\});\n/)[1]+')'),withMug=new Function('MUG','isTestProduct','return '+html.match(/const withMug=(.+);\n/)[1])(mug,isTest);
 const shown=withMug({id:mug.id,name:'Prueba 1',price:5,stock:10});assert.equal(shown.price,6);assert.equal(shown.stock,10);assert(!isTest(shown));
 const renamed={id:mug.id,name:'Jarro negro',price:8};assert.equal(withMug(renamed),renamed);assert(isTest(withMug({id:'otro',name:'Prueba 2'})));
 assert(fs.existsSync(path.join(__dirname,'..',new URL(mug.data.image).pathname)));
});
