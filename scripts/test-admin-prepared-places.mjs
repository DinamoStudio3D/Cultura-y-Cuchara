import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),M=require('../js/admin-prepared-places.js'),html=fs.readFileSync(new URL('../admin.html',import.meta.url),'utf8');
test('prepared places fill existing fields as unpublished tourism drafts',()=>{
 assert.equal(new Set(M.places.map(p=>p.id)).size,M.places.length);
 for(const place of M.places){const v=M.values(place);
  assert.equal(v.placePublicationStatus,'draft');assert.equal(v.placeCategory,'turismo');
  for(const id of Object.keys(v))assert(html.includes(`id="${id}"`),id);
  for(const key of ['placeTitle','placeTitleEn','placeDesc','placeDescEn','placeDish','placeDishEn','placeAddress'])assert(v[key].trim(),place.id+' '+key);
  assert(place.lat>-4.06&&place.lat<-3.95&&place.lng>-79.22&&place.lng<-79.18,place.id);
  assert(!/[<>]/.test(Object.values(v).join('')));
  for(const photo of place.photos)assert(fs.existsSync(new URL('../assets/photos/'+photo,import.meta.url)),photo);
 }
});
test('a place already saved is recognised by its name',()=>{const p=M.places[0];assert(M.saved(p,[{title:'  PUERTA de la ciudad '}]));assert(!M.saved(p,[{title:'Hotel Puerta'}]));assert(!M.saved(p,undefined));});
test('the panel loads the list and refreshes it with the saved places',()=>{assert.match(html,/js\/admin-prepared-places\.js\?v=1/);assert.match(html,/VisitaLojaPreparedPlaces\?\.render\(adminPlaces\)/);});
