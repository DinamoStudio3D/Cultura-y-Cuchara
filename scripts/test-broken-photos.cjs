const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const GOOD='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',BAD='data:image/png;base64,AAAA';
const page=(hero,photos)=>`<html lang="es"><section id="placeHero"><img id="heroImage" alt="x" src="${hero}"></section><section id="gallerySection"><p id="galleryCount">${photos.length} fotos</p><div id="gallery">${photos.map(p=>`<button><img src="${p}"></button>`).join('')}</div></section><script>${read('js/broken-photos.js')}</script></html>`;
test('a photo that does not load leaves no broken box behind, and comes back if it loads later',async()=>{
 const b=await chromium.launch();try{const g=await b.newPage();
  const state=()=>g.evaluate(()=>({hidden:heroImage.hidden,plain:placeHero.classList.contains('place-hero-without-photo'),count:galleryCount.textContent,section:getComputedStyle(gallerySection).display,shown:[...document.querySelectorAll('#gallery button')].map(x=>x.offsetParent!==null)}));
  await g.setContent(page(BAD,[GOOD,BAD]));await g.waitForTimeout(250);
  assert.deepEqual(await state(),{hidden:true,plain:true,count:'1 foto',section:'block',shown:[true,false]});
  await g.evaluate(src=>{heroImage.src=src},GOOD);await g.waitForTimeout(250);let s=await state();assert.equal(s.hidden,false);assert.equal(s.plain,false);
  await g.setContent(page(GOOD,[GOOD,GOOD]));await g.waitForTimeout(250);assert.deepEqual(await state(),{hidden:false,plain:false,count:'2 fotos',section:'block',shown:[true,true]});
  await g.setContent(page(GOOD,[BAD]));await g.waitForTimeout(250);assert.equal((await state()).section,'none');
 }finally{await b.close();}
});
test('the page of a place loads the helper after the responsive photos',()=>{const h=read('negocio.html');assert.ok(h.indexOf('/js/broken-photos.js')>h.indexOf('/js/responsive-photos.js'));});
test('reviews read only their place and offer a way out when they fail',()=>{
 const h=read('opiniones.html');assert.match(h,/collection\('locales'\)\.doc\(refValue\)\.get\(\)/);assert.match(h,/id="errorRetry"[^>]*location\.reload/);assert.match(h,/id="errorPlaces" href="\/#categorias"/);assert.match(h,/Las opiniones no cargaron/);assert.match(h,/The reviews didn’t load/);
});
test('a section opened from a link stays at the top once everything loads',()=>{assert.match(read('index.html'),/target\.style\.setProperty\('scroll-margin-top', Math\.round\(target\.getBoundingClientRect\(\)\.top \+ window\.scrollY\) \+ 'px', 'important'\)/);});
