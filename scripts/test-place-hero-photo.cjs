const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const photos=require('../js/responsive-photos.js');
const place=(extra={})=>({id:'x',title:'Lugar',category:'turismo',gallery:[{img:'https://www.visitaloja.com/assets/photos/lugar-catedral-fachada.webp'}],...extra});
const tag=x=>require('../api/parada.js')._test.metadata(x,[x]).match(/<img[^>]*id="heroImage"[^>]*>/)[0];
test('the big photo of a place is served in several sizes, and every file exists',()=>{
 const t=tag(place());assert.match(t,/srcset="[^"]*-960\.webp 960w/);assert.match(t,/sizes="\(max-width:767px\)/);assert.match(t,/src="https:\/\/www\.visitaloja\.com\/assets\/photos\/lugar-catedral-fachada\.webp"/);
 for(const [,f] of t.match(/srcset="([^"]*)"/)[1].matchAll(/(\/assets\/\S+\.webp)/g))assert.ok(fs.existsSync(path.join(__dirname,'..',f)),f);
 assert.doesNotMatch(tag(place({gallery:[{img:'https://ejemplo.com/foto.jpg'}]})),/srcset/);
});
test('phones get the 960 version, computers the large one',()=>{
 const pick=(w,d)=>{const size=w<768?(d>=2.1?320:480):1240,list=photos.sources('/assets/photos/lugar-catedral-fachada.webp').split(', ').map(x=>parseInt(x.split(' ')[1]));return list.find(x=>x>=size*d)||list.at(-1)};
 for(const d of [2,2.25,2.625,3])assert.equal(pick(390,d),960,d);assert.equal(pick(1366,1),1280);assert.match(photos.HERO,/2\.1dppx\) 320px, \(max-width:767px\) 480px, 1240px/);
});
test('if the light version fails the original is tried, and the browser does not reload the served photo',()=>{
 assert.match(read('js/broken-photos.js'),/off&&image\.getAttribute\('srcset'\)\)\{image\.removeAttribute\('srcset'\)/);
 assert.match(read('negocio.html'),/photo\.getAttribute\('src'\)!==\(hero\|\|null\)/);
});
