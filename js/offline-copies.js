// Guarda la página que se está viendo para poder abrirla sin señal, aunque se haya llegado directo desde Google.
(function(){
 'use strict';
 if(!('serviceWorker' in navigator))return;
 const first=!navigator.serviceWorker.controller;
 const start=()=>navigator.serviceWorker.register('/service-worker.js?v=9',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(registration=>{
  if(!first)return; // Ya estaba activo: esta página se guardó sola al abrirse.
  const files=performance.getEntriesByType('resource').map(item=>item.name).filter(name=>name.startsWith(location.origin+'/')&&/\.(?:css|js|woff2|webp|png|jpe?g|svg)(?:\?|$)/.test(name));
  registration.active?.postMessage({type:'keep',page:location.pathname,files:[...new Set(files)]});
 }).catch(()=>{});
 // Después de mostrar la página, para no competir con sus fotos.
 const later=()=>setTimeout(start,1500);
 if(document.readyState==='complete')later();else addEventListener('load',later,{once:true});
})();
