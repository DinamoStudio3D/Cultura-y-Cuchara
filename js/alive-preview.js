/* Small enhancements only; nothing stays hidden if this script is unavailable. */
(() => {
 'use strict';
 function previewCopy(){
  const en=document.getElementById('langSelector')?.value==='en';
  const title=document.getElementById('heroTitle'),sub=document.getElementById('heroSubtitle'),badge=document.getElementById('heroBadge');
  const mobile=matchMedia('(max-width:767px)').matches;
  const heading=mobile?(en?'Loja is <em class="vl-editorial-accent">waiting for you.</em>':'Loja <em class="vl-editorial-accent">se vive.</em>'):en?'Step outside. <em class="vl-editorial-accent">Discover Loja.</em>':'Hoy se sale <em class="vl-editorial-accent">a descubrir Loja.</em>';
  const description=en?'Local flavours, unexpected corners and a new favourite place. Where shall we start?':'Sabores de aquí, rincones por conocer y tu próximo lugar favorito. ¿Por dónde empezamos?';
  const eyebrow=en?'LOJA, ECUADOR · AT YOUR OWN PACE':'LOJA, ECUADOR · A TU RITMO';
  if(title&&title.innerHTML!==heading)title.innerHTML=heading;
  if(sub&&sub.textContent!==description)sub.textContent=description;
  if(badge&&badge.textContent!==eyebrow)badge.textContent=eyebrow;
 }
 previewCopy();
 window.addEventListener('languagechange',previewCopy);
 matchMedia('(max-width:767px)').addEventListener('change',previewCopy);
 const copyRoot=document.querySelector('#inicio .vl-welcome-copy');
 if(copyRoot)new MutationObserver(previewCopy).observe(copyRoot,{childList:true,subtree:true,characterData:true});
 function placePhotoControls(){
  const controls=document.querySelector('#inicio .vl-photo-carousel-ui');
  const frame=document.getElementById('mobilePhotoFrame');
  const shell=document.querySelector('#inicio .vl-welcome-shell');
  const host=matchMedia('(max-width:760px)').matches&&frame?frame:shell;
  if(controls&&host&&controls.parentElement!==host)host.append(controls);
 }
 placePhotoControls();
 const photoMedia=matchMedia('(max-width:760px)');
 photoMedia.addEventListener('change',placePhotoControls);
 const hero=document.getElementById('inicio');
 if(hero)new MutationObserver(placePhotoControls).observe(hero,{childList:true,subtree:true});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 if(reduced.matches||root.classList.contains('low-data-mode')||!('IntersectionObserver' in window))return;
 const seen=new WeakSet();
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   if(!reduced.matches&&!root.classList.contains('low-data-mode'))entry.target.classList.add('vl-alive-enter');
   observer.unobserve(entry.target);
  }
 },{threshold:.12});
 function observe(){
  for(const element of document.querySelectorAll('.vl-mobile-intents>a,.vl-mobile-stories>a,#localesGrid>.local-item:nth-child(-n+9)'))if(!seen.has(element)){seen.add(element);observer.observe(element);}
 }
 observe();
 const main=document.getElementById('main-content');
 if(main)new MutationObserver(observe).observe(main,{childList:true,subtree:true});
})();

/* Home is a directory. Full content opens in its own section. */
(() => {
 const hub=document.getElementById('mobileExploreHub'),main=document.getElementById('main-content');if(!hub||!main)return;
 document.documentElement.classList.add('vl-section-portal');
 const more=hub.querySelector('details');more?.classList.add('vl-home-more');
 const grid=document.createElement('nav');grid.className='vl-portal-grid';grid.setAttribute('aria-label','Secciones principales');
 const entries=[
 ['#establecimientos','Paradas','Places','Restaurantes, cafés y hospedaje','Food, coffee and accommodation','fa-compass','assets/photos/repe-lojano.webp'],
 ['#mapa','Mapa','Map','Encuentra tu próxima visita','Find your next visit','fa-map-location-dot','assets/navigation/mapa.svg'],
 ['#agenda','Agenda','Events','Actividades y próximos eventos','Activities and upcoming events','fa-calendar-days','assets/navigation/agenda.svg'],
 ['#pasaporte','Pasaporte y premios','Passport and rewards','Tus sellos y recompensas','Your stamps and rewards','fa-stamp','assets/navigation/pasaporte.svg'],
 ['#multimedia','Fotos y videos','Photos and videos','Loja desde otra mirada','Another view of Loja','fa-camera','assets/photos/jipiro-laguna.webp'],
 ['cantones.html','Cantones de Loja','Loja cantons','Descubre nuestra provincia','Explore our province','fa-mountain-sun','assets/photos/eolicas-atardecer-panoramica.webp']];
 for(const [href,es,en,desc,descEn,icon,photo] of entries){const link=document.createElement('a');link.href=href;const image=document.createElement('img');image.src=photo;image.alt='';image.loading='lazy';image.decoding='async';const copy=document.createElement('span'),symbol=document.createElement('i'),title=document.createElement('strong'),small=document.createElement('small');symbol.className='fa-solid '+icon;symbol.setAttribute('aria-hidden','true');copy.append(symbol,title,small);link.append(image,copy);grid.append(link);link._portalCopy={title,small,es,en,desc,descEn};}
 hub.querySelector('.vl-mobile-intents')?.remove();hub.querySelector('.vl-mobile-passport-link')?.remove();hub.querySelector('.vl-mobile-secondary-links a[href="#agenda"]')?.remove();
 const secondary=hub.querySelector('.vl-mobile-secondary-links');if(secondary)more?.append(secondary);
 const multimedia=document.createElement('section');multimedia.id='multimedia';multimedia.className='vl-portal-media';
 const heading=document.createElement('h2');heading.textContent='Fotos y videos';multimedia.append(heading);
 const stories=hub.querySelector('.vl-mobile-stories');if(stories)multimedia.append(stories);main.append(multimedia);
 hub.querySelector('.vl-mobile-hub-heading')?.after(grid);
 function copy(){const en=document.getElementById('langSelector')?.value==='en';for(const link of grid.children){const c=link._portalCopy;c.title.textContent=en?c.en:c.es;c.small.textContent=en?c.descEn:c.desc;}const title=document.getElementById('mobileExploreTitle');if(title)title.textContent=en?'Where shall we start?':'¿Por dónde empezamos?';heading.textContent=en?'Photos and videos':'Fotos y videos';const business=hub.querySelector('.vl-mobile-business strong');if(business)business.textContent=en?'List your business':'Publica tu negocio';}
 copy();window.addEventListener('languagechange',()=>requestAnimationFrame(copy));
})();
/* Group supporting content so home has three visual blocks. */
(() => {
 const media=matchMedia('(max-width:767px)');
 const footer=document.querySelector('body > footer.vl-site-footer');
 if(footer){
  const original=footer.firstElementChild;const brand=original?.firstElementChild;
  if(brand)footer.prepend(brand);
  const details=document.createElement('details');details.className='vl-footer-disclosure vl-footer-all';
  const summary=document.createElement('summary');details.append(summary);
  for(const child of [...footer.children])if(child!==brand&&child.tagName!=='STYLE')details.append(child);
  footer.append(details);
  const copy=()=>summary.textContent=document.getElementById('langSelector')?.value==='en'?'Information, contact and credits':'Información, contacto y créditos';
  const layout=()=>{details.open=!media.matches&&!document.documentElement.classList.contains('vl-section-portal');copy();};media.addEventListener('change',layout);window.addEventListener('languagechange',copy);layout();
 }
 const main=document.getElementById('main-content'),brands=document.getElementById('registeredBrands'),sponsors=document.getElementById('banco-de-loja-destacado');
 if(main&&brands&&sponsors){const group=document.createElement('section');group.id='homeBrandsOverview';group.setAttribute('aria-label','Marcas y negocios de VisitaLoja');brands.before(group);group.append(brands,sponsors);}
})();

/* Reveal fragment destinations inside collapsed home/footer content. */
(() => {
 function reveal(hash){
  let id;try{id=decodeURIComponent((hash||'').replace(/^#/,''));}catch{return;}
  const target=id&&document.getElementById(id);if(!target)return;
  const ancestors=[];for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS'&&!parent.open)ancestors.push(parent);
  if(target.tagName==='DETAILS'&&!target.open)ancestors.push(target);
  if(!ancestors.length)return;
  ancestors.forEach(details=>{details.open=true;});
  requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'auto'}));
 }
 window.addEventListener('hashchange',()=>reveal(location.hash));
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest?.('a[href]');if(!link)return;
  const url=new URL(link.href,location.href);
  if(url.origin===location.origin&&url.pathname===location.pathname&&url.search===location.search&&url.hash)reveal(url.hash);
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>reveal(location.hash),{once:true});else reveal(location.hash);
})();

/* One complete welcome screen, with the section links inside the photograph. */
(() => {
 const hero=document.getElementById('inicio'),shell=hero?.querySelector('.vl-welcome-shell'),grid=document.querySelector('.vl-portal-grid');
 if(!shell||!grid)return;
 document.documentElement.classList.add('vl-screen-portal');shell.append(grid);
 const heading=document.getElementById('mobileExploreTitle');if(heading)heading.closest('.vl-mobile-hub-heading')?.setAttribute('hidden','');
 const menu=document.getElementById('mobileMenu');
 if(menu){
  const utilities=document.createElement('div');utilities.className='vl-screen-menu-tools';
  for(const [target,es,en] of [['welcomeMusicToggle','Música de bienvenida','Welcome music'],['vl-photo-next','Cambiar fotografía de portada','Next cover photo'],['vl-photo-pause','Pausar o reanudar fotografías','Pause or resume photos']]){
   const button=document.createElement('button');button.type='button';button.textContent=es;button.addEventListener('click',()=>document.getElementById(target)?.click());button.dataset.screenEs=es;button.dataset.screenEn=en;utilities.append(button);
  }
  menu.append(utilities);
  const copy=()=>{const en=document.getElementById('langSelector')?.value==='en';for(const button of utilities.children)button.textContent=en?button.dataset.screenEn:button.dataset.screenEs;};copy();window.addEventListener('languagechange',copy);
 }
 window.dispatchEvent(new HashChangeEvent('hashchange'));
})();
/* A failed carousel photo must not leave an empty welcome screen. */
(() => {
 const hero=document.getElementById('inicio');if(!hero)return;
 const seen=new WeakSet();
 function protect(){
  for(const img of hero.querySelectorAll('.vl-visible-photo-carousel img')){
   if(seen.has(img))continue;seen.add(img);
   const fallback=()=>{if(img.dataset.welcomeFallback)return;img.dataset.welcomeFallback='true';img.removeAttribute('srcset');img.removeAttribute('sizes');img.src='assets/photos/jipiro-laguna.webp';};
   img.addEventListener('error',fallback,{once:true});
   if(img.complete&&!img.naturalWidth&&img.getAttribute('src'))fallback();
  }
 }
 protect();new MutationObserver(protect).observe(hero,{childList:true,subtree:true});
})();
/* Preview experiment: a deliberate mouse dwell opens the selected destination. */
(() => {
 const grid=document.querySelector('.vl-portal-grid');if(!grid)return;
 const mouse=matchMedia('(hover: hover) and (pointer: fine)');
 let timer,pending;
 function cancel(){clearTimeout(timer);pending?.classList.remove('vl-hover-pending');pending=null;}
 for(const link of grid.querySelectorAll('a')){
  link.addEventListener('pointerenter',event=>{
   cancel();
   if(event.pointerType!=='mouse'||!mouse.matches||!document.documentElement.classList.contains('vl-portal-home'))return;
   pending=link;link.classList.add('vl-hover-pending');
   timer=setTimeout(()=>{
    const chosen=pending;cancel();
    if(chosen!==link||!mouse.matches||!document.documentElement.classList.contains('vl-portal-home')||document.hidden)return;
    link.click();
   },500);
  });
  link.addEventListener('pointerleave',()=>{if(pending===link)cancel();});
  link.addEventListener('pointercancel',cancel);
  link.addEventListener('pointerdown',cancel);
 }
 grid.addEventListener('click',cancel,true);
 grid.addEventListener('keydown',cancel);
 window.addEventListener('hashchange',cancel);
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 mouse.addEventListener('change',cancel);
})();
