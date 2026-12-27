'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
test('every field sent by the business form is allowed by the rules',()=>{
 const sent=read('sumar-negocio.html').match(/,data=\{([\s\S]*?)\};button\.disabled/)[1];
 const names=[...sent.matchAll(/(?:^|,)([a-zA-Z]+)(?=[:,]|$)/g)].map(m=>m[1]);
 const block=read('firestore.rules').split('function validBusinessApplication')[1].split('])')[0];
 assert.ok(names.includes('submittedAt')&&names.includes('trackingCode'));
 for(const name of names)assert.ok(block.includes(`'${name}'`),name);
});
test('review form explains errors and prevents double posting',()=>{
 const html=read('opiniones.html');
 assert.match(html,/id="publishReview" type="submit"/);
 assert.match(html,/publishReview'\)\.disabled=true/);
 assert.match(html,/id="loginMsg" role="alert"/);
});
test('visitors never see technical configuration messages',()=>{
 assert.doesNotMatch(read('index.html'),/configuración de usuarios en Firebase/);
 assert.match(read('menu-digital.html'),/\.viewer-tools\[hidden\]\{display:none\}/);
});
