const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('        function showSpotlightPinOnMap('),html.indexOf('        function drawSpotlightPin('));
function run(){
 const calls=[];let height=0,pending=[];
 const nodes={mapa:{classList:{remove(){}}},lojaMap:{get clientHeight(){return height},scrollIntoView(){}}};
 const context={map:{invalidateSize(){calls.push('medir')}},currentLang:'es',document:{getElementById:id=>nodes[id]},performance:{now:()=>0},matchMedia:()=>({matches:true}),setTimeout:f=>pending.push(f),showToast:m=>calls.push(m),drawSpotlightPin:p=>calls.push('pin '+p.lat),window:{VisitaLojaMobileBrowse:{open:id=>calls.push('abrir '+id)}}};
 vm.runInNewContext(source+';this.show=showSpotlightPinOnMap',context);
 return {calls,context,visible(){height=300},tick(){const now=pending;pending=[];now.forEach(f=>f())}};
}
test('abre el mapa y espera a que se vea antes de poner el punto',()=>{
 const r=run();r.context.show({lat:-3.99,lng:-79.2,title:'Santo Domingo'});r.tick();
 assert.deepEqual(r.calls,['abrir mapa']);r.visible();r.tick();
 assert.deepEqual(r.calls,['abrir mapa','medir','pin -3.99','Mostrando en el mapa: Santo Domingo']);
});
test('sin ubicación lo dice y no señala otro sitio',()=>{
 const r=run();r.context.show({lat:NaN,lng:NaN,title:'Evento'});assert.deepEqual(r.calls,['Este lugar todavía no tiene ubicación en el mapa']);
});
test('solo se dibuja el último punto pedido',()=>{
 const r=run();r.context.show({lat:1,lng:1,title:'A'});r.context.show({lat:2,lng:2,title:'B'});r.visible();r.tick();
 assert.deepEqual(r.calls.filter(x=>x.startsWith('pin')),['pin 2']);
});
