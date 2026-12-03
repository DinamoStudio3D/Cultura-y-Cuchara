/* Read-only module loading. Failed reads never become empty editable forms. */
(function(root){
 'use strict';
 function create({document,onNotice=()=>{},isCurrent=()=>true,timeoutMs=15000}){
  let generation=0;const states=new Map();
  function paint(task,state,error){
   states.set(task.id,state);const host=document?.getElementById(task.id+'Module');if(!host)return;
   host.dataset.adminLoadState=state;host.setAttribute('aria-busy',String(state==='loading'));
   let notice=host.querySelector('[data-module-load-notice]');if(!notice){notice=document.createElement('div');notice.dataset.moduleLoadNotice='';notice.setAttribute('role','status');notice.className='rounded-xl border border-sky-300/40 bg-slate-900 p-4 mb-4 text-sm text-sky-100';host.prepend(notice);}
   notice.replaceChildren();notice.hidden=state==='ready';
   if(state==='ready')return;
   const text=document.createElement('p');text.textContent=state==='loading'?'Cargando este apartado. Espera antes de editar…':error?.code==='permission-denied'?'No tienes permiso para cargar este apartado. Sus cambios están bloqueados.':'No se pudo cargar este apartado. Sus cambios están bloqueados para proteger la información.';notice.append(text);
   if(state==='error'){const retry=document.createElement('button');retry.type='button';retry.dataset.moduleRetry='';retry.textContent='Reintentar carga';retry.className='mt-3 rounded-lg border border-sky-200 px-4 py-2 font-bold';retry.onclick=()=>run(task,null,generation);notice.append(retry);}
  }
  function guard(event){const host=event.target.closest?.('[data-admin-load-state]');if(!host||host.dataset.adminLoadState==='ready'||event.target.closest?.('[data-module-retry]'))return;
   if(event.type==='submit'||event.target.closest?.('button,input,select,textarea,a')){event.preventDefault();event.stopImmediatePropagation();host.querySelector('[data-module-load-notice]')?.scrollIntoView?.({block:'nearest'});}
  }
  for(const name of ['click','submit','beforeinput','change'])document?.addEventListener(name,guard,true);
  let sources={};
  async function read(key){let timer;try{return await Promise.race([Promise.resolve().then(()=>sources[key].get()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Object.assign(Error('Module load timed out'),{code:'deadline-exceeded'})),timeoutMs);})]);}finally{clearTimeout(timer);}}
  async function run(task,cache,epoch){
   if(epoch!==generation||!isCurrent())return;paint(task,'loading');onNotice(states);
   try{const values=await Promise.all(task.deps.map(key=>cache?cache[key]:read(key)));if(epoch!==generation||!isCurrent())return;await task.apply(...values);if(epoch!==generation||!isCurrent())return;paint(task,'ready');}
   catch(error){if(epoch!==generation||!isCurrent())return;paint(task,'error',error);}
   onNotice(states);
  }
  return {async load(refs,tasks){sources=refs;const epoch=++generation;states.clear();tasks.forEach(task=>paint(task,'loading'));const cache=Object.fromEntries(Object.keys(refs).map(key=>[key,read(key)]));await Promise.all(tasks.map(task=>run(task,cache,epoch)));return new Map(states);},invalidate(){generation++;states.clear();},state:id=>states.get(id)};
 }
 const api={create};root.VisitaLojaAdminModuleLoader=api;if(typeof module==='object')module.exports=api;
})(typeof window==='object'?window:globalThis);
