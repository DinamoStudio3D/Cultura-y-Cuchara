'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('gallery changes are compared with the saved copy, not with the edited list',()=>{
 const html=read('merchant-profile.html');
 assert.match(html,/JSON\.stringify\(gallery\)!==p\._savedGallery/);
 assert.match(html,/places\.forEach\(rememberGallery\)/);
});
test('visit status never writes to the browser window.status property',()=>{
 assert.doesNotMatch(read('confirmar-visitas.html'),/(?<![\w.'"])status\.(textContent|className)/);
});
test('birthday window crosses the new year and keeps one benefit per birthday',()=>{
 const html=read('confirmar-visitas.html'),code=html.match(/function birthdayDistance[^\n]*\n[^\n]*\nfunction birthdayYear[^\n]*/)[0];
 const at=(iso,md)=>{const c={Date:class extends Date{constructor(...a){a.length?super(...a):super(iso+'T12:00:00')}}};vm.createContext(c);vm.runInContext(code,c);const d=c.birthdayDistance(md);return [d,c.birthdayYear(d)];};
 assert.deepEqual(at('2026-12-28','01-02'),[5,'2027']);
 assert.deepEqual(at('2027-01-01','12-30'),[-2,'2026']);
 assert.deepEqual(at('2026-06-10','06-10'),[0,'2026']);
 assert.match(html,/offer\.daysBefore\?\?7/);assert.match(html,/offer\.daysAfter\?\?2/);
});
