'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('place page suggests published places and keeps photo credits',()=>{
 const js=read('js/place-more.js'),css=read('css/place-page.css'),html=read('negocio.html');
 const photos=[...js.matchAll(/'([\w-]+\.webp)'/g)].map(m=>m[1]);assert.equal(photos.length,5);
 for(const photo of photos)assert(fs.existsSync(path.join(root,'assets/photos/responsive',photo)),photo);
 assert.match(js,/place\[0\] !== here/);assert.match(js,/creditos-fotos\.html/);
 assert.match(html,/js\/place-more\.js\?v=2/);assert.match(html,/place-page\.css\?v=6/);
 assert.match(css,/:not\(:has\(#photoCredits:not\(\.hidden\)\)\)/);
});
