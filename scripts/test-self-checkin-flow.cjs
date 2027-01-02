'use strict';
// Visita sin encargado con ubicación, base y servicio simulados: no toca datos reales.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.env.SITE_ROOT||path.join(__dirname,'..'),SERVER=Date.parse('2027-01-02T17:00:00Z');
function fake({place,gps,serverOffset}){
 const user={uid:'u1',displayName:'Ana',getIdToken:async()=>'t',getIdTokenResult:async()=>({token:'t',issuedAtTime:new Date(Math.floor((Date.now()+serverOffset)/1000)*1000).toUTCString()})};
 const auth=Object.assign(()=>({currentUser:user,onAuthStateChanged:f=>setTimeout(()=>f(user),0),signInWithPopup:async()=>{}}),{GoogleAuthProvider:function(){}});
 window.firebase={apps:[],initializeApp(){},auth,firestore:()=>({collection:()=>({doc:id=>({get:async()=>({id,exists:true,data:()=>place})})})})};
 const geo={watchPosition(ok,bad){setTimeout(()=>gps.error?bad({code:gps.error}):ok({timestamp:Date.now(),coords:{latitude:-4,longitude:-79.2,accuracy:gps.accuracy}}),gps.delay||0);return 1},clearWatch(){}};
 Object.defineProperty(navigator,'geolocation',{value:geo,configurable:true});
}
const PLACE={title:'Mirador Prueba',category:'turismo',lat:-4,lng:-79.2,validationMode:'self_checkin',discovery:{enabled:true,method:'proximity',qrId:'qr1'}};
async function open(browser,{place={},gps={accuracy:8},serverOffset=0,lang='es',reply={status:200,body:{ok:true,xpDelta:20,validatedXp:20}}}={}){
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.SCALE||1)});page.sent=[];page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));
 await page.addInitScript(({a,source,lang})=>{localStorage.setItem('cyc_lang',lang);(0,eval)('('+source+')')(a)},{a:{place:{...PLACE,...place},gps,serverOffset},source:fake.toString(),lang});
 await page.route('**/*',route=>{const r=route.request(),u=new URL(r.url()),cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
  if(u.pathname==='/proximity-visit'){if(r.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});page.sent.push(r.postDataJSON());return route.fulfill({status:reply.status,headers:cors,contentType:'application/json',body:JSON.stringify(reply.body)});}
  const f=path.join(root,decodeURIComponent(u.pathname));if(u.hostname!=='site.test'||!fs.existsSync(f)||fs.statSync(f).isDirectory())return route.fulfill({status:200,contentType:'text/javascript',body:''});
  return route.fulfill({status:200,contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});});
 await page.clock.install({time:SERVER});await page.goto('http://site.test/visita.html?place=mirador&qr=qr1');await page.clock.runFor(500);return page;
}
const check=async(page,ms=1000)=>{await page.click('#checkinBtn');await page.clock.runFor(ms);await page.waitForFunction(()=>!document.getElementById('checkinBtn').disabled,null,{timeout:5000});return page.locator('#resultBox').innerText();};
module.exports={open,check};
if(require.main===module){
 const {chromium}=require('playwright');let browser;test.before(async()=>{browser=await chromium.launch()});test.after(()=>browser.close());
 test('a phone with the wrong time still sends a fresh reading in server time',async()=>{for(const serverOffset of [-300000,0,300000]){const p=await open(browser,{serverOffset});assert.match(await check(p),/Visita validada/);const now=await p.evaluate(()=>Date.now())+serverOffset,at=p.sent[0].coordinates.capturedAt;assert.ok(at<=now&&now-at<30000,String(now-at));assert.deepEqual(p.errors,[]);await p.close();}});
 test('an old reading is still sent as old',()=>assert.match(fs.readFileSync(path.join(root,'visita.html'),'utf8'),/Date\.now\(\)-Number\(pos\.timestamp/));
 test('taking twenty seconds to accept the permission does not lose the visit',async()=>{const p=await open(browser,{gps:{accuracy:8,delay:20000}});assert.match(await check(p,21000),/Visita validada/);await p.close()});
 test('without signal the page stops and explains it',async()=>{const p=await open(browser,{gps:{error:3,delay:12000}});assert.match(await check(p,12500),/señal suficiente/);await p.close()});
 test('technical errors never reach the visitor',async()=>{for(const [status,error,es,en] of [[400,'Mission progress write failed (400): {"error"',/vuelve a intentarlo/,/try again/],[400,'QR no habilitado para descubrimientos',/todavía no está lista/,/not ready yet/],[400,'GPS inválido, impreciso o antiguo',/llegó tarde/,/too late/],[400,'Fuera del radio de 15 metros',/Acércate/,/closer/]])for(const [lang,want] of [['es',es],['en',en]]){const p=await open(browser,{lang,reply:{status,body:{ok:false,error}}});const t=await check(p);assert.match(t,want);assert.ok(!t.includes(error));await p.close();}});
 test('a business with staff opens its own stamp page',async()=>{const p=await open(browser,{place:{category:'cafe',validationMode:'merchant_confirmation',discovery:null}});await p.waitForURL(/fidelidad\.html\?place=mirador/,{timeout:5000});await p.close()});
}
