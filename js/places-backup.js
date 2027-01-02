/* Respaldo para cuando la base de datos no responde: los atractivos turísticos ya publicados, que son lugares públicos.
   Nunca incluye negocios: uno retirado no debe reaparecer por usar una copia. Al retirar un atractivo, quítalo también de aquí. */
(function(root){
 'use strict';
 const PUBLISHED='puerta jipiro san-sebastian catedral zoologico tebaida santo-domingo museo-musica podocarpus villonaco vilcabamba mandango saraguro catacocha ahuaca puyango guayacanes catamayo macara celica gonzanama quilanga sozoranga pindal olmedo chaguarpamba'.split(' ');
 // Jipiro se creó a mano en el panel y conserva su propio identificador: lo usan favoritos, sellos y rutas.
 const IDS={jipiro:'loc_parque-recreacional-jipiro_1798270217162'};
 const build=prepared=>prepared.places.filter(place=>PUBLISHED.includes(place.id)).map(place=>({...prepared.record(place),id:IDS[place.id]||prepared.recordId(place)}));
 if(typeof module==='object'&&module.exports){module.exports={PUBLISHED,build,all:()=>build(require('./admin-prepared-places.js'))};return;}
 let pending=null;
 // Los textos pesan unos 45 KB: solo se piden cuando hacen falta.
 function load(){
  return pending||=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='/js/admin-prepared-places.js';
   script.onload=()=>root.VisitaLojaPreparedPlaces?resolve(build(root.VisitaLojaPreparedPlaces)):reject(new Error('backup'));
   script.onerror=()=>{pending=null;script.remove();reject(new Error('backup'));};document.head.append(script);
  });
 }
 root.VisitaLojaPlacesBackup={load,build,PUBLISHED};
})(typeof window==='object'?window:globalThis);
