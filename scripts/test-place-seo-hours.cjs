const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const handler=require('../api/parada.js'),field=v=>typeof v==='number'?{doubleValue:v}:{stringValue:v};
async function page(place,slug){const original=globalThis.fetch;let body;try{globalThis.fetch=async()=>({ok:true,json:async()=>({documents:[{name:'projects/p/documents/locales/x',fields:Object.fromEntries(Object.entries(place).map(([k,v])=>[k,field(v)]))}]})});await handler({query:{slug}},{setHeader(){},status(){return{send:v=>body=v}}})}finally{globalThis.fetch=original}
 return JSON.parse(body.match(/<script id="seoStructuredData"[^>]*>([\s\S]*?)<\/script>/)[1]);}
test('a landmark is presented as an attraction, a partner brand stays a business',async()=>{
 assert.equal((await page({title:'Cerro Uno',category:'turismo',hours:'Espacio público'},'cerro-uno'))['@type'],'TouristAttraction');
 assert.equal((await page({title:'Marca Dos',category:'aliado'},'marca-dos'))['@type'],'LocalBusiness');
});
test('written hours reach search engines only when fully understood',async()=>{
 const open=await page({title:'Café Tres',category:'cafe',hours:'Mar - Dom 8am a 10pm'},'cafe-tres');
 assert.deepEqual(open.openingHoursSpecification,[{'@type':'OpeningHoursSpecification',dayOfWeek:['Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'08:00',closes:'22:00'}]);
 for(const hours of ['Previa cita','Atención 24/7','Lun-Vie 9:00-18:00 y feriados'])assert.equal((await page({title:'Local Cuatro',category:'cafe',hours},'local-cuatro')).openingHoursSpecification,undefined,hours);
});
test('the footer gives visitors who arrive from a search a way into the site',()=>{const html=fs.readFileSync(path.join(__dirname,'..','negocio.html'),'utf8');for(const href of ['/','/#categorias','/#mapa','/#agenda','/rutas','/cantones.html'])assert.ok(html.slice(html.indexOf('place-footer-explore')).includes('href="'+href+'"'),href);});
test('place pages carry their few icons inline instead of downloading a whole icon library',()=>{const html=fs.readFileSync(path.join(__dirname,'..','negocio.html'),'utf8');assert.doesNotMatch(html,/font-awesome\/|fa-(solid|brands|regular) /);assert.ok((html.match(/<svg class="svg-inline--fa/g)||[]).length>=6);assert.match(html,/Font Awesome Free 6, CC BY 4\.0/);});
