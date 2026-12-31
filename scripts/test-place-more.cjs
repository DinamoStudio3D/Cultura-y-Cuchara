'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('place page suggests published places and keeps photo credits',()=>{
 const js=read('js/place-more.js'),css=read('css/place-page.css'),html=read('negocio.html');
 const photos=[...js.matchAll(/'([\w-]+\.webp)'/g)].map(m=>m[1]);assert.equal(photos.length,5);
 for(const photo of photos)assert(fs.existsSync(path.join(root,'assets/photos/responsive',photo)),photo);
 assert.match(js,/place\[0\] !== here/);assert.match(js,/creditos-fotos\.html/);
 assert.match(html,/js\/place-more\.js\?v=4/);assert.match(html,/place-page\.css\?v=8/);
 assert.match(css,/:not\(:has\(#photoCredits:not\(\.hidden\)\)\)/);
});
test('nearby suggestions are sorted by real distance, need a photo and never promote a competitor',()=>{
 const {nearby,thumb,distance}=require('../api/parada.js')._test,photo=[{img:'https://www.visitaloja.com/assets/photos/lugar-catedral-torre.webp'}];
 const at=(id,category,lat,extra={})=>({id,title:id,category,lat,lng:-79.2,gallery:photo,...extra});
 const cafe=at('cafe-uno','cafe',-3.99),all=[cafe,at('panaderia-dos','panaderia',-3.9901),at('mirador','turismo',-4.01),at('parque','turismo',-3.995,{dish:'Paseo'}),at('hotel','hotel',-4),at('marca','aliado',-3.9902),at('sin-foto','turismo',-3.991,{gallery:[]}),at('lejos','turismo',-5.5),at('sin-punto','turismo','')];
 assert.deepEqual(nearby(cafe,all).map(x=>x.title),['parque','hotel','mirador']);
 assert.ok(nearby(all[2],all).some(x=>x.title==='cafe-uno'));
 assert.deepEqual(nearby(at('x','turismo',''),all),[]);
 assert.equal(nearby(cafe,all)[0].img,'/assets/photos/responsive/lugar-catedral-torre-640.webp');
 assert.equal(thumb('https://res.cloudinary.com/a/image/upload/v1/b.webp'),'https://res.cloudinary.com/a/image/upload/c_limit,f_auto,q_auto,w_640/v1/b.webp');
 assert.ok(Math.abs(distance({lat:-4,lng:-79.2},{lat:-4.01,lng:-79.2})-1.112)<.01);
 for(const name of ['hY6PInw','yerXQfl','xm4pFZp']){const file=thumb('https://www.visitaloja.com/assets/photos/negocios/'+name+'.webp');assert.match(file,/\/mini\//);assert(fs.existsSync(path.join(root,file)),file);}
});
test('each place links to its own canton',()=>{
 const {metadata}=require('../api/parada.js')._test;
 assert.match(metadata({id:'b',title:'Bosque',category:'turismo',cantonId:'puyango'}),/<a href="\/canton\/puyango" data-es="Más de Puyango →" data-en="More of Puyango →">Más de Puyango →<\/a>/);
 assert.match(metadata({id:'c',title:'Café',category:'cafe'}),/href="\/canton\/loja"/);
 assert.match(metadata({id:'d',title:'Otro',category:'cafe',cantonId:'otro'}),/href="\/cantones\.html" data-es="Los 16 cantones/);
});
