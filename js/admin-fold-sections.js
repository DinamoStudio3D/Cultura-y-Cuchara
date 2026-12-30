/* Pliega los formularios largos del panel. Solo cambia lo que se ve: los campos, sus ID y el guardado siguen igual. */
(function(root){
 'use strict';
 const CLOSED='admin-fold-closed';
 const SECTIONS=[
  ['homepageContentForm','Contenido de la portada','Fotos, textos y bloques del inicio'],
  ['settingsPopupSection','Anuncios programados','El aviso que aparece al entrar a la web'],
  ['videoGalleryAdmin','Galería de videos','Los videos de «Loja en video»'],
  ['settingsIdentitySection','Portada e identidad','Logotipo, título principal y fotos del carrusel'],
  ['settingsTrendingSection','Tendencias','Los tres lugares destacados de la semana'],
  ['settingsStyleSection','Estilo visual','Diseño de la portada y de las tarjetas'],
  ['settingsVideoSection','Video destacado','Título, enlace y miniatura'],
  ['settingsMusicSection','Música de bienvenida','Canción, volumen y encendido'],
  ['settingsSupportSection','Apoyos y patrocinadores','Lo que aparece al final de la página'],
  ['subscriptionsAccessSection','Solicitudes y WhatsApp','Abrir o cerrar inscripciones y número de contacto'],
  ['subscriptionsTextSection','Textos de la página de planes','Títulos, descripción y promoción'],
  ['subscriptionsFaqSection','Preguntas frecuentes','Cuatro preguntas con su respuesta'],
  ['adminJourneySection','Preparar un negocio paso a paso','Ficha, cuenta del dueño, beneficios y plan'],
  ['festivalForm','Festival de Artes Vivas','Encendido, fechas, textos y actividades'],
  ['festivalEventsSection','Actividades del festival','Horarios, lugares y ubicación'],
  ['tourismCampaignForm','Día Mundial del Turismo','La celebración del 27 de septiembre'],
  ['qrEditorSection','Crear o editar un código','También se abre con «Nuevo», «Editar» y «Ver QR»'],
  ['qrSubscriptionsSection','Suscripciones de menús','Planes, beneficios y vencimientos'],
  ['qrStatsSection','Estadísticas de menús','Cuántas veces se abrió cada menú'],
  ['eventsHelpSection','Cómo funciona la cartelera','Dónde sale cada evento y cuándo se retira'],
  ['generalEventForm','Crear o editar un evento','También se abre con «Nuevo evento» y «Editar evento»'],
  ['entrepreneurForm','Crear o editar un emprendimiento','También se abre con «Nuevo emprendimiento» y «Editar ficha»'],
  ['timeForm','Crear o editar un punto histórico','También se abre con «Nuevo punto» y «Editar lugar»'],
  ['storiesSettingsForm','Título de la sección','Título y presentación en español e inglés'],
  ['storyForm','Crear o editar una historia','También se abre con «Nueva historia» y «Editar»'],
  ['merchantCreateSection','Crear cuenta para un dueño','Correo, contraseña y su negocio'],
  ['adminPassportCampaign','Campaña del pasaporte','Encendido, nombre, fechas y mensaje'],
  ['passportPrizesSection','Premios','Lo que gana el turista y el lojano'],
  ['adminPassportDelivery','Entrega en negocios','Quién entrega cada premio'],
  ['chabaquitoMessagesSection','Lo que dice Chabaquito','Un mensaje para cada parte de la web'],
  ['missionsTextSection','Misiones','Encendido, textos y premio'],
  ['missionsCertificateSection','Certificado de Explorador','Título, reconocimiento y firma'],
  ['missionsCampaignSection','Campaña de recompensa','Patrocinador, premio, fechas y cantidad'],
  ['missionsResultsSection','Resultados de la recompensa','Códigos generados y entregados'],
  ['missionsAccessSection','Accesos de negocios','Quién puede validar y entregar'],
  ['missionsWinnersSection','Ganadores y códigos','Buscar un código y ver su estado'],
  ['dashboardNumbers','Números de la web','Cuántos lugares, eventos y códigos hay'],
  ['financeOverview','Pagos y planes','Lo cobrado, lo pendiente y lo que vence pronto'],
  ['dashboardHealthSection','Salud de paradas','Fichas completas y datos que faltan'],
  ['dashboardBackupSection','Copia de seguridad','Descargar todo el contenido en un archivo'],
  ['brandsPartnersSection','Aliados sin parada','Agregar instituciones o marcas con su logo'],
  ['brandsLookSection','Textos y movimiento','Título, tamaño de los logos y velocidad'],
  ['brandsOrderSection','Paradas y orden','Elegir qué negocios salen y en qué orden'],
  ['postcardsSettingsForm','Textos y marcos de Visita Loja','Marca inferior, frase inicial y colores'],
  ['postcardFrameForm','Agregar un marco','Subir un marco nuevo en PNG'],
  ['adminCantonForm','Textos y foto del cantón','Presentación, guía, inglés, rutas y enlaces'],
  ['subscriptionPlansSection','Tus planes y precios','Cuánto cuesta cada plan y qué incluye'],
  ['chabaquitoV2MissionForm','Crear o editar una misión','También se abre con «Editar» en cada misión']
 ];
 const toggles=new Map(),notices=new Map();
 function set(id,open){
  const section=document.getElementById(id),toggle=toggles.get(id);if(!section||!toggle)return false;
  section.classList.toggle(CLOSED,!open);toggle.setAttribute('aria-expanded',String(open));
  if(open){notices.get(id)?.remove();notices.delete(id);if(section.querySelector('.leaflet-container'))root.dispatchEvent(new Event('resize'));}
  return true;
 }
 // Si el aviso queda dentro de una sección cerrada, se copia afuera para que siempre se vea.
 function notice(element,text,success){
  const section=element?.closest?.('.'+CLOSED);if(!section||!text)return;
  let note=notices.get(section.id);if(!note){note=document.createElement('p');note.setAttribute('role','status');notices.set(section.id,note);toggles.get(section.id)?.before(note);}
  note.className='admin-fold-notice'+(success?' is-ok':'');note.textContent=text;note.scrollIntoView?.({block:'nearest'});
 }
 function build(id,title,hint){
  const section=document.getElementById(id);if(!section||toggles.has(id))return;
  const toggle=document.createElement('button'),text=document.createElement('span'),name=document.createElement('strong'),note=document.createElement('small');
  toggle.type='button';toggle.className='admin-fold-toggle';toggle.setAttribute('aria-controls',id);
  name.textContent=title;note.textContent=hint;text.append(name,note);toggle.append(text);
  toggle.addEventListener('click',()=>set(id,toggle.getAttribute('aria-expanded')!=='true'));
  section.before(toggle);toggles.set(id,toggle);set(id,false);
 }
 // Planes: la tarjeta conserva su lugar en la lista porque otros módulos la buscan por posición.
 const openPlans=new Set();
 function price(card){
  const value=field=>Number(card.querySelector('[data-plan-field="'+field+'"]')?.value)||0,monthly=value('monthly'),annual=value('annual');
  return monthly||annual?'$'+monthly+' al mes · $'+annual+' al año':'Sin costo';
 }
 function setPlan(card,open){
  const index=[...card.parentElement.children].indexOf(card);open?openPlans.add(index):openPlans.delete(index);
  card.classList.toggle('admin-plan-closed',!open);
  const button=card.querySelector('[data-plan-toggle]');if(button){button.setAttribute('aria-expanded',String(open));button.textContent=open?'Cerrar':'Editar';}
 }
 function refreshPrice(card){const node=card.querySelector('[data-plan-price]'),text=price(card);if(node&&node.textContent!==text)node.textContent=text;}
 function plans(){
  const editor=document.getElementById('subscriptionPlansEditor');if(!editor)return;
  [...editor.children].forEach((card,index)=>{
   const head=card.firstElementChild;if(!head||card.querySelector('[data-plan-toggle]'))return;
   const cost=document.createElement('span'),button=document.createElement('button');
   cost.dataset.planPrice='';cost.className='admin-plan-price';
   button.type='button';button.dataset.planToggle='';button.className='admin-plan-toggle';
   const name=head.querySelector('strong')?.textContent||'plan '+(index+1);button.setAttribute('aria-label','Editar '+name);
   button.addEventListener('click',()=>setPlan(card,card.classList.contains('admin-plan-closed')));
   head.append(cost,button);refreshPrice(card);setPlan(card,openPlans.has(index));
  });
 }
 // Si un campo cerrado tiene un error o recibe el foco, su sección se abre para poder verlo.
 function reveal(target){
  if(!target?.closest)return;
  for(let box=target.closest('details:not([open])');box;box=box.parentElement?.closest('details:not([open])'))box.open=true;
  const card=target.closest('.admin-plan-closed');if(card&&!card.firstElementChild.contains(target))setPlan(card,true);
  for(let section=target.closest('.'+CLOSED);section;section=target.closest('.'+CLOSED))if(!set(section.id,true))break;
 }
 function mount(){
  SECTIONS.forEach(section=>build(...section));
  const editor=document.getElementById('subscriptionPlansEditor');
  if(editor){plans();new MutationObserver(plans).observe(editor,{childList:true});editor.addEventListener('input',event=>{const card=[...editor.children].find(item=>item.contains(event.target));if(card)refreshPrice(card);});}
  document.addEventListener('click',event=>{const link=event.target.closest?.('a[href^="#"]'),target=link&&link.hash.length>1&&document.getElementById(link.hash.slice(1));if(target)reveal(target);});
  document.addEventListener('invalid',event=>reveal(event.target),true);
 }
 root.VisitaLojaAdminFold={open:id=>set(id,true),close:id=>set(id,false),reveal,notice};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount):mount();
})(window);
