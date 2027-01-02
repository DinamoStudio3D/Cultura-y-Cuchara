const test=require('node:test'),assert=require('node:assert/strict'),M=require('../js/place-discovery.js');
const places=[{id:1,title:'Hotel Uno',category:'hotel'},{id:2,title:'Hotel Dos',category:'hotel',active:false},{id:3,title:'Parque Jipiro',category:'turismo',cantonId:'loja'},{id:4,title:'Cerro Villonaco',desc:'Sus aerogeneradores',category:'turismo'},{id:5,title:'Mirador',category:'turismo',cantonId:'celica'}];
const parts=q=>M.parts(places,{query:q}).map(x=>x.word+x.count).join();
test('when no place has every word, the words that do have places are offered',()=>{
 assert.equal(parts('hotel barato'),'hotel1');assert.equal(parts('parque con wifi'),'parque1');assert.equal(parts('pizza barata'),'');assert.equal(parts('hotel'),'');
 assert.equal(parts('mirador barato en loja'),'');assert.equal(parts('mirador barato en celica'),'mirador1');
});
test('wind turbines are found by the names people use',()=>{for(const q of ['molinos de viento','parque eólico','eólicos','windmills','aerogeneradores'])assert.equal(places.filter(p=>M.matches(p,{query:q.replace('parque ','')})).map(p=>p.id).join(),'4',q);});
