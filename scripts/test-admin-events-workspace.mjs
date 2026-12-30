import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const context={window:{},URL,document:{readyState:'loading',addEventListener(){}}};vm.runInNewContext(readFileSync(new URL('../js/admin-events-workspace.js',import.meta.url),'utf8'),context);const {filter,cards}=context.window.VisitaLojaAdminEventsWorkspace;
test('event search ignores accents and combines publication state without mutating records',()=>{const items=[{id:'a',title:'Música',publicationStatus:'draft'},{id:'b',location:'Teatro',type:'Música'}];assert.equal(filter(items,'musica','draft')[0].id,'a');assert.equal(filter(items,'teatro','published')[0].id,'b');assert.equal(filter(items,'unknown','all').length,0);assert.equal(items.length,2);assert.equal(items[0].publicationStatus,'draft');});
test('cards escape configured content and refuse unsafe or credential-bearing posters',()=>{for(const img of ['javascript:alert(1)','https://user:pass@example.com/a.jpg']){const html=cards([{id:'" onclick="bad',title:'<script>bad</script>',img,publicationStatus:'draft',time:'18:30'}]);assert(!html.includes('<script>'));assert(!html.includes('<img'));assert(!html.includes(' onclick="bad'));assert.match(html,/Sin afiche/);assert.match(html,/Borrador/);assert.match(html,/18:30/);}assert.match(cards([{id:'a',img:'https://example.com/a.jpg'}]),/<img src="https:\/\/example.com\/a.jpg"/);});
test('finished events are labelled as past and listed after the next ones',()=>{
 context.window.VisitaLojaEventsSpotlight={endsAt:e=>Date.parse(e.date+'T23:00:00-05:00'),dayRange:e=>e.date};
 const {order,state}=context.window.VisitaLojaAdminEventsWorkspace,now=Date.parse('2026-12-30T12:00:00-05:00');
 const items=[{id:'oct',date:'2026-10-24'},{id:'feb',date:'2027-02-01'},{id:'nov',date:'2026-11-07'},{id:'jan',date:'2027-01-05'}];
 assert.deepEqual([...order(items,now)].map(x=>x.id),['jan','feb','nov','oct']);
 assert.equal(state(items[0],now),'past');assert.equal(state(items[1],now),'published');assert.equal(state({...items[0],publicationStatus:'draft'},now),'draft');
});
