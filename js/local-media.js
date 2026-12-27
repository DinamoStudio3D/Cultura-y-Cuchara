/* Copias propias y ligeras de fotos que los negocios guardaron en Imgur.
   Solo cambia lo que se muestra: los datos guardados no se modifican. */
(function(root){
 'use strict';
 const PHOTOS='2SwWqsw 8vlckpu OvqTmox bDE0QhC cyge6I0 daLHqda fC2uASj hY6PInw xm4pFZp yerXQfl FX9ULCt 5AUlBxH 0hPDERn QflCUU9 qt6cyZR'.split(' ');
 // Logos con versión oficial en el sitio. Imgur ya eliminó mmWzHK4 y CpCnMpw.
 const OFFICIAL={CUsJl0A:'/assets/brand/visitaloja-official-384.webp',mmWzHK4:'/assets/brand/visitaloja-official-384.webp',CpCnMpw:'/assets/photos/negocios/qt6cyZR.webp'};
 // Imágenes guardadas en galerías que son logos: no sirven como foto de portada.
 const LOGOS='2SwWqsw 8vlckpu bDE0QhC cyge6I0 fC2uASj qt6cyZR CUsJl0A mmWzHK4 CpCnMpw igfb3hmerbcjqsu9m5yc wh0ubdvyqzjkneapa7zq'.split(' ');
 // Logos con fondo completo: llenan la portada sin verse cortados.
 const FULL_LOGOS=['2SwWqsw'];
 // En el servidor de una copia de prueba de Vercel, las fotos nuevas solo existen en esa copia.
 const preview=()=>{const env=root.process?.env;return env?.VERCEL_ENV==='preview'&&env.VERCEL_BRANCH_URL?'https://'+env.VERCEL_BRANCH_URL:'';};
 const origin=()=>root.location?.protocol==='https:'?root.location.origin:preview()||'https://www.visitaloja.com';
 function url(value){
  if(typeof value!=='string')return value;
  const id=/^https?:\/\/i\.imgur\.com\/([A-Za-z0-9]{5,8})\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.exec(value.trim())?.[1];
  const path=OFFICIAL[id]||(PHOTOS.includes(id)?'/assets/photos/negocios/'+id+'.webp':'');
  return path?origin()+path:value;
 }
 const fileId=value=>/\/([A-Za-z0-9]{5,8}|[a-z0-9]{20})\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.exec(String(value||''))?.[1];
 function isLogo(value){return LOGOS.includes(fileId(value));}
 // Portada de una ficha: una foto del lugar; si no hay, su logo.
 // Si la primera imagen de la galería es un logo de fondo completo, el negocio lo eligió como portada.
 function hero({cover='',gallery=[],logo='',isLogo:check=isLogo}={}){
  const full=item=>FULL_LOGOS.includes(fileId(item));
  const src=[cover,...gallery].find((item,index)=>item&&(!check(item)||(index===1&&full(item))))||cover||logo||gallery[0]||'';
  return{src,contain:!!src&&check(src)&&!full(src)};
 }
 // Recorre solo objetos y listas simples; conserva fechas y referencias de Firestore.
 function map(value){
  if(typeof value==='string')return url(value);
  if(Array.isArray(value))return value.map(map);
  if(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype)return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,map(item)]));
  return value;
 }
 // Fotos para fichas que aún no tienen ninguna; una foto guardada en el panel siempre manda.
 const wiki=(names,by)=>({names:names.map(name=>'lugar-'+name),by});
 const FREE={
  'loc_turismo-catedral':wiki(['catedral-torre','catedral-fachada'],['Martín Vasco (CC BY-SA 4.0)','Eccgp turistica (CC BY 3.0)']),
  // Foto entregada por Visita Loja; el sello del autor se conserva en la imagen.
  'loc_turismo-santo-domingo':{names:['santo-domingo-torres'],author:'Juanjo Visuals'},
  'loc_turismo-podocarpus':wiki(['podocarpus'],['Arabsalam (CC BY-SA 4.0)']),
  'loc_turismo-vilcabamba':wiki(['vilcabamba'],['Burkhard Mücke (CC BY-SA 4.0)']),
  'loc_turismo-mandango':wiki(['mandango-sendero','mandango-cerro'],['Arabsalam (CC BY-SA 4.0)']),
  // Portadas de cantón subidas por Visita Loja, usadas con su autorización.
  'loc_turismo-saraguro':{names:['saraguro-sendero-roca']},
  'loc_turismo-catacocha':{names:['mirador-shiriculapo']},
  'loc_turismo-puyango':{names:['bosque-puyango']},
  'loc_turismo-guayacanes':{names:['guayacanes-mangahurco']}
 };
 // Puntos publicados con un error comprobado. Solo cambia si la ficha conserva exactamente el punto equivocado.
 const POINTS={'loc_turismo-puyango':{from:[-3.905,-80.00861],to:[-3.88268,-80.08204]}};
 function withPoint(place){
  const fix=Object.hasOwn(POINTS,place?.id)?POINTS[place.id]:null;
  if(!fix||Number(place.lat)!==fix.from[0]||Number(place.lng)!==fix.from[1])return place;
  return{...place,lat:fix.to[0],lng:fix.to[1],...(place.gps?{gps:String(place.gps).replace(fix.from.join(','),fix.to.join(','))}:{})};
 }
 // El nombre de un negocio es su marca: en inglés se muestra igual. Los lugares turísticos sí se traducen.
 function withName(place){
  const category=String(place?.category||'').trim();
  if(!category||!place.title||!place.titleEn||place.titleEn===place.title||/^(turismo|atractivo|naturaleza|cultura|destino|lugar|sitio)/i.test(category))return place;
  return{...place,titleEn:place.title};
 }
 function withPhotos(source){
  const place=withName(withPoint(source));
  const free=Object.hasOwn(FREE,place?.id)?FREE[place.id]:null;
  if(!free||place.heroImage||place.image||(Array.isArray(place.gallery)&&place.gallery.some(item=>item?.img)))return place;
  const credit=(text,label,and)=>free.author&&text&&!text.includes(free.author)?text+'\n\n'+label+': '+free.author+'.':!text||!free.by||text.includes(free.by[0])?text:text+'\n\n'+label+': '+free.by.join(and)+', Wikimedia Commons.';
  return{...place,gallery:free.names.map((name,index)=>({img:origin()+'/assets/photos/'+name+'.webp',title:place.title+' - '+(index+1)})),desc:credit(place.desc,'Fotografía',' y '),descEn:credit(place.descEn,'Photography',' and ')};
 }
 const api={url,map,withPhotos,FREE,isLogo,hero,PHOTOS,OFFICIAL};if(typeof module==='object'&&module.exports)module.exports=api;else root.VisitaLojaLocalMedia=api;
})(typeof window==='object'?window:globalThis);
