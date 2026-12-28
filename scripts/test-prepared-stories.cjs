'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {stories,record,pending}=require('../js/admin-prepared-stories.js'),root=path.join(__dirname,'..');
test('prepared stories are complete, bilingual and fit the editor limits',()=>{
 assert.equal(new Set(stories.map(s=>s.id)).size,stories.length);
 for(const s of stories){for(const k of ['title','titleEn','intro','introEn','body','bodyEn','source'])assert.ok(s[k],s.id+' '+k);
  assert.ok(s.title.length<=140&&s.intro.length<=450&&s.body.length<=8000&&s.source.length<=180,s.id);
  assert.ok(fs.existsSync(path.join(root,s.cover)),s.cover);
  if(/lugar-|loja-centro|loja-puerta|repe|eolicas/.test(s.cover))assert.match(s.source,/Foto/,s.id);}
});
test('stories already saved are never offered again',()=>{assert.equal(pending(stories.map(record)).length,0);assert.equal(pending([{id:stories[0].id,status:'hidden'}]).length,stories.length-1);});
test('publishing reads the saved stories first and only adds the missing ones',()=>{const html=fs.readFileSync(path.join(root,'admin.html'),'utf8');assert.match(html,/runTransaction\(async tx=>\{const saved=await tx\.get\(storiesRef\)/);assert.match(html,/list\.filter\(story=>!current\.some/);});
test('a shared story link opens that story once and never a hidden one',()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),i=html.indexOf('        let sharedStoryHandled=false;'),code=html.slice(i,html.indexOf('\n        function closeStoryModal()',i));
 const run=(id,items)=>{const opened=[],c={URL,location:{href:'https://x.test/?historia='+id+'#historias'},history:{state:null,replaceState(_,__,u){c.location.href=String(u);}},publicStoryItems:()=>items,publicStoriesSettings:{},locations:[1],openStory:x=>opened.push(x),setTimeout};require('node:vm').runInNewContext(code+';openStoryFromUrl();openStoryFromUrl();',c);return[opened,c.location.href];};
 assert.deepEqual(run('a',[{id:'a'}]),[['a'],'https://x.test/#historias']);assert.deepEqual(run('b',[{id:'a'}])[0],[]);assert.match(html,/\?historia=\$\{encodeURIComponent\(currentStory\.id\)\}#historias/);});
test('direct section links stay hidden only while the page starts, with a CSS fallback',()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(html,/classList\.add\('vl-opening-section'\)/);assert.match(html,/classList\.remove\('vl-opening-section'\)/);assert.match(html,/vl-opening-show 0s 4s forwards/);});
