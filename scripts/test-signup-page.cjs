const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../sumar-negocio.html'),'utf8');
test('the application form keeps its look, ids and every submitted field',()=>{
 assert.match(html,/\/css\/signup\.css\?v=/);assert.doesNotMatch(html,/cdnjs\.cloudflare|public-colors\.css/);
 for(const [,id] of html.matchAll(/(?:getElementById|field)\('([\w]+)'\)/g))assert(html.includes('id="'+id+'"'),id);
 for(const key of ['ownerName','ownerPhone','ownerEmail','businessName','category','description','address','hours','mapsUrl','socialUrl','imageUrl','requestedPlan','requestedPlanName','trackingCode'])assert.match(html,new RegExp('[{,]'+key+'[:,]'),key);
 for(const id of ['ownerName','ownerPhone','ownerEmail','businessName','businessCategory','businessDescription','businessAddress','applicationConsent'])assert.match(html,new RegExp('id="'+id+'"[^>]*required'),id);
 for(const id of ['businessHours','businessMaps','businessSocial','businessImage'])assert.doesNotMatch(html,new RegExp('id="'+id+'"[^>]*required'),id);
});
