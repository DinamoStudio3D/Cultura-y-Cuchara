import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{patch,COLLECTIONS}=require('../js/admin-email-cleanup.js'),read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
class Stamp{constructor(s){this.seconds=s}}
test('only authorship emails change; public contacts and dates stay untouched',()=>{
 const when=new Stamp(5),data={updatedBy:'yo@ejemplo.com',updatedAt:when,contactEmail:'info@ejemplo.com',businessProfile:{tiktok:'https://www.tiktok.com/@x.y'},menuSubscriptionHistory:[{by:'yo@ejemplo.com',at:when,months:1}],menu:{active:true}};
 const out=patch(data);assert.deepEqual(Object.keys(out).sort(),['menuSubscriptionHistory','updatedBy']);assert.equal(out.updatedBy,'admin');assert.equal(out.menuSubscriptionHistory[0].by,'admin');assert.equal(out.menuSubscriptionHistory[0].at,when);assert.equal(out.menuSubscriptionHistory[0].months,1);assert.equal(data.updatedBy,'yo@ejemplo.com');
});
test('clean documents need no write',()=>{assert.deepEqual(patch({updatedBy:'uid123',a:[{by:'administrador'}]}),{});assert.deepEqual(patch({}),{});});
test('the panels no longer save the administrator email as author',()=>{
 for(const f of ['admin.html','gestion-mesa-turistica.html','gestion-opiniones.html','gestion-tienda.html','js/admin-brands.js','js/admin-chabaquito-missions-v2.js','js/homepage-editor.js','js/admin-subscription-plans.js','js/admin-visit-validation-mode-integration.js','js/fidelity-admin-saves-v223.js'])assert(!/\b(updatedBy|recordedBy|moderatedBy|by)\s*[:=]\s*[\w.?& ]*\.email/.test(read(f)),f);
 assert(COLLECTIONS.includes('locales'));assert.match(read('admin.html'),/js\/admin-email-cleanup\.js\?v=2/);
});

test('no page or API recognises the main account by a written email',()=>{
 for(const f of ['admin.html','gestion-fidelidad.html','gestion-mesa-turistica.html','gestion-opiniones.html','gestion-tienda.html','js/admin-access-check.js','api/sign-event-image.js','server/publicidad.js','functions/push-test.js','functions/push-campaigns.js','functions/loyalty-points-service.js'])assert(!/[\w.]+@gmail\.com/.test(read(f)),f);
});
