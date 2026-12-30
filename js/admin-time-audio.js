/* Signed historical narrations: files go directly to Cloudinary, never GitHub. */
(function (root) {
  "use strict";
  const MAX = 20 * 1024 * 1024;
  const formats = /\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)$/i;
  const jobs = new Map();
  // El podcast reutiliza esta subida, pero sin comprimir: puede ser música.
  const TIME = { prefix: "timeAudio", form: "timeForm", endpoint: "/api/sign-time-audio", folder: "visitaloja/time/audio", max: MAX, formats, minutes: 2,
    hint: "Un audio de hasta 5 minutos. Elígelo y toca «Subir audio».",
    done: "Escúchalo y toca «Guardar lugar».", removed: "Audio quitado. Toca «Guardar lugar» para aplicarlo." };
  const STORY = { ...TIME, prefix: "storyAudio", form: "storyForm", endpoint: "/api/sign-time-audio?purpose=story", folder: "visitaloja/stories/audio",
    done: "Escúchalo y toca «Guardar historia».", removed: "Audio quitado. Toca «Guardar historia» para aplicarlo." };
  const PODCAST = { prefix: "podcastAudio", form: "podcastForm", endpoint: "/api/sign-time-audio?purpose=podcast", folder: "visitaloja/podcast/audio", max: 40 * 1024 * 1024, formats: /\.(mp3|m4a)$/i, minutes: 10, direct: true,
    hint: "MP3 o M4A de hasta 40 MB. Elige el archivo y toca «Subir audio».",
    done: "Escúchalo y toca «Guardar y publicar».", removed: "Al guardar volverá la canción de muestra." };
  const $ = (id) => document.getElementById(id);
  function status(node, text, error = false) {
    node.textContent = text;
    node.className = "text-sm " + (error ? "text-red-300" : "text-gray-300");
  }
  function updateSave() {
    if (root.VisitaLojaMediaGuard) return;
    $("timeSaveBtn").disabled = jobs.size > 0;
  }
  function cancel() {
    for (const [language, job] of jobs) {
      root.VisitaLojaMediaGuard?.end(job.options.form, "audio-" + language);
      job.controller.abort();
      job.xhr?.abort();
      job.field.disabled = job.previousDisabled;
      job.file.disabled = false;
    }
    jobs.clear();
    document
      .querySelectorAll("[data-time-audio-upload]")
      .forEach((button) => (button.disabled = false));
    document
      .querySelectorAll("[data-time-audio-file]")
      .forEach((input) => (input.value = ""));
    document
      .querySelectorAll("[data-time-audio-status]")
      .forEach((node) =>
        status(node, node.dataset.timeAudioStatus),
      );
    document.querySelectorAll("[data-time-audio-cancel]").forEach(button => button.classList.add("hidden"));
    updateSave();
  }
  function send(file, auth, job, notice) {
    if (
      !/^[A-Za-z0-9_-]+$/.test(auth.cloudName || "") ||
      !/^[a-f0-9]{40}$/.test(auth.signature || "") ||
      !auth.apiKey ||
      !Number.isSafeInteger(auth.params?.timestamp) ||
      auth.params?.folder !== job.options.folder
    )
      throw Error("La autorización de audio no es válida.");
    const body = new FormData();
    body.append("file", file, file.name);
    body.append("folder", auth.params.folder);
    body.append("timestamp", String(auth.params.timestamp));
    body.append("api_key", auth.apiKey);
    body.append("signature", auth.signature);
    return new Promise((resolve, reject) => {
      const xhr = (job.xhr = new XMLHttpRequest());
      xhr.open(
        "POST",
        "https://api.cloudinary.com/v1_1/" + auth.cloudName + "/video/upload",
      );
      xhr.timeout = job.options.minutes * 60000;
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable)
          status(
            notice,
            "Subiendo audio… " +
              Math.round((event.loaded / event.total) * 100) +
              "%",
          );
      };
      xhr.onerror = () =>
        reject(
          Error(
            "No se pudo conectar con Cloudinary. Revisa la conexión e inténtalo de nuevo.",
          ),
        );
      xhr.ontimeout = () =>
        reject(
          Error(
            "La subida tardó demasiado. Inténtalo con un archivo más pequeño.",
          ),
        );
      xhr.onabort = () =>
        reject(
          Object.assign(Error("Subida cancelada."), { name: "AbortError" }),
        );
      xhr.onload = () => {
        let data = {};
        try {
          data = JSON.parse(xhr.responseText);
        } catch {}
        if (xhr.status < 200 || xhr.status >= 300)
          return reject(
            Error(
              data.error?.message
                ? "Cloudinary: " + data.error.message
                : "Cloudinary rechazó el audio (HTTP " + xhr.status + ").",
            ),
          );
        try {
          const url = new URL(data.secure_url);
          if (
            url.protocol !== "https:" ||
            url.hostname !== "res.cloudinary.com" ||
            url.username ||
            url.password ||
            data.resource_type !== "video" ||
            !data.public_id ||
            !data.public_id.startsWith(job.options.folder + "/") ||
            !url.pathname.startsWith("/" + auth.cloudName + "/video/upload/")
          )
            throw Error();
          resolve(url.href);
        } catch {
          reject(Error("Cloudinary no devolvió una URL de audio válida."));
        }
      };
      if (job.controller.signal.aborted)
        return reject(
          Object.assign(Error("Subida cancelada."), { name: "AbortError" }),
        );
      job.controller.signal.addEventListener("abort", () => xhr.abort(), {
        once: true,
      });
      status(notice, "Subiendo audio…");
      xhr.send(body);
    });
  }
  function mount(fieldId, previewId, language, options = TIME, anchorId) {
    const field = $(fieldId),
      preview = $(previewId);
    if (!field || !preview) return;
    const box = document.createElement("div");
    box.className = "space-y-2";
    const file = document.createElement("input");
    file.type = "file";
    file.accept = options.direct ? ".mp3,.m4a,audio/mpeg,audio/mp4" : "audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus,.webm";
    file.id = options.prefix + "File" + language;
    file.dataset.timeAudioFile = "";
    file.className = "field w-full";
    file.setAttribute(
      "aria-label",
      options.direct ? "Elegir el audio del podcast" : "Elegir narración en " + (language.endsWith("Es") ? "español" : "inglés"),
    );
    const actions = document.createElement("div");
    actions.className = "flex flex-wrap gap-2";
    const upload = document.createElement("button");
    upload.type = "button";
    upload.id = options.prefix + "Upload" + language;
    upload.dataset.timeAudioUpload = "";
    upload.textContent = "Subir audio";
    upload.className =
      "rounded-lg bg-sky-400 text-black font-black px-4 py-2 disabled:opacity-50";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.id = options.prefix + "Remove" + language;
    remove.textContent = "Quitar audio";
    remove.className =
      "rounded-lg border border-gray-600 text-gray-200 px-4 py-2";
    const notice = document.createElement("p");
    notice.id = options.prefix + "Status" + language;
    notice.dataset.timeAudioStatus = options.hint;
    notice.setAttribute("role", "status");
    status(notice, options.hint);
    const stop = document.createElement("button");
    stop.type = "button";
    stop.id = options.prefix + "Cancel" + language;
    stop.dataset.timeAudioCancel = "";
    stop.textContent = "Cancelar subida";
    stop.className = "hidden rounded-lg border border-gray-600 text-gray-200 px-4 py-2";
    stop.addEventListener("click", () => jobs.get(language)?.controller.abort());
    actions.append(upload, stop, remove);
    box.append(file, actions, notice);
    ($(anchorId) || field).after(box);
    preview.addEventListener("error", () => {
      if (field.value.trim()) status(notice, "No se pudo reproducir este audio. Revisa el enlace o prueba una versión MP3 compatible.", true);
    });
    upload.addEventListener("click", async () => {
      const selected = file.files?.[0];
      if (!selected)
        return status(notice, "Selecciona primero un archivo de audio.", true);
      if (!selected.size || selected.size > options.max)
        return status(notice, "Selecciona un audio de hasta " + options.max / 1048576 + " MB.", true);
      if (
        !options.formats.test(selected.name) ||
        (selected.type &&
          !selected.type.startsWith("audio/") &&
          ![
            "video/webm",
            "application/ogg",
            "application/octet-stream",
          ].includes(selected.type))
      )
        return status(
          notice,
          options.direct ? "El audio debe ser MP3 o M4A." : "El archivo seleccionado no es un audio compatible.",
          true,
        );
      let user;
      try {
        user = auth.currentUser;
      } catch {}
      if (!user)
        return status(
          notice,
          "Inicia sesión como administrador para subir el audio.",
          true,
        );
      const job = { controller: new AbortController(), field, file, previousDisabled: field.disabled, options };
      field.disabled = file.disabled = true;
      jobs.set(language, job);
      root.VisitaLojaMediaGuard?.begin(options.form, "audio-" + language);
      updateSave();
      upload.disabled = true;
      stop.classList.remove("hidden");
      const timer = setTimeout(() => job.controller.abort(), options.minutes * 60000 + 30000);
      status(notice, "Autorizando subida…");
      try {
        const optimized = options.direct ? {file: selected, summary: (selected.size / 1048576).toFixed(1) + " MB"} : await (await import('/js/admin-audio-compression.js')).compressAudio(selected, job.controller.signal, text => status(notice, text));
        const token = await user.getIdToken();
        job.controller.signal.throwIfAborted();
        const response = await fetch(options.endpoint, {
          method: "POST",
          headers: { Authorization: "Bearer " + token },
          signal: job.controller.signal,
        });
        let data = {};
        try {
          data = await response.json();
        } catch {}
        if (!response.ok)
          throw Error(
            data.error ||
              "No se pudo autorizar el audio (HTTP " + response.status + ").",
          );
        const url = await send(optimized.file, data, job, notice);
        if (jobs.get(language) !== job) return;
        field.value = url;
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new Event("change", { bubbles: true }));
        preview.src = url;
        preview.classList.remove("hidden");
        preview.load();
        if (typeof setAdminUnsavedChanges === "function")
          setAdminUnsavedChanges(true);
        status(
          notice,
          "Audio subido (" + optimized.summary + "). " + options.done,
        );
        file.value = "";
      } catch (error) {
        if (jobs.get(language) === job)
          status(
            notice,
            error.name === "AbortError"
              ? "Subida cancelada o agotada. Puedes volver a intentarlo."
              : error.message,
            true,
          );
      } finally {
        clearTimeout(timer);
        if (jobs.get(language) === job) {
          jobs.delete(language);
          root.VisitaLojaMediaGuard?.end(options.form, "audio-" + language);
          field.disabled = job.previousDisabled;
          file.disabled = false;
          upload.disabled = false;
          stop.classList.add("hidden");
          updateSave();
        }
      }
    });
    remove.addEventListener("click", () => {
      const job = jobs.get(language);
      if (job) {
        job.controller.abort();
        jobs.delete(language);
        root.VisitaLojaMediaGuard?.end(options.form, "audio-" + language);
        field.disabled = job.previousDisabled;
        file.disabled = false;
        upload.disabled = false;
        stop.classList.add("hidden");
        updateSave();
      }
      field.value = "";
      file.value = "";
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.dispatchEvent(new Event("change", { bubbles: true }));
      if (typeof setAdminUnsavedChanges === "function")
        setAdminUnsavedChanges(true);
      status(
        notice,
        options.removed,
      );
    });
  }
  function init() {
    mount("timeAudioUrl", "timeAudioPreviewEs", "Es", TIME, "timeAudioUploadEs");
    mount("timeAudioUrlEn", "timeAudioPreviewEn", "En", TIME, "timeAudioUploadEn");
    mount("storyAudio", "storyAudioPreviewEs", "StoryEs", STORY, "storyAudioUpload");
    mount("storyAudioEn", "storyAudioPreviewEn", "StoryEn", STORY, "storyAudioEnUpload");
    mount("podcastAudioUrl", "podcastAudioPreview", "", PODCAST, "podcastAudioPreview");
    // La duración se escribe sola al cargar el audio nuevo.
    $("podcastAudioPreview")?.addEventListener("loadedmetadata", (event) => {
      const total = Math.round(event.target.duration);
      if (Number.isFinite(total) && total > 0) $("podcastDuration").value = Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
    });
    $("timeForm")?.addEventListener(
      "submit",
      (event) => {
        if (![...jobs.values()].some((job) => job.options === TIME)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        for (const [language, job] of jobs) if (job.options === TIME)
          status(
            $("timeAudioStatus" + language),
            "Espera a que termine la subida antes de guardar.",
            true,
          );
      },
      true,
    );
  }
  root.VisitaLojaTimeAudio = { cancel };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})(window);
