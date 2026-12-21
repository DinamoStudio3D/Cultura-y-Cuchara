(function(root){
 'use strict';
 const types=new Set(['view','directions','favorite','stamp','promo','whatsapp','product','benefit']);
 const seen=new Set();
 let browserId;
 function id(){
  if(browserId)return browserId;
  try{browserId=root.localStorage.getItem('cyc_analytics_session')}catch{}
  if(!browserId||browserId.length>100){
   browserId='visit_'+Date.now()+'_'+Math.random().toString(36).slice(2,9);
   try{root.localStorage.setItem('cyc_analytics_session',browserId)}catch{}
  }
  return browserId;
 }
 function time(value,end){
  if(!value)return null;
  if(typeof value.toMillis==='function')return value.toMillis();
  if(/^\d{4}-\d\d-\d\d$/.test(value))value+=end?'T23:59:59.999-05:00':'T00:00:00-05:00';
  return new Date(value).getTime();
 }
 function eligible(place){
  const s=place?.subscription;
  if(!place?.id||!s?.plan||s.plan==='free'||s.benefits?.stats!==true||
    ['paused','pending','expired','suspended'].includes(s.status))return false;
  const start=time(s.startAt||s.startDate,false),end=time(s.endAt||s.endDate,true),now=Date.now();
  return (start===null||start<=now)&&(end===null||now<=end);
 }
 async function record(db,place,type){
  let key;
  try{
   if(!db||!types.has(type)||!eligible(place))return;
   const sessionId=id(),placeId=place.id;
   if(type==='view'){
    const token='cyc_metric_'+sessionId+'_'+placeId+'_view';
    if(seen.has(token))return;
    try{if(root.sessionStorage.getItem(token))return}catch{}
    key=token;seen.add(key);
    try{root.sessionStorage.setItem(key,'1')}catch{}
   }
   await db.collection('businessEvents').add({placeId,type,sessionId,createdAt:root.firebase.firestore.FieldValue.serverTimestamp()});
  }catch{
   if(key){seen.delete(key);try{root.sessionStorage.removeItem(key)}catch{}}
  }
 }
 root.VisitaLojaMetrics={record};
})(window);