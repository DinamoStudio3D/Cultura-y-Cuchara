'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{dates,upcoming,html}=require('../js/yearly-dates.js');
test('the closest yearly date comes first and none is lost',()=>{
 assert.match(upcoming(new Date(2027,0,4))[0].name,/guayacanes/);assert.match(upcoming(new Date(2027,1,1))[0].name,/Inti Raymi/);
 assert.match(upcoming(new Date(2027,10,18))[0].name,/Independencia/);assert.match(upcoming(new Date(2026,11,28))[0].name,/guayacanes/);
 assert.equal(new Set(upcoming(new Date()).map(d=>d.name)).size,dates.length);
});
test('both languages are complete',()=>{for(const d of dates)for(const k of ['when','whenEn','name','nameEn','text','textEn'])assert.ok(d[k]);assert.match(html(true),/every year/);assert.match(html(false),/cada año/);});
