const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {group,mount}=require('../js/map-groups.js');
test('nearby pins are joined, distant ones stay, and none is lost or repeated',()=>{
 const items=[{x:0,y:0},{x:10,y:10},{x:300,y:0},{x:20,y:0},{x:305,y:5}],groups=group(items);
 assert.deepEqual(groups,[[0,1,3],[2,4]]);assert.deepEqual(groups.flat().sort(),[0,1,2,3,4]);
});
test('the chosen place always keeps its own pin',()=>{assert.deepEqual(group([{x:0,y:0},{x:1,y:0,pinned:true},{x:2,y:0}]),[[1],[0,2]]);assert.deepEqual(group([]),[]);});
test('no bubble is left on top of another one',()=>{const items=Array.from({length:60},(_,i)=>({x:(i*37)%260,y:(i*91)%300})),groups=group(items),mid=g=>[0,1].map(k=>g.reduce((s,i)=>s+[items[i].x,items[i].y][k],0)/g.length);assert.equal(groups.flat().length,60);for(const a of groups)for(const b of groups)if(a!==b)assert.ok(Math.hypot(mid(a)[0]-mid(b)[0],mid(a)[1]-mid(b)[1])>=48);});
test('bubbles hide joined pins, zoom in when touched and disappear when close',()=>{
 let zoom=14,view=null;const events={},drawn=[];
 const pin=(lat,lng)=>({lat,lng,style:{},options:{icon:{options:{className:'custom-leaflet-icon'}}},getElement(){return{style:this.style}},getLatLng(){return{lat,lng}},isPopupOpen:()=>false});
 const pins=[pin(0,0),pin(0,1),pin(0,500)],me={options:{icon:{options:{className:'user-location-leaflet-icon'}}},getElement:()=>assert.fail('la ubicación del visitante no se toca')};
 const L={layerGroup:()=>({addTo(){return this},clearLayers(){drawn.length=0},addLayer(b){drawn.push(b)}}),point:(x,y)=>({x,y}),divIcon:options=>({options}),latLngBounds:list=>({getCenter:()=>list[0]}),marker:(at,options)=>({at,options,on(name,run){this[name]=run},getElement:()=>({setAttribute(){}})})};
 const map={getZoom:()=>zoom,getMaxZoom:()=>18,getBoundsZoom:()=>20,unproject:p=>p,project:p=>({x:p.lng,y:p.lat}),on:(names,run)=>names.split(' ').forEach(n=>events[n]=run),setView:(at,z)=>view=z};
 globalThis.requestAnimationFrame=()=>1;const api=mount(L,map,{getLayers:()=>[...pins,me]});api.draw();
 assert.equal(drawn.length,1);assert.equal(drawn[0].options.title,'2 lugares aquí. Acercar');assert.deepEqual(pins.map(p=>p.style.display),['none','none','']);
 drawn[0].click();assert.equal(view,17);zoom=17;api.draw();assert.equal(drawn.length,0);assert.deepEqual(pins.map(p=>p.style.display),['','','']);
});
test('a business that pays for its logo on the map is never hidden',()=>{const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),code=fs.readFileSync(path.join(__dirname,'../js/map-groups.js'),'utf8');assert.match(html,/hasPaidLogoStyle \? \{ vlAlwaysVisible: true/);assert.match(code,/pinned:[^,]*vlAlwaysVisible === true/);});
test('the page loads the grouping before drawing the map',()=>{const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(html.indexOf('js/map-groups.js')>0&&html.indexOf('js/map-groups.js')<html.indexOf('VisitaLojaMapGroups?.mount('));});
