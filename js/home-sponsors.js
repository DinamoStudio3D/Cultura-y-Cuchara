(()=>{
 const seen=new Set();
 function note(id,kind){
  if(!id||!['www.visitaloja.com','visitaloja.com'].includes(location.hostname)||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
  try{
   const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Guayaquil'}).format(new Date());
   const key='vlAdDay';
   let visitor=sessionStorage.getItem(key)||'';
   if(!visitor.startsWith(day+':')){
    visitor=day+':'+crypto.randomUUID().replaceAll('-','');
    sessionStorage.setItem(key,visitor);
   }
   if(kind==='view'){
    const k=day+id;
    if(seen.has(k))return;
    seen.add(k);
   }
   fetch('/api/chabaquito-ranking?action=publicidad',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'event',kind,id,visitor:visitor.slice(11)})}).catch(()=>{});
  }catch{}
 }
 window.homeSponsorRotation=(slot,card,link,ads,show)=>{
  const controller=new AbortController();
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const en=document.documentElement.lang==='en';
  let index=0,visible=false,hover=false,touch=false,paused=reduce.matches,viewTimer,rotation;
  const current=()=>ads[index].id;
  if(ads.length>1){
   try{
    const key='vlSponsorFirst',last=localStorage.getItem(key);
    const prior=ads.findIndex(a=>a.id===last);
    index=prior<0?Math.floor(Math.random()*ads.length):(prior+1)%ads.length;
    localStorage.setItem(key,current());
   }catch{index=Math.floor(Math.random()*ads.length)}
   const toggle=document.createElement('button');
   toggle.type='button';toggle.style.cssText='font-size:14px;padding:0 12px';
   function label(){toggle.textContent=paused?(en?'Play':'Reanudar'):(en?'Pause':'Pausar')}
   label();slot.lastElementChild.append(toggle);
   listen(toggle,'click',()=>{paused=!paused;label();if(!paused)toggle.blur();schedule()});
  }
  function schedule(){
   clearTimeout(rotation);
   if(ads.length>1&&visible&&!document.hidden&&!hover&&!touch&&!paused&&!slot.querySelector(':focus-visible'))
    rotation=setTimeout(()=>select(index+1),8000);
  }
  function observe(){
   clearTimeout(viewTimer);
   if(visible&&!document.hidden)viewTimer=setTimeout(()=>note(current(),'view'),1000);
   schedule();
  }
  function select(n){
   index=(n+ads.length)%ads.length;show(index);observe();
  }
  listen(link,'click',()=>note(current(),'click'));
  listen(slot,'pointerenter',e=>{hover=e.pointerType==='mouse';schedule()});
  listen(slot,'pointerleave',()=>{hover=false;schedule()});
  listen(slot,'pointerdown',()=>{touch=true;schedule()});
  for(const name of ['pointerup','pointercancel'])listen(window,name,()=>{if(touch){touch=false;schedule()}});
  listen(slot,'focusin',schedule);listen(slot,'focusout',()=>queueMicrotask(schedule));
  listen(document,'visibilitychange',observe);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=0.5;observe()},{threshold:[0,0.5]});
  observer.observe(card);select(index);
  return {select,stop(){visible=false;observer.disconnect();controller.abort();clearTimeout(rotation);clearTimeout(viewTimer)}};
 };
})();
