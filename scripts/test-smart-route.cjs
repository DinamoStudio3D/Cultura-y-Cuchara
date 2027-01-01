const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const route=require('../js/smart-route.js'),{places}=require('../js/admin-prepared-places.js');
const P=places.map(x=>({id:x.id,title:x.title,lat:x.lat,lng:x.lng,dish:x.dish,iconClass:x.icon,category:'turismo'})),CENTER={lat:-3.9931,lng:-79.2042};
const go=(minutes,transport,intensity='balanced',extra={})=>route.plan(P,{minutes,transport,intensity,goal:'explore',category:'all',...extra},CENTER);
const far=r=>r.stops.filter(s=>route.km(CENTER,s)>8);
test('more time means more stops, and the plan never exceeds the time chosen',()=>{
 for(const t of ['walk','drive'])for(const i of ['short','balanced','complete']){const [a,b,c]=[60,240,480].map(m=>go(m,t,i));assert.ok(a.stops.length>=2&&b.stops.length>a.stops.length&&c.minutes>b.minutes,t+i);for(const [r,m] of [[a,60],[b,240],[c,480]])assert.ok(r.minutes<=m,t+i+m);}
});
test('a full day by car leaves the city, counts the way back and does not return halfway',()=>{
 const r=go(480,'drive');assert.ok(far(r).length>=1);assert.ok(r.back>20);assert.ok(r.stops.some(s=>s.id==='vilcabamba'||s.id==='podocarpus'));
 for(const i of ['short','balanced','complete']){const out=go(480,'drive',i).stops.map(s=>route.km(CENTER,s)>8);assert.ok(!out.some((x,k)=>k&&out[k-1]&&!x),i);}
 assert.equal(far(go(240,'drive')).length,0);assert.equal(far(go(480,'walk')).length,0);
});
test('long hikes take the time they announce',()=>{assert.equal(route.stay({dish:'Caminata con vista al valle · 3 a 4 horas'},45),180);assert.equal(route.stay({iconClass:'fa-person-hiking'},45),90);assert.equal(route.stay({dish:'Abierto 24 horas'},30),30);assert.equal(route.stay({},15),15);});
test('chosen category and passport goal are respected; no far trips for them',()=>{
 const mixed=[...P,...[1,2,3,4,5].map(i=>({id:'h'+i,lat:-3.99-i*.002,lng:-79.2,category:'hotel'}))];
 assert.equal(route.plan(mixed.filter(p=>p.category==='hotel'),{minutes:480,transport:'drive',intensity:'complete',goal:'explore',category:'hotel'},CENTER).stops.length,3);
 assert.equal(far(route.plan(P,{minutes:240,transport:'drive',intensity:'balanced',goal:'passport',category:'all'},CENTER,['puerta'])).length,0);
 assert.deepEqual(route.plan([],{minutes:60,transport:'walk',intensity:'short',goal:'explore',category:'all'},CENTER).stops,[]);
});
test('the whole route opens in Google Maps and the page uses the module',()=>{
 const r=go(240,'walk'),u=new URL(route.mapsURL(CENTER,r.stops,'walk'));assert.equal(u.searchParams.get('travelmode'),'walking');assert.equal(u.searchParams.get('waypoints').split('|').length,r.stops.length-1);
 const h=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');assert.match(h,/js\/smart-route\.js\?v=1/);assert.match(h,/VisitaLojaSmartRoute\.plan\(/);assert.match(h,/Abrir todo el recorrido en Google Maps/);assert.match(h,/Open the whole route in Google Maps/);
});
