'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.match(/    function showSectionStart\(target\) \{[\s\S]*?\n    \}\n/)[0];
function run({barTop=64,targetTop=121,mobile=true,current='agenda',place=false}={}){
 const calls=[],margins=[],rect=(top,bottom)=>({getBoundingClientRect:()=>({top,bottom}),getClientRects:()=>[1]});
 const target={...rect(targetTop),scrollIntoView:()=>calls.push('seccion'),style:{setProperty:(...a)=>margins.push(a)}};
 new Function('back','media','current','document','window','target',source+'showSectionStart(target);')(rect(barTop,barTop+57),{matches:mobile},current,{getElementById:()=>({classList:{contains:()=>place}})},{scrollY:0,scrollTo:({top})=>calls.push(top)},target);
 // Solo la sección que se abre desde arriba guarda dónde debe quedar si el navegador la busca otra vez.
 assert.deepEqual(margins,calls[0]===0?[['scroll-margin-top',targetTop+'px','important']]:[]);
 return calls;
}
test('sections open from the top so the back bar stays visible',()=>{assert.deepEqual(run(),[0]);assert.deepEqual(run({barTop:23,targetTop:80}),[0]);});
test('inner links and open places keep going to their own spot',()=>{assert.deepEqual(run({targetTop:900}),['seccion']);assert.deepEqual(run({current:'mapa',place:true}),['seccion']);assert.deepEqual(run({mobile:false}),[0]);});
