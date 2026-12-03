import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../admin.html',import.meta.url),'utf8');
const start=html.indexOf('auth.onAuthStateChanged(async user =>'),end=html.indexOf("document.getElementById('placeForm').addEventListener",start),login=html.slice(start,end);
test('opening the administrative panel normalizes the editor without automatically publishing Chabaquito',()=>{
 assert.match(login,/loadChabaquitoForm\(chabaquitoNormalized\)/);
 assert.doesNotMatch(login,/chabaquitoRef\.(set|update)\(/);
 assert.doesNotMatch(login,/Actualizó la marca de Chabaquito/);
 assert.match(html,/transaction\.set\(chabaquitoRef,data/); // Explicit form save remains available.
});
test('load failures have a visible global alert and do not all claim Firebase rules are missing',()=>{
 assert.match(html,/id="adminLoadNotice" hidden role="alert"/);
 assert.match(login,/error\?\.code==='permission-denied'/);
 assert.match(login,/Revisa tu conexión y recarga antes de editar/);
 assert.doesNotMatch(login,/Deben configurarse las reglas de Firebase/);
});
test('new administrative tools have task descriptions and search terms',()=>{
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',dataset:{}});return nodes.get(id)};
 const window={};vm.runInNewContext(readFileSync(new URL('../js/admin-workspace-v220.js',import.meta.url),'utf8'),{window,document:{getElementById:get}});
 for(const name of ['photos','brands','notifications']){assert.equal(window.VisitaLojaAdminWorkspace.update(name),true);assert.ok(get(name+'NavBtn').dataset.searchTerms.length>5);}
});
