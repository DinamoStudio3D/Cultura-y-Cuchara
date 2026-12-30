const test=require('node:test'),assert=require('node:assert/strict');
const {upcoming,timestamp,safeImage}=require('../js/events-spotlight.js');
const now=Date.parse('2026-10-20T18:00:00-05:00');
test('only published, current events appear, sorted without mutating admin data',()=>{
 const events=[{id:'later',date:'2026-10-22'},{id:'soon',date:'2026-10-21'},...['draft','hidden'].map(publicationStatus=>({date:'2026-10-21',publicationStatus})),{date:'2026-10-21',active:false},{date:'2026-10-19'},{date:'invalid'},{title:'no date'}];
 assert.deepEqual(upcoming(events,now).map(e=>e.id),['soon','later']);assert.equal(events[0].id,'later');
});
test('the Ecuador one-hour expiry is enforced at the exact boundary',()=>{
 const e={date:'2026-10-20',time:'17:00'};assert.equal(timestamp(e),Date.parse('2026-10-20T22:00:00Z'));assert.equal(upcoming([e],now-1).length,1);assert.equal(upcoming([e],now).length,0);
});
test('posters reject executable URLs and embedded credentials',()=>{
 for(const x of ['javascript:alert(1)','data:image/svg+xml,x','//example.com/x','https://user:pass@example.com/x','assets/../secret.svg'])assert.equal(safeImage(x),'');
 assert.equal(safeImage('https://example.com/poster.webp'),'https://example.com/poster.webp');assert.equal(safeImage('assets/events-preview/music.svg'),'assets/events-preview/music.svg');
});
test('an event with an end stays visible until it finishes, and its last day drives the range',()=>{
 const {endsAt,lastDay,dayRange}=require('../js/events-spotlight.js'),at=x=>Date.parse(x+':00-05:00');
 assert.equal(endsAt({date:'2026-10-24',time:'00:00'}),at('2026-10-24T01:00'));
 assert.equal(endsAt({date:'2026-10-24',time:'12:00',endTime:'23:30'}),at('2026-10-24T23:30'));
 assert.equal(endsAt({date:'2026-10-24',time:'20:00',endDate:'2026-10-25',endTime:'02:00'}),at('2026-10-25T02:00'));
 assert.equal(endsAt({date:'2026-10-24',time:'12:00',endDate:'2026-10-26'}),at('2026-10-27T00:00'));
 for(const wrong of [{endTime:'10:00'},{endDate:'2026-10-20'},{endDate:'mañana'}])assert.equal(endsAt({date:'2026-10-24',time:'12:00',...wrong}),at('2026-10-24T13:00'));
 assert.equal(lastDay({date:'2026-10-24',endDate:'2026-10-20'}),'2026-10-24');
 assert.match(dayRange({date:'2026-10-24',endDate:'2026-10-26'},'es'),/24.+26/);assert.doesNotMatch(dayRange({date:'2026-10-24'},'es'),/26/);
 const fair={id:'f',date:'2026-10-19',time:'10:00',endDate:'2026-10-21'};assert.equal(upcoming([fair],now).length,1);
});
test('the mobile agenda shows a multi-day event on each of its days',()=>{
 const {selectDay}=require('../js/mobile-agenda.js'),items=[{event:{date:'2026-10-19',time:'10:00',endDate:'2026-10-21',endTime:'22:00'}}];
 for(const day of ['2026-10-19','2026-10-20','2026-10-21'])assert.equal(selectDay(items,day,Date.parse('2026-10-19T09:00:00-05:00')).length,1,day);
 assert.equal(selectDay(items,'2026-10-22',now).length,0);assert.equal(selectDay(items,'2026-10-21',Date.parse('2026-10-21T22:30:00-05:00')).length,0);
});
