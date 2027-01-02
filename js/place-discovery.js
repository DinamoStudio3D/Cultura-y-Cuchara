/* Shared matching rules for the public directory. Unknown hours never imply open. */
(function(root){
 'use strict';
 const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const aliases={cafeteria:['cafe','cafeteria','coffee'],cafeterias:['cafe','cafeteria','coffee'],coffee:['cafe','cafeteria','coffee'],restaurante:['restaurante','hueca','urbana','asadero','cevicheria'],restaurantes:['restaurante','hueca','urbana','asadero','cevicheria'],hotel:['hotel','hostal','hospedaje','alojamiento'],hoteles:['hotel','hostal','hospedaje','alojamiento'],hospedaje:['hotel','hostal','hospedaje','alojamiento'],comida:['comida','hueca','urbana','restaurante','gastronomia'],food:['comida','hueca','urbana','restaurante','gastronomia']};
 const ignored=new Set(['de','en','un','una','para','con','que','quiero','busco','lugar','abierto','abierta','abiertos','ahora','open','now','cerca','near','mi','me','ubicacion','location','pasaporte','passport','sello','stamp']);
 Object.assign(aliases,{cafes:aliases.cafeteria,alojamiento:aliases.hotel,alojamientos:aliases.hotel,hostales:aliases.hotel,hospedajes:aliases.hotel,comer:aliases.comida,panaderias:['panaderia','pan'],helados:['heladeria','helado'],heladerias:['heladeria','helado'],bares:['bar','bares']});
 ['el','la','los','las','del','al','y','a','abiertas'].forEach(word=>ignored.add(word));
 ['things','do','of','find','some','best'].forEach(word=>ignored.add(word));
 ['donde','lugares','sitio','sitios','cosas','hacer','ver','ir','the','where','places','place','to','in'].forEach(word=>ignored.add(word));
 const visit=['turismo','turistico'],sleep=aliases.hotel,sweet=['postre','dulce','pastel','pasteleria','torta','helado'],burger=['hamburguesa','burger'],local=['lojana','lojano'];
 Object.assign(aliases,{cafe:aliases.cafeteria,restaurant:aliases.restaurante,dormir:sleep,hostal:sleep,sleep,turismo:visit,turistico:visit,turistica:visit,atractivo:visit,visitar:visit,visit,postre:sweet,dulce:sweet,torta:sweet,pastel:sweet,dessert:sweet,hamburguesa:burger,burger,lojana:local,lojano:local,bar:['bar'],bus:['bus','buses'],park:['park','parque'],repe:['repe']});
 // Los «molinos» del Villonaco son aerogeneradores; un recuerdo para llevar es una artesanía.
 const wind=['aerogenerador','molino'];
 Object.assign(aliases,{eolico:wind,eolica:wind,molino:wind,viento:[...wind,'viento'],windmill:wind,wind:wind,souvenir:['artesania']});
 // Lo que cada categoría ofrece, dicho como lo escribe la gente.
 const kinds={hotel:'hotel hospedaje',hostal:'hostal hospedaje',cafe:'cafeteria comida',panaderia:'panaderia postre dulce comida',heladeria:'heladeria helado comida',urbana:'comida',hueca:'comida',restaurante:'comida',asadero:'comida',cevicheria:'comida',turismo:'turismo turistico'};
 const cantons=['loja','calvas','catamayo','celica','chaguarpamba','espindola','gonzanama','macara','olmedo','paltas','pindal','puyango','quilanga','saraguro','sozoranga','zapotillo'];
 // «Where to stay»: se busca hospedaje, no la palabra «stay» dentro de una descripción.
 const asked={eat:'comida',stay:'hotel'};
 const terms=query=>normalize(query).split(' ').map(term=>asked[term]||term).filter(term=>term.length>1&&!ignored.has(term));
 const cantonPatterns=cantons.map(id=>[id,new RegExp('\\ben '+id+'\\b')]);
 const queryCanton=query=>{const value=normalize(query);return cantonPatterns.find(([,pattern])=>pattern.test(value))?.[0]||'';};
 const openQuery=query=>/\b(abiert[oa]s?|ahora|open|now)\b/.test(normalize(query));
 const published=p=>p&&p.active!==false&&(!p.publicationStatus||p.publicationStatus==='published')&&!['hidden','draft','archived','inactive','deleted'].includes(p.status);
 const categoriesOf=p=>(Array.isArray(p.category)?p.category:[p.category]).map(normalize);
 const text=p=>normalize([p.title,p.titleEn,p.tag,p.tagEn,p.desc,p.descEn,p.description,p.addressEn,p.dish,p.dishEn,p.category,p.address,p.services,p.keywords,canton(p),categoriesOf(p).map(c=>kinds[c]||'')].flat().join(' '));
 const singulars=word=>[word,...(word.length>4&&word.endsWith('s')?[word.slice(0,-1)]:[]),...(word.length>5&&word.endsWith('es')?[word.slice(0,-2)]:[])];
 // Las palabras conocidas se buscan enteras («bar» no es «barrio»); las demás, desde el inicio de palabra mientras se escribe.
 function has(haystack,term){
  const forms=singulars(term),known=forms.find(word=>aliases[word]),padded=' '+haystack+' ';
  if(known)return [known,...aliases[known]].some(word=>[word,word+'s',word+'es'].some(form=>padded.includes(' '+form+' ')));
  return forms.some(word=>padded.includes(' '+word));
 }
 const canton=p=>normalize(p.cantonId||'loja');
 const DAYS={dom:0,domingo:0,domingos:0,sun:0,sunday:0,lun:1,lunes:1,mon:1,monday:1,mar:2,martes:2,tue:2,tuesday:2,mie:3,miercoles:3,wed:3,wednesday:3,jue:4,jueves:4,thu:4,thursday:4,vie:5,viernes:5,fri:5,friday:5,sab:6,sabado:6,sabados:6,sat:6,saturday:6};
 const DAY='(?:'+Object.keys(DAYS).sort((a,b)=>b.length-a.length).join('|')+')\\b\\.?',TIME='\\d{1,2}(?:[:h.]\\d{2})?\\s*(?:am|pm)?(?:\\s*h(?:rs?)?\\b)?';
 const SEGMENT=new RegExp('^(?:(todos los dias|every day|daily|'+DAY+'(?:\\s*(?:-|a|al|to|y|and|,)\\s*'+DAY+')*)\\s*:?\\s*)?(?:de\\s+)?('+TIME+')\\s*(?:-|a|to)\\s*('+TIME+')\\s*[,;/|.]?\\s*');
 function clock(value){const m=/^(\d{1,2})(?:[:h.](\d{2}))?\s*(am|pm)?/.exec(value);let hour=Number(m[1]);const minute=Number(m[2]||0);if(minute>59||hour>24||m[3]&&(hour<1||hour>12))return null;if(m[3])hour=hour%12+(m[3]==='pm'?12:0);return hour+minute/60;}
 function dayList(value){
  if(!value||/^(todos|every|daily)/.test(value))return [0,1,2,3,4,5,6];
  const tokens=value.match(/[a-z]+|-|,/g).filter(token=>token in DAYS||['-','a','al','to','y','and',','].includes(token)),days=new Set([DAYS[tokens[0]]]);
  for(let i=1;i<tokens.length;i+=2){const from=DAYS[tokens[i-1]],to=DAYS[tokens[i+1]];if(['-','a','al','to'].includes(tokens[i]))for(let d=from;d!==to;d=(d+1)%7)days.add(d);days.add(to);}
  return [...days];
 }
 // Horario escrito por el negocio. Devuelve null si no se entiende completo: nunca se adivina.
 function writtenHours(p){
  let rest=String(p?.hours||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[–—]/g,'-').replace(/([ap])\.\s?m\.?/g,'$1m').trim();if(!rest)return null;
  const result=[];
  while(rest){const m=SEGMENT.exec(rest);if(!m)return null;let start=clock(m[2]);const end=clock(m[3]);if(start===null||end===null||start===end)return null;if(!/[ap]m/.test(m[2])&&/[ap]m/.test(m[3]))return null;result.push({days:!m[1]&&result.length?result[result.length-1].days:dayList(m[1]),start,end});rest=rest.slice(m[0].length).replace(/^(?:y|and)\s+/,'');}
  return result;
 }
 // Devuelve true/false según la hora de Ecuador (UTC-5), o null si no hay horario escrito legible.
 function openByWrittenHours(p,now=new Date()){
  const list=writtenHours(p);if(!list)return null;
  const local=new Date(+now-18000000),day=local.getUTCDay(),hour=local.getUTCHours()+local.getUTCMinutes()/60;
  return list.some(({days,start,end})=>end>start?days.includes(day)&&hour>=start&&hour<end:days.includes(day)&&hour>=start||days.includes((day+6)%7)&&hour<end);
 }
 // Próxima apertura de hoy en horas decimales, o null si hoy ya no abre.
 function nextOpening(p,now=new Date()){
  const list=writtenHours(p);if(!list)return null;const local=new Date(+now-18000000),hour=local.getUTCHours()+local.getUTCMinutes()/60;
  const starts=list.filter(x=>x.days.includes(local.getUTCDay())&&x.start>hour).map(x=>x.start);return starts.length?Math.min(...starts):null;
 }
 function knownHours(p){if(writtenHours(p))return true;if(/\b24\s*(?:\/\s*7|horas?|hours?|h)\b/i.test([p.hours,p.hoursEn].join(' ')))return true;if(Number(p.openHour)===8&&Number(p.closeHour)===20&&p.hoursConfirmed!==true)return false;if(Number(p.openHour)>=24||Number(p.openHour)===Number(p.closeHour))return false;return ['openHour','closeHour'].every(k=>p[k]!==undefined&&p[k]!==null&&String(p[k]).trim()!==''&&Number.isFinite(Number(p[k]))&&Number(p[k])>=0&&Number(p[k])<=24);}
 function matches(p,{query='',category='all',cantonId='',openOnly=false,savedOnly=false,savedIds=[]}={},isOpen=()=>false){
  if(!published(p))return false;
  if(savedOnly&&(!Array.isArray(savedIds)||!savedIds.map(String).includes(String(p.id))))return false;
  const categories=(Array.isArray(p.category)?p.category:[p.category]).map(normalize);
  if(category!=='all'&&!categories.includes(category)&&!(category==='food'&&categories.some(c=>['hueca','cafe','urbana','heladeria','panaderia','bar','restaurante'].includes(c))))return false;
  if(cantonId&&canton(p)!==cantonId)return false;
  const requestedCanton=queryCanton(query);if(requestedCanton&&canton(p)!==requestedCanton)return false;
  const q=normalize(query);if((openOnly||/\b(abiert[oa]s?|ahora|open|now)\b/.test(q))&&(!knownHours(p)||!isOpen(p)))return false;
  const haystack=text(p);
  return terms(q).every(term=>has(haystack,term));
 }
 // Con «Abierto ahora»: cuántos lugares quedan fuera solo porque aún no tienen horario publicado.
 function withoutHours(places,options={}){
  if(!options.openOnly&&!openQuery(options.query))return 0;
  const query=normalize(options.query).replace(/\b(abiert[oa]s?|ahora|open|now)\b/g,' ');
  return places.filter(p=>!knownHours(p)&&matches(p,{...options,query,openOnly:false})).length;
 }
 function score(p,query){
  const title=normalize(p.title),alternate=normalize(p.titleEn),q=normalize(query),words=terms(query);
  if(!words.length)return 0;
  return (title===q||alternate===q?1000:0)+(title.startsWith(q)||alternate.startsWith(q)?200:0)+words.reduce((sum,word)=>sum+(title.includes(word)||alternate.includes(word)?30:0)+(has(categoriesOf(p).map(c=>c+' '+(kinds[c]||'')).join(' '),word)?40:0),0);
 }
 function oneEdit(a,b){
  if(a===b)return false;if(a.length<4||Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++edits>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++;}
  return edits+(i<a.length||j<b.length?1:0)===1;
 }
 function suggestions(places,options={},isOpen=()=>false){
  const words=terms(options.query),requested=queryCanton(options.query),candidates=[];if(!words.length)return [];
  for(const place of places){
   if(!matches(place,{...options,query:'',cantonId:options.cantonId||requested,openOnly:options.openOnly||openQuery(options.query)},isOpen))continue;
   const categoryWords=(Array.isArray(place.category)?place.category:[place.category]).map(normalize),vocabulary=normalize([place.title,place.titleEn,categoryWords,canton(place),Object.keys(aliases).filter(key=>aliases[key].some(value=>categoryWords.includes(value)))].flat().join(' ')).split(' ');
   let corrected=false;const haystack=text(place);
   const possible=words.every(word=>{if(has(haystack,word))return true;if(vocabulary.some(value=>oneEdit(word,value))){corrected=true;return true;}return false;});
   if(possible&&corrected){const title=String(place.title||place.titleEn||'');candidates.push({id:place.id,title,query:title+(requested?' en '+requested:'')+(openQuery(options.query)?' abierto':''),score:score(place,options.query)});}
  }
  return candidates.filter(item=>item.title).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'es')).slice(0,3);
 }
 // Varias palabras y ningún lugar que las cumpla todas («hotel barato»): cuáles sí tienen lugares.
 function parts(places,options={},isOpen=()=>false){
  const words=[...new Set(terms(options.query))];if(words.length<2)return [];
  const canton=options.cantonId||queryCanton(options.query),openOnly=options.openOnly||openQuery(options.query);
  return words.filter(word=>!cantons.includes(word)).map(word=>({word,count:places.filter(place=>matches(place,{...options,query:word,cantonId:canton,openOnly},isOpen)).length})).filter(item=>item.count).slice(0,3);
 }
 const api={parts,normalize,canton,knownHours,writtenHours,openByWrittenHours,nextOpening,matches,withoutHours,score,suggestions};if(typeof module==='object'&&module.exports)module.exports=api;root.VisitaLojaDiscovery=api;
})(typeof window==='object'?window:globalThis);
