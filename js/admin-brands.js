(function(root){'use strict';
const model=root.VisitaLojaBrandsModel,form=document.getElementById('brandsConfigForm');if(!form||!model)return;
const el=id=>document.getElementById(id),fields={active:'brandsActive',includeMesa:'brandsIncludeMesa',title:'brandsTitle',titleEn:'brandsTitleEn',subtitle:'brandsSubtitle',subtitleEn:'brandsSubtitleEn',mode:'brandsMode',size:'brandsSize',duration:'brandsDuration',direction:'brandsDirection',motion:'brandsMotion',pauseOnHover:'brandsPause',showNames:'brandsShowNames',clickable:'brandsClickable'};
let places=[],draft=model.normalize(),saved=model.normalize(),revision=0,dirty=false,ready=false,placesReady=false,ref=null,unsubscribe=null,saving=false,justSaved=false;
const status=text=>{el('brandsStatus').textContent=text;};
function mark(value){if(value){justSaved=false;status('Tienes cambios sin guardar.');}dirty=value;el('brandsReload').hidden=!value;if(typeof setAdminUnsavedChanges==='function')setAdminUnsavedChanges(value);}
function read(){for(const[k,id]of Object.entries(fields)){const f=el(id);draft[k]=f.type==='checkbox'?f.checked:f.value;}draft=model.normalize(draft);}
let editing=-1;
const partnerFields=['partnerName','partnerImage','partnerHref'];
function resetPartner(){
 root.VisitaLojaAdminImages?.cancel('brands');editing=-1;partnerFields.forEach(id=>el(id).value='');el('partnerAdd').textContent='Agregar marca';el('partnerCancel').hidden=true;el('partnerNotice').textContent='';root.VisitaLojaAdminImages?.refresh('brands');
}
function partnerRows(){
 const list=el('partnerList');list.replaceChildren();
 draft.partners.forEach((p,index)=>{
  const row=document.createElement('div'),name=document.createElement('strong');
  row.className='brands-admin-row';const logo=document.createElement('img');logo.src=p.image;logo.alt='';logo.addEventListener('error',()=>logo.replaceWith('Logo roto'),{once:true});row.append(logo);name.style.flex='1';name.textContent=p.name;name.style.overflowWrap='anywhere';
  row.append(name,button('Editar','Editar '+p.name,()=>{
   editing=index;[p.name,p.image,p.href].forEach((v,i)=>el(partnerFields[i]).value=v);
   root.VisitaLojaAdminImages?.refresh('brands');el('partnerAdd').textContent='Listo';el('partnerCancel').hidden=false;el('partnerName').focus();
  }),button('Quitar','Quitar '+p.name,()=>{
   draft.partners.splice(index,1);resetPartner();partnerRows();mark(true);preview();
  }));list.append(row);
 });
}
el('partnerCancel').onclick=resetPartner;
function applyPartner(){
 const [name,image,href]=partnerFields.map(id=>el(id).value.trim());
 const partner=model.normalize({partners:[{name,image,href}]}).partners[0],notice=el('partnerNotice');
 if(!partner||(href&&!partner.href)){notice.textContent=!name?'Falta el nombre de la marca.':!image?'Falta el logo. Elígelo y toca «Subir logo».':'El enlace debe empezar con https://';return false;}
 if(draft.partners.some((p,i)=>i!==editing&&(p.image===partner.image||p.name.toLowerCase()===name.toLowerCase()))){notice.textContent='Esta marca o logo ya está en la lista.';return false;}
 draft.partners[editing<0?draft.partners.length:editing]=partner;resetPartner();partnerRows();mark(true);preview();notice.textContent='Listo. Falta tocar «Guardar cambios», abajo.';return true;
}
el('partnerAdd').onclick=applyPartner;
function fill(){resetPartner();partnerRows();for(const[k,id]of Object.entries(fields)){const f=el(id);if(f.type==='checkbox')f.checked=draft[k];else f.value=draft[k];}rows();preview();}
function preview(){root.VisitaLojaRegisteredBrands.render(places,{host:el('registeredBrands'),config:draft,open:id=>{if(typeof editAdminPlace==='function'){if(showAdminModule('places')!==false)editAdminPlace(id);}}});el('brandsPreviewEmpty').hidden=!el('registeredBrands').hidden;}
function ordered(){const rank=new Map(draft.orderIds.map((id,i)=>[id,i]));return places.filter(p=>model.eligible(p)).map((p,i)=>({p,i})).sort((a,b)=>(rank.get(String(a.p.id))??100000+a.i)-(rank.get(String(b.p.id))??100000+b.i)).map(x=>x.p);}
function selected(id){return draft.mode==='all'?!draft.excludedIds.includes(id):draft.selectedIds.includes(id);}
function choose(id,on){if(draft.mode==='all')draft.excludedIds=on?draft.excludedIds.filter(x=>x!==id):[...new Set([...draft.excludedIds,id])];else draft.selectedIds=on?[...new Set([...draft.selectedIds,id])]:draft.selectedIds.filter(x=>x!==id);}
function button(text,label,action){const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.addEventListener('click',action);return b;}
function rows(){const list=el('brandsPlaceList');list.replaceChildren();const items=ordered(),q=el('brandsSearch').value.toLocaleLowerCase('es').trim();const showing=items.filter(p=>String(p.title).toLocaleLowerCase('es').includes(q));
 showing.forEach(p=>{const id=String(p.id),row=document.createElement('div');row.className='brands-admin-row';const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=selected(id);check.addEventListener('change',()=>{choose(id,check.checked);mark(true);preview();counts();});const image=root.VisitaLojaPodcastMedia.safeMediaUrl(p.customLogoUrl||'');if(image){const img=document.createElement('img');img.src=image;img.alt='';img.addEventListener('error',()=>img.remove(),{once:true});label.append(img);}label.prepend(check);label.append(document.createTextNode(p.title));row.append(label);
 const index=items.indexOf(p),move=delta=>{const ids=items.map(x=>String(x.id));[ids[index],ids[index+delta]]=[ids[index+delta],ids[index]];draft.orderIds=ids;mark(true);rows();preview();};
 const up=button('↑','Subir '+p.title,()=>move(-1)),down=button('↓','Bajar '+p.title,()=>move(1));up.disabled=index===0;down.disabled=index===items.length-1;
 up.className=down.className='is-arrow';row.append(up,down,button('Cambiar logo','Editar ficha de '+p.title,()=>{if(showAdminModule('places')!==false)editAdminPlace(id);}));list.append(row);});
 if(!showing.length){const text=document.createElement('p');text.textContent=!placesReady?'Cargando negocios…':items.length?'Ningún negocio coincide con la búsqueda.':'Todavía no hay negocios con plan pagado.';list.append(text);}counts();
}
function counts(){el('brandsCount').textContent=model.select(places,draft).length+' de '+places.filter(p=>model.eligible(p)).length+' se muestran';el('brandsSearch').hidden=ordered().length<8&&!el('brandsSearch').value;el('brandsSelectAll').hidden=el('brandsSelectNone').hidden=ordered().length<3;}
function available(){el('brandsSave').disabled=!ready||!placesReady||saving;}
function setPlaces(value){places=Array.isArray(value)?value:[];placesReady=true;rows();preview();available();}
function discard(){draft=model.normalize(saved);mark(false);fill();}
function stop(){unsubscribe?.();unsubscribe=null;ref=null;ready=false;placesReady=false;places=[];revision=0;mark(false);available();}
function start(database){stop();justSaved=false;ref=database.collection('siteContent').doc('registeredBrands');status('Cargando…');unsubscribe=ref.onSnapshot(s=>{const data=s.exists?s.data():{};saved=model.normalize(data);ready=true;if(!dirty){revision=Number(data.revision)||0;}if(!dirty){draft=model.normalize(saved);fill();status(justSaved?'✓ Guardado. Ya se ve en la web.':'Todo guardado. Puedes hacer cambios y verlos aquí antes de guardar.');}else if(!saving)status('Otra persona cambió las marcas. Toca «Descartar cambios» para ver lo último antes de guardar.');available();},()=>{ready=false;available();status('No se pudo cargar. Toca «Volver a cargar».');el('brandsReload').hidden=false;el('brandsReload').textContent='Volver a cargar';});}
for(const id of Object.values(fields))el(id).addEventListener('input',()=>{read();mark(true);rows();preview();});
el('brandsSearch').addEventListener('input',rows);
el('brandsSelectAll').addEventListener('click',()=>{ordered().forEach(p=>choose(String(p.id),true));mark(true);rows();preview();});
el('brandsSelectNone').addEventListener('click',()=>{ordered().forEach(p=>choose(String(p.id),false));mark(true);rows();preview();});
el('brandsDefaults').addEventListener('click',()=>{draft=model.normalize({partners:draft.partners});mark(true);fill();status('Volvieron las opciones originales. Toca «Guardar cambios» para aplicarlas.');});
el('brandsReload').addEventListener('click',async()=>{if(dirty&&!confirm('¿Descartar los cambios sin guardar?'))return;if(!ref)return;try{const s=await ref.get({source:'server'}),data=s.exists?s.data():{};saved=model.normalize(data);revision=Number(data.revision)||0;ready=true;el('brandsReload').textContent='Descartar cambios';discard();available();status('Aquí está lo que tienes guardado.');}catch{status('No se pudo recargar. Conservamos tus cambios.');}});
form.addEventListener('submit',async event=>{event.preventDefault();if(!ready||!placesReady||saving||!ref)return;if(partnerFields.some(id=>el(id).value.trim())&&!applyPartner()){status('Revisa la marca que estás agregando.');root.VisitaLojaAdminFold?.reveal(el('partnerName'));el('partnerName').focus();return;}read();if(!draft.title){status('Falta el título.');root.VisitaLojaAdminFold?.reveal(el('brandsTitle'));el('brandsTitle').focus();return;}const expected=revision,data=model.normalize(draft),database=ref.firestore;
 saving=true;available();status('Guardando…');
 try{await database.runTransaction(async tx=>{const current=await tx.get(ref);if((Number(current.data()?.revision)||0)!==expected)throw new Error('conflict');tx.set(ref,{...data,revision:expected+1,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:auth.currentUser.uid});});saved=data;revision=expected+1;mark(false);justSaved=true;status('✓ Guardado. Ya se ve en la web.');if(typeof recordAdminAudit==='function')recordAdminAudit('brands.configure','registeredBrands','Configuración del carrusel de paradas').catch(()=>{});}
 catch(error){status(error.message==='conflict'?'Otra persona cambió las marcas mientras editabas. Toca «Descartar cambios» para ver lo último.':error.code==='permission-denied'?'Tu cuenta no tiene permiso para cambiar las marcas.':'No se pudo guardar. Tus cambios siguen aquí; inténtalo otra vez.');}
 finally{saving=false;available();}
});
root.VisitaLojaBrandsAdmin={start,stop,setPlaces,discard};
})(typeof window==='object'?window:globalThis);