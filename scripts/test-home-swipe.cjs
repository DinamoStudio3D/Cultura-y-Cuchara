'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('swipe cover uses existing photos and keeps the previous cover as fallback',()=>{
 const js=read('js/home-swipe.js'),css=read('css/home-swipe.css'),html=read('index.html');
 const photos=[...js.matchAll(/^    \['[a-z-]+', '([a-z-]+)',/gm)].map(m=>m[1]);assert.equal(photos.length,8);
 for(const photo of photos)assert.ok(fs.existsSync(path.join(root,'assets/photos/responsive/'+photo+'-640.webp')),photo);
 for(const line of css.split('\n').filter(l=>l.includes('display: none')))assert.ok(line.startsWith('#homeSwipe')||line.includes('html.vl-home-swipe'),line);
 assert.ok(html.indexOf('js/home-swipe.js')<html.indexOf('js/home-search.js'));assert.match(html,/id="heroTitle"/);
});
