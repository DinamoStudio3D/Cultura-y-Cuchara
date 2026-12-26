(function(root){
 'use strict';
 // Cuenta principal, reconocida por su identificador. Los permisos reales los deciden las reglas de Firestore.
 const OWNER_UID='w8XIIfEJyMcvh959jc38puUQRjP2';
 const isOwner=user=>!!user&&user.uid===OWNER_UID;
 async function resolve(user,{adminUsers}){
  if(!user)return false;
  if(isOwner(user))return true;
  try{
   const token=await user.getIdTokenResult(true),claims=token.claims||{};
   if(claims.admin===true||claims.role==='admin')return true;
   const profile=await adminUsers.doc(user.uid).get(),data=profile.exists?profile.data():null;
   return !!data&&data.active===true&&data.role==='admin';
  }catch(_){return false;}
 }
 const api={resolve,isOwner,OWNER_UID};if(typeof module==='object'&&module.exports)module.exports=api;root.VisitaLojaAdminAccess=api;
})(typeof window==='object'?window:globalThis);
