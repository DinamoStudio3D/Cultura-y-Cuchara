const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),V='assets/vendor/leaflet-1.9.4/';
test('the map program is served from our own site on every public page',()=>{
 for(const f of ['index.html','admin.html','js/tourist-routes.cjs','js/canton-experience.js']){const s=read(f);assert.doesNotMatch(s,/unpkg\.com\/leaflet/,f);assert.ok(s.includes('/'+V+'leaflet.js')&&s.includes('/'+V+'leaflet.css'),f);}
 for(const f of ['leaflet.js','leaflet.css','LICENSE','images/marker-icon.png','images/marker-icon-2x.png','images/marker-shadow.png'])assert.ok(fs.statSync(path.join(root,V,f)).size>0,f);
 assert.match(read(V+'leaflet.js').slice(0,200),/Leaflet 1\.9\.4/);
 const worker=read('service-worker.js');assert.ok(worker.includes("'./"+V+"leaflet.js'")&&worker.includes("'./"+V+"leaflet.css'"));
});
test('the list of places does not depend on the map',()=>{
 const html=read('index.html'),i=html.indexOf('        function renderMapAndGrid() {'),body=html.slice(i,html.indexOf('        function openQrClaimModal(',i));
 assert.doesNotMatch(body,/if\(!markersLayer\) return/);assert.match(body,/markersLayer\?\.clearLayers\(\)/);assert.match(body,/if\(coordinates && markersLayer\) \{/);assert.match(body,/userMarkerInstance && markersLayer/);
 assert.ok(body.indexOf('cards.push(')>body.indexOf('markersLayer.addLayer(marker)'));assert.match(html,/El mapa no cargó/);assert.match(html,/The map didn’t load/);
});
