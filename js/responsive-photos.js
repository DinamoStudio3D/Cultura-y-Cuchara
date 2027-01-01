/* Deterministic display variants; the source URL remains the full photograph. */
(function(root){
 'use strict';
 const widths={'loja-puerta':1600,'centro-loja-torre-reloj':1440,'jipiro-pagoda-laguna':1800,'jipiro-laguna':1800,'atardecer-loja':1800,'panoramica-loja-blanco-negro':1800,'hecho-en-loja-talento':1440};
 // Fotos de tarjetas: bastan versiones ligeras de hasta 960 px además de la original.
 const cards={'lugar-catedral-fachada':1280,'lugar-catedral-torre':1280,'lugar-mandango-cerro':1280,'lugar-mandango-sendero':1280,'lugar-podocarpus':960,'santo-domingo-torres':1600,'lugar-vilcabamba':1280,'loja-centro':1600,'luna-eolicas':1200,'bosque-puyango':852,'saraguro-sendero-roca':1080};
 // Fotos de negocios guardadas en el sitio, con versiones de 640 px (mini) y 320 px (micro).
 const business={hY6PInw:1600,yerXQfl:1125,xm4pFZp:1200,'8vlckpu':1597,FX9ULCt:1254,OvqTmox:1440,daLHqda:1254,'2SwWqsw':1536};
 const SITE='https://www.visitaloja.com',escape=value=>String(value).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
 const fallbacks=new WeakMap(),light=(name,sizes)=>sizes.map(w=>'/assets/photos/responsive/'+name+'-'+w+'.webp '+w+'w').join(', ');
 function sources(src){
  try{
   const base=new URL(root.location?.href||SITE),url=new URL(src,base);
   if(url.protocol==='https:'&&url.hostname==='res.cloudinary.com'&&!url.username&&!url.password&&!url.search&&!url.hash){
    // Only untransformed, versioned public upload URLs returned by our uploader.
    const cloud=url.pathname.match(/^\/([a-zA-Z0-9_-]+)\/image\/upload\/(v[0-9]+\/[a-zA-Z0-9_./%-]+\.(?:webp|jpg|jpeg|png|avif))$/);
    if(cloud)return [480,640,960,1280,1920].map(width=>url.origin+'/'+cloud[1]+'/image/upload/c_limit,w_'+width+'/f_auto/q_auto:best/'+cloud[2]+' '+width+'w').join(', ');
   }
   if((url.origin!==base.origin&&url.origin!==SITE)||url.search||url.hash)return '';
   const shop=url.pathname.match(/^\/assets\/photos\/negocios\/([A-Za-z0-9]+)\.webp$/)?.[1];
   if(Object.hasOwn(business,shop||''))return '/assets/photos/negocios/micro/'+shop+'.webp 320w, /assets/photos/negocios/mini/'+shop+'.webp 640w, /assets/photos/negocios/'+shop+'.webp '+business[shop]+'w';
   const match=url.pathname.match(/^\/assets\/photos\/([a-z0-9-]+)\.webp$/),name=match?.[1];
   if(Object.hasOwn(cards,name||'')){const w=cards[name];return light(name,w<960?[480,640]:[480,640,960])+(w===960?'':', /assets/photos/'+name+'.webp '+w+'w');}
   if(!Object.hasOwn(widths,name||''))return '';
   return light(name,[480,640,960,1280])+', /assets/photos/'+name+'.webp '+widths[name]+'w';
  }catch(_){return '';}
 }
 function set(image,src,sizes='100vw'){
  const candidates=sources(src);
  const previous=fallbacks.get(image);if(previous)image.removeEventListener?.('error',previous);
  fallbacks.delete(image);
  image.removeAttribute('srcset');image.removeAttribute('sizes');
  if(candidates){
   image.setAttribute('sizes',sizes);image.setAttribute('srcset',candidates);
   const fallback=event=>{
    if(fallbacks.get(image)!==fallback)return;
    image.removeEventListener?.('error',fallback);fallbacks.delete(image);
    if(image.getAttribute('src')!==src||!image.getAttribute('srcset'))return;
    event.stopImmediatePropagation?.();
    image.removeAttribute('srcset');image.removeAttribute('sizes');image.src=src;
   };
   image.addEventListener?.('error',fallback,{once:true});fallbacks.set(image,fallback);
  }
  image.src=src;return image;
 }
 // Atributos para tarjetas escritas como HTML. Quien los use debe quitar srcset si la imagen falla.
 function attrs(src,sizes='100vw'){const list=sources(src);return list?` srcset="${escape(list)}" sizes="${escape(sizes)}"`:'';}
 // Portada de una ficha en teléfono: basta la versión de 960 px (la mitad de peso); en computadora, la más grande.
 const HERO='(max-width:767px) and (min-resolution:2.1dppx) 320px, (max-width:767px) 480px, 1240px';
 const api={sources,set,attrs,HERO};if(typeof module==='object'&&module.exports)module.exports=api;else root.VisitaLojaResponsivePhotos=api;
})(typeof window==='object'?window:globalThis);
