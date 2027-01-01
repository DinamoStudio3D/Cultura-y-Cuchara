/* Página de un lugar: una foto que no carga (enlace caído o sin señal) deja su sitio libre en vez de un recuadro oscuro con un icono roto. */
(()=>{
 'use strict';
 const watched=new WeakSet();
 const broken=image=>!!image.getAttribute('src')&&image.complete&&image.naturalWidth===0;
 function paint(image){
  const off=broken(image);
  if(image.id==='heroImage'){
   // Falló la versión ligera: se intenta la foto original antes de quitarla.
   if(off&&image.getAttribute('srcset')){image.removeAttribute('srcset');image.removeAttribute('sizes');return;}
   const hero=document.getElementById('placeHero');
   if(off){image.hidden=true;image.dataset.broken='1';hero?.classList.add('place-hero-without-photo');}
   else if(image.dataset.broken){image.hidden=false;delete image.dataset.broken;hero?.classList.remove('place-hero-without-photo');}
   return;
  }
  const button=image.closest('button'),section=document.getElementById('gallerySection'),gallery=document.getElementById('gallery');
  if(!button||!section||!gallery)return;
  button.hidden=off;button.style.setProperty('display',off?'none':'');
  const all=[...gallery.querySelectorAll('button')],left=all.filter(x=>!x.hidden).length;
  // Si ninguna foto cargó, la sección entera sobra; vuelve si luego alguna carga.
  section.style.setProperty('display',all.length&&!left?'none':'');
  const count=document.getElementById('galleryCount');
  if(count){const en=document.documentElement.lang==='en';count.textContent=left+' '+(en?(left===1?'photo':'photos'):(left===1?'foto':'fotos'));}
 }
 // Se espera un momento: si falla la versión pequeña, responsive-photos.js intenta la original.
 const later=image=>setTimeout(()=>paint(image),60);
 const ours=image=>image instanceof HTMLImageElement&&(image.id==='heroImage'||image.closest('#gallery'));
 function check(image){if(watched.has(image))return;watched.add(image);if(broken(image))later(image);}
 // En document y no en window: el aviso «load» de una foto no llega a window.
 document.addEventListener('error',event=>{if(ours(event.target))later(event.target);},true);
 document.addEventListener('load',event=>{if(ours(event.target))paint(event.target);},true);
 const start=()=>document.querySelectorAll('#heroImage,#gallery img').forEach(check);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
