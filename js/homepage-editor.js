(function () {
  "use strict";
  const model = window.VisitaLojaHomepage;
  if (!model || !document.getElementById("homepageContentForm")) return;
  const editors = [];
  function createEditor(form, selectedBlocks, prefix) {
    const statusId = prefix + "-status",
      publishId = prefix + "-publish",
      discardId = prefix + "-discard";
    const container = form.querySelector("[data-home-editor-blocks]");
    let dirty = false,
      uploadPending = false,
      uploadJob = null,
      latestSettings = window.visitaLojaLoadedSettings || {};
    function field(id, label, value, area = false) {
      const wrap = document.createElement("label");
      wrap.className = "block";
      const caption = document.createElement("span");
      caption.className = "block text-sm font-semibold mb-2";
      caption.textContent = label;
      const input = document.createElement(area ? "textarea" : "input");
      input.id = id;
      input.className = "field";
      input.maxLength = /Url$/.test(id) ? 2000 : 700;
      input.value = value;
      wrap.append(caption, input);
      return wrap;
    }
    function build() {
      const photoBlocks = selectedBlocks.filter((block) => block.image);
      if (photoBlocks.length) {
        const navigator = document.createElement("section");
        navigator.className = "rounded-2xl border border-sky-500/40 bg-sky-950/30 p-4 space-y-3";
        const heading = document.createElement("h4");
        heading.className = "font-black text-lg text-sky-100";
        heading.textContent = "📸 Fotografías de esta sección";
        const help = document.createElement("p");
        help.className = "text-sm text-sky-100";
        help.textContent = "Selecciona una fotografía para ir directamente a su editor. Después de cambiarla, pulsa Publicar contenido de portada.";
        const list = document.createElement("div");
        list.className = "grid grid-cols-2 md:grid-cols-3 gap-3";
        for (const block of photoBlocks) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "rounded-xl border border-sky-400/40 bg-black/30 p-2 text-left hover:border-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300";
          const thumbnail = document.createElement("img");
          thumbnail.alt = "Fotografía de " + block.name;
          thumbnail.loading = "lazy";
          thumbnail.className = "w-full h-24 object-cover rounded-lg bg-gray-800";
          thumbnail.src = block.imageUrl || model.placeholder;
          const name = document.createElement("span");
          name.className = "block mt-2 text-sm font-semibold text-white";
          name.textContent = block.name;
          button.append(thumbnail, name);
          button.addEventListener("click", () => {
            const editor = container.querySelector('[data-photo-editor="' + block.id + '"]');
            if (!editor) return;
            editor.open = true;
            editor.scrollIntoView({ behavior: "smooth", block: "start" });
            editor.querySelector('[id$="-imageUrl"]')?.focus({ preventScroll: true });
          });
          list.append(button);
          const updateThumbnail = () => {
            const value = document.getElementById("home-" + block.id + "-imageUrl")?.value.trim();
            thumbnail.src = value && model.safeUrl(value) ? value : (block.imageUrl || model.placeholder);
          };
          container.addEventListener("input", (event) => {
            if (event.target.id === "home-" + block.id + "-imageUrl") updateThumbnail();
          });
          window.addEventListener("visitaloja:homepage-photo-updated", updateThumbnail);
        }
        navigator.append(heading, help, list);
        container.append(navigator);
      }
      for (const b of selectedBlocks) {
        const section = document.createElement("details");
        section.className =
          "bg-black/25 border border-gray-700 rounded-2xl p-4 sm:p-5";
        section.open = selectedBlocks.length === 1 || b.id === "mobileWelcome";
        if (b.image) section.dataset.photoEditor = b.id;
        const summary = document.createElement("summary");
        summary.className = "font-black text-lg cursor-pointer";
        summary.textContent = b.name;
        section.append(summary);
        if (b.id === "footerContact") {
          const email = form.querySelector("#home-contactEmail");
          if (email) section.append(email.closest("label"));
          const help = document.createElement("p");
          help.className = "text-sm text-gray-300 mt-3";
          help.textContent = "Usa enlaces HTTPS completos. Deja vacío un enlace para ocultar esa red. Publicar actualiza contacto y redes; no envía mensajes.";
          section.append(help);
        }
        const moduleAnchors = {
          places: "categorias",
          events: "agenda",
          postcards: "postales",
          time: "loja-tiempo",
          podcast: "podcast",
          settings: "especias",
          passport: "pasaporte",
          chabaquitoMissions: "misiones",
        };
        const portadaAnchors = {
          mobileWelcome: "inicio",
          explore: "categorias",
          entrepreneurs: "emprendedores",
          cooking: "especias",
        };
        const anchor =
          b.previewAnchor ||
          (b.id.startsWith("festival")
            ? "fiavl"
            : moduleAnchors[b.adminModule] || portadaAnchors[b.id] || "inicio");
        const publicLink = document.createElement("a");
        publicLink.href = "index.html#" + anchor;
        publicLink.target = "_blank";
        publicLink.rel = "noopener";
        publicLink.className =
          "inline-flex items-center gap-2 text-sm font-bold text-sky-200 underline underline-offset-4 my-3";
        publicLink.style.minHeight = "44px";
        publicLink.textContent = "Ver esta sección en la web ↗";
        publicLink.setAttribute(
          "aria-label",
          "Ver " + b.name + " en la web (nueva pestaña)",
        );
        section.append(publicLink);
        const visible = field(
          "home-" + b.id + "-enabled",
          "Mostrar este bloque",
          "",
        );
        visible.querySelector("input").type = "checkbox";
        visible.querySelector("input").className = "w-5 h-5 accent-emerald-500";
        if (!b.noVisibility) section.append(visible);
        const grid = document.createElement("div");
        grid.className = "grid md:grid-cols-2 gap-4 mt-4";
        for (const [key, label] of b.fields) {
          grid.append(
            field(
              "home-" + b.id + "-" + key,
              label + " · Español",
              "",
              key === "description",
            ),
            field(
              "home-" + b.id + "-" + key + "En",
              label + " · Inglés",
              "",
              key === "description",
            ),
          );
        }
        for (const [key, label] of b.links || [])
          grid.append(field("home-" + b.id + "-" + key, label, ""));
        if (b.image) {
          grid.append(
            field(
              "home-" + b.id + "-imageUrl",
              "Dirección de la fotografía",
              "",
            ),
            field(
              "home-" + b.id + "-imageAlt",
              "Descripción accesible de la fotografía",
              "",
            ),
            field(
              "home-" + b.id + "-imageCredit",
              "Crédito de la nueva fotografía (autor y licencia)",
              "",
            ),
          );
          const upload = field(
            "home-" + b.id + "-file",
            "Subir una fotografía desde tu dispositivo",
            "",
          );
          const file = upload.querySelector("input");
          file.type = "file";
          file.accept = "image/jpeg,image/png,image/webp";
          file.removeAttribute("maxlength");
          grid.append(upload);
          const uploadFeedback = document.createElement("p");
          uploadFeedback.id = "home-" + b.id + "-upload-feedback";
          uploadFeedback.className = "text-sm text-sky-200 md:col-span-2";
          uploadFeedback.setAttribute("role", "status");
          uploadFeedback.setAttribute("aria-live", "polite");
          uploadFeedback.textContent = "Selecciona una imagen JPG, PNG o WebP. Espera la confirmación de subida antes de publicar.";
          grid.append(uploadFeedback);
          const imageField = document.getElementById("home-" + b.id + "-imageUrl");
          const locationHint = document.createElement("p");
          locationHint.className = "text-sm text-sky-200 md:col-span-2";
          locationHint.textContent = "Fotografía de: " + b.name + ". La vista previa aparece debajo. Tras subirla, pulsa Publicar para verla en la web.";
          grid.append(locationHint);
          const remove = document.createElement("button");
          remove.type = "button";
          remove.className =
            "border border-gray-600 rounded-xl px-4 py-3 text-sm";
          remove.textContent = "Quitar fotografía";
          remove.addEventListener("click", () => {
            uploadJob?.controller.abort();
            const imageField = document.getElementById("home-" + b.id + "-imageUrl");
            imageField.value = "";
            imageField.dispatchEvent(new Event("input", { bubbles: true }));
            changed();
          });
          grid.append(remove);
          const cancelUpload = document.createElement("button");
          cancelUpload.type = "button";
          cancelUpload.id = "home-" + b.id + "-cancel";
          cancelUpload.className = "hidden border border-gray-600 rounded-xl px-4 py-3 text-sm";
          cancelUpload.textContent = "Cancelar subida";
          cancelUpload.addEventListener("click", () => uploadJob?.controller.abort());
          grid.append(cancelUpload);
          file.addEventListener("change", () => uploadPhoto(b, file));
        }
        section.append(grid);
        const preview = document.createElement("div");
        preview.className = "home-editor-preview";
        preview.dataset.preview = b.id;
        section.append(preview);
        container.append(section);
      }
    }
    function read() {
      const data = {
        version: 1,

        blocks: {},
      };
      const email = form.querySelector("#home-contactEmail");
      if (email) data.contactEmail = email.value.trim();
      for (const b of selectedBlocks) {
        const saved = {
          enabled: b.noVisibility
            ? true
            : document.getElementById("home-" + b.id + "-enabled").checked,
        };
        for (const [key] of b.fields) {
          saved[key] = document
            .getElementById("home-" + b.id + "-" + key)
            .value.trim();
          saved[key + "En"] = document
            .getElementById("home-" + b.id + "-" + key + "En")
            .value.trim();
        }
        for (const [key, , , defaultUrl] of b.links || []) {
          const value = document
            .getElementById("home-" + b.id + "-" + key)
            .value.trim();
          // Required buttons keep their section destination when left blank.
          saved[key] = value || (b.optionalHttpsLinks ? "" : defaultUrl);
        }
        if (b.image)
          for (const key of ["imageUrl", "imageAlt", "imageCredit"])
            saved[key] = document
              .getElementById("home-" + b.id + "-" + key)
              .value.trim();
        data.blocks[b.id] = saved;
      }
      return data;
    }
    function previews() {
      const data = read();
      for (const b of selectedBlocks) {
        const saved = data.blocks[b.id],
          preview = container.querySelector('[data-preview="' + b.id + '"]');
        preview.replaceChildren();
        if (!saved.enabled) {
          preview.textContent = "Bloque oculto en la web.";
          continue;
        }
        if (b.image) {
          const img = document.createElement("img");
          img.src = model.safeUrl(saved.imageUrl)
            ? saved.imageUrl
            : model.placeholder;
          img.alt = saved.imageAlt;
          img.onerror = () => {
            img.onerror = null;
            img.src = model.placeholder;
          };
          preview.append(img);
        }
        const body = document.createElement("div"),
          title = document.createElement("strong"),
          description = document.createElement("p");
        title.textContent = saved.title || saved[b.fields[0]?.[0]] || "";
        description.textContent = saved.description || saved[b.fields[1]?.[0]] || "";
        body.append(title, description);
        for (const [key, label] of b.links || []) {
          const span = document.createElement("p");
          span.textContent = label + ": " + (saved[key] || (b.optionalHttpsLinks ? "Oculto" : ""));
          body.append(span);
        }
        preview.append(body);
      }
    }
    function changed() {
      dirty = true;
      if (typeof setAdminUnsavedChanges === "function")
        setAdminUnsavedChanges(true);
      document.getElementById(statusId).textContent = "Cambios sin publicar";
      previews();
    }
    function fill(data) {
      const email = form.querySelector("#home-contactEmail");
      if (email) email.value = typeof data.contactEmail === "string" ? data.contactEmail.slice(0,150) : "";
      for (const b of selectedBlocks) {
        const saved = data.blocks[b.id] || {};
        const allowed = new Set(["enabled", ...b.fields.flatMap(([key])=>[key,key+"En"]), ...(b.links||[]).map(([key])=>key), ...(b.image ? ["imageUrl","imageAlt","imageCredit"] : [])]);
        for (const [key, value] of Object.entries(saved)) {
          if (!allowed.has(key)) continue;
          const input = document.getElementById("home-" + b.id + "-" + key);
          if (input) {
            if (key === "enabled") input.checked = value !== false;
            else if (typeof value === "string") input.value = value.slice(0,input.maxLength > 0 ? input.maxLength : 2000);
          }
        }
      }
      previews();
    }
    let loadedUid = null;
    function load(settings) {
      latestSettings = settings || {};
      const uid = auth.currentUser?.uid || null;
      if (loadedUid !== uid) { dirty = false; loadedUid = uid; }
      if (dirty) return;
      fill(model.normalize(settings?.homepageContent));
      window.dispatchEvent(new Event("visitaloja:homepage-photo-updated"));
    }
    async function uploadPhoto(b, input) {
      const file = input.files[0],
        status = document.getElementById(statusId),
        feedback = document.getElementById("home-" + b.id + "-upload-feedback");
      if (!file || uploadPending) return;
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        !file.size || file.size > 15 * 1024 * 1024
      ) {
        status.textContent = "Usa JPG, PNG o WebP de hasta 15 MB.";
        feedback.textContent = status.textContent;
        input.value = "";
        return;
      }
      const job = uploadJob = {controller: new AbortController()};
      const cancelButton = document.getElementById("home-" + b.id + "-cancel");
      cancelButton.classList.remove("hidden");
      let timedOut = false;
      const timer = setTimeout(() => {timedOut = true; job.controller.abort();}, 150000);
      uploadPending = true;
      window.VisitaLojaMediaGuard.begin(form.id, prefix + "-image");
      form
        .querySelectorAll('input[type="file"]')
        .forEach((el) => (el.disabled = true));
      document.getElementById(publishId).disabled = true;
      try {
        if (!auth.currentUser) throw Error("Inicia sesión como administrador.");
        status.textContent = "Optimizando y subiendo fotografía…";
        feedback.textContent = "Subiendo " + file.name + "… No cierres esta página.";
        const optimized =
          await window.VisitaLojaImageCompressor.compressImageClientSide(
            file,
            window.VisitaLojaImageConfig.CONFIG.compression,
          );
        job.controller.signal.throwIfAborted();
        const token = await auth.currentUser.getIdToken();
        job.controller.signal.throwIfAborted();
        const response = await fetch("/api/sign-homepage-image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: "{}",
          signal: job.controller.signal,
        });
        const authorization = await response.json().catch(() => ({}));
        if (!response.ok)
          throw Error(authorization.error || "No se pudo autorizar la subida.");
        const result =
          await window.VisitaLojaCloudinaryUploader.uploadSignedImage(
            optimized.blob,
            authorization,
            { filename: "portada-" + Date.now() + ".webp", signal: job.controller.signal },
          );
        job.controller.signal.throwIfAborted();
        document.getElementById("home-" + b.id + "-imageUrl").value =
          result.url;
        changed();
        window.dispatchEvent(new Event("visitaloja:homepage-photo-updated"));
        status.textContent =
          "Fotografía subida. Publica los cambios para mostrarla en la web.";
        feedback.textContent = "✓ " + file.name + " subida correctamente. Ahora pulsa Publicar para guardar el cambio.";
      } catch (error) {
        status.textContent = timedOut
          ? "La carga agotó el tiempo disponible. Puedes volver a intentarlo."
          : error.name === "AbortError"
            ? "Subida cancelada. No se asignó una fotografía nueva."
            : "No se pudo subir: " + error.message + " Puedes usar una dirección de imagen.";
        feedback.textContent = status.textContent;
      } finally {
        clearTimeout(timer);
        cancelButton.classList.add("hidden");
        uploadJob = null;
        uploadPending = false;
        form
          .querySelectorAll('input[type="file"]')
          .forEach((el) => (el.disabled = false));
        input.value = "";
        window.VisitaLojaMediaGuard.end(form.id, prefix + "-image");
      }
    }
    const draftSave = document.createElement("button"), draftRestore = document.createElement("button");
    for (const button of [draftSave,draftRestore]) {
      button.type = "button";
      button.className = "border border-sky-500/40 rounded-xl px-4 py-3 text-sm font-bold text-sky-200";
    }
    draftSave.id = prefix + "-draft-save";
    draftRestore.id = prefix + "-draft-restore";
    draftSave.textContent = "Guardar borrador en este dispositivo";
    draftRestore.textContent = "Recuperar borrador";
    const actions = document.getElementById(publishId).parentElement;
    actions.insertBefore(draftSave,document.getElementById(publishId));
    actions.insertBefore(draftRestore,document.getElementById(publishId));
    const draftHelp = document.createElement("p");
    draftHelp.className = "text-xs text-gray-400";
    draftHelp.textContent = "El borrador se guarda en este navegador, para tu cuenta y esta sección. No cambia la web ni se sincroniza con otros dispositivos. No guarda archivos pendientes de subir. Recuperar reemplaza los cambios del formulario. Publicar sigue siendo una acción independiente.";
    actions.after(draftHelp);
    draftSave.addEventListener("click", () => {
      const status = document.getElementById(statusId);
      if (uploadPending) { status.textContent = "Espera o cancela la subida antes de guardar el borrador."; return; }
      try {
        window.VisitaLojaContentDrafts.save(localStorage,auth.currentUser?.uid,prefix,read());
        status.textContent = "Borrador guardado en este dispositivo. No publicado.";
      } catch (error) { status.textContent = "No se guardó el borrador. " + (error.message || "Comprueba el almacenamiento del navegador."); }
    });
    draftRestore.addEventListener("click", () => {
      const status = document.getElementById(statusId);
      if (uploadPending) { status.textContent = "Espera o cancela la subida antes de recuperar el borrador."; return; }
      try {
        const record = window.VisitaLojaContentDrafts.load(localStorage,auth.currentUser?.uid,prefix);
        if (!record) { status.textContent = "No hay un borrador de tu cuenta para esta sección en este dispositivo."; return; }
        // Start with published values, then restore only this editor's known fields.
        fill(model.normalize(latestSettings.homepageContent));
        fill(record.data);
        changed();
        status.textContent = "Borrador recuperado (" + new Date(record.savedAt).toLocaleString("es-EC") + "). Revisa antes de publicar.";
      } catch (error) { status.textContent = "No se recuperó el borrador. " + error.message; }
    });
    build();
    load(latestSettings);
    document.getElementById(discardId).addEventListener("click", () => {
      uploadJob?.controller.abort();
      dirty = false;
      if (typeof setAdminUnsavedChanges === "function")
        setAdminUnsavedChanges(editors.some((editor) => editor.isDirty()));
      load(latestSettings);
      document.getElementById(statusId).textContent = "Cambios descartados";
    });
    window.addEventListener("beforeunload", (event) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    });
    form.addEventListener("input", changed);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (uploadPending) return;
      const data = read(),
        status = document.getElementById(statusId),
        button = document.getElementById(publishId);
      if (
        data.contactEmail !== undefined &&
        !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.contactEmail)
      ) {
        status.textContent = "Revisa el correo de contacto.";
        return;
      }
      for (const b of selectedBlocks) {
        const saved = data.blocks[b.id];
        for (const [key, label] of b.links || [])
          if (!(b.optionalHttpsLinks ? model.safeContactUrl(saved[key]) : model.safeUrl(saved[key]))) {
            status.textContent =
              b.name +
              ": " +
              label +
              (b.optionalHttpsLinks ? " debe ser un enlace HTTPS válido o quedar vacío." : " debe ser un enlace HTTPS o un destino de la web.");
            return;
          }
        if (b.image && saved.imageUrl && !model.safeUrl(saved.imageUrl)) {
          status.textContent =
            b.name + ": la dirección de la foto no es válida.";
          return;
        }
      }
      button.disabled = true;
      status.textContent = "Publicando…";
      try {
        if (!auth.currentUser) throw Error("Inicia sesión como administrador.");
        // Each editor owns only a subset of blocks. Preserve the other sections
        // when publishing, using the latest server document to avoid overwrites.
        let publishedContent;
        // Use the named, authenticated admin app; no default app exists here.
        await db.runTransaction(async (transaction) => {
          const snapshot = await transaction.get(settingsRef);
          const current = snapshot.exists ? snapshot.data() || {} : {};
          const existing = current.homepageContent || {};
          publishedContent = {
            ...existing,
            version: 1,
            ...(data.contactEmail !== undefined ? { contactEmail: data.contactEmail } : existing.contactEmail !== undefined ? { contactEmail: existing.contactEmail } : {}),
            blocks: { ...(existing.blocks || {}), ...data.blocks },
          };
          transaction.set(settingsRef, {
            homepageContent: publishedContent,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedBy: auth.currentUser.uid,
          }, { merge: true });
        });
        window.noteAdminChange?.("settings", "save", "Textos de la web");
        dirty = false;
        if (typeof setAdminUnsavedChanges === "function")
          setAdminUnsavedChanges(editors.some((editor) => editor.isDirty()));
        latestSettings = { ...latestSettings, homepageContent: publishedContent };
        status.textContent =
          "Publicado. El contenido se actualiza en la web sin otro despliegue.";
      } catch (error) {
        status.textContent =
          "No publicado. " +
          (error.code === "permission-denied"
            ? "Tu cuenta no tiene permiso."
            : error.message || "Revisa la conexión.");
      } finally {
        button.disabled = false;
      }
    });

    return { cancelUpload: () => uploadJob?.controller.abort(), load, read, isDirty: () => dirty };
  }
  editors.push(
    createEditor(
      document.getElementById("homepageContentForm"),
      model.blocks.filter((b) => !b.adminModule),
      "home-content",
    ),
  );
  for (const moduleName of new Set(
    model.blocks.filter((b) => b.adminModule).map((b) => b.adminModule),
  )) {
    const module = document.getElementById(moduleName + "Module");
    if (!module) continue;
    const prefix = "section-content-" + moduleName,
      form = document.createElement("form");
    form.id = prefix + "-form";
    form.className =
      "space-y-4 p-4 sm:p-6";
    // Plegado: al abrir la sección se ve primero lo que se administra a diario.
    const panel = document.createElement("details");
    panel.id = prefix + "-panel";
    panel.className = "section-presentation mt-6 mb-6";
    const title = document.createElement("summary");
    title.textContent =
      moduleName === "settings"
        ? "Ingredientes y sabores de ILE"
        : "Cambiar los títulos y textos de esta sección en la web";
    const help = document.createElement("p");
    help.className = "text-sm text-gray-300";
    help.textContent =
      "Edita la presentación en español e inglés. Este formulario publica solo estos bloques; los registros y funciones se administran con sus controles habituales.";
    const container = document.createElement("div");
    container.dataset.homeEditorBlocks = "";
    container.className = "space-y-4";
    const actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-4";
    const publish = document.createElement("button");
    publish.type = "submit";
    publish.id = prefix + "-publish";
    publish.className =
      "rounded-xl bg-emerald-500 text-black font-black px-5 py-3";
    publish.textContent = "Publicar presentación";
    const discard = document.createElement("button");
    discard.type = "button";
    discard.id = prefix + "-discard";
    discard.className = "border border-gray-600 rounded-xl px-4 py-3 text-sm";
    discard.textContent = "Descartar cambios";
    const status = document.createElement("span");
    status.id = prefix + "-status";
    status.setAttribute("role", "status");
    status.className = "text-sm text-gray-200";
    status.textContent = "Sin cambios pendientes";
    actions.append(publish, discard, status);
    form.append(help, container, actions);
    panel.append(title, form);
    if (moduleName === "settings")
      module.insertBefore(panel, document.getElementById("settingsForm"));
    else module.insertBefore(panel, module.children[1] || null);
    editors.push(
      createEditor(
        form,
        model.blocks.filter((b) => b.adminModule === moduleName),
        prefix,
      ),
    );
  }
  window.VisitaLojaHomepageEditor = {
    load: (settings) => editors.forEach((editor) => editor.load(settings)),
    cancelUploads: () => editors.forEach((editor) => editor.cancelUpload()),
    read: () => editors[0].read(),
  };
})();
