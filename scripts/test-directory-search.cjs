'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('searching puts results first and always offers a way back',()=>{
 const html=read('index.html'),css=read('css/places.css');
 assert.match(html,/toggleAttribute\('data-searching',!!query\)/);
 assert.match(html,/No encontramos «\$\{query\}»\. Prueba con otra palabra\./);
 assert.match(html,/showAllPlaces\.addEventListener\('click',\(\)=>window\.VisitaLojaDirectory\?\.reset\(\)\)/);
 assert.match(css,/\[data-searching\] :is\((#exploreCategoryGrid)+, #placesCategoryLabel\) \{ display: none !important/);
 assert.match(html,/'Featured<span class="vl-label-extra"> by Visita Loja<\/span>'/);
});
