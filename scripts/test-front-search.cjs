const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../js/place-discovery.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const places=[{title:'Hotel Uno',category:'hotel'},{title:'Café Dos',category:'cafe',tag:'Cafetería Tradicional Lojana',address:'Barrio Perpetuo'},{title:'Dulces Tres',category:'panaderia'},{title:'Museo Cuatro',category:'turismo',desc:'Un paseo que se repetirá'}];
const find=query=>places.filter(p=>M.matches(p,{query})).map(p=>p.title);
test('la gente encuentra lugares con sus propias palabras',()=>{
 assert.deepEqual(find('comida lojana'),['Café Dos']);assert.deepEqual(find('dónde dormir'),['Hotel Uno']);
 assert.deepEqual(find('museos'),['Museo Cuatro']);assert.deepEqual(find('lugares turísticos'),['Museo Cuatro']);assert.deepEqual(find('postres'),['Dulces Tres']);
});
test('palabras cortas no coinciden dentro de otras y se puede buscar mientras se escribe',()=>{
 assert.deepEqual(find('bar'),[]);assert.deepEqual(find('repe'),[]);assert.deepEqual(find('muse'),['Museo Cuatro']);
});
test('cada búsqueda nueva desde la portada olvida la lista anterior',()=>{
 const html=read('index.html');
 assert.match(html,/function openFreshPlaces\(\)\{window\.VisitaLojaMobilePlaces\?\.startFresh\?\.\(\);window\.VisitaLojaMobileBrowse\?\.open\('establecimientos'\);clearAllPlaceFilters\(\);\}/);
 assert.match(html,/openFreshPlaces\(\);\s*runSmartSearch\(query\)/);assert.match(html,/function openCategoryList\(category\)\{openFreshPlaces\(\)/);
 assert.match(read('js/mobile-place-experience.js'),/function startFresh\(\) \{ snapshot = null; pendingRestore = null;/);
});
test('«Abierto ahora» explica cuántos lugares no tienen horario',()=>{
 const list=[{title:'Parque Norte',category:'turismo'},{title:'Parque Sur',category:'turismo'},{title:'Café C',category:'cafe',hours:'Lun - Dom: 09:00 - 22:00'}];
 assert.equal(M.withoutHours(list,{openOnly:true}),2);assert.equal(M.withoutHours(list,{query:'parque norte abierto ahora'}),1);
 assert.equal(M.withoutHours(list,{openOnly:true,category:'cafe'}),0);assert.equal(M.withoutHours(list,{query:'parque'}),0);
});
