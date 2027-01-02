(function(root){
 'use strict';
 function render(places,options,isOpen,visible,english){
  const host=document.getElementById('placeSearchSuggestions'),model=root.VisitaLojaDiscovery;if(!host||!model)return;
  host.replaceChildren();host.hidden=true;if(visible||!String(options.query||'').trim())return;
  const suggestions=model.suggestions(places,options,isOpen);
  if(suggestions.length){
   const heading=document.createElement('p');heading.textContent=english?'Did you mean one of these places?':'¿Buscabas alguno de estos lugares?';host.append(heading);
   for(const suggestion of suggestions){const button=document.createElement('button');button.type='button';button.textContent=suggestion.title;button.addEventListener('click',()=>root.runSmartSearch(suggestion.query));host.append(button);}
  }
  // Se muestra la palabra tal como la escribió la persona.
  const typed=word=>String(options.query).split(/\s+/).find(part=>model.normalize(part)===word)||word;
  for(const part of suggestions.length?[]:model.parts?.(places,options,isOpen)||[]){const button=document.createElement('button');button.type='button';button.textContent=(english?'See “':'Ver «')+typed(part.word)+(english?'” (':'» (')+part.count+')';button.addEventListener('click',()=>root.runSmartSearch(typed(part.word)));host.append(button);}
  if(!options.savedOnly){
   const relaxed={...options,category:'all',cantonId:'',openOnly:false};
   const count=places.filter(place=>model.matches(place,relaxed,isOpen)).length;
   if(count){const button=document.createElement('button');button.type='button';button.textContent=english?'Search without the selected filters ('+count+')':'Buscar sin los filtros seleccionados ('+count+')';button.addEventListener('click',()=>{const query=options.query;root.clearAllPlaceFilters();root.runSmartSearch(query);});host.append(button);}
  }
  if(!options.savedOnly&&root.VisitaLojaShortcuts){
   const link=(item,external)=>{const a=document.createElement('a');a.href=item.href;a.textContent=item.title;if(external){a.target='_blank';a.rel='noopener noreferrer';}host.append(a);};
   const shortcuts=root.VisitaLojaShortcuts.find(options.query,english);shortcuts.forEach(item=>link(item));
   const outside=!shortcuts.length&&root.VisitaLojaShortcuts.maps(options.query,english);if(outside)link(outside,true);
  }
  host.hidden=!host.childNodes.length;
 }
 root.VisitaLojaSearchSuggestions={render};
 document.addEventListener?.('DOMContentLoaded',()=>{
  const input=document.getElementById('searchInput'),clear=document.getElementById('smartSearchClearButton');
  input?.addEventListener('keydown',event=>{if(event.key==='Escape'&&input.value){event.preventDefault();root.clearSmartSearch();}});
  clear?.addEventListener('click',()=>input?.focus());
 });
})(window);
