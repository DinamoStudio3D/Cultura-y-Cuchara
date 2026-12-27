const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../planes.html'),'utf8');
test('the plans page uses the shared look and keeps every id its script needs',()=>{
 assert.match(html,/category-guides\.css/);assert.match(html,/\/css\/plans\.css\?v=/);assert.doesNotMatch(html,/cdnjs\.cloudflare|public-colors\.css|comparacion/);
 for(const [,id] of html.matchAll(/getElementById\('([\w]+)'\)/g))assert(html.includes('id="'+id+'"'),id);
});
test('benefits common to every plan are listed once and none is lost',()=>{
 const window={};new Function('window',fs.readFileSync(path.join(__dirname,'../js/plan-offer.js'),'utf8'))(window);
 const shared=new Function(html.match(/function sharedBenefits\(plans\)\{.+\}/)[0]+';return sharedBenefits')();
 const plans=['free','impulse','featured','premium'].map(id=>window.VisitaLojaPlanOffer.upgrade({id})),common=shared(plans);
 assert(common.length>=3);for(const plan of plans){const own=plan.benefits.filter(x=>!common.includes(x));assert.equal(own.length+common.length,plan.benefits.length);assert(own.length);}
 assert.deepEqual(shared([plans[0]]),[]);
});
