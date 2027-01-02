const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {english,choose}=require('../js/visit-language.js');
const html=fs.readFileSync(path.join(__dirname,'../visita.html'),'utf8'),body=html.slice(html.indexOf('<body')),cut=body.indexOf('<script');
test('every fixed text of the visit page has an English version',()=>{
 const same=new Set(['VISITA LOJA','+0 XP','0 XP','ES','EN']);
 assert.deepEqual([...body.slice(0,cut).matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(t=>t&&!same.has(t)&&!english(t)),[]);
});
test('every message written by the page has an English version',()=>{
 const code=body.slice(cut),plain=[...code.matchAll(/(['"])((?:(?!\1)[^\\\n])*)\1/g)].map(m=>m[2].replace(/<i[^>]*><\/i>/,'').trim());
 const spanish=plain.filter(t=>/^[A-ZÁÉÍÓÚ¡][^<>{}=]* [^<>{}=]*$/.test(t)&&!/^(Bearer|GET|POST)/.test(t));
 assert.ok(spanish.length>35,String(spanish.length));assert.deepEqual(spanish.filter(t=>!english(t)),[]);
});
test('messages with numbers and names are translated too',()=>{
 for(const [es,en] of [['Hola, Ana.','Hello, Ana.'],['Precisión GPS: ±42 m. Para validar la visita necesitamos ±20 m o mejor. Inténtalo al aire libre.','GPS accuracy: ±42 m. To confirm the visit we need ±20 m or better. Try again outdoors.'],['Desbloqueaste 2 nuevas insignias. Sigue explorando Loja con Chabaquito.','New badges unlocked: 2. Keep exploring Loja with Chabaquito.'],['Buscando mejor señal GPS… mejor precisión: ±9 m','Looking for a better GPS signal… best accuracy: ±9 m']])assert.equal(english(es),en);
});
test('the language follows the site choice and then the phone',()=>{assert.equal(choose('es','en-US'),'es');assert.equal(choose('en','es-EC'),'en');assert.equal(choose(null,'en-GB'),'en');assert.equal(choose(null,'es-EC'),'es');assert.equal(choose(null,''),'es');});
test('the photo credit is translated without touching the author name',()=>{
 const {translate}=require('../js/english-texts.js');assert.equal(translate('The lifted lorax (dominio público)'),'The lifted lorax (public domain)');
});
