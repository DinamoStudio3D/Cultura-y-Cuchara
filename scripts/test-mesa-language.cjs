const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {TEXTS,english}=require('../js/mesa-language.js');
const html=fs.readFileSync(path.join(__dirname,'..','mesa-turistica.html'),'utf8');
test('every fixed text of the Mesa page has an English version',()=>{
 const body=html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<select[\s\S]*?<\/select>/g,'');
 const same=new Set(['VISITA LOJA','Mesa Tur\u00edstica','Mesa Tur\u00edstica de Loja','VisitaLoja.com','VisitaLoja.com \u00b7 Loja, Ecuador']);
 const missing=[...body.matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(t=>t&&!same.has(t)&&!english(t));
 assert.deepEqual(missing,[]);
});
test('translated texts still exist in the page',()=>{for(const text of Object.keys(TEXTS))assert.ok(html.includes(text),text);});
test('the page follows the language chosen on the site',()=>{const js=fs.readFileSync(path.join(__dirname,'..','js/mesa-language.js'),'utf8');assert.match(js,/cyc_lang/);assert.match(html,/id="mesaLang"/);});
