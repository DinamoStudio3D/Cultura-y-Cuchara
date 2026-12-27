'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../js/visitor-phone.js'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('Ecuadorian numbers keep the format already stored',()=>{
 for(const raw of ['0991234567','991234567','+593 99 123 4567','593991234567','00593991234567','+593 0991234567'])assert.deepEqual(P.parse('593',raw),{whatsapp:'+593991234567',display:'0991234567'},raw);
 for(const raw of ['','099123456','072570000','abc'])assert.equal(P.parse('593',raw),null,raw);
});
test('numbers from other countries are stored complete',()=>{
 assert.equal(P.parse('51','987 654 321').whatsapp,'+51987654321');
 assert.equal(P.parse('1','(305) 555-0123').whatsapp,'+13055550123');
 assert.equal(P.parse('44','07911 123456').whatsapp,'+447911123456');
 assert.equal(P.parse('39','0612345678').whatsapp,'+390612345678');
 assert.equal(P.parse('593','+57 300 1234567').whatsapp,'+573001234567');
 assert.deepEqual(P.parse('other','+420 601 123 456'),{whatsapp:'+420601123456',display:'+420601123456'});
 for(const [code,raw] of [['other','601123456'],['51','12'],['1','1234567890123456']])assert.equal(P.parse(code,raw),null);
});
test('a saved number returns to the same country and survives saving again',()=>{
 for(const [code] of P.COUNTRIES){const saved=P.parse(code,code==='593'?'0991234567':'612345678'),back=P.split({whatsapp:saved.whatsapp,whatsappDisplay:saved.display});assert.equal(back.code,code);assert.deepEqual(P.parse(back.code,back.number),saved);}
 const rare=P.split({whatsapp:'+420601123456'});assert.equal(rare.code,'other');assert.equal(P.parse(rare.code,rare.number).whatsapp,'+420601123456');
 assert.deepEqual(P.split({}),{code:'593',number:''});
});
test('every number the form accepts is accepted by the published rules',()=>{
 const rules=read('firestore.rules');assert.match(rules,/\^\\\\\+\[1-9\]\[0-9\]\{7,14\}\$/);
 for(const [code] of P.COUNTRIES){const n=P.parse(code,code==='593'?'0991234567':'612345678');assert.ok(code==='593'?/^\+5939\d{8}$/.test(n.whatsapp)&&/^09\d{8}$/.test(n.display):/^\+[1-9]\d{7,14}$/.test(n.whatsapp)&&n.display===n.whatsapp);}
 assert.match(read('index.html'),/js\/visitor-phone\.js/);
});
