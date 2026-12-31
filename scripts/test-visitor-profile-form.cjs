const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const save=html.slice(html.indexOf('async function saveVisitorProfile(event)'),html.indexOf('function requestAccountDeletion()'));
test('visitors from other Ecuadorian cities can use their ID',()=>{
 assert.match(html,/Número de cédula o pasaporte \*/);assert.match(html,/ID or passport number \*/);assert.doesNotMatch(html,/'Número de pasaporte \*'/);
 assert.match(save,/visitorTypeValue==='turista'&&!\/\^\[A-Z0-9-\]\{5,20\}\$\//);assert.match(save,/documentType: visitorTypeValue==='turista'\?'passport':'cedula'/);
});
test('saving the profile shows progress, explains a slow connection and always restores the button',()=>{
 assert.match(save,/'Saving…' : 'Guardando…'/);assert.match(save,/const slow = setTimeout\(/);
 assert.match(save,/finally \{\s*clearTimeout\(slow\);\s*button\.innerHTML = caption;\s*button\.disabled = false;/);
});
test('each invalid field receives the focus',()=>{for(const id of ['visitorWhatsapp','visitorBirthDate','visitorDocumentNumber'])assert.ok(save.includes("fail('"+id+"'"),id);});
