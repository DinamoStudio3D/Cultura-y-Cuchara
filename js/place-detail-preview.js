/* Organize existing actions; keep their original handlers and permissions. */
(() => {
 const card=document.getElementById('mapPreviewCard'),title=document.getElementById('previewTitle');if(!card||!title)return;
 const actions=document.createElement('div');actions.className='vl-detail-primary';
 const gps=document.getElementById('previewGps'),save=document.getElementById('previewFavBtn'),share=document.getElementById('previewShareLinkBtn');
 if(!gps||!save||!share)return;
 const saveLabel=document.createElement('span');saveLabel.id='previewSaveText';save.append(saveLabel);
 actions.append(gps,save,share);title.after(actions);
 const more=card.querySelector('.vl-map-more summary span');
 const galleryDuplicate=card.querySelector('.vl-action-discover button[onclick="openMenuGallery()"]');if(galleryDuplicate)galleryDuplicate.hidden=true;
 const back=document.getElementById('previewReturnToPlaces'),mapLink=document.getElementById('previewMapLink');
 if(back&&mapLink){const nav=document.createElement('nav');nav.className='vl-sheet-nav';nav.setAttribute('aria-label','Visita Loja');card.prepend(nav);nav.append(back,mapLink);}
 const info=document.getElementById('previewHours')?.parentElement?.parentElement,full=document.getElementById('openFullStop');
 if(info&&full)info.after(full);
 card.classList.add('vl-detail-polished');
 function copy(){
  const en=document.getElementById('langSelector')?.value==='en',saved=document.getElementById('previewFav')?.className.includes('text-red-500');
  const label=en?(saved?'Saved':'Save'):(saved?'Guardado':'Guardar');
  if(saveLabel.textContent!==label)saveLabel.textContent=label;
  save.setAttribute('aria-pressed',String(!!saved));save.setAttribute('aria-label',label);save.title=label;
  const shareText=document.getElementById('previewShareLinkLabel');if(shareText)shareText.textContent=en?'Share':'Compartir';
  if(back)back.textContent=en?'‹ Back':'‹ Volver';
  /* Sin una lista a la que volver, la ficha se abrió desde el mapa: ese es el regreso. */
  if(mapLink){const label=back?.hidden?(en?'‹ Back to map':'‹ Volver al mapa'):(en?'View on map':'Ver en el mapa');if(mapLink.textContent!==label)mapLink.textContent=label;}
  if(more)more.lastChild.textContent=en?' Stamps, benefits and reviews':' Sellos, beneficios y opiniones';
 }
 if(back)new MutationObserver(copy).observe(back,{attributes:true,attributeFilter:['hidden']});
 copy();window.addEventListener('languagechange',copy);
 const icon=document.getElementById('previewFav');if(icon)new MutationObserver(copy).observe(icon,{attributes:true,attributeFilter:['class']});
 new MutationObserver(copy).observe(title,{childList:true,characterData:true,subtree:true});
})();
