/* Copias propias y ligeras de fotos que los negocios guardaron en Imgur.
   Solo cambia lo que se muestra: los datos guardados no se modifican. */
(function(root){
 'use strict';
 const PHOTOS='2SwWqsw 8vlckpu OvqTmox bDE0QhC cyge6I0 daLHqda fC2uASj hY6PInw xm4pFZp yerXQfl FX9ULCt 5AUlBxH 0hPDERn QflCUU9 qt6cyZR'.split(' ');
 // Logos con versión oficial en el sitio. Imgur ya eliminó mmWzHK4 y CpCnMpw.
 const OFFICIAL={CUsJl0A:'/assets/brand/visitaloja-official-384.webp',mmWzHK4:'/assets/brand/visitaloja-official-384.webp',CpCnMpw:'/assets/photos/negocios/qt6cyZR.webp'};
 // Imágenes guardadas en galerías que son logos: no sirven como foto de portada.
 const LOGOS='2SwWqsw 8vlckpu bDE0QhC cyge6I0 fC2uASj qt6cyZR CUsJl0A mmWzHK4 CpCnMpw'.split(' ');
 const origin=()=>root.location?.protocol==='https:'?root.location.origin:'https://www.visitaloja.com';
 function url(value){
  if(typeof value!=='string')return value;
  const id=/^https?:\/\/i\.imgur\.com\/([A-Za-z0-9]{5,8})\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.exec(value.trim())?.[1];
  const path=OFFICIAL[id]||(PHOTOS.includes(id)?'/assets/photos/negocios/'+id+'.webp':'');
  return path?origin()+path:value;
 }
 function isLogo(value){return LOGOS.includes(/\/([A-Za-z0-9]{5,8})\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.exec(String(value||''))?.[1]);}
 // Recorre solo objetos y listas simples; conserva fechas y referencias de Firestore.
 function map(value){
  if(typeof value==='string')return url(value);
  if(Array.isArray(value))return value.map(map);
  if(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype)return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,map(item)]));
  return value;
 }
 const api={url,map,isLogo,PHOTOS,OFFICIAL};if(typeof module==='object'&&module.exports)module.exports=api;else root.VisitaLojaLocalMedia=api;
})(typeof window==='object'?window:globalThis);
