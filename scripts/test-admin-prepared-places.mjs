import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),M=require('../js/admin-prepared-places.js'),{CANTONS}=require('../js/chabaquito-place-config.js'),html=fs.readFileSync(new URL('../admin.html',import.meta.url),'utf8');
test('prepared places fill existing fields as unpublished tourism drafts',()=>{
 assert.equal(new Set(M.places.map(p=>p.id)).size,M.places.length);
 for(const place of M.places){const v=M.values(place);
  assert.equal(v.placePublicationStatus,'draft');assert.equal(v.placeCategory,'turismo');
  for(const id of Object.keys(v))assert(html.includes(`id="${id}"`),id);
  for(const key of ['placeTitle','placeTitleEn','placeDesc','placeDescEn','placeDish','placeDishEn','placeAddress'])assert(v[key].trim(),place.id+' '+key);
  const area=place.area||'ciudad',canton=place.canton||'loja';assert(M.AREAS.some(([id])=>id===area));assert(CANTONS.some(c=>c.id===canton),canton);assert.equal(area==='cantones',canton!=='loja');
  if(area==='ciudad')assert(place.lat>-4.06&&place.lat<-3.95&&place.lng>-79.22&&place.lng<-79.18,place.id);else assert(place.lat>-4.8&&place.lat<-3.3&&place.lng>-80.6&&place.lng<-79,place.id);
  assert(!/[<>]/.test(Object.values(v).join('')));
  for(const photo of place.photos)assert(fs.existsSync(new URL('../assets/photos/'+photo,import.meta.url)),photo);
 }
});
test('a place already saved is recognised by its name',()=>{const p=M.places[0];assert(M.saved(p,[{title:'  PUERTA de la ciudad '}]));assert(!M.saved(p,[{title:'Hotel Puerta'}]));assert(!M.saved(p,undefined));});
test('the panel loads the list and refreshes it with the saved places',()=>{assert.match(html,/js\/admin-prepared-places\.js\?v=5/);assert.match(html,/VisitaLojaPreparedPlaces\?\.render\(adminPlaces\)/);});

test('the joint publication skips doubtful points and never states unconfirmed hours or prices',()=>{
 assert.deepEqual(M.places.filter(M.needsPoint).map(p=>p.id),['lourdes','botanico','el-cisne']);
 for(const place of M.places){const r=M.record(place);assert.equal(r.publicationStatus,'published');assert.equal(r.category,'turismo');assert(CANTONS.some(c=>c.id===r.cantonId));assert(r.title&&r.desc&&r.descEn&&r.dish);assert(!/USD/.test(r.dish+r.dishEn));assert(!('updatedBy' in r));if(place.check.some(t=>/horario/i.test(t)))assert.equal(r.hours,'');}
});
test('free photos keep their author and only fill places without photos',()=>{
 const credits=fs.readFileSync(new URL('../creditos-fotos.html',import.meta.url),'utf8'),free=M.places.filter(p=>p.photoBy);
 assert.deepEqual(free.map(p=>p.id),['catedral','santo-domingo','podocarpus','vilcabamba','mandango']);
 for(const place of free){for(const photo of place.photos)assert(credits.includes('/assets/photos/'+photo),photo);
  const patch=M.photoPatch(place,{desc:'Texto propio',descEn:'Own text',gallery:[]});
  assert.equal(patch.gallery.length,place.photos.length);assert.deepEqual(Object.keys(patch),['gallery','desc','descEn']);assert(patch.desc.startsWith('Texto propio\n\n'));
  for(const by of place.photoBy)assert(patch.desc.includes(by)&&patch.descEn.includes(by)&&/CC BY/.test(by));
  assert.equal(M.photoPatch(place,{desc:patch.desc,descEn:patch.descEn,gallery:[]}).desc,patch.desc);
  assert.equal(M.photoPatch(place,{desc:'x',gallery:[{img:'https://res.cloudinary.com/x.jpg'}]}),null);assert.equal(M.photoPatch(place,M.record(place)),null);
 }
 assert.equal(M.photoPatch(M.places.find(p=>p.id==='ahuaca'),{gallery:[]}),null);
});
