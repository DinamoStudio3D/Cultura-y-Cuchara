const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../visita.html'),'utf8');
test('a lost connection is never blamed on the GPS',()=>{
 assert.match(html,/code==='visit\/network'\)\{title='Falló la conexión'/);
 assert.match(html,/signal:stop\.signal/);assert.match(html,/finally\(\(\)=>clearTimeout\(timer\)\)/);assert.match(html,/workerResponse\.status>=500/);
});
test('closing the Google window keeps the visit open',()=>{
 const login=html.slice(html.indexOf("$('googleBtn').addEventListener"),html.indexOf("$('retryBtn').addEventListener"));
 assert.doesNotMatch(login,/fail\(/);assert.match(login,/popup-closed-by-user/);assert.match(login,/finally\{btn\.disabled=false;\}/);
});
test('retry is only offered when trying again can help',()=>{
 assert.equal((html.match(/,true\);\}\}/g)||[]).length,1);assert.match(html,/'visit\/load-unknown',true\)/);
});
