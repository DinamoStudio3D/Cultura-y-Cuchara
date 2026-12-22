import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),M=require('../js/place-discovery.js');
const cafe={id:'c',title:'Expreso al Sur',category:'cafe',address:'Jipiro',openHour:8,closeHour:20,hoursConfirmed:true};
test('category, canton and text compose instead of replacing each other',()=>{assert(M.matches(cafe,{query:'cafetería Jipiro',category:'cafe',cantonId:'loja'}));assert(!M.matches(cafe,{query:'Expreso',category:'hotel'}));assert(!M.matches(cafe,{query:'Expreso',cantonId:'saraguro'}));assert(M.matches({...cafe,cantonId:'saraguro'},{query:'Saraguro',cantonId:'saraguro'}));assert(!M.matches(cafe,{query:'hotel cerca'}));});
test('query words combine with AND while category synonyms combine with OR',()=>{assert(M.matches({title:'Casa',category:'hostal'},{query:'hotel casa'}));assert(!M.matches({title:'Casa',category:'cafe'},{query:'hotel casa'}));assert(!M.matches(cafe,{query:'cafeteria inexistente'}));assert(M.matches(cafe,{query:'cafeteria abierta ahora'},()=>true));});
test('open filter requires complete numeric hours or explicit 24-hour service',()=>{for(const p of [{},{openHour:null,closeHour:null},{openHour:'',closeHour:''},{openHour:8},{openHour:'bad',closeHour:20}]){assert(!M.knownHours(p));assert(!M.matches(p,{openOnly:true},()=>true));}assert(M.knownHours({hours:'Atención 24/7'}));assert(M.matches(cafe,{openOnly:true},()=>true));assert(!M.matches(cafe,{openOnly:true},()=>false));assert(!M.matches(cafe,{query:'abierto ahora'},()=>false));});

test('default 08–20 requires explicit confirmation even when the clock is inside that interval',()=>{
 for(const hoursConfirmed of [false,undefined,true]){
  const place={...cafe,hoursConfirmed};
  assert.equal(M.knownHours(place),hoursConfirmed===true);
  assert.equal(M.matches(place,{openOnly:true},()=>true),hoursConfirmed===true);
 }
});
