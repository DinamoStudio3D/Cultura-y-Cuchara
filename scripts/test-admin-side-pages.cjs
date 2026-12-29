'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const inline=f=>[...read(f).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const tick=()=>new Promise(r=>setTimeout(r,5));
// Página mínima con Firebase simulado; `state.fail` hace fallar lecturas o escrituras.
function open(file,{docs={},uid='w8XIIfEJyMcvh959jc38puUQRjP2'}={}){
 const nodes={},alerts=[],writes=[],state={fail:null};let onAuth;
 const node=()=>{const hidden=new Set();return{value:'',textContent:'',innerHTML:'',className:'',dataset:{},checked:false,disabled:false,required:false,hidden,classList:{toggle(c,on){on?hidden.add(c):hidden.delete(c)},add(c){hidden.add(c)},remove(c){hidden.delete(c)}},querySelector:()=>node(),addEventListener(){},reset(){}}};
 const boom=kind=>{if(state.fail===kind)throw Object.assign(Error('x'),{code:'unavailable'})};
 const ref=p=>({id:'n1',get:async()=>{boom('read');return{exists:!!docs[p],data:()=>docs[p]}},set:async d=>{boom('write');writes.push([p,d])},update:async d=>{boom('write');writes.push([p,d])},delete:async()=>{boom('write');writes.push([p,null])}});
 const db={collection:c=>({doc:i=>ref(c+'/'+(i||'n1')),get:async()=>{boom('read');return{docs:[]}}})};
 const user=uid?{uid,getIdTokenResult:async()=>({claims:{}})}:null;
 const auth={currentUser:user,onAuthStateChanged(cb){onAuth=cb},setPersistence:async()=>{},signOut(){}},authFn=()=>auth;authFn.Auth={Persistence:{SESSION:'s'}};
 const fsFn=()=>db;fsFn.FieldValue={serverTimestamp:()=>'now'};
 const app={auth:()=>auth,firestore:()=>db};
 const c={document:{getElementById:id=>nodes[id]??=node(),querySelectorAll:()=>[],addEventListener(){}},firebase:{initializeApp:()=>app,auth:authFn,firestore:fsFn},alert:m=>alerts.push(m),confirm:()=>true,scrollTo(){},addEventListener(){},console:{error(){}},location:{reload(){}}};
 c.window=c;vm.createContext(c);vm.runInContext(read('js/admin-access-check.js'),c);vm.runInContext(inline(file),c);
 return{c,nodes,alerts,writes,state,el:c.document.getElementById,enter:()=>onAuth(user)};
}
const event={preventDefault(){}};
test('store: the saved notice stays visible and a failed save is reported',async()=>{
 const p=open('gestion-tienda.html');await p.enter();await tick();p.el('name').value='Jarro';
 await p.el('productForm').onsubmit(event);assert.match(p.el('productMsg').textContent,/guardado correctamente/);assert.equal(p.writes.length,1);
 p.state.fail='write';await p.el('productForm').onsubmit(event);assert.match(p.el('productMsg').textContent,/No se guardó/);
 await p.c.toggleProduct('x',false);await p.c.deleteProduct('x');assert.equal(p.alerts.length,2);
});
test('store: settings cannot be overwritten before they were loaded',async()=>{
 const p=open('gestion-tienda.html');p.state.fail='read';await p.enter();await tick();assert.match(p.el('list').innerHTML,/No se pudieron cargar/);
 p.state.fail=null;p.el('whatsapp').value='593991234567';await p.el('settingsForm').onsubmit(event);assert.equal(p.writes.length,0);assert.match(p.el('settingsMsg').textContent,/Todavía no se cargó/);
});
test('store and reviews: a non administrator is told why the panel stays closed',async()=>{
 for(const file of ['gestion-tienda.html','gestion-opiniones.html']){const p=open(file,{uid:'otra'});await p.enter();await tick();assert.match(p.el('loginMsg').textContent,/no tiene acceso/);assert.ok(p.el('app').hidden.has('hidden'));}
});
test('reviews: failed moderation is reported',async()=>{
 const p=open('gestion-opiniones.html');await p.enter();await tick();p.state.fail='write';await p.c.setStatus('a','hidden');await p.c.removeReview('a');assert.equal(p.alerts.length,2);
});
test('tourism board: the form stays closed when its data could not be loaded',async()=>{
 const p=open('gestion-mesa-turistica.html',{docs:{'siteContent/mesaTuristica':{title:'Mesa'}}});p.el('workspace').hidden.add('hidden');
 const original=p.c.VisitaLojaAdminAccess;assert.ok(original);p.state.fail='read';await p.enter();await tick();
 assert.ok(p.el('workspace').hidden.has('hidden'));assert.match(p.el('authNotice').innerHTML,/No se pudo cargar/);
 p.state.fail=null;await p.enter();await tick();assert.ok(!p.el('workspace').hidden.has('hidden'));assert.equal(p.el('title').value,'Mesa');
});
test('admin panel: notices survive the reset and failed saves restore the previous list',()=>{
 const html=read('admin.html');
 assert.match(html,/resetStoryForm\(\);message\(document\.getElementById\('storyMessage'\),editId\?/);
 assert.match(html,/catch\(_\)\{adminStories=previous;renderStoriesAdmin\(\);message\([^)]*\),'No se pudo guardar el nuevo orden/);
 assert.equal((html.match(/catch\(error\)\{customCampaigns=previous;renderCustomCampaignsAdmin\(\);/g)||[]).length,4);
 assert.match(html,/if\(incompleteDish>=0\)/);
});
test('loyalty: refreshing after one assignment keeps the unsaved places of other businesses',()=>{
 const html=read('gestion-fidelidad.html'),code=html.match(/const placeKey=[^\n]*\n[^\n]*\nfunction pendingAssignments[^\n]*/)[0];
 const select=(uid,saved,ids)=>({dataset:{merchant:uid,saved},selectedOptions:ids.map(value=>({value}))});
 const c={document:{querySelectorAll:()=>[select('a','x|y',['y','x']),select('b','',['z'])]}};vm.createContext(c);vm.runInContext(code,c);
 assert.equal(JSON.stringify([...c.pendingAssignments()]),'[["b",["z"]]]');
 assert.match(html,/placeKey\(merchant\.placeIds\|\|\[\]\)\)pending\.delete/);
 assert.match(html,/pending\.get\(merchant\.id\)\|\|merchant\.placeIds/);
});
test('admin accounts: access and role changes are confirmed after the list reloads',()=>{
 const html=read('admin.html');
 assert.match(html,/await loadAdminUsers\(\);message\([^;]*'Acceso reactivado\.':'Acceso bloqueado\.',true\)/);
 assert.match(html,/await loadAdminUsers\(\);message\([^;]*'Rol actualizado\.',true\)/);
});
