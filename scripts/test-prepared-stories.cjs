'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {stories,record,pending}=require('../js/admin-prepared-stories.js'),root=path.join(__dirname,'..');
test('prepared stories are complete, bilingual and fit the editor limits',()=>{
 assert.equal(new Set(stories.map(s=>s.id)).size,stories.length);
 for(const s of stories){for(const k of ['title','titleEn','intro','introEn','body','bodyEn','source'])assert.ok(s[k],s.id+' '+k);
  assert.ok(s.title.length<=140&&s.intro.length<=450&&s.body.length<=8000&&s.source.length<=180,s.id);
  assert.ok(fs.existsSync(path.join(root,s.cover)),s.cover);
  if(/lugar-|loja-centro|loja-puerta|repe|atardecer/.test(s.cover))assert.match(s.source,/Foto/,s.id);}
});
test('stories already saved are never offered again',()=>{assert.equal(pending(stories.map(record)).length,0);assert.equal(pending([{id:stories[0].id,status:'hidden'}]).length,stories.length-1);});
test('publishing reads the saved stories first and only adds the missing ones',()=>{const html=fs.readFileSync(path.join(root,'admin.html'),'utf8');assert.match(html,/runTransaction\(async tx=>\{const saved=await tx\.get\(storiesRef\)/);assert.match(html,/list\.filter\(story=>!current\.some/);});
