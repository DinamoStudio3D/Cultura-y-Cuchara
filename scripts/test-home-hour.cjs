'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),code=read('js/home-hour.js'),model=require('../js/place-discovery.js');
test('every suggestion has its photo and a valid link, and every moment uses known places',()=>{
 const spots=new Function('return '+code.match(/const spots = (\{[\s\S]*?\n  \});/)[1])(),moments=new Function('return '+code.match(/const moments = (\[[\s\S]*?\n  \]);/)[1])();
 for(const s of Object.values(spots)){assert.equal(s.length,6);assert(s.every(Boolean));assert.match(s[0],/^\/(parada|canton)\/[a-z-]+$/);assert(fs.existsSync(path.join(root,'assets/photos/hora/'+s[1]+'-240.webp')),s[1]);}
 for(const m of moments){assert.equal(m.spots.length,4);for(const id of m.spots)assert(spots[id],id);for(const w of [800,1440])assert(fs.existsSync(path.join(root,`assets/photos/hora/${m.id}-${w}.webp`)));}
});
test('businesses follow their written hours in Ecuador time',()=>{
 const cafe={hours:'Mar - Dom 8am a 10pm'};
 assert.equal(model.openByWrittenHours(cafe,new Date('2026-12-29T01:27:00Z')),false);// lunes 20:27
 assert.equal(model.openByWrittenHours(cafe,new Date('2026-12-30T01:27:00Z')),true);// martes 20:27
 assert.equal(model.openByWrittenHours(cafe,new Date('2026-12-30T03:10:00Z')),false);// martes 22:10
});
test('the section loads after the ad slot and before routes and guides',()=>{const html=read('index.html');assert(html.indexOf('js/home-hour.js')>html.indexOf("paidSlot.id='vlPaidHome'"));assert(html.indexOf('js/home-hour.js')<html.indexOf('js/home-places.js'));});
