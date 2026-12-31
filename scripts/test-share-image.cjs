const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
const {share,tags,LOGO}=require('../js/share-image.cjs'),ready=require('../assets/photos/compartir/manifest.json');
test('every prepared share image is wide, light and really exists',()=>{assert.ok(Object.keys(ready).length>=35);for(const [source,[file,width,height]] of Object.entries(ready)){assert.ok(fs.existsSync(path.join(root,source)),source);assert.ok(fs.statSync(path.join(root,file)).size<=200000,file);assert.ok(Math.abs(width/height-1200/630)<.02,file);assert.ok(width>=600,file);}});
test('site photos, panel photos and missing photos each get a safe image',()=>{
 assert.match(share('https://www.visitaloja.com/assets/photos/lugar-podocarpus.webp').url,/compartir\/lugar-podocarpus\.jpg$/);assert.match(share('/assets/photos/loja-puerta.webp').url,/^https:.*compartir\/loja-puerta\.jpg$/);
 assert.equal(share('https://res.cloudinary.com/demo/image/upload/v12/a/b.webp').url,'https://res.cloudinary.com/demo/image/upload/c_fill,g_auto,h_630,w_1200/f_jpg/q_auto/v12/a/b.webp');
 for(const empty of ['',null,undefined,'https://www.visitaloja.com/visita-loja-compartir.png'])assert.equal(share(empty),LOGO);
 assert.equal(share('https://example.com/a.jpg').url,'https://example.com/a.jpg');assert.doesNotMatch(tags('https://example.com/a.jpg?"><script>'),/<script>/);
});
test('no page shares the heavy PNG any more',()=>{for(const file of ['js/category-seo-view.cjs','js/tourist-routes.cjs','js/travel-guides.cjs','js/canton-seo-server.cjs','api/parada.js'])assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/visita-loja-compartir\.png/,file);});
