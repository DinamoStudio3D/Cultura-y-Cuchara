const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const html=read('index.html'),bar=html.match(/<div class="vl-top-links">(.*?)<\/div>/)[1],hrefs=[...bar.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
test('the computer header shows the main sections and every link exists',()=>{
 assert.equal(hrefs.length,6);for(const h of hrefs)if(h[0]==='#')assert.match(html,new RegExp(`id="${h.slice(1)}"`));else assert.ok(h.endsWith('.html')?fs.existsSync(path.join(__dirname,'..',h)):read('vercel.json').includes(`"${h}"`),h);
 const words=read('js/english-texts.js');for(const [,t] of bar.matchAll(/>([^<]+)<\/a>/g))if(t!=='Mapa')assert.ok(words.includes(`'${t}'`)||html.includes(`'${t}':`),t);
 assert.match(read('css/menus.css'),/\.vl-top-links \{ display: none; \}/);
});
test('only the open section is marked, also when the address changes silently',()=>{
 const links=hrefs.map(h=>({a:{href:h},getAttribute(k){return this.a[k]},setAttribute(k,v){this.a[k]=v},removeAttribute(k){delete this.a[k]}})),location={hash:''},events={};
 const window={addEventListener:(n,f)=>events[n]=f},history={pushState(_,__,u){location.hash=u},replaceState(_,__,u){location.hash=u}};
 vm.runInNewContext(read('js/top-links.js'),{window,location,history,document:{querySelectorAll:()=>links}});
 const on=()=>links.filter(l=>l.a['aria-current']).map(l=>l.a.href).join();
 assert.equal(on(),'');location.hash='#mapa';events.hashchange();assert.equal(on(),'#mapa');history.pushState(0,0,'#establecimientos');assert.equal(on(),'#categorias');history.replaceState(0,0,'#inicio');assert.equal(on(),'');
});
