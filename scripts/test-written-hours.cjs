const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const D=require('../js/place-discovery.js');
// 2026-12-21 fue lunes. Ecuador es UTC-5.
const open=(hours,local)=>D.openByWrittenHours({hours,openHour:8,closeHour:20},new Date(local+':00-05:00'));
test('written hours override the automatic 08-20 interval and respect days',()=>{
 const cafe='Mar - Dom 8am a 10pm',bakery='Lun-Sab 7:00-21:00 Dom 8:00-20:00';
 assert.equal(D.knownHours({hours:cafe,openHour:8,closeHour:20}),true);
 assert.equal(open(cafe,'2026-12-21T12:00'),false);assert.equal(open(cafe,'2026-12-22T21:30'),true);assert.equal(open(cafe,'2026-12-27T07:59'),false);
 assert.equal(open(bakery,'2026-12-26T07:10'),true);assert.equal(open(bakery,'2026-12-27T07:10'),false);assert.equal(open(bakery,'2026-12-27T20:30'),false);
});
test('split shifts keep their days and overnight shifts end the next day',()=>{
 const split='Lun-Vie 8:00-12:00 y 14:00-18:00';
 assert.equal(open(split,'2026-12-21T13:00'),false);assert.equal(open(split,'2026-12-21T15:00'),true);assert.equal(open(split,'2026-12-26T15:00'),false);
 assert.equal(open('Sáb 18:00-02:00','2026-12-27T01:00'),true);assert.equal(open('Sáb 18:00-02:00','2026-12-26T01:00'),false);
 assert.equal(D.nextOpening({hours:split},new Date('2026-12-21T13:00:00-05:00')),14);
});
test('unclear text is never guessed',()=>{
 for(const hours of ['','Previa cita','8 a 5pm','Lun-Vie 8:00-17:00, feriados consultar','Lun-Vie','25:00-26:00','Atención 24/7'])assert.equal(D.writtenHours({hours}),null,hours);
});
test('the public page never ships invented businesses or promotions',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 assert.doesNotMatch(html,/Café de Altura Olmedo|Especial del Día de las Madres|Mamá Lola|Evento de muestra|wa\.me\/593999999999/);
});
