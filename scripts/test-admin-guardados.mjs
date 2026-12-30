import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');const html=read('admin.html');
const cantons=['loja','calvas','catamayo','celica','chaguarpamba','espindola','gonzanama','macara','olmedo','paltas','pindal','puyango','quilanga','saraguro','sozoranga','zapotillo'];
const start=html.indexOf('function chabaquitoMissionScope('),end=html.indexOf('let chabaquitoMissionListUnsubscribe',start);
const context={window:{ChabaquitoPlaceConfig:{CANTONS:cantons.map(id=>({id}))}}};vm.runInNewContext(html.slice(start,end),context);
const scope=m=>[...context.chabaquitoMissionScope(m)];
test('mission scope is read by type and broken canton names are recovered',()=>{
 const broken=[...new Set(cantons.flatMap(id=>id.split('n').filter(Boolean)))];
 assert.deepEqual(scope({type:'canton_visits',placeIds:[],cantonIds:broken}),cantons);
 assert.equal(context.chabaquitoMissionDamaged({type:'canton_visits',cantonIds:broken}),true);
 assert.deepEqual(scope({type:'canton_visits',placeIds:[],cantonIds:['pindal','loja']}),['pindal','loja']);
 assert.deepEqual(scope({type:'place_visits',placeIds:['loc_san'],cantonIds:[]}),['loc_san']);
 assert.deepEqual(scope({type:'total_visits',placeIds:[]}),[]);
});
test('mission form splits by lines, never by the letter n',()=>{
 const [,source]=html.match(/chabaquitoV2MissionScope'\)\.split\((\/.+?\/)\)/);const pattern=vm.runInNewContext(source);
 assert.deepEqual([...'gonzanama\r\nquilanga, pindal'.split(pattern)].map(x=>x.trim()),['gonzanama','quilanga','pindal']);
 assert.match(html,/Ya existe una misión con ese ID interno/);
});
test('QR menu accepts common Ecuadorian WhatsApp formats',()=>{
 const [,code]=html.match(/menuWhatsapp=document\.getElementById\('qrMenuWhatsapp'\)\.value(\.replace.+?),menuInstagram/);
 for(const value of ['+593 99 123 4567','0991234567','593991234567','991234567'])assert.equal(vm.runInNewContext('v'+code,{v:value}),'593991234567');
 assert.equal(vm.runInNewContext('v'+code,{v:'12345'}),'12345');
});
test('failures and unsaved work are reported',()=>{
 assert.match(html,/storyError\(error,'eliminar la historia'\)/);assert.match(html,/customCampaigns=previous;renderCustomCampaignsAdmin\(\);alert\('No se pudo cambiar el orden/);
 for(const page of ['gestion-tienda.html','gestion-mesa-turistica.html'])assert.match(read(page),/beforeunload/);
});
test('damaged missions offer a single repair button and the result stays on screen',()=>{
 assert.match(html,/module\.prepend\(box\)/);assert.match(html,/update\(\{cantonIds:chabaquitoMissionScope\(m\)/);
 assert.match(html,/state\?\.scrollIntoView/);
 assert.match(read('js/admin-brands.js'),/justSaved\?'✓ Configuración guardada/);
});
test('section texts stay folded above the daily tools and keep their own form',()=>{
 const editor=read('js/homepage-editor.js');
 assert.match(editor,/createElement\("details"\);\s*panel\.id = prefix \+ "-panel"/);assert.match(editor,/panel\.append\(title, form\)/);
 assert.doesNotMatch(editor,/panel\.open\s*=\s*true/);assert.match(read('css/admin-workspace-v220.css'),/\.section-presentation>summary\{/);
});
test('review list folds suggestions, keeps urgent items first and recognises the site own photos',()=>{
 const admin=read('admin.html');
 assert.match(admin,/VisitaLojaLocalMedia\.withPhotos\(place\)/);assert.match(admin,/<script src="js\/local-media\.js\?v=\d+"><\/script><script src="js\/canton-content/);
 assert.match(admin,/id="controlLater" class="section-presentation"/);
 assert.ok(admin.indexOf('id="controlList"')<admin.indexOf('id="controlAudioBoth"'));
 assert.match(admin,/copyAdminPlaceLink\(id,button\)/);assert.match(admin,/<ol id="adminJourneySteps" hidden/);
});
test('settings and plans stay folded without moving fields and open when a hidden field needs attention',()=>{
 const admin=read('admin.html'),fold=read('js/admin-fold-sections.js');
 for(const [,id] of fold.matchAll(/^  \['([A-Za-z]+)',/gm))assert.equal(admin.split('id="'+id+'"').length,2,id);
 assert.match(admin,/js\/admin-fold-sections\.js\?v=\d+/);assert.match(fold,/addEventListener\('invalid'/);
 assert.match(read('js/agenda-comercial.js'),/VisitaLojaAdminFold\?\.open\('settingsPopupSection'\)/);
 assert.match(read('css/admin-workspace-v220.css'),/\.admin-fold-closed,\.admin-plan-closed>:not\(:first-child\)\{display:none!important\}/);
});
test('campaigns and QR open by sections and every QR button opens the editor it needs',()=>{
 const admin=read('admin.html'),fold=read('js/admin-fold-sections.js');
 for(const id of ['tourismCampaignForm','qrEditorSection','qrSubscriptionsSection','qrStatsSection'])assert(fold.includes("['"+id+"',"),id);
 assert.equal(admin.split("VisitaLojaAdminFold?.open('qrEditorSection')").length-1,4);
 const order=['id="qrList"','id="qrEditorSection"','id="qrSubscriptionsSection"','id="qrStatsSection"'].map(x=>admin.indexOf(x));assert.deepEqual([...order].sort((a,b)=>a-b),order);assert(order[0]>0);
 assert.match(read('css/admin-workspace-v220.css'),/#qrMenuPanel:has\(#qrMenuEnabled:not\(:checked\)\)/);
});
test('place cards keep edit and view at hand and every other action inside one menu',()=>{
 const admin=read('admin.html'),card=admin.split('\n').find(line=>line.includes('list.innerHTML=shownPlaces.map')),menu=card.slice(card.indexOf('<details class="admin-place-more">'),card.indexOf('</details>'));
 for(const action of ['prepareStopQr','copyAdminPlaceLink','deleteAdminPlace',"'merchants'","'subscriptions'","'fidelity'"]){assert(menu.includes(action),action);assert.equal(card.split(action).length,2,action);}
 assert(!menu.includes('editAdminPlace'));assert(card.includes("editAdminPlace("));assert.match(read('js/admin-business-journey.js'),/VisitaLojaAdminFold\?\.open\('adminJourneySection'\)/);
});

test('every create form stays folded and opens from its own new and edit buttons',()=>{
 const admin=read('admin.html'),fold=read('js/admin-fold-sections.js');
 for(const [id,times] of [['storyForm',2],['timeForm',2],['generalEventForm',1]]){assert(fold.includes("['"+id+"'"),id);assert.equal(admin.split("VisitaLojaAdminFold?.open('"+id+"')").length-1,times,id);}
 assert.match(read('js/admin-events-workspace.js'),/VisitaLojaAdminFold\?\.open\('generalEventForm'\)/);
 assert.match(admin,/function message\(element, text, success = false\) \{\s+window\.VisitaLojaAdminFold\?\.notice/);
});

test('home starts with pending work and payments open by themselves when something is due',()=>{
 const admin=read('admin.html');assert(admin.indexOf('admin-dashboard-attention"')<admin.indexOf('id="financeOverview"'));
 assert.match(admin,/if\(!financeShown&&\(d\.pending\|\|d\.expiring\|\|d\.expired\)\)/);
});

test('stamp PINs are never a shared default and an unread PIN is kept as it was',()=>{
 const admin=read('admin.html');assert(!admin.includes("'1234'"));assert(!admin.includes('value="1234"'));
 const weak=vm.runInNewContext('('+admin.match(/function isWeakPin\(pin\)\{.*\}/)[0]+')');
 for(const pin of ['1234','0000','4321','123456','777777'])assert.equal(weak(pin),true,pin);for(const pin of ['4827','1243','908172'])assert.equal(weak(pin),false,pin);
 assert.match(admin,/if\(keepPin\)\{[^}]*\}else if\(passportEligible\)batch\.set\(passportPinsRef/);assert.match(admin,/catch\(_\)\{pinUnread=true;\}/);
});

test('both mission lists open the folded editor and removing is only offered while editing',()=>{
 for(const file of ['admin.html','js/admin-chabaquito-missions-v2.js'])assert.equal(read(file).split("VisitaLojaAdminFold?.open('chabaquitoV2MissionForm')").length,2,file);
 assert.match(read('css/admin-workspace-v220.css'),/#chabaquitoV2MissionForm:not\(:has\(#chabaquitoV2MissionId:read-only\)\) :is\(#chabaquitoV2MissionArchive,#chabaquitoV2MissionDelete\)\{display:none\}/);
});
test('cantons count the photos the site already has and the place list starts short',()=>{
 const js=read('js/admin-cantons.js'),admin=read('admin.html');assert.match(js,/function hasPhoto\(p\)\{const media=window\.VisitaLojaLocalMedia/);assert.equal(js.split('!hasPhoto(p)').length,3);
 assert.match(admin,/visiblePlaces\.slice\(0,PLACES_FIRST\)/);assert.match(admin,/placesShowAll=true;renderAdminPlaces\(\);\}/);
});
test('store shows its products before the forms and no field hides the form own reset',()=>{
 const page=read('gestion-tienda.html');assert.ok(page.indexOf('id="list"')<page.indexOf('id="productForm"'));
 const form=page.slice(page.indexOf('<form id="productForm"'),page.indexOf('</form>',page.indexOf('<form id="productForm"')));
 assert.doesNotMatch(form,/(id|name)="(reset|submit)"/);for(const id of ['nameEn','descriptionEn','variants','price','stock','image','active','featured','priceOnRequest'])assert.equal(form.split('id="'+id+'"').length,2,id);
});
test('places are chosen with checkboxes and programs show before their form',()=>{
 const page=read('gestion-fidelidad.html'),admin=read('admin.html'),js=read('js/admin-multi-check.js');
 for(const text of [page,admin]){assert.match(text,/js\/admin-multi-check\.js\?v=/);assert.doesNotMatch(text,/Ctrl (para|o Cmd)/);}
 assert.match(js,/option\.selected=input\.checked/);assert.match(page,/VisitaLojaMultiCheck\?\.\(el\('merchantList'\)\)/);
 assert.ok(page.indexOf('id="programList"')<page.indexOf('id="programForm"'));
});
test('share links are grouped by recipient, private ones are never offered for WhatsApp and every page exists',()=>{
 const start=html.indexOf('const SYSTEM_LINKS=['),links=Function(html.slice(start,html.indexOf('];',start)+2)+'return SYSTEM_LINKS')();
 assert.equal(links.length,11);for(const link of links){assert.ok(fs.existsSync(new URL('..'+(link.path==='/'?'/index.html':link.path),import.meta.url)),link.path);assert.equal(Boolean(link.text),link.group!=='admin',link.title);}
 assert.match(html,/copySystemLink\(\$\{index\},this\)/);
});
test('passport status tells the truth about dates, switches and expired campaigns',()=>{
 const start=html.indexOf('function passportCampaignStatus('),fn=Function(html.slice(start,html.indexOf('\n}\n',start)+2)+';return passportCampaignStatus')();
 const on={active:true},base={active:true,startAt:'2026-09-14T16:52:00.000Z',endAt:'2026-09-16T16:52:00.000Z',tourist:on,local:on},at=value=>Date.parse(value);
 const ended=fn(base,at('2026-12-30T12:00:00Z'));assert.equal(ended.on,false);assert.match(ended.title,/terminaron el 16 de septiembre de 2026/);
 assert.equal(fn(base,at('2026-09-15T12:00:00Z')).on,true);assert.match(fn(base,at('2026-09-01T12:00:00Z')).title,/empiezan/);
 assert.match(fn({...base,active:false},at('2026-09-15T12:00:00Z')).title,/apagados/);assert.equal(fn({...base,tourist:{active:false},local:{active:false}},at('2026-09-15T12:00:00Z')).on,false);
 assert.equal(fn({...base,startAt:'',endAt:''}).on,true);
 const section=(from,to)=>html.slice(html.indexOf('id="'+from+'"'),html.indexOf('id="'+to+'"'));assert.match(section('passportModule','passportSaveBtn'),/id="passportCampaignId"/);assert.match(section('missionsCampaignSection','missionsResultsSection'),/id="missionBenefitCampaignId"/);
 for(const id of ['passportCampaignId','passportStatTourist','passportStatLocal','passportStatTotal','passportStatPending','passportStatDelivered','passportClaimMessage'])assert.equal(html.split('id="'+id+'"').length,2,id);
});
test('owner accounts list which businesses still need an owner',()=>{
 const start=html.indexOf('function placesWithoutOwner('),fn=Function(html.slice(start,html.indexOf('\n',start))+';return placesWithoutOwner')();
 const places=[{id:'a',category:'cafe'},{id:'b',category:'urbana'},{id:'c',category:'turismo'},{id:'d',category:'aliado'},{id:'e',category:'hotel'}];
 assert.deepEqual(fn(places,[{active:true,placeIds:['a']},{active:false,placeIds:['b']},{active:true}]).map(p=>p.id),['b','e']);
 assert.match(html,/if\(select\)openOwnerForm\(placeId\)/);assert.match(html,/adminMerchantsState='error'/);assert.match(html,/event\.target\.reset\(\);renderMerchantCreatePlaces\(\[\]\)/);
});
test('user list builds valid contact links and a spreadsheet without formulas',()=>{
 const pick=(name)=>{const start=html.indexOf('function '+name+'(');return html.slice(start,html.indexOf('\n',start));},link=Function(pick('userWhatsappLink')+';return userWhatsappLink')(),cell=Function(pick('csvCell')+';return csvCell')();
 assert.equal(link({whatsapp:'+593991234567'}),'https://wa.me/593991234567');assert.equal(link({whatsappDisplay:'099 123 4567'}),'https://wa.me/593991234567');assert.equal(link({}),'');assert.equal(link({whatsapp:'123'}),'');
 assert.equal(cell('=1+1'),'"\'=1+1"');assert.equal(cell('+593 99 123'),'"+593 99 123"');assert.equal(cell('+cmd'),'"\'+cmd"');assert.equal(cell('Ana "La" Loja'),'"Ana ""La"" Loja"');
});
test('every layout class of the admin panel that styles a menu still exists in the stylesheet',()=>{const css=read('css/admin-v2.css');for(const name of ['admin-passport-navigation','admin-users-filter-count','admin-owner-accounts','admin-link-actions'])if(html.includes('class="'+name))assert.ok(css.includes('.'+name),name);});
test('plans say which billing data is missing before offering a reminder',()=>{
 const a=html.indexOf('function reminderPhone('),b=html.indexOf('function openSubscriptionReminder('),c=html.indexOf('function subscriptionMissing('),d=html.indexOf('function subscriptionRow(');
 const missing=Function('subscriptionContactFor',html.slice(a,b)+html.slice(c,d)+';return place=>joinWords(subscriptionMissing(place))')(place=>({phone:place.phone||''}));
 assert.equal(missing({subscription:{}}),'precio, fecha de vencimiento y WhatsApp');assert.equal(missing({phone:'0991234567',subscription:{monthlyAmount:15,endAt:'2027-01-01'}}),'');assert.equal(missing({phone:'123',subscription:{monthlyAmount:15,endDate:'2027-01-01'}}),'WhatsApp');
});
test('statistics headline compares periods only with enough earlier data',()=>{
 const start=html.indexOf('function analyticsHeadline('),fn=Function(html.slice(start,html.indexOf('\n}',start)+2)+';return analyticsHeadline')();
 assert.equal(fn(0,50),'');assert.equal(fn(1,null),'1 acción en total.');assert.equal(fn(12,4),'12 acciones en total.');assert.match(fn(120,100),/20% más/);assert.match(fn(80,100),/20% menos/);assert.match(fn(100,100),/igual que/);
 for(const id of ['analyticsViews','analyticsRecurring','analyticsWhatsapp','analyticsProducts','analyticsBenefits','analyticsDirections','analyticsFavorites','analyticsStamps','analyticsPromos','analyticsTourists','analyticsLocals','analyticsPending','analyticsDelivered','analyticsRangeLabel','analyticsPassportSummary','analyticsStartWrap','analyticsEndWrap'])assert.equal(html.split('id="'+id+'"').length,2,id);
});

test('entrepreneurs never show or save an invented business, and the photo goes to its own folder',()=>{
 const admin=read('admin.html'),images=read('js/admin-images.js'),signer=read('api/sign-time-image.js');
 assert(!admin.includes('Altura Olmedo'));assert(!admin.includes('DEFAULT_ENTREPRENEURS'));
 assert.match(admin,/reminderPhone\(document\.getElementById\('entrepreneurPhone'\)\.value\)/);
 assert.match(images,/purpose=entrepreneur'/);assert.match(signer,/entrepreneur:\{folder:'visitaloja\/entrepreneurs\/images'/);
 assert(read('js/admin-fold-sections.js').includes("['entrepreneurForm'"));assert.equal(admin.split("VisitaLojaAdminFold?.open('entrepreneurForm')").length-1,2);
});

test('podcast audio is uploaded to its own folder without voice compression',async()=>{
 const {createRequire}=await import('node:module'),require=createRequire(import.meta.url),env={CLOUDINARY_CLOUD_NAME:'demo',CLOUDINARY_API_KEY:'1',CLOUDINARY_API_SECRET:'s'};
 const call=async purpose=>{let code,body;await require('../api/sign-time-audio.js').createHandler({env,fetchImpl:async()=>({ok:true,json:async()=>({users:[{localId:'a',customAttributes:'{"admin":true}'}]})})})({method:'POST',headers:{authorization:'Bearer fixture'},query:{purpose}},{setHeader(){},status(n){code=n;return this},json(v){body=v;return this}});return [code,body];};
 const [code,body]=await call('podcast');assert.equal(code,200);assert.equal(body.params.folder,'visitaloja/podcast/audio');
 for(const bad of ['evil','__proto__',['podcast']])assert.equal((await call(bad))[0],400);
 const source=read('js/admin-time-audio.js');assert.match(source,/options\.direct \? \{file: selected/);assert.match(source,/purpose=podcast/);
 assert(!read('admin.html').includes('Cambiar estos enlaces no sube archivos'));
});

test('the panel holds no invented events and no editor whose saves the website ignores',()=>{
 const admin=read('admin.html'),site=read('index.html');
 for(const fake of ['fiavl-demo','Feria de Altura Loja','DEFAULT_GENERAL_EVENTS','DEFAULT_TIME_SPOTS','festivalForm','festivalRef'])assert(!admin.includes(fake),fake);
 for(const doc of ['tourismDay','customCampaigns'])assert(site.includes("doc('"+doc+"').onSnapshot"),doc);
 assert(admin.indexOf('openNewCustomCampaign()')<admin.indexOf('id="tourismCampaignForm"'));
});

test('billing data never goes into the public place record',()=>{
 const admin=read('admin.html'),cut=(a,b)=>admin.slice(admin.indexOf(a),admin.indexOf(b,admin.indexOf(a)));
 const {split,merge,set}=vm.runInNewContext(cut('const BILLING_KEYS=','function paymentMethodLabel(')+';({split:splitBilling,merge:withBilling,set:v=>{adminBilling=v}})');
 const full={plan:'premium',monthlyAmount:15,contactName:'Ana',contactWhatsapp:'1',paymentMethod:'cash',paymentNotes:'n',paymentHistory:[{}]};
 const ok=split(full,true,()=>'BORRAR');assert.equal(ok.open.plan,'premium');assert.equal(ok.billing.monthlyAmount,15);assert.equal(ok.filled,true);
 for(const key of ['monthlyAmount','contactName','contactWhatsapp','paymentMethod','paymentNotes','paymentHistory'])assert.equal(ok.open[key],'BORRAR',key);
 const unread=split(full,false,()=>'BORRAR');assert.equal(unread.billing,null);assert.deepEqual(Object.keys(unread.open),['plan']);
 set({a:{monthlyAmount:9,updatedBy:'x'}});const seen=merge({id:'a',subscription:{plan:'free',monthlyAmount:1}});assert.equal(seen.subscription.monthlyAmount,9);assert.equal(seen.subscription.updatedBy,undefined);
 assert(!admin.includes('subscription:{...place.subscription,benefits'));assert(!read('js/admin-prepared-places.js').includes('paymentHistory'));
 assert.match(read('firestore.rules'),/match \/businessBilling\/\{placeId\} \{\s+allow read, create, update, delete: if isViveLojaAdmin\(\);/);
});

test('an old panel tab announces the new version and reloads only when idle and without unsaved work',async()=>{
 const {createRequire}=await import('node:module'),{create,IDLE}=createRequire(import.meta.url)('../js/admin-fresh.js');
 let tag='a',dirty=true,hidden=0;const calls=[],check=create({read:async()=>tag,dirty:()=>dirty,hiddenFor:()=>hidden,notify:()=>calls.push('aviso'),reload:()=>calls.push('recarga')});
 assert.equal(await check(),'actual');tag='';assert.equal(await check(),'sin-datos');tag='b';assert.equal(await check(),'aviso');
 hidden=IDLE;assert.equal(await check(),'aviso');dirty=false;hidden=IDLE-1;assert.equal(await check(),'aviso');hidden=IDLE;assert.equal(await check(),'recarga');
 assert.deepEqual(calls,['aviso','recarga']);assert(read('admin.html').includes('js/admin-fresh.js?v=1'));
 for(const dead of ['settingsInstitutionalTitle','settingsInstitutionalDescription','settingsSponsorNames'])assert(!read('admin.html').includes(dead),dead);
});

test('the administrators list tells the truth about who can enter',()=>{
 const admin=read('admin.html'),at=admin.indexOf('function adminHasAccess('),can=vm.runInNewContext('('+admin.slice(at,admin.indexOf('\n',at))+')');
 assert.equal(can({active:true,role:'admin'}),true);assert.equal(can({active:true,role:'owner'}),false);assert.equal(can({active:false,role:'admin'}),false);assert.equal(can({role:'admin'}),false);
 assert(!admin.includes('newAdminRole'));assert(!admin.includes('changeAdminRole'));
 // El aviso de la lista vive fuera del formulario, que se oculta a quien no es la cuenta principal.
 assert(admin.indexOf('id="adminsListMessage"')<admin.indexOf('id="adminCreateSection"'));
});

test('a printed QR always points to a real page and can be read',()=>{
 const admin=read('admin.html'),at=admin.indexOf('function normalizeQrTarget('),end=admin.indexOf('const QR_COLOR_WARNING',at);
 const {fix,safe,readable}=vm.runInNewContext(admin.slice(at,end)+';({fix:normalizeQrTarget,safe:qrTargetIsSafe,readable:qrColorsReadable})',{URL,window:{location:{origin:'https://www.visitaloja.com'}}});
 assert.equal(fix(' www.negocio.com/menu '),'https://www.negocio.com/menu');assert.equal(fix('negocio.com.ec?x=1'),'https://negocio.com.ec?x=1');
 for(const same of ['https://a.com','?lugar=x','/menu-digital.html?id=a','planes.html','visita.html?id=2','mailto:a@b.com'])assert.equal(fix(same),same);
 assert.equal(safe('javascript:alert(1)'),false);assert.equal(safe(''),false);assert.equal(safe('?lugar=x'),true);
 assert.equal(readable('#111111','#ffffff'),true);assert.equal(readable('#ffffff','#111111'),false);assert.equal(readable('#ffcc00','#ffffff'),false);
 assert(!/GitHub/.test(admin.slice(admin.indexOf('<section id="qrModule"'),admin.indexOf('<section id="podcastModule"'))));
});
