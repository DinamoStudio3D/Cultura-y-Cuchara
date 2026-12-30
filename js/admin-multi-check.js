/* Convierte las listas de selección múltiple en casillas: marcar una nunca desmarca las demás.
   El <select> original sigue siendo el dato que leen y guardan los formularios. */
(function(root){
 'use strict';
 const normal=text=>String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function enhance(select){
  if(select.dataset.multiCheck)return;select.dataset.multiCheck='1';
  const box=document.createElement('fieldset'),count=document.createElement('p'),search=document.createElement('input'),list=document.createElement('div');
  box.className='multi-check';count.className='multi-check-count';count.setAttribute('role','status');list.className='multi-check-list';
  const name=select.getAttribute('aria-label')||select.previousElementSibling?.textContent||'Paradas';
  box.setAttribute('aria-label',name);search.type='search';search.className='field';search.placeholder='Buscar por nombre';search.setAttribute('aria-label','Buscar en '+name);
  select.classList.add('multi-check-source');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  box.append(count,search,list);select.after(box);
  let rows=[];
  function summary(){const chosen=rows.filter(row=>row.option.selected).map(row=>row.option.textContent);count.textContent=!chosen.length?'Ninguna marcada':chosen.length>3?chosen.length+' marcadas':'Marcadas: '+chosen.join(', ');}
  function filter(){const query=normal(search.value).trim();for(const row of rows)row.label.hidden=Boolean(query)&&!normal(row.option.textContent).includes(query);}
  function sync(){for(const row of rows)row.input.checked=row.option.selected;box.disabled=select.disabled;summary();}
  function build(){
   const options=[...select.options];
   rows=[...options.filter(option=>option.selected),...options.filter(option=>!option.selected)].map(option=>{
    const label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
    input.type='checkbox';text.textContent=option.textContent;label.append(input,text);
    input.addEventListener('change',()=>{option.selected=input.checked;summary();for(const type of ['input','change'])select.dispatchEvent(new Event(type,{bubbles:true}));});
    return{option,label,input};
   });
   list.replaceChildren(...rows.map(row=>row.label));search.hidden=rows.length<9;filter();sync();
  }
  search.addEventListener('input',event=>{event.stopPropagation();filter();});
  search.addEventListener('keydown',event=>{if(event.key==='Enter')event.preventDefault();});
  select.form?.addEventListener('reset',()=>setTimeout(()=>{search.value='';build();}));
  new MutationObserver(changes=>changes.some(change=>change.type==='childList')?build():sync()).observe(select,{childList:true,attributes:true,attributeFilter:['disabled']});
  build();
 }
 root.VisitaLojaMultiCheck=(scope=document)=>scope.querySelectorAll('select[multiple]').forEach(enhance);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>root.VisitaLojaMultiCheck());else root.VisitaLojaMultiCheck();
})(window);
