/* Existing event controls plus photographs of historical places. No remote deletion. */
(function (root) {
  'use strict';
  const controls = new Map(), jobs = new Map();
  const $ = id => document.getElementById(id);
  function cancel(group) {
    for (const [id, job] of jobs) {
      if (!group || controls.get(id).group === group) {job.contextChanged = true; job.controller.abort();}
    }
  }
  function refresh(group) {
    for (const control of controls.values()) if (control.group === group) {control.preview();control.notice.textContent=control.hint;if(!jobs.has(control.id))control.file.value='';}
  }
  function mount({id, fieldId, formId, group, endpoint, existingFile, existingButton, existingStatus, anchorId, targetId, compression, texts = {}}) {
    const field = $(fieldId);
    if (!field) return;
    const box = document.createElement('div');
    box.className = 'space-y-2 mt-2';
    const file = existingFile ? $(existingFile) : document.createElement('input');
    const upload = existingButton ? $(existingButton) : document.createElement('button');
    const notice = existingStatus ? $(existingStatus) : document.createElement('p');
    const stop = document.createElement('button'), image = document.createElement('img');
    const hint = texts.hint ? texts.hint : id === 'eventBanner' ? 'Banner horizontal JPG, PNG o WebP · máximo 5 MB. Guarda el evento para publicarlo en la cartelera.' : group === 'events' ? 'JPG, PNG o WebP · máximo 5 MB. Guarda el evento para publicar el afiche.' : id === 'qrBusinessLogoUpload' ? 'Logo JPG, PNG o WebP · máximo 20 MB. Activa el beneficio correspondiente y guarda el QR.' : group === 'qr' ? 'Menú JPG, PNG o WebP · máximo 20 MB. Guarda el QR para publicar el menú.' : 'JPG, PNG o WebP · máximo 20 MB. Guardar punto publica la fotografía.';
    if (!existingFile) {
      file.type = 'file'; file.id = id+'File'; file.accept = 'image/jpeg,image/png,image/webp'; file.className = 'field';
      file.setAttribute('aria-label', texts.pick ? texts.pick : id === 'eventBanner' ? 'Seleccionar banner horizontal del evento' : id === 'qrBusinessLogoUpload' ? 'Seleccionar logo del negocio' : id === 'qrMenuImageUpload' ? 'Seleccionar imagen del menú' : 'Elegir '+(id === 'timePast' ? 'fotografía antigua' : 'fotografía actual'));
      upload.type = 'button'; upload.id = id+'Upload'; upload.textContent = texts.upload ? texts.upload : id === 'eventBanner' ? 'Subir banner de portada' : id === 'qrBusinessLogoUpload' ? 'Subir logo del negocio' : id === 'qrMenuImageUpload' ? 'Subir imagen del menú' : 'Subir fotografía';
      upload.className = 'rounded-lg bg-sky-400 text-black font-black px-4 py-2 disabled:opacity-50';
      notice.id = id+'Status'; notice.textContent = hint;
      box.append(file, upload);
    }
    stop.type = 'button'; stop.id = id+'Cancel'; stop.textContent = 'Cancelar subida';
    stop.className = 'hidden rounded-lg border border-gray-600 text-gray-200 px-4 py-2';
    notice.setAttribute('role', 'status'); notice.className = 'text-sm text-gray-300';
    image.id = id+'Preview'; image.className = 'hidden w-full rounded-xl border border-gray-700';
    image.style.cssText = 'max-height:180px;object-fit:contain;background:#0d1420'; image.alt = id === 'qrBusinessLogoUpload' ? 'Vista previa del logo del negocio' : id === 'qrMenuImageUpload' ? 'Vista previa del menú digital' : 'Vista previa de la fotografía';
    box.append(stop);
    if (!existingStatus) box.append(notice);
    box.append(image); ($(anchorId) || field).after(box);
    const preview = () => {
      const value = field.value.trim();
      const safe = root.VisitaLojaHomepage?.safeUrl(value) ?? /^(https:\/\/|\/?[A-Za-z0-9_-])[A-Za-z0-9_./?=&%:~-]*$/.test(value);
      if (value && safe) { image.src = value; image.classList.remove('hidden'); }
      else { image.removeAttribute('src'); image.classList.add('hidden'); }
    };
    image.onerror = () => { image.classList.add('hidden'); notice.textContent = 'Esta imagen no abre. Súbela otra vez.'; };
    field.addEventListener('input', preview); field.addEventListener('change', preview);
    stop.addEventListener('click', () => jobs.get(id)?.controller.abort());
    const start = async () => {
      if (jobs.has(id)) return;
      const selected = file.files?.[0];
      try { root.VisitaLojaImageCompressor.validateImageFile(selected, {maxInputBytes:group === 'events' ? 5*1024*1024 : 20*1024*1024}); }
      catch (error) { notice.textContent = error.message; return; }
      let user;
      try { user = auth.currentUser; } catch {}
      if (!user) { notice.textContent = 'Inicia sesión como administrador.'; return; }
      const job = {controller: new AbortController(), target: $(targetId ? targetId : group === 'time' ? 'timeEditIdSecure' : group === 'qr' ? 'qrEditId' : 'generalEventEditId')?.value};
      jobs.set(id, job);
      root.VisitaLojaMediaGuard.begin(formId, id);
      const previousDisabled = field.disabled;
      field.disabled = file.disabled = upload.disabled = true;
      stop.classList.remove('hidden');
      let timedOut = false;
      const timer = setTimeout(() => { timedOut = true; job.controller.abort(); }, 150000);
      try {
        notice.textContent = id === 'qrBusinessLogoUpload' ? 'Optimizando logo del negocio…' : group === 'qr' ? 'Optimizando imagen del menú…' : 'Optimizando fotografía…';
        const optimized = await root.VisitaLojaImageCompressor.compressImageClientSide(selected, {...root.VisitaLojaImageConfig.CONFIG.compression, ...compression});
        job.controller.signal.throwIfAborted();
        notice.textContent = 'Autorizando subida…';
        const token = await user.getIdToken();
        job.controller.signal.throwIfAborted();
        const response = await fetch(endpoint, {method:'POST', headers:{Authorization:'Bearer '+token, 'Content-Type':'application/json'}, body:'{}', signal:job.controller.signal});
        const authorization = await response.json().catch(() => ({}));
        if (!response.ok) throw Error(authorization.error || 'No se pudo autorizar la fotografía (HTTP '+response.status+').');
        job.controller.signal.throwIfAborted();
        notice.textContent = id === 'qrBusinessLogoUpload' ? 'Subiendo logo a Cloudinary…' : group === 'qr' ? 'Subiendo menú a Cloudinary…' : 'Subiendo fotografía a Cloudinary…';
        const result = await root.VisitaLojaCloudinaryUploader.uploadSignedImage(optimized.blob, authorization, {filename:id+'-'+Date.now()+'.webp',signal:job.controller.signal});
        job.controller.signal.throwIfAborted();
        if (job.target !== $(targetId ? targetId : group === 'time' ? 'timeEditIdSecure' : group === 'qr' ? 'qrEditId' : 'generalEventEditId')?.value) throw Object.assign(Error('Subida cancelada.'), {name:'AbortError'});
        field.value = result.url;
        field.dispatchEvent(new Event('input', {bubbles:true}));
        if (typeof setAdminUnsavedChanges === 'function') setAdminUnsavedChanges(true);
        notice.textContent = texts.done ? texts.done : id === 'qrBusinessLogoUpload' ? 'Logo subido. Activa el beneficio «Mostrar logo del negocio» y guarda los cambios para publicarlo.' : 'Fotografía subida. Revisa la vista previa y guarda '+(group === 'time' ? 'el punto' : group === 'qr' ? 'el código QR' : 'el evento')+' para publicarla.';
        file.value = '';
      } catch (error) {
        notice.textContent = job.contextChanged ? hint : timedOut ? 'La carga agotó el tiempo disponible. Puedes volver a intentarlo.' : error.name === 'AbortError' ? 'Subida cancelada. Se conserva la fotografía anterior.' : 'No se pudo subir: '+error.message;
      } finally {
        clearTimeout(timer); jobs.delete(id);
        field.disabled = previousDisabled; file.disabled = upload.disabled = false;
        stop.classList.add('hidden'); root.VisitaLojaMediaGuard.end(formId, id);
      }
    };
    if (!existingButton) upload.addEventListener('click', start);
    controls.set(id, {id, group, start, preview, notice, hint, file}); preview();
  }
  function init() {
    mount({id:'partnerLogoFile',fieldId:'partnerImage',formId:'brandsConfigForm',group:'brands',endpoint:'/api/sign-time-image?purpose=brand',anchorId:'partnerLogoUpload',targetId:'brandsConfigForm',texts:{pick:'Elegir el logo de la marca',upload:'Subir logo',hint:'Mejor en PNG con fondo transparente. Elígelo y toca «Subir logo».',done:'Logo listo. Ahora toca «Agregar marca».'}});
    const postcard='/api/sign-time-image?purpose=postcard';
    // El marco conserva su tamaño completo y su transparencia para que la postal salga nítida.
    mount({id:'postcardFrameFile',fieldId:'postcardFrameUrl',formId:'postcardFrameForm',group:'postcards',endpoint:postcard,anchorId:'postcardFrameUpload',targetId:'postcardFrameForm',compression:{maxWidth:1080,maxHeight:1920,quality:.92},texts:{pick:'Elegir la imagen del marco',upload:'Subir marco',hint:'Elige tu PNG y toca «Subir marco».',done:'Marco subido. Mira abajo cómo queda.'}});
    mount({id:'postcardSampleFile',fieldId:'postcardSampleImage',formId:'postcardsSettingsForm',group:'postcards',endpoint:postcard,anchorId:'postcardSampleUpload',targetId:'postcardsSettingsForm',texts:{pick:'Elegir la foto de ejemplo',upload:'Subir foto',hint:'Se ve antes de que el visitante suba la suya. Usa una foto tuya de Loja.',done:'Foto lista. Ahora toca «Guardar cambios».'}});
    const story="/api/sign-time-image?purpose=story";
    mount({id:'storyCoverFile',fieldId:'storyCover',formId:'storyForm',group:'stories',endpoint:story,anchorId:'storyCoverUpload',targetId:'storyEditId',texts:{pick:'Elegir la foto principal',upload:'Subir foto',hint:'Elige la foto y toca «Subir foto».',done:'Foto lista. Al terminar toca «Guardar historia».'}});
    mount({id:'storyGalleryFile',fieldId:'storyGalleryNew',formId:'storyForm',group:'stories',endpoint:story,anchorId:'storyGalleryUpload',targetId:'storyEditId',texts:{pick:'Elegir otra foto',upload:'Agregar foto',hint:'Se agregan de una en una.',done:'Foto agregada. Puedes subir otra.'}});
    mount({id:'podcastCoverFile',fieldId:'podcastCoverUrl',formId:'podcastForm',group:'podcast',endpoint:'/api/sign-homepage-image',anchorId:'podcastCoverUpload',targetId:'podcastForm',texts:{pick:'Elegir la portada del podcast',upload:'Subir portada',hint:'Opcional. Una imagen cuadrada se ve mejor.',done:'Portada lista. Ahora toca «Guardar y publicar».'}});
    mount({id:'entrepreneurPhotoFile',fieldId:'entrepreneurImage',formId:'entrepreneurForm',group:'entrepreneurs',endpoint:'/api/sign-time-image?purpose=entrepreneur',anchorId:'entrepreneurPhotoUpload',targetId:'entrepreneurEditId',texts:{pick:'Elegir la foto del emprendimiento',upload:'Subir foto',hint:'Elige la foto y toca «Subir foto».',done:'Foto lista. Ahora toca «Guardar emprendimiento».'}});
    mount({id:'timePast',fieldId:'timeImagePast',formId:'timeForm',group:'time',endpoint:'/api/sign-time-image',anchorId:'timePastPhoto',texts:{pick:'Elegir la foto de antes',upload:'Subir foto',hint:'Elige la foto antigua y toca «Subir foto».',done:'Foto lista. Al terminar toca «Guardar lugar».'}});
    mount({id:'timePresent',fieldId:'timeImagePresent',formId:'timeForm',group:'time',endpoint:'/api/sign-time-image',anchorId:'timePresentPhoto',texts:{pick:'Elegir la foto de ahora',upload:'Subir foto',hint:'Se ve mejor si la tomas desde el mismo punto.',done:'Foto lista. Al terminar toca «Guardar lugar».'}});
    mount({id:'qrMenuImageUpload',fieldId:'qrMenuImageUrl',formId:'qrForm',group:'qr',endpoint:'/api/sign-menu-image',anchorId:'qrMenuImageBox',texts:{pick:'Elegir la foto del menú',upload:'Subir foto',hint:'Elige la foto y toca «Subir foto».',done:'Foto lista. Falta tocar «Guardar», abajo.'}});
    mount({id:'qrCenterLogoFile',fieldId:'qrLogoUrl',formId:'qrForm',group:'qr',endpoint:'/api/sign-menu-image',anchorId:'qrCenterLogoUpload',targetId:'qrEditId',texts:{pick:'Elegir el logo del centro',upload:'Subir logo',hint:'Opcional. Se ve mejor un logo cuadrado.',done:'Logo listo. Guarda y prueba el código con tu celular antes de imprimirlo.'}});
    mount({id:'qrBusinessLogoUpload',fieldId:'qrMenuBusinessLogo',formId:'qrForm',group:'qr',endpoint:'/api/sign-menu-image',anchorId:'qrBusinessLogoBox',texts:{pick:'Elegir el logo del negocio',upload:'Subir logo',hint:'Se ve solo si el plan incluye el logo.',done:'Logo listo. Falta tocar «Guardar», abajo.'}});
    mount({id:'eventBanner',fieldId:'generalEventBanner',formId:'generalEventForm',group:'events',endpoint:'/api/sign-event-image'});
    mount({id:'eventPoster',fieldId:'generalEventImage',formId:'generalEventForm',group:'events',endpoint:'/api/sign-event-image',existingFile:'generalEventImageFile',existingButton:'generalEventUploadBtn',existingStatus:'generalEventUploadStatus'});
  }
  root.VisitaLojaAdminImages = {cancel, refresh, uploadEvent: () => controls.get('eventPoster')?.start(), uploadQrMenu: () => controls.get('qrMenuImageUpload')?.start()};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})(window);
