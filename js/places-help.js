// Cuando los lugares no cargan: explica qué pasa, deja reintentar y ofrece páginas que no dependen de esa lista.
(function(root){
 'use strict';
 const LINKS=[['/guias/que-comer-en-loja','/en/guides/what-to-eat-in-loja','Qué comer en Loja','What to eat in Loja'],['/guias/vilcabamba','/en/guides/vilcabamba','Vilcabamba desde Loja','Vilcabamba from Loja'],['/guias/como-llegar-a-loja','/en/guides/how-to-get-to-loja','Cómo llegar a Loja','How to get to Loja'],['/cantones.html','/cantones.html','Los 16 cantones','The 16 cantons']];
 function html(en,offline){
  const title=offline?(en?'No signal':'No hay señal'):(en?'The places did not load':'Los lugares no cargaron'),
   text=offline?(en?'They will appear when your connection is back.':'Aparecerán cuando vuelva tu conexión.'):(en?'It is on our side, not your phone. Please try again in a few minutes.':'El problema es nuestro, no de tu teléfono. Inténtalo de nuevo en unos minutos.');
  return `<h3>${title}</h3><p>${text}</p><button type="button" data-places-retry style="background:#ffcf85!important;border:0!important">${en?'Try again':'Volver a intentar'}</button><strong>${en?'Meanwhile, you can open':'Mientras tanto, puedes ver'}</strong><ul>${LINKS.map(([es,eng,a,b])=>`<li><a href="${en?eng:es}">${en?b:a}<span aria-hidden="true">→</span></a></li>`).join('')}</ul>`;
 }
 // La base no respondió pero ya se ven los atractivos públicos: se dice qué falta.
 const partial=en=>`<h3>${en?'For now, only attractions':'Por ahora, solo los atractivos'}</h3><p>${en?'Food, hotels and shops will be back soon. The problem is ours, not your phone.':'Los negocios de comida, hoteles y tiendas vuelven pronto. El problema es nuestro, no de tu teléfono.'}</p><button type="button" data-places-retry style="background:#ffcf85!important;border:0!important">${en?'Try again':'Volver a intentar'}</button>`;
 if(typeof module==='object'&&module.exports){module.exports={html,partial,LINKS};return;}
 const status=document.getElementById('dataSyncStatus'),select=document.getElementById('langSelector');let wasFailed=false;if(!status)return;
 const spots=[[document.getElementById('placesCategoryLabel'),'before'],[document.getElementById('mapCanvasShell')?.parentElement,'before']].filter(([node])=>node).map(([node,where])=>{const box=document.createElement('div');box.className='vl-places-help';box.setAttribute('role','status');box.hidden=true;node[where](box);return box;});
 // La tarjeta ya lo explica: fuera el letrero que tapaba los botones, el mapa vacío y los filtros de una lista que no llegó.
 const REPLACED=['#dataSyncStatus','#mapLegendPanel','#mapa [data-i18n="mapDesc"]','#placesCategoryLabel','#exploreCategoryGrid','#placesSpotlightGrid','#placesSpotlightEmpty','.vl-directory-quick','.vl-directory-retry'];
 function update(){
  const state=status.dataset.syncState,failed=(state==='error'||state==='offline')&&!document.getElementById('localesGrid')?.children.length&&!document.querySelector('#placesSpotlightGrid #localesGrid > *');
  document.documentElement.classList.toggle('vl-places-failed',failed);
  const replaced=[...document.querySelectorAll(REPLACED.join()),document.getElementById('mapCanvasShell')?.parentElement].filter(Boolean);
  for(const node of replaced){if(failed)node.style.setProperty('display','none','important');else if(wasFailed)node.style.removeProperty('display');}if(wasFailed&&!failed)setTimeout(()=>dispatchEvent(new Event('resize')));wasFailed=failed;
  for(const box of spots){const next=state==='partial'?partial(select?.value==='en'):failed?html(select?.value==='en',state==='offline'||!navigator.onLine):'';if(box.dataset.shown!==next){box.innerHTML=next;box.dataset.shown=next;}box.hidden=!failed&&state!=='partial';}
 }
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-places-retry]'))location.reload();});
 new MutationObserver(update).observe(status,{attributes:true,attributeFilter:['data-sync-state']});
 const grid=document.getElementById('localesGrid');if(grid)new MutationObserver(update).observe(grid,{childList:true});
 select?.addEventListener('change',()=>setTimeout(update));update();
})(typeof window==='object'?window:globalThis);
