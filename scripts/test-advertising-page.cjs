'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),html=fs.readFileSync(path.join(__dirname,'..','publicidad.html'),'utf8');
test('advertising page hides the spam trap and names only existing spaces',()=>{
 assert.match(html,/\[hidden\]\{display:none!important\}/);
 assert.match(html,/id="website" hidden /);
 assert.doesNotMatch(html,/hacer hoy en Loja/);
});
