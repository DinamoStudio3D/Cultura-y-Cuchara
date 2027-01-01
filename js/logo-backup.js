/* El logo llega de la configuración para no mostrar nunca uno viejo. Si tarda demasiado, falla o no hay señal, se usa el oficial guardado en la web en vez de un círculo vacío. */
(()=>{
 'use strict';
 const LOCAL='/assets/brand/visitaloja-official-160.webp',WAIT=5000,timers=new WeakMap();
 const images=[...document.querySelectorAll('#navLogoImg,#footerLogoImg,[data-public-brand-logo]')];
 const shown=image=>!image.hidden&&image.style.visibility!=='hidden'&&!!image.getAttribute('src')&&!image.src.startsWith('data:')&&image.naturalWidth>0;
 function useLocal(image){
  image.onload=image.onerror=null;
  image.src=LOCAL;image.hidden=false;
  if(image.style.visibility==='hidden')image.style.visibility='visible';
 }
 function arm(image){
  if(timers.has(image)||shown(image)||image.getAttribute('src')===LOCAL)return;
  timers.set(image,setTimeout(()=>{timers.delete(image);if(!shown(image))useLocal(image);},navigator.onLine===false?300:WAIT));
 }
 for(const image of images){arm(image);new MutationObserver(()=>arm(image)).observe(image,{attributes:true,attributeFilter:['src','style','hidden']});}
})();
