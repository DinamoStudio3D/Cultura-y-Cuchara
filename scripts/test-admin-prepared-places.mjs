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
test('the panel loads the list and refreshes it with the saved places',()=>{assert.match(html,/js\/admin-prepared-places\.js\?v=12/);assert.match(html,/VisitaLojaPreparedPlaces\?\.render\(adminPlaces\)/);});

test('the joint publication skips doubtful points and never states unconfirmed hours or prices',()=>{
 assert.deepEqual(M.places.filter(M.needsPoint).map(p=>p.id),['lourdes','botanico','el-cisne','espindola']);
 for(const place of M.places){const r=M.record(place);assert.equal(r.publicationStatus,'published');assert.equal(r.category,'turismo');assert(CANTONS.some(c=>c.id===r.cantonId));assert(r.title&&r.desc&&r.descEn&&r.dish);assert(!/USD/.test(r.dish+r.dishEn));assert(!('updatedBy' in r));if(place.check.some(t=>/horario/i.test(t)))assert.equal(r.hours,'');}
});
test('free photos show by themselves with their author and never replace saved ones',()=>{
 const credits=fs.readFileSync(new URL('../creditos-fotos.html',import.meta.url),'utf8'),media=require('../js/local-media.js'),free=M.places.filter(p=>p.photoBy);
 assert.deepEqual(Object.keys(media.FREE).filter(id=>media.FREE[id].by),free.map(M.recordId));
 {const id='loc_turismo-santo-domingo',out=media.withPhotos({id,title:'Santo Domingo',desc:'x',descEn:'y',gallery:[]});assert.equal(out.gallery[0].img.split('/').pop(),'santo-domingo-torres.webp');assert.equal(out.desc,'x\n\nFotografía: Juanjo Visuals.');assert.equal(media.withPhotos(out).desc,out.desc);}
 for(const id of ['saraguro','catacocha','puyango','guayacanes']){const place=M.places.find(p=>p.id===id),out=media.withPhotos({id:M.recordId(place),title:place.title,desc:'x',gallery:[]});assert.deepEqual(out.gallery.map(x=>x.img.split('/').pop()),place.photos);assert.equal(out.desc,'x');}
 for(const place of free){const id=M.recordId(place),bare={id,title:place.title,desc:'Texto propio',descEn:'Own text',gallery:[]},copy=structuredClone(bare),out=media.withPhotos(bare);
  assert.deepEqual(bare,copy);assert.deepEqual(out.gallery.map(x=>x.img.split('/').pop()),place.photos);assert(out.desc.startsWith('Texto propio\n\n'));
  for(const by of place.photoBy)assert(out.desc.includes(by)&&out.descEn.includes(by));
  for(const photo of place.photos)assert(credits.includes('/assets/photos/responsive/'+photo.replace('.webp','-640.webp')),photo);
  const own={...bare,gallery:[{img:'https://res.cloudinary.com/x.jpg'}]};assert.equal(media.withPhotos(own),own);
  const published={id,...M.record(place)};assert.equal(media.withPhotos(published),published);
 }
 const other={id:'x',gallery:[]};assert.equal(media.withPhotos(other),other);
});

test('a preview copy serves its own new photos and the live site keeps its address',()=>{
 const media=require('../js/local-media.js'),show=()=>media.withPhotos({id:'loc_turismo-santo-domingo',title:'x',gallery:[]}).gallery[0].img,{VERCEL_ENV,VERCEL_BRANCH_URL}=process.env;
 try{Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_BRANCH_URL:'copia.vercel.app'});assert.equal(show(),'https://copia.vercel.app/assets/photos/santo-domingo-torres.webp');
  process.env.VERCEL_ENV='production';assert.equal(show(),'https://www.visitaloja.com/assets/photos/santo-domingo-torres.webp');}
 finally{for(const [key,value] of Object.entries({VERCEL_ENV,VERCEL_BRANCH_URL}))if(value===undefined)delete process.env[key];else process.env[key]=value;}
});
