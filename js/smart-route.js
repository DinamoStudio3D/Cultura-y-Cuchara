/* Ruta Inteligente: reparte el tiempo elegido entre paradas cercanas y, con un día completo en vehículo, termina en los alrededores de Loja contando la vuelta. */
(function(root){
 'use strict';
 const STOPS={60:{short:2,balanced:3,complete:3},240:{short:3,balanced:5,complete:6},480:{short:4,balanced:7,complete:9}};
 // Por calle o carretera se recorre más que en línea recta.
 const ROAD=1.3,NEAR=8,FAR=45;
 const near=minutes=>minutes<=60?60:minutes<=240?240:480;
 function km(a,b){
  const rad=x=>Number(x)*Math.PI/180,h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2;
  return 12742*Math.asin(Math.sqrt(h));
 }
 function travel(straight,drive){const road=straight*ROAD;return Math.max(2,Math.round(road/(drive?(straight>6?45:24):4.5)*60));}
 // Una caminata anunciada como «3 a 4 horas» ocupa ese tiempo; un sendero, al menos hora y media.
 function stay(place,usual){
  const hours=String(place.dish||'').match(/(\d+)(?:\s*(?:a|-|–)\s*\d+)?\s*horas?\b/i);
  return hours&&Number(hours[1])<12?Math.max(usual,Number(hours[1])*60):place.iconClass==='fa-person-hiking'?Math.max(usual,90):usual;
 }
 function plan(places,options,origin,visited=[]){
  const {minutes,transport,intensity,goal,category}=options,slot=near(minutes),drive=transport==='drive';
  const limit=Math.min((STOPS[slot][intensity]||STOPS[slot].balanced),category==='hotel'?3:9,places.length),usual=slot===60?15:slot===240?30:45;
  // Día completo en vehículo: la segunda mitad del paseo sale de la ciudad.
  const outing=drive&&slot===480&&['all','turismo'].includes(category)&&['explore','photos'].includes(goal),cityStops=outing?Math.ceil(limit/2):limit;
  const pool=places.filter(place=>km(origin,place)<=FAR),stops=[];let left=false;
  let cursor=origin,distance=0,total=0,back=0;
  while(pool.length&&stops.length<limit){
   const last=stops[stops.length-1],away=outing&&stops.length>=cityStops;
   const cost=place=>{
    const out=km(origin,place)>NEAR;
    return km(cursor,place)+(goal==='passport'&&visited.includes(place.id)?1000:0)+(last&&category==='all'&&(place.category==='turismo')===(last.category==='turismo')?0.6:0)+(outing&&out!==away?500:0);
   };
   pool.sort((a,b)=>cost(a)-cost(b));
   const next=pool.shift(),visit=stay(next,usual),straight=km(cursor,next),time=travel(straight,drive),home=km(origin,next);
   // Una vez fuera de la ciudad, el paseo sigue por los alrededores.
   if(left&&home<=NEAR)continue;
   const returning=home>NEAR?travel(home,drive):0;
   if(total+time+visit+returning>minutes||(!drive&&straight>3))continue;
   total+=time+visit;distance+=straight*ROAD;back=returning;
   stops.push({...next,routeDistance:straight*ROAD,travelMinutes:time,visitMinutes:visit});cursor=next;left=left||home>NEAR;
  }
  return{stops,distance:distance+(back?km(origin,cursor)*ROAD:0),minutes:total+back,back};
 }
 function mapsURL(origin,stops,transport){
  const point=p=>Number(p.lat)+','+Number(p.lng),last=stops[stops.length-1],middle=stops.slice(0,-1).slice(0,9);
  return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(point(origin))+'&destination='+encodeURIComponent(point(last))+(middle.length?'&waypoints='+encodeURIComponent(middle.map(point).join('|')):'')+'&travelmode='+(transport==='drive'?'driving':'walking');
 }
 const api={plan,mapsURL,km,stay};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.VisitaLojaSmartRoute=api;
})(typeof window==='object'?window:globalThis);
