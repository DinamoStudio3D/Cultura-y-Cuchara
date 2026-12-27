const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('map list reuses the drawn cards and never writes HTML or data',()=>{
 const code=read('js/map-list.js'),html=read('index.html'),css=read('css/agenda-map.css');
 assert.doesNotMatch(code,/innerHTML|insertAdjacentHTML|\bdb\.|collection\(|fetch\(|localStorage/);
 assert.ok(html.indexOf('js/map-list.js')>html.indexOf('id="mapCanvasShell"'));
 for(const id of ['mapa','mapCanvasShell','localesGrid','mapLegendPanel'])assert.match(html,new RegExp('id="'+id+'"'));
 for(const name of ['mapGroupMatches','publicPlaceCoordinates','simulateMapClick'])assert.match(html,new RegExp('function '+name+'\\('));
 assert.match(css,/#mapPlaceList/);
});
