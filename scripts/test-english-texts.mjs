import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),M=require('../js/english-texts.js'),read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('fixed phrases are translated and unknown text or names are left alone',()=>{
 assert.equal(M.translate('Atractivo  turístico'),'Tourist attraction');
 assert.equal(M.translate('Ver detalles de Sport Burger. Pulsa Enter para abrir'),'View details of Sport Burger. Press Enter to open');
 assert.equal(M.translate('Ver fotografía: Parque Jipiro de Geovanny Muñoz'),'View photo: Jipiro Park by Geovanny Muñoz');
 assert.equal(M.translate('Ruta de 5: 0 / 5'),'Route of 5: 0 / 5');
 assert.equal(M.translate('Mar - Dom 8am a 10pm'),'Tue - Sun 8am to 10pm');assert.equal(M.translate('Lun-Sab 7:00-21:00 Dom 8:00-20:00'),'Mon-Sat 7:00-21:00 Sun 8:00-20:00');
 for(const value of ['Mar 5 estrellas','a 10 minutos','Dinamo Studio','Hotel Carrión Loja','constructor','__proto__','',null,undefined])assert.equal(M.translate(value),'');
});
test('every entry has a real translation without markup',()=>{for(const [es,en] of Object.entries({...M.text,...M.attributes})){assert(en.trim()&&es.trim());assert.notEqual(es,en);assert(!/[<>]/.test(en),en);assert.equal(es,es.replace(/\s+/g,' ').trim());}});
test('Spanish visitors never download the English texts',()=>{for(const page of ['index.html','negocio.html']){const html=read(page);assert.match(html,/\/js\/english-texts\.js\?v=15/);assert.doesNotMatch(html,/<script[^>]*src="[^"]*english-texts/);}assert.match(read('index.html'),/if \(currentLang === 'en'\) requestEnglishTexts\(\)/);assert.match(read('negocio.html'),/if\(lang!=='en'/);});
test('canton sentences keep the canton and place names',()=>{
 assert.equal(M.translate('1 lugar publicado en Saraguro.'),'1 published place in Saraguro.');
 assert.equal(M.translate('Saraguro: lugares y turismo | Visita Loja'),'Saraguro: places and tourism | Visita Loja');
 assert.equal(M.translate('RUTA RECOMENDADA · 2 h'),'RECOMMENDED ROUTE · 2 h');
 assert.equal(M.translate('Historia propia del cantón.'),'');
});
test('both canton pages offer the language choice and load it before the directory',()=>{for(const page of ['canton.html','cantones.html']){const html=read(page);assert.match(html,/<select id="cantonLang"/);assert(html.indexOf('js/canton-language.js')>0&&html.indexOf('js/canton-language.js')<html.indexOf('js/canton-directory.js'));}});
test('search engines get the Spanish homepage',()=>{const source=read('index.html').match(/function getInitialLanguage\(\) \{[\s\S]*?\n        \}/)[0],run=userAgent=>new Function('localStorage','navigator',source+';return getInitialLanguage()')({getItem:()=>null},{language:'en-US',userAgent});assert.equal(run('Mozilla/5.0 (compatible; Googlebot/2.1)'),'es');assert.equal(run('Mozilla/5.0 Chrome/130'),'en');});

test('My route, my account and visitor notices are available in English',()=>{for(const phrase of ['2 de 6 sellos','Te faltan 4 paradas para completar tu pasaporte.','Tu mejor opción abierta a las 17:40','Suma a tu pasaporte','Parada actual · 1 de 2','Siguiente parada','Recorrido iniciado. Tu primera parada está lista.','Toca el corazón de un lugar para sumarlo a tu ruta.'])assert.ok(M.translate(phrase),phrase);});
