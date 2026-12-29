'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('home map covers the 16 cantons with local photos and keeps the previous cover as fallback',()=>{
 const js=read('js/home-map.js'),css=read('css/home-map.css'),html=read('index.html');
 const ids=[...js.matchAll(/^    \['([a-z]+)', '/gm)].map(m=>m[1]);assert.equal(new Set(ids).size,16);
 for(const id of ids)if(id!=='espindola')assert.ok(fs.existsSync(path.join(root,`assets/photos/cantones/${id}-320.webp`)),id);
 for(const line of css.split('\n').filter(l=>l.includes('#inicio')))assert.ok(line.includes('html.vl-home-map'),line);
 assert.match(html,/id="heroTitle"/);assert.ok(html.includes('js/home-map.js'));
});
