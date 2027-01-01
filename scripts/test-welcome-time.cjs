const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),i=html.indexOf('        function scheduleWelcomeSplashRemoval('),src=html.slice(i,html.indexOf("        window.addEventListener('DOMContentLoaded'",i));
function wait(now,painted,qr=false){const timers=new Map();let id=0;const ctx={window:{},document:{getElementById:()=>({style:{visibility:'visible'}})},forceRemoveSplash(){},performance:{now:()=>now,getEntriesByName:()=>painted==null?[]:[{startTime:painted}]},setTimeout:(f,ms)=>{timers.set(++id,ms);return id},clearTimeout:x=>timers.delete(x)};ctx.window.matchMedia=()=>({matches:false});vm.createContext(ctx);vm.runInContext(src,ctx);ctx.scheduleWelcomeSplashRemoval(qr);return[...timers.values()][0];}
test('the welcome screen counts from when it was seen, not from when everything loaded',()=>{
 assert.equal(wait(4700,2300),0);assert.equal(wait(800,500),300);assert.equal(wait(500,500),600);assert.equal(wait(900,null),600);assert.equal(wait(900,500,true),100);
});
