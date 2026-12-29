/* Presentation metadata only: reuse existing navigation and form handlers. */
(function(root){
 'use strict';
 const areas={
  dashboard:['Lo que más usas','Consulta el resumen y elige los pendientes que necesitas atender.','RESUMEN','inicio resumen'],
  control:['Lo que más usas','Revisa las paradas que necesitan atención antes de publicar o actualizar su información.','REVISIÓN','pendientes revisión errores avisos fallas'],
  analytics:['Ajustes de la web','Consulta los resultados generales y utiliza los filtros para preparar tus reportes.','CONSULTA','estadísticas reportes resultados visitas números'],
  places:['Lo que más usas','Edita fichas, ubicación, fotos y publicación de cada parada. Los accesos de propietarios se gestionan en Cuentas de dueños.','FICHAS Y PUBLICACIÓN','fotos imágenes mapa ubicación negocio ficha lugar parada turístico dirección teléfono whatsapp horario precio menú carta logo'],
  merchants:['Dueños y planes','Crea accesos para propietarios y asigna sus paradas. La ficha pública se edita en Lugares y negocios.','ACCESOS DE PROPIETARIOS','contraseña correo dueño propietario acceso cuenta dueños clave'],
  applications:['Lo que más usas','Revisa las solicitudes de nuevos negocios antes de incorporarlos a la plataforma.','SOLICITUDES','solicitudes registro inscripción negocio nuevo'],
  subscriptions:['Dueños y planes','Administra planes, pagos y vencimientos de los establecimientos.','PLANES','pagos facturación vencimientos suscripciones precio cobro renta'],
  cantons:['Contenido de la web','Organiza las guías, portadas, rutas y paradas de cada cantón.','CONTENIDO Y PUBLICACIÓN','cantones provincia rutas guía portada mapa'],
  entrepreneurs:['Dueños y planes','Gestiona las fichas y la presentación de los emprendimientos.','DIRECTORIO','emprendimientos directorio'],
  users:['Clientes y premios','Consulta los usuarios registrados y sus datos disponibles. Las cuentas de propietarios tienen su propio apartado.','CLIENTES','clientes turistas usuarios perfil personas registrados'],
  fidelity:['Clientes y premios','Supervisa los programas por negocio. Los estudios de puntos y avisos siguen en preparación; los borradores no activan el servicio.','SERVICIOS EN PREPARACIÓN','puntos promociones cumpleaños notificaciones avisos tarjetas sellos premios'],
  qr:['Dueños y planes','Gestiona los códigos y enlaces de acceso a cada parada.','CÓDIGOS QR','qr códigos visitas escanear menú digital carta'],
  chabaquito:['Contenido de la web','Configura la presentación y las opciones del personaje en la web.','PERSONAJE','mascota personaje chabaquito'],
  chabaquitoMissions:['Contenido de la web','Crea y revisa misiones, requisitos y recompensas antes de publicarlas.','MISIONES','misiones retos recompensas'],
  passport:['Clientes y premios','Gestiona el pasaporte turístico y sus premios; la fidelidad de cada negocio se administra por separado.','PASAPORTE','pasaporte sellos premios turismo'],
  photos:['Lo que más usas','Gestiona fotografías, autores y créditos de la web.','FOTOGRAFÍAS','fotos fotografías imágenes créditos autores'],
  brands:['Publicidad y marcas','Selecciona las marcas visibles en el carrusel de aliados.','MARCAS ALIADAS','marcas aliados carrusel patrocinadores logo banco nettplus'],
  notifications:['Clientes y premios','Prepara y revisa los avisos antes de enviarlos a los usuarios.','NOTIFICACIONES','notificaciones avisos mensajes usuarios push'],
  events:['Lo que más usas','Gestiona eventos, fechas, ubicaciones y afiches de la agenda.','AGENDA','eventos agenda afiche horarios fiesta feria concierto'],
  festival:['Publicidad y marcas','Organiza las campañas y los contenidos del festival.','CAMPAÑAS','festival campañas publicidad anuncio anuncios banner artes vivas día del turismo'],
  stories:['Contenido de la web','Edita relatos, imágenes y publicación de las historias de Loja.','HISTORIAS','historia relatos'],
  podcast:['Contenido de la web','Administra los audios y su presentación en la web.','AUDIO','podcast audio música canciones voz audioguía'],
  time:['Contenido de la web','Gestiona fotografías, relatos y audios históricos.','ARCHIVO TURÍSTICO','tiempo fotografías antiguas historia'],
  postcards:['Contenido de la web','Configura marcos y opciones para crear postales con la marca VisitaLoja.','POSTALES','postal marcos logo'],
  settings:['Ajustes de la web','Ajusta marca, presentación y opciones generales de la web. Revisa cada cambio antes de guardarlo.','CONFIGURACIÓN','apariencia marca logo colores portada colores redes teléfono whatsapp correo contacto'],
  admins:['Ajustes de la web','Gestiona quién puede administrar la plataforma. Estos accesos son distintos de las cuentas de negocios.','ACCESOS ADMINISTRATIVOS','administradores permisos seguridad acceso contraseña'],
  links:['Ajustes de la web','Consulta y configura los enlaces del sistema para compartirlos.','ENLACES','enlaces compartir redes dirección url'],
  maintenance:['Ajustes de la web','Controla el estado de la web y las opciones de mantenimiento.','ESTADO DE LA WEB','mantenimiento estado web'],
  audit:['Ajustes de la web','Consulta el registro disponible de acciones administrativas.','SUPERVISIÓN','auditoría historial acciones cambios quién']
 };
 function update(module){
  const info=areas[module];if(!info)return false;
  for(const [id,value] of [['adminModuleArea',info[0]],['adminModuleDescription',info[1]],['adminModuleState',info[2]]]){const node=document.getElementById(id);if(node)node.textContent=value;}
  return true;
 }
 for(const [module,info] of Object.entries(areas)){const button=document.getElementById(module+'NavBtn');if(button)button.dataset.searchTerms=info[3];}
 root.VisitaLojaAdminWorkspace={update};
 update(typeof currentAdminModule==='string'?currentAdminModule:'dashboard');
})(window);

