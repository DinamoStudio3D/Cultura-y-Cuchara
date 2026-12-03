const {test}=require('node:test'),assert=require('node:assert/strict');
const {create}=require('../js/admin-module-loader.js');
function fixture(options={}){
 const nodes=new Map(),handlers={};
 function node(){return {dataset:{},children:[],hidden:false,setAttribute(k,v){this[k]=v},querySelector(){return this.children.find(x=>'moduleLoadNotice' in x.dataset)},prepend(n){this.children.unshift(n)},append(n){this.children.push(n)},replaceChildren(){this.children=[]},scrollIntoView(){}};}
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,addEventListener(name,fn,capture){assert.equal(capture,true);handlers[name]=fn}};
 return {api:create({document,...options}),nodes,handlers};
}
test('a failed module never hydrates empty defaults or blocks a healthy module; only its own retry refetches',async()=>{
 const f=fixture();let fail=true,goodReads=0,badReads=0,goodApplied=0,badApplied=0;
 const refs={good:{get:async()=>{goodReads++;return {title:'existing'}}},bad:{get:async()=>{badReads++;if(fail)throw Object.assign(Error('denied'),{code:'permission-denied'});return {title:'restored'}}}};
 await f.api.load(refs,[{id:'good',deps:['good'],apply:v=>{assert.equal(v.title,'existing');goodApplied++}},{id:'bad',deps:['bad'],apply:v=>{assert.equal(v.title,'restored');badApplied++}}]);
 assert.equal(f.api.state('good'),'ready');assert.equal(f.api.state('bad'),'error');assert.equal(goodApplied,1);assert.equal(badApplied,0);
 const notice=f.nodes.get('badModule').querySelector();assert.match(notice.children[0].textContent,/No tienes permiso/);fail=false;await notice.children[1].onclick();
 assert.equal(f.api.state('bad'),'ready');assert.equal(badApplied,1);assert.equal(goodReads,1);assert.equal(badReads,2);
});
test('forms, clicks and input in failed modules are intercepted; ready modules and retry remain available',async()=>{
 const f=fixture();const host={dataset:{adminLoadState:'error'},querySelector:()=>null};let retry=false,blocked=0;
 const event={type:'submit',target:{closest:selector=>selector==='[data-admin-load-state]'?host:selector==='[data-module-retry]'?(retry?{}:null):{}},preventDefault(){blocked++},stopImmediatePropagation(){blocked++}};
 f.handlers.submit(event);assert.equal(blocked,2);retry=true;f.handlers.submit(event);assert.equal(blocked,2);retry=false;host.dataset.adminLoadState='ready';f.handlers.submit(event);assert.equal(blocked,2);
});
test('late data after logout does not populate the editor',async()=>{
 const f=fixture();let resolve,applied=0;const pending=f.api.load({one:{get:()=>new Promise(r=>resolve=r)}},[{id:'one',deps:['one'],apply:()=>applied++}]);
 await Promise.resolve();f.api.invalidate();resolve({});await pending;assert.equal(applied,0);assert.equal(f.api.state('one'),undefined);
});
test('timeouts and renderer errors remain blocked while shared reads happen once',async()=>{
 const f=fixture({timeoutMs:8});let reads=0;
 await f.api.load({slow:{get:()=>new Promise(()=>{})},shared:{get:async()=>{reads++;return {}}}},[{id:'slow',deps:['slow'],apply:()=>assert.fail('timeout applied')},{id:'one',deps:['shared'],apply:()=>{}},{id:'two',deps:['shared'],apply:()=>{throw Error('render failed')}}]);
 assert.equal(f.api.state('slow'),'error');assert.equal(f.api.state('one'),'ready');assert.equal(f.api.state('two'),'error');assert.equal(reads,1);
});
