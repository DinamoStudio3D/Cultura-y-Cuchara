const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../js/tourist-routes.cjs'),root=path.join(__dirname,'..'),prepared=require('../js/admin-prepared-places.js');
const id=stop=>stop.startsWith('loc_')?stop:'loc_turismo-'+stop;
const places=()=>[...new Set(M.ROUTES.flatMap(r=>r.stops.map(s=>s[0])))].map((stop,i)=>({id:id(stop),title:'Lugar '+i,category:'turismo',lat:-4+i/100,lng:-79.2,gallery:[]}));
test('every route points to a known place and has unique, complete copy',()=>{
 assert.equal(new Set(M.ROUTES.map(r=>r.id)).size,M.ROUTES.length);
 for(const r of M.ROUTES){assert.match(r.id,/^[a-z0-9-]+$/);assert(r.title&&r.lead&&r.time&&r.how&&r.who&&r.tips.length);assert(['walking','driving'].includes(r.mode));assert(r.stops.length>=2&&r.stops.length<=5);
  for(const [stop,text] of r.stops){assert(text);if(!stop.startsWith('loc_'))assert(prepared.places.some(p=>p.id===stop),stop);}}
});
test('map links keep the order of the stops',()=>{
 const [walk]=M.available(places()),u=new URL(M.mapsURL(walk)).searchParams,p=walk.stops.map(s=>s.place.lat+','+s.place.lng);
 assert.equal(u.get('origin'),p[0]);assert.equal(u.get('destination'),p.at(-1));assert.deepEqual(u.get('waypoints').split('|'),p.slice(1,-1));assert.equal(u.get('travelmode'),'walking');
 const drive=M.available(places()).find(r=>r.mode==='driving'),d=new URL(M.mapsURL(drive)).searchParams;assert.equal(d.get('origin'),null);assert.equal(d.get('waypoints'),drive.stops.slice(0,-1).map(s=>s.place.lat+','+s.place.lng).join('|'));
});
test('hidden places leave their route and a route needs two stops',()=>{
 const all=places(),family=M.ROUTES.find(r=>r.id==='loja-en-familia'),left=all.filter(p=>p.id!==id(family.stops[0][0]));
 assert.equal(M.detail('loja-en-familia',left),null);assert(!M.index(left).includes('/rutas/loja-en-familia'));
 assert.equal(M.available(all.filter(p=>p.id!=='loc_turismo-museo-musica'))[0].stops.length,4);assert.equal(M.detail('no-existe',all),null);assert.match(M.index([]),/Estamos preparando las rutas/);
});
test('stored text is escaped and nearby food excludes tourism and distant places',()=>{
 const all=places();all[0].title='<script>x</script>';const near={id:'c1',title:'Café <b>',category:'cafe',lat:all[0].lat,lng:-79.2},far={...near,id:'c2',title:'Lejos',lat:-3};
 const html=M.detail('centro-historico',[...all,near,far]);assert(!/<script>x|Café <b>/.test(html));assert(html.includes('Café &lt;b&gt;'));assert(!html.includes('Lejos'));
});
test('routes are served, linked and listed',()=>{
 const v=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));assert(v.rewrites.some(r=>r.source==='/rutas/:ruta'));
 assert.equal((fs.readFileSync(path.join(root,'index.html'),'utf8').match(/href="\/rutas"/g)||[]).length,3);assert.match(fs.readFileSync(path.join(root,'api/sitemap.js'),'utf8'),/"\/rutas\/"\+route\.id/);
});
