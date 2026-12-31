const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {TEXTS,TITLES,english,choose}=require('../js/legal-language.js');
const pages=['privacidad','terminos','creditos-fotos'].map(name=>fs.readFileSync(path.join(__dirname,'..',name+'.html'),'utf8'));
const same=new Set(['VISITA LOJA','ES','EN','VisitaLoja.com · Loja, Ecuador','.','CC BY-SA 4.0','CC BY 3.0']);
test('every text of the legal pages has an English version',()=>{for(const html of pages){
 const texts=[...html.slice(html.indexOf('<body')).matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(t=>t&&!same.has(t));
 assert.ok(texts.length>12);assert.deepEqual(texts.filter(t=>!english(t)),[]);assert.ok(TITLES[html.match(/<title>(.*?)<\/title>/)[1]]);}});
test('no translation is left behind when the Spanish text changes',()=>{const all=pages.join('\n');for(const text of Object.keys(TEXTS))assert.ok(all.includes(text),text);});
test('search engines keep the Spanish page and people get their language',()=>{assert.equal(choose(null,'en-US','Googlebot/2.1'),'es');assert.equal(choose(null,'en-US','Mozilla/5.0 Chrome'),'en');assert.equal(choose('es','en-US',''),'es');assert.equal(choose(null,'es-EC',''),'es');});
