'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
const code=fs.readFileSync(path.join(root,'js/home-places.js'),'utf8');
test('home routes match the published routes and every photo exists',()=>{
 const pick=name=>new Function('P','R','return '+code.match(new RegExp('const '+name+' = (\\[[\\s\\S]*?\\n  \\]);'))[1])('/assets/photos/','/assets/photos/responsive/');
 const places=pick('places'),routes=pick('routes');
 for(const x of [...places,...routes]){assert.equal(x.length,6);assert(x.every(Boolean));assert(fs.existsSync(path.join(root,x[1])),x[1]);}
 const source=fs.readFileSync(path.join(root,'js/tourist-routes.cjs'),'utf8');
 for(const [id,,es,,en] of routes){assert(source.includes(`id:'${id}',title:'${es}'`),es);assert(source.includes(`"title": "${en}"`),en);}
 for(const [href] of places)assert.match(href,/^\/(parada|canton)\/[a-z-]+$/);
});
test('home guides match the published guides in both languages',()=>{
 const {GUIDES,ENGLISH}=require('../js/travel-guides.cjs'),guides=new Function('R','return '+code.match(/const guides = (\[[\s\S]*?\n  \]);/)[1])('/assets/photos/responsive/');
 for(const [id,photo,es,,en,,slug] of guides){const guide=Object.values(GUIDES).find(x=>x.id===id);assert.equal(guide.h1,es);assert.equal(ENGLISH[id].h1,en);assert.equal(ENGLISH[id].slug,slug);assert(fs.existsSync(path.join(root,photo)),photo);}
});
test('the home page loads the section after creating the ad slot',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(html.indexOf('js/home-places.js')>html.indexOf("paidSlot.id='vlPaidHome'"));
});
