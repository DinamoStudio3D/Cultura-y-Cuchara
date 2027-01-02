const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('the plans page reads one example, and a few places only when it is gone',async()=>{
 const html=read('planes.html'),src=html.slice(html.indexOf('        const asItem=doc=>'),html.indexOf('        function startApplication('));assert.doesNotMatch(html,/collection\('locales'\)\.get\(\)/);
 const run=async exists=>{let reads=0;const panel={hidden:true},d={id:'a',exists,data:()=>({title:'X'})},db={collection:()=>({doc:()=>({get:async()=>{reads++;return d}}),where:()=>({limit:n=>({get:async()=>{reads+=n;return{docs:[{...d,exists:true}]}}})})})};
  new Function('db','document','renderCommercialExample',src)(db,{getElementById:()=>panel},items=>{panel.hidden=!items.length});await new Promise(r=>setImmediate(r));return[reads,panel.hidden]};
 assert.deepEqual(await run(true),[1,false]);assert.deepEqual(await run(false),[6,false]);
});
test('on phones the map buttons sit under the map and never cover a place',()=>{
 const css=read('css/agenda-map.css');assert.match(css,/\.vl-map-controls \{ position: static !important; flex: none/);assert.doesNotMatch(css,/\.vl-map-controls \{ position: absolute/);assert.match(read('index.html'),/agenda-map\.css\?v=7/);
});
test('footer links and canton directions are easy to tap',()=>{assert.match(read('css/category-guides.css'),/\.footer-inner a\{display:inline-flex;align-items:center;min-height:44px\}/);assert.match(read('css/cantons.css'),/#cantonMapLinks a \{[^}]*min-height: 44px/);});
