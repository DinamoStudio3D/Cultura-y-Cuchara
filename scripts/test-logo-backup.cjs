const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),LOCAL='/assets/brand/visitaloja-official-160.webp';
function setup(online=true){
 const timers=[],seen=[];const image={hidden:false,style:{visibility:'hidden'},src:'data:image/gif;base64,x',naturalWidth:1,getAttribute(){return this.src}};
 vm.runInNewContext(read('js/logo-backup.js'),{document:{querySelectorAll:()=>[image]},navigator:{onLine:online},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},MutationObserver:class{constructor(fn){seen.push(fn)}observe(){}},WeakMap});
 return{image,timers,change:()=>seen.forEach(f=>f()),fire:()=>timers.shift().fn()};
}
test('the official logo appears when the configured one never arrives',()=>{const f=setup();assert.equal(f.timers[0].ms,5000);assert.equal(f.image.style.visibility,'hidden');f.fire();assert.equal(f.image.src,LOCAL);assert.equal(f.image.style.visibility,'visible');f.change();assert.equal(f.timers.length,0);});
test('without signal it appears right away',()=>{assert.equal(setup(false).timers[0].ms,300);});
test('a configured logo that arrives in time, or later, always wins',()=>{const f=setup();Object.assign(f.image,{src:'https://x.test/nuevo.png',naturalWidth:200});f.image.style.visibility='visible';f.change();f.fire();assert.equal(f.image.src,'https://x.test/nuevo.png');
 const late=setup();late.fire();Object.assign(late.image,{src:'https://x.test/nuevo.png',naturalWidth:200});late.change();assert.equal(late.timers.length,0);assert.equal(late.image.src,'https://x.test/nuevo.png');
 late.image.style.visibility='hidden';late.change();late.fire();assert.equal(late.image.src,LOCAL);});
test('home and cantons load it, and the file exists',()=>{for(const p of ['index','canton','cantones'])assert.match(read(p+'.html'),/\/js\/logo-backup\.js\?v=1/,p);assert.ok(fs.existsSync(path.join(__dirname,'..',LOCAL)));});
