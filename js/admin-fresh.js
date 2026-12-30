/* Una pestaña abierta por días sigue guardando con el código viejo. Avisa cuando hay un panel nuevo y, si nadie la usa, la recarga. */
(function(root){
 'use strict';
 const EVERY=20*60000,IDLE=15*60000;
 function create({read,dirty,hiddenFor,notify,reload}){
  let first='',stale=false;
  return async function check(){
   if(!stale){
    let tag='';try{tag=await read();}catch(_){}
    if(!tag)return 'sin-datos';
    if(!first){first=tag;return 'actual';}
    if(tag===first)return 'actual';
    stale=true;notify();
   }
   if(hiddenFor()>=IDLE&&!dirty()){reload();return 'recarga';}
   return 'aviso';
  };
 }
 const api={create,IDLE};
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.VisitaLojaAdminFresh=api;
 if(typeof document==='undefined')return;
 let hiddenAt=document.hidden?Date.now():0;
 const check=create({
  read:async()=>{const response=await fetch(location.pathname,{method:'HEAD',cache:'no-store'});return response.ok?(response.headers.get('etag')||'').replace(/^W\//,''):'';},
  // Los editores con cambios sin guardar cancelan beforeunload: se les pregunta sin salir de la página.
  dirty:()=>!root.dispatchEvent(new Event('beforeunload',{cancelable:true})),
  hiddenFor:()=>hiddenAt?Date.now()-hiddenAt:0,
  reload:()=>location.reload(),
  notify(){
   const bar=document.createElement('div'),text=document.createElement('p'),button=document.createElement('button');
   bar.id='adminFreshNotice';bar.setAttribute('role','status');text.textContent='Hay una versión nueva del panel. Guarda lo que estés haciendo y actualiza.';
   button.type='button';button.textContent='Actualizar';button.addEventListener('click',()=>location.reload());
   bar.append(text,button);document.body.append(bar);
  }
 });
 document.addEventListener('visibilitychange',()=>{const wasHidden=hiddenAt;hiddenAt=document.hidden?Date.now():0;if(wasHidden&&!document.hidden)check();});
 setInterval(check,EVERY);check();
})(typeof window==='object'?window:globalThis);
