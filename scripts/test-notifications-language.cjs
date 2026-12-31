const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {english,choose}=require('../js/notifications-language.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('notifications.html'),body=html.slice(html.indexOf('<body'));
test('every fixed text of My notifications has an English version',()=>{
 const same=new Set(['VISITA LOJA','LOJA · ECUADOR','ES','EN']);
 assert.deepEqual([...body.matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(t=>t&&!same.has(t)&&!english(t)),[]);
});
test('every message a visitor can get has an English version',()=>{
 const code=read('js/notifications.js').split('\n').filter(l=>/^ {1,2}(async function (request|run|device|enable|disable)|function receiver|if\(!|registration|token=|if\(!messaging)|onAuthStateChanged/.test(l)).join('\n').replace(/if\(isAdmin\)\{await overview.*?\}\}/,'');
 const texts=[...code.matchAll(/'([A-ZÁÉÍÓÚ][^'\n]* [^'\n]*\.)'/g)].map(m=>m[1]);
 assert.ok(texts.length>=20,String(texts.length));assert.deepEqual(texts.filter(t=>!english(t)),[]);
 assert.equal(english('Sesión: ana@example.test'),'Signed in as ana@example.test');
});
test('the language follows the site choice and then the phone',()=>{assert.equal(choose('es','en-US'),'es');assert.equal(choose('en','es-EC'),'en');assert.equal(choose(null,'en-GB'),'en');assert.equal(choose(null,'es-EC'),'es');});
