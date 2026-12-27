const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../js/local-media.js'),root=path.join(__dirname,'..');
test('every mirrored photo exists and stays light',()=>{
 for(const id of M.PHOTOS){const file=path.join(root,'assets/photos/negocios',id+'.webp');assert.ok(fs.statSync(file).size<420000,id);}
 for(const file of Object.values(M.OFFICIAL))assert.ok(fs.existsSync(path.join(root,file)),file);
});
test('only known photos change and stored data is never mutated',()=>{
 const date=new Date(),data={customLogoUrl:'https://i.imgur.com/8vlckpu.png',video:'https://i.imgur.com/bBB11Jg.mp4',other:'https://i.imgur.com/nuevaFoto.png',gallery:[{img:'https://i.imgur.com/hY6PInw.jpeg?x=1'}],date,n:3,empty:null},copy=structuredClone(data),out=M.map(data);
 assert.deepEqual(data,copy);
 assert.equal(out.customLogoUrl,'https://www.visitaloja.com/assets/photos/negocios/8vlckpu.webp');
 assert.equal(out.gallery[0].img,'https://www.visitaloja.com/assets/photos/negocios/hY6PInw.webp');
 assert.equal(out.video,data.video);assert.equal(out.other,data.other);assert.equal(out.date,date);assert.equal(out.n,3);assert.equal(out.empty,null);
});
test('unknown stops answer with the branded page and a 404 status',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>({ok:true,json:async()=>({documents:[]})});
 try{let code,body;const res={setHeader(){},status(c){code=c;return this},send(b){body=b}};await require('../api/parada.js')({query:{slug:'no-existe'}},res);assert.equal(code,404);assert.match(body,/No encontramos esta página/);}finally{globalThis.fetch=original;}
});
test('retired logo is not requested by any page',()=>{
 for(const file of fs.readdirSync(root).filter(name=>name.endsWith('.html')&&!name.includes('preview')))assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/imgur\.com\/mmWzHK4/,file);
});

test('the cover prefers a place photo and only a leading full-background logo takes its place',()=>{
 const {hero}=require('../js/local-media.js'),img=id=>'https://i.imgur.com/'+id+'.png';
 assert.deepEqual(hero({gallery:[img('2SwWqsw'),img('daLHqda')],logo:img('2SwWqsw')}),{src:img('2SwWqsw'),contain:false});
 assert.deepEqual(hero({gallery:[img('nuevaFo'),img('2SwWqsw')],logo:img('2SwWqsw')}),{src:img('nuevaFo'),contain:false});
 assert.deepEqual(hero({cover:img('portada'),gallery:[img('2SwWqsw')]}),{src:img('portada'),contain:false});
 assert.deepEqual(hero({gallery:[img('cyge6I0'),img('yerXQfl')],logo:img('cyge6I0')}),{src:img('yerXQfl'),contain:false});
 assert.deepEqual(hero({gallery:[img('CpCnMpw')],logo:img('CpCnMpw')}),{src:img('CpCnMpw'),contain:true});
 // Un logo subido a Cloudinary como primera imagen cede la portada a la foto siguiente.
 const cloud=id=>'https://res.cloudinary.com/x/image/upload/v1/visitaloja/places/gallery/'+id+'.webp';
 assert.deepEqual(hero({gallery:[cloud('igfb3hmerbcjqsu9m5yc'),cloud('r2gqtzwonh5vdgnugbwa')]}),{src:cloud('r2gqtzwonh5vdgnugbwa'),contain:false});
 assert.deepEqual(hero(),{src:'',contain:false});
});

test('a wrong published point is corrected only while it stays untouched',()=>{
 const gps='https://www.google.com/maps/search/?api=1&query=',old={id:'loc_turismo-puyango',lat:-3.905,lng:-80.00861,gps:gps+'-3.905,-80.00861',gallery:[{img:'https://res.cloudinary.com/a.jpg'}]},copy=structuredClone(old),out=M.withPhotos(old);
 assert.deepEqual(old,copy);assert.deepEqual([out.lat,out.lng,out.gps],[-3.88268,-80.08204,gps+'-3.88268,-80.08204']);
 const edited={...old,lat:-3.88};assert.equal(M.withPhotos(edited),edited);const other={...old,id:'x'};assert.equal(M.withPhotos(other),other);
});
test('business names stay as written in English while tourist places are translated',()=>{
 const shop={id:'a',title:'Nota para Buena',titleEn:'Note for Buena',category:'urbana'},copy=structuredClone(shop);
 assert.equal(M.withPhotos(shop).titleEn,'Nota para Buena');assert.deepEqual(shop,copy);
 for(const place of [{...shop,category:'turismo',titleEn:'City Gate'},{...shop,category:''},{...shop,titleEn:undefined}])assert.equal(M.withPhotos(place),place);
});
