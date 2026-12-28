'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const context={window:{}};vm.createContext(context);vm.runInContext(read('js/fidelidad-en.js'),context);
const {translate}=context.window.VisitaLojaLoyaltyEnglish;
test('loyalty page strings have an English version',()=>{
 assert.match(read('fidelidad.html'),/js\/fidelidad-en\.js\?v=\d+/);
 for(const text of ['Mis tarjetas de fidelidad','Buscar tarjetas','TU RECOMPENSA','Mostrar código de retiro'])assert.ok(translate(text),text);
 assert.equal(translate('1 visita'),'1 visit');assert.equal(translate('4 de 10 sellos'),'4 of 10 stamps');
 assert.equal(translate('Máximo 1 visita confirmada por día.'),'Maximum 1 confirmed visit per day.');
 assert.equal(translate('30 días para retirar el premio desde que se genera.'),'30 days to collect the reward after you earn it.');
});
test('business names and rewards are never translated',()=>{for(const text of ['Expreso al Sur','Café gratis','constructor',''])assert.equal(translate(text),'');});
