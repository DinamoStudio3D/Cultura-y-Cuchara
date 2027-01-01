'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{dates,upcoming,html,next,wait,label,calendar,ics}=require('../js/yearly-dates.js');
test('the closest yearly date comes first and none is lost',()=>{
 assert.match(upcoming(new Date(2027,0,4))[0].name,/guayacanes/);assert.match(upcoming(new Date(2027,1,1))[0].name,/Carnaval/);assert.match(upcoming(new Date(2027,1,10))[0].name,/Inti Raymi/);
 assert.match(upcoming(new Date(2027,10,18))[0].name,/Independencia/);assert.match(upcoming(new Date(2026,11,28))[0].name,/guayacanes/);
 assert.equal(new Set(upcoming(new Date()).map(d=>d.name)).size,dates.length);
});
test('both languages are complete',()=>{for(const d of dates)for(const k of [...(d.move?[]:['when','whenEn']),'name','nameEn','text','textEn'])assert.ok(d[k]);assert.match(html(true),/every year/);assert.match(html(false),/cada año/);});

const find=name=>dates.find(d=>d.name.includes(name)),day=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
test('Carnival moves with Easter every year',()=>{const c=find('Carnaval');for(const [y,a,b] of [[2026,'2026-2-16','2026-2-17'],[2027,'2027-2-8','2027-2-9'],[2028,'2028-2-28','2028-2-29'],[2030,'2030-3-4','2030-3-5']])assert.deepEqual(next(c,new Date(y,0,1)).map(day),[a,b]);assert.equal(label(c,false,next(c,new Date(2027,0,1))),'8 y 9 de febrero de 2027');assert.equal(label(c,true,next(c,new Date(2027,0,1))),'February 8 and 9, 2027');});
test('the wait is only promised when the day is known and close',()=>{const c=find('Carnaval'),v=find('El Cisne');assert.equal(wait(c,false,new Date(2027,0,1,23)),'Faltan 38 días');assert.equal(wait(c,false,new Date(2027,1,7)),'Es mañana');assert.equal(wait(c,false,new Date(2027,1,9,20)),'Es hoy');assert.equal(wait(v,false,new Date(2027,7,18)),'Es estos días');assert.equal(wait(v,false,new Date(2027,0,1)),'');assert.equal(wait(find('guayacanes'),false,new Date(2027,0,1)),'Este mes');assert.equal(wait(find('Artes Vivas'),false,new Date(2027,9,20)),'');});
test('saved dates cover every day and uncertain ones cannot be saved',()=>{const now=new Date(2027,0,1);assert.match(calendar(find('El Cisne'),false,now),/dates=20270817\/20270821/);assert.match(calendar(find('Fundación'),false,now),/dates=20271208\/20271209/);assert.match(ics(find('Carnaval'),false,now),/DTSTART;VALUE=DATE:20270208\r\nDTEND;VALUE=DATE:20270210/);assert.equal((html(false,now).match(/Guardar la fecha/g)||[]).length,dates.filter(d=>d.fixed).length);assert.ok(!find('Artes Vivas').fixed&&!find('guayacanes').fixed);});
