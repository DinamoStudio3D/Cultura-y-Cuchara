'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('place cards lead with the photo and keep unknown hours out of the list',()=>{
 const css=read('css/places.css'),html=read('index.html');
 assert.match(css,/\.local-item\.turismo > \.vl17-media img \{ object-fit: cover !important/);
 assert.match(css,/\.vl-hours-unknown \{ display: none !important/);
 assert.match(html,/class="vl-hours-unknown /);assert.match(html,/'Partner brand':'Marca aliada'/);
 assert.match(html,/css\/places\.css\?v=9/);
});
test('mobile cards start with the name and music lives in the top bar',()=>{
 const css=require('node:fs').readFileSync(require('node:path').join(__dirname,'../css/places.css'),'utf8'),html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
 assert.match(css,/div:has\(> \.local-title\) \{ grid-row: 1 !important/);
 assert.match(css,/> \.vl-card-labels \{ grid-column: 2 \/ -1 !important; grid-row: 2 !important/);
 assert.match(html,/vl-mobile-browse:not\(\.vl-portal-home\) body#body-content #welcomeMusicToggle:not\(\.hidden\) \{top:/);
});
