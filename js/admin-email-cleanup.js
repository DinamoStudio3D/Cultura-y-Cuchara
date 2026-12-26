/* Quita los correos anotados como autoría en documentos que cualquiera puede leer. */
(function(root){
 'use strict';
 const COLLECTIONS=['locales','qrCodes','settings','siteContent','loja_tiempo','loyaltyPrograms','birthdayOffers','missionRewardCampaigns','chabaquitoMissions','storeProducts','verifiedReviews'];
 const KEYS=new Set(['updatedBy','merchantUpdatedBy','createdBy','recordedBy','moderatedBy','approvedBy','by']);
 const isEmail=value=>typeof value==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
 const plain=value=>!!value&&typeof value==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(value));
 // Devuelve el mismo objeto si no hay nada que quitar; fechas y puntos de Firestore no se tocan.
 function clean(value){
  if(Array.isArray(value)){const next=value.map(clean);return next.some((item,index)=>item!==value[index])?next:value;}
  if(!plain(value))return value;
  let changed=false;const next={};
  for(const [key,item] of Object.entries(value)){next[key]=KEYS.has(key)&&isEmail(item)?'admin':clean(item);if(next[key]!==item)changed=true;}
  return changed?next:value;
 }
 function patch(data){const next=clean(data),out={};if(next!==data)for(const key of Object.keys(data))if(next[key]!==data[key])out[key]=next[key];return out;}
 const api={COLLECTIONS,patch};
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.VisitaLojaEmailCleanup=api;
 if(typeof document==='undefined')return;
 const button=document.getElementById('emailCleanupBtn'),note=document.getElementById('emailCleanupNote');if(!button)return;
 button.addEventListener('click',async()=>{
  const user=auth.currentUser;if(!user||button.disabled)return;
  if(!confirm('¿Quitar tu correo de los datos públicos? Tu cuenta, tus negocios y tus fotos no cambian.'))return;
  button.disabled=true;note.textContent='Revisando…';let done=0,failed=0;
  try{
   if(!await root.VisitaLojaAdminAccess.resolve(user,{legacyEmail:LEGACY_ADMIN_EMAIL,adminUsers:db.collection('adminUsers')}))throw Error('access');
   for(const name of COLLECTIONS){
    let docs;try{docs=(await db.collection(name).get()).docs;}catch(_){failed++;continue;}
    for(const item of docs){if(!Object.keys(patch(item.data())).length)continue;
     try{
      if(auth.currentUser?.uid!==user.uid)throw Error('access');
      const changed=await db.runTransaction(async tx=>{const current=await tx.get(item.ref);if(!current.exists)return false;const change=patch(current.data()),keys=Object.keys(change);if(!keys.length)return false;tx.update(item.ref,change);return true;});
      if(changed)done++;
     }catch(_){failed++;}
     note.textContent=`Limpiando… ${done}`;
    }
   }
   note.textContent=failed?`Se limpiaron ${done} registros y ${failed} no se pudieron revisar. Vuelve a intentarlo.`:done?`Listo. Se quitó tu correo de ${done} registros.`:'Todo limpio. No quedan correos en los datos públicos.';
  }catch(_){note.textContent='No se pudo comprobar tu acceso. Vuelve a entrar al panel e inténtalo otra vez.';}
  finally{button.disabled=false;}
 });
})(typeof window==='object'?window:globalThis);
