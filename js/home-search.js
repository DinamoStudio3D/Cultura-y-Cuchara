/* Portada: sugerencias mientras se escribe en el buscador. Usa solo lugares ya publicados en la guía
   y los 16 cantones. Va en un shadow root para no mezclar estilos; «Buscar» sigue funcionando igual. */
(() => {
  'use strict';
  const input = document.getElementById('welcomeSearch'), form = input?.closest('form'), model = window.VisitaLojaDiscovery;
  if (!input || !form || !model || document.getElementById('homeSearchSuggestions')) return;
  const cantons = { loja: 'Loja', calvas: 'Calvas', catamayo: 'Catamayo', celica: 'Celica', chaguarpamba: 'Chaguarpamba', espindola: 'Espíndola', gonzanama: 'Gonzanamá', macara: 'Macará', olmedo: 'Olmedo', paltas: 'Paltas', pindal: 'Pindal', puyango: 'Puyango', quilanga: 'Quilanga', saraguro: 'Saraguro', sozoranga: 'Sozoranga', zapotillo: 'Zapotillo' };
  const host = document.createElement('div');
  host.id = 'homeSearchSuggestions';
  host.hidden = true;
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{all:initial;position:absolute!important;left:0!important;right:0!important;top:calc(100% + 8px)!important;z-index:30!important;display:block!important;font-family:Inter,system-ui,sans-serif}
    :host([hidden]){display:none!important}
    *{box-sizing:border-box}
    .box{overflow:hidden;border:1px solid #e6dccb;border-radius:16px;background:#fff;box-shadow:0 14px 34px rgba(0,27,53,.28)}
    .item,.all{display:flex;align-items:center;width:100%;border:0;background:#fff;font:inherit;text-align:left;text-decoration:none;cursor:pointer}
    .item{gap:12px;min-height:60px;padding:8px 14px;color:#123b66}
    .item+.item{border-top:1px solid #f0e8da}
    .item img,.pin{flex:none;width:44px;height:44px;border-radius:10px;object-fit:cover;background:#f6ecd9}
    .item img.logo{object-fit:contain;background:#fff;border:1px solid #e6dccb}
    .pin{display:grid;place-items:center;color:#9a6414}
    .text{min-width:0}b,small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    b{font-size:16px;line-height:1.3;font-weight:700}small{font-size:14px;line-height:1.35;color:#465f77}
    .all{justify-content:center;min-height:48px;padding:8px 14px;border-top:1px solid #e6dccb;background:#e8f2fc;color:#075bb2;font-size:15px;font-weight:700}
    .item:hover,.item:focus-visible{background:#f8f4ec}.all:hover{background:#d9eafb}
    .item:focus-visible,.all:focus-visible{outline:3px solid #ffad42;outline-offset:-3px}
    .status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  </style><div class="status" role="status"></div><div class="box"></div>`;
  const box = root.querySelector('.box'), status = root.querySelector('.status');
  form.style.setProperty('position', 'relative', 'important');
  form.append(host);
  const english = () => document.documentElement.lang === 'en';
  const make = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; return node; };
  const places = () => { try { return typeof locations !== 'undefined' && Array.isArray(locations) ? locations : []; } catch { return []; } };
  const close = () => { host.hidden = true; form.style.removeProperty('z-index'); };

  function row(href, title, detail, picture) {
    const link = make('a', 'item'), text = make('span', 'text');
    link.href = href;
    text.append(make('b', '', title), make('small', '', detail));
    link.append(picture, text);
    return link;
  }
  function placeRow(place) {
    const en = english(), isLogo = src => src === place.customLogoUrl || !!window.VisitaLojaLocalMedia?.isLogo?.(src);
    const photos = [...(Array.isArray(place.gallery) ? place.gallery : []).map(item => item?.img), place.customLogoUrl].filter(Boolean);
    const src = (place.category === 'aliado' ? photos.find(isLogo) : photos.find(item => !isLogo(item))) || photos[0];
    const safe = window.VisitaLojaPodcastMedia?.safeMediaUrl?.(String(src || '')) || '/assets/photos/photo-unavailable.svg';
    const image = make('img', isLogo(src) ? 'logo' : '');
    image.alt = ''; image.width = 44; image.height = 44; image.decoding = 'async';
    if (window.VisitaLojaResponsivePhotos?.set) window.VisitaLojaResponsivePhotos.set(image, safe, '44px'); else image.src = safe;
    image.addEventListener('error', () => { image.removeAttribute('srcset'); image.src = '/assets/photos/photo-unavailable.svg'; }, { once: true });
    const tag = String(en && place.category === 'turismo' && (!place.tagEn || place.tagEn === place.tag) ? 'Tourist attraction' : (en && place.tagEn) || place.tag || '').trim();
    const partner = place.category === 'aliado' && (!tag || /^aliad[oa]$/i.test(tag));
    return row(buildLocationShareUrl(place), String((en && place.titleEn) || place.title || ''), partner ? (en ? 'Partner brand' : 'Marca aliada') : tag || (en ? 'Visita Loja stop' : 'Parada Visita Loja'), image);
  }
  function cantonRow(id) {
    const pin = make('span', 'pin');
    pin.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
    return row('/canton/' + id, cantons[id], english() ? 'Canton of Loja province' : 'Cantón de la provincia', pin);
  }
  function shortcutRow(item, external) {
    const pin = make('span', 'pin');
    pin.innerHTML = external ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>' : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const link = row(item.href, item.short || item.title, item.detail, pin);
    if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    return link;
  }
  function update() {
    const query = input.value.trim(), q = model.normalize(query);
    if (q.length < 2) return close();
    const en = english(), found = places().filter(place => model.matches(place, { query }, () => false)).sort((a, b) => model.score(b, query) - model.score(a, query));
    // Palabras como «lugares» o «quiero» solas no buscan nada concreto: no se sugiere al azar.
    const useful = found.length && found.length < places().length ? found : [];
    const near = Object.keys(cantons).filter(id => id.startsWith(q)).slice(0, 2);
    const similar = useful.length || near.length ? [] : model.suggestions(places(), { query }).map(item => places().find(place => place.id === item.id)).filter(Boolean);
    const shortcuts = window.VisitaLojaShortcuts?.find(query, en) || [];
    const rows = [...shortcuts.map(item => shortcutRow(item)), ...near.map(cantonRow), ...[...useful, ...similar].slice(0, 5 - near.length - shortcuts.length).map(placeRow)];
    const outside = !rows.length && !found.length && window.VisitaLojaShortcuts?.maps(query, en);
    if (outside) rows.push(shortcutRow(outside, true));
    if (!rows.length) return close();
    box.replaceChildren(...rows);
    if (useful.length) {
      const all = make('button', 'all', useful.length === 1 ? (en ? 'See it in the guide' : 'Verlo en la guía') : (en ? `See all ${useful.length} places` : `Ver los ${useful.length} lugares`));
      all.type = 'button';
      all.addEventListener('click', () => { close(); form.requestSubmit(); });
      box.append(all);
    }
    status.textContent = en ? `${rows.length} suggestions` : `${rows.length} ${rows.length === 1 ? 'sugerencia' : 'sugerencias'}`;
    form.style.setProperty('z-index', '30', 'important');
    host.hidden = false;
  }
  input.addEventListener('input', update);
  input.addEventListener('focus', () => { if (input.value.trim()) update(); });
  form.addEventListener('submit', close);
  form.addEventListener('keydown', event => {
    if (host.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); input.focus(); return; }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...box.children], at = items.indexOf(root.activeElement);
    event.preventDefault();
    const next = event.key === 'ArrowDown' ? at + 1 : at - 1;
    if (next < 0) input.focus(); else items[Math.min(next, items.length - 1)].focus();
  });
  document.addEventListener('pointerdown', event => { if (!event.composedPath().includes(form)) close(); });
  form.addEventListener('focusout', event => { if (event.relatedTarget && !form.contains(event.relatedTarget)) close(); });
  window.addEventListener('hashchange', close);
})();
