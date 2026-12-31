'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('place sheet keeps navigation, photo and details in order',()=>{
 const html=read('index.html'),js=read('js/place-detail-preview.js'),css=read('css/place-sheet.css');
 assert.match(html,/css\/place-sheet\.css\?v=3/);assert.match(html,/previewCard\.dataset\.category=loc\.category/);
 assert.match(js,/nav\.append\(back,mapLink\)/);assert.match(js,/info\.after\(full\)/);
 assert.match(css,/^@layer vl-layout/m);assert.match(css,/\[data-category="turismo"\] #previewPlacePhoto \{[^}]*object-fit:cover/);
 assert.match(html,/location\.hash!=='#mapa'&&frames\+\+<60/);
});
