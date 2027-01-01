const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('the blue bar stays while scrolling on every public page',()=>{
 assert.match(read('css/category-guides.css'),/\.site-header\{position:sticky;top:0/);
 assert.match(read('css/cantons.css'),/\.canton-top \{ position: sticky !important; top: 0 !important/);
 assert.match(read('css/menus.css'),/html body \{ overflow-x: clip; \}/);
 assert.match(read('negocio.html'),/<header[^>]*class="[^"]*sticky top-0/);
});
test('the cantons page keeps room for its map',()=>{assert.match(read('cantones.html'),/#provinceMap\{min-height:\d{3}px\}/)});
