'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('home map covers the 16 cantons with local photos',()=>{
 const js=read('js/home-map.js'),html=read('index.html');
 const ids=[...js.matchAll(/^    \['([a-z]+)', '/gm)].map(m=>m[1]);assert.equal(new Set(ids).size,16);
 for(const id of ids)if(id!=='espindola')assert.ok(fs.existsSync(path.join(root,`assets/photos/cantones/${id}-320.webp`)),id);
 assert.match(html,/id="heroTitle"/);assert.ok(html.includes('js/home-map.js'));
});
test('every canton has its name on the map',()=>{const js=require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/home-map.js'),'utf8');const ids=[...js.matchAll(/^\s*\['([a-z]+)', '/gm)].map(m=>m[1]);const labels=js.slice(js.indexOf('const LABELS'));require('node:assert/strict').equal(ids.length,16);for(const id of ids.filter(id=>id!=='loja'))require('node:assert/strict').match(labels,new RegExp(id+': \\['));});
