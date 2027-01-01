const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
/* Navegador mínimo: historial con «atrás» y ventanas que se abren y se cierran. */
function browser(){
 const entries=[{state:null,url:'/#misiones'}];let at=0,observe;const listeners={};
 const location={get href(){return entries[at].url}};
 const go=()=>{at=Math.max(0,at-1);listeners.popstate?.()};
 const history={get state(){return entries[at].state},pushState(state,_,url){const entry={state,url:url||location.href};entries.splice(++at,Infinity,entry)},replaceState(state,_,url){entries[at]={state,url:url||location.href}},back:go};
 const item=id=>{const el={id,tagName:'DIV',hidden:false,shown:false,classList:{contains:()=>!el.shown},getClientRects:()=>el.shown?[1]:[],matches:()=>true};return el};
 const items={accountModal:item('accountModal'),mobileMenu:item('mobileMenu')};
 const set=(id,shown)=>{items[id].shown=shown;observe([{target:items[id]}])};
 let top=1500;const window={scrollY:1500,scrollTo:o=>{top=o.top},requestAnimationFrame:f=>f(),history,location,document:{querySelectorAll:()=>Object.values(items),documentElement:{}},getComputedStyle:()=>({zIndex:'1'}),addEventListener:(n,f)=>{listeners[n]=f},MutationObserver:class{constructor(f){observe=f}observe(){}},closeModal:id=>set(id,false),closeMobileMenu:()=>set('mobileMenu',false)};
 vm.runInNewContext(read('js/back-closes.js'),{window});return {items,set,history,location,go,count:()=>entries.length,at:()=>at,top:()=>top,jump:()=>{top=41}};
}
test('back closes the open window and stays on the same page',()=>{const b=browser();b.set('accountModal',true);assert.equal(b.count(),2);b.go();assert.equal(b.items.accountModal.shown,false);assert.equal(b.location.href,'/#misiones');assert.equal(b.at(),0);});
test('the reader stays where they were',()=>{const b=browser();b.set('accountModal',true);b.jump();b.go();assert.equal(b.top(),1500);});
test('a window closed with its own button does not waste the next back press',()=>{const b=browser();b.history.pushState(null,'','/#mapa');b.set('mobileMenu',true);b.set('mobileMenu',false);b.go();assert.equal(b.location.href,'/#misiones');});
test('choosing a section inside the menu keeps the way back',()=>{const b=browser();b.set('mobileMenu',true);b.history.pushState(null,'','/#agenda');b.set('mobileMenu',false);assert.equal(b.location.href,'/#agenda');b.go();assert.equal(b.location.href,'/#misiones');});
test('two windows close one at a time',()=>{const b=browser();b.set('mobileMenu',true);b.set('accountModal',true);b.go();assert.equal([b.items.mobileMenu,b.items.accountModal].filter(i=>i.shown).length,1);b.go();assert.equal([b.items.mobileMenu,b.items.accountModal].filter(i=>i.shown).length,0);});
test('home, canton and business pages load it',()=>{for(const f of ['index.html','canton.html','negocio.html'])assert.match(read(f),/js\/back-closes\.js\?v=1/);});
