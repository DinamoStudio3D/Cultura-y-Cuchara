const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHandler}=require('../js/canton-seo-server.cjs');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
async function ask(canton){const out={headers:{}},res={setHeader(k,v){out.headers[k]=v},status(code){out.code=code;return this},send(body){out.body=body;return this}};await createHandler({fetchImpl:async()=>{throw Error('no network')}})({query:{canton}},res);return out;}
test('an unknown canton shows the help page, never plain text',async()=>{const r=await ask('no-existe');assert.equal(r.code,404);assert.match(r.headers['Content-Type'],/text\/html; charset=utf-8/);assert.match(r.body,/Ir al inicio/);});
test('capitals, accents and spaces lead to the right canton',async()=>{for(const [asked,id] of [['Saraguro','saraguro'],['Gonzanam\u00e1','gonzanama'],[' Loja ','loja']]){const r=await ask(asked);assert.equal(r.code,308);assert.equal(r.headers.Location,'/canton/'+id);}});
test('a missing place always offers a way out and tells connection errors apart',()=>{const html=read('negocio.html');for(const id of ['errorTitle','errorText','errorRetry','errorPlaces','errorHome'])assert.ok(html.includes('id="'+id+'"'),id);assert.match(html,/reason\?\.message==='missing'/);});
