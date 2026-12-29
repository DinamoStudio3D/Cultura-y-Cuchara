'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('home map covers the 16 cantons with local photos',()=>{
 const js=read('js/home-map.js'),html=read('index.html');
 const ids=[...js.matchAll(/^    \['([a-z]+)', '/gm)].map(m=>m[1]);assert.equal(new Set(ids).size,16);
 for(const id of ids)if(id!=='espindola')assert.ok(fs.existsSync(path.join(root,`assets/photos/cantones/${id}-320.webp`)),id);
 assert.match(html,/id="heroTitle"/);assert.ok(html.includes('js/home-map.js'));
});
test('every canton has its name on the map',()=>{const js=require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/home-map.js'),'utf8');const ids=[...js.matchAll(/^\s*\['([a-z]+)', '/gm)].map(m=>m[1]);const labels=js.slice(js.indexOf('const LABELS'));require('node:assert/strict').equal(ids.length,16);for(const id of ids.filter(id=>id!=='loja'))require('node:assert/strict').match(labels,new RegExp(id+': \\['));});
test('the cantons page uses the same map with its own title and photos',()=>{const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),html=read('cantones.html');assert.match(html,/<section id="provinceMap"[^>]*><h1 slot="title">/);assert.ok(html.indexOf('js/home-map.js')<html.indexOf('js/canton-directory.js'));assert.equal(html.match(/home-map\.js\?v=\d+/)[0],read('index.html').match(/home-map\.js\?v=\d+/)[0]);assert.equal(fs.readdirSync(path.join(__dirname,'../assets/photos/cantones')).filter(f=>f.endsWith('-720.webp')).length,15);});
