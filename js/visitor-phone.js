/* Celular del perfil de visitante: Ecuador por defecto y números de otros países. */
(function(root){
 'use strict';
 // [código, español, inglés]. Un código compartido por varios países aparece una sola vez.
 const COUNTRIES=[['593','Ecuador','Ecuador'],['51','Perú','Peru'],['57','Colombia','Colombia'],['1','EE. UU. / Canadá','USA / Canada'],['34','España','Spain'],['54','Argentina','Argentina'],['591','Bolivia','Bolivia'],['55','Brasil','Brazil'],['56','Chile','Chile'],['506','Costa Rica','Costa Rica'],['53','Cuba','Cuba'],['503','El Salvador','El Salvador'],['502','Guatemala','Guatemala'],['504','Honduras','Honduras'],['52','México','Mexico'],['505','Nicaragua','Nicaragua'],['507','Panamá','Panama'],['595','Paraguay','Paraguay'],['598','Uruguay','Uruguay'],['58','Venezuela','Venezuela'],['49','Alemania','Germany'],['61','Australia','Australia'],['43','Austria','Austria'],['32','Bélgica','Belgium'],['86','China','China'],['82','Corea del Sur','South Korea'],['45','Dinamarca','Denmark'],['33','Francia','France'],['91','India','India'],['353','Irlanda','Ireland'],['972','Israel','Israel'],['39','Italia','Italy'],['81','Japón','Japan'],['47','Noruega','Norway'],['64','Nueva Zelanda','New Zealand'],['31','Países Bajos','Netherlands'],['48','Polonia','Poland'],['351','Portugal','Portugal'],['44','Reino Unido','United Kingdom'],['46','Suecia','Sweden'],['41','Suiza','Switzerland']];
 const OTHER='other';
 // Devuelve {whatsapp,display} o null. Un número escrito con + (o 00) manda sobre el país elegido.
 function parse(code,raw){
  const text=String(raw??'').trim(),digits=text.replace(/\D/g,'');
  if(!digits||/[a-z]/i.test(text))return null;
  let full=/^\+/.test(text)?digits:/^00/.test(digits)?digits.slice(2):'';
  if(!full){if(code===OTHER)return null;full=code==='593'&&/^5939\d{8}$/.test(digits)?digits:code+(code==='39'?digits:digits.replace(/^0+/,''));}
  if(full.startsWith('593')){full=full.replace(/^5930/,'593');return /^5939\d{8}$/.test(full)?{whatsapp:'+'+full,display:'0'+full.slice(3)}:null;}
  return /^[1-9]\d{7,14}$/.test(full)?{whatsapp:'+'+full,display:'+'+full}:null;
 }
 // Lo guardado, separado otra vez en país y número para editarlo.
 function split(profile={}){
  const digits=String(profile.whatsapp||'').replace(/\D/g,'');
  if(!digits||digits.startsWith('593'))return{code:'593',number:profile.whatsappDisplay||(digits?'0'+digits.slice(3):'')};
  const found=COUNTRIES.map(item=>item[0]).filter(code=>digits.startsWith(code)).sort((a,b)=>b.length-a.length)[0];
  return found?{code:found,number:digits.slice(found.length)}:{code:OTHER,number:'+'+digits};
 }
 function hint(code,en){
  if(code==='593')return en?'10-digit mobile number, for example 0991234567.':'Celular de 10 dígitos, por ejemplo 0991234567.';
  if(code===OTHER)return en?'Write the full number with + and your country code.':'Escribe el número completo con + y el código de tu país.';
  return en?`Your number without the +${code} code.`:`Tu número sin el código +${code}.`;
 }
 function errorText(code,en){return code==='593'?(en?'Enter a valid Ecuadorian mobile number, for example 0991234567. If your number is from another country, choose it from the list.':'Ingresa un celular ecuatoriano válido, por ejemplo 0991234567. Si tu número es de otro país, elígelo en la lista.'):(en?'Check your number: ':'Revisa tu número: ')+hint(code,en);}
 function mount(profile,en=false){
  const select=root.document.getElementById('visitorPhoneCountry'),input=root.document.getElementById('visitorWhatsapp'),help=root.document.getElementById('visitorPhoneHint');
  const value=split(profile);
  select.replaceChildren(...COUNTRIES.map(([code,es,english])=>new Option(`${en?english:es} +${code}`,code)),new Option(en?'Another country':'Otro país',OTHER));
  const refresh=()=>{input.placeholder=select.value==='593'?'0991234567':select.value===OTHER?'+420 601 123 456':'';help.textContent=hint(select.value,en);};
  select.value=value.code;input.value=value.number;select.onchange=refresh;refresh();
 }
 const api={COUNTRIES,OTHER,parse,split,hint,errorText,mount};
 if(typeof module==='object'&&module.exports)module.exports=api;root.VisitaLojaVisitorPhone=api;
})(typeof window==='object'?window:globalThis);
