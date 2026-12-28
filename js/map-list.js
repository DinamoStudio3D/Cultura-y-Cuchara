/* Mapa: lista de lugares con foto junto al mapa. Tocar uno lleva a su punto.
   Lee las tarjetas ya dibujadas en #localesGrid; no guarda ni consulta datos. */
(() => {
  'use strict';
  const section = document.getElementById('mapa'), shell = document.getElementById('mapCanvasShell');
  const grid = document.getElementById('localesGrid'), legend = document.getElementById('mapLegendPanel');
  if (!section || !shell || !grid || !legend) return;
  const box = document.createElement('div');
  box.id = 'mapPlaceList';
  box.setAttribute('role', 'region');
  box.hidden = true;
  const title = document.createElement('p'), list = document.createElement('ul');
  title.className = 'vl-map-list-title';
  list.setAttribute('role', 'list');
  box.append(title, list);
  shell.after(box);

  const CENTER = [-3.9931, -79.2042];
  const english = () => document.documentElement.lang === 'en' || document.getElementById('langSelector')?.value === 'en';
  const group = () => legend.querySelector('[data-map-group][aria-pressed="true"]')?.dataset.mapGroup || 'all';
  const ready = () => typeof map !== 'undefined' && map && typeof locations !== 'undefined' && typeof markersMap !== 'undefined';
  let watched = null, selected = '';

  function visiblePlaces() {
    const active = group();
    return locations.filter(place => mapGroupMatches(place, active)).sort((a, b) => Number(a.category === 'aliado') - Number(b.category === 'aliado'));
  }
  function mark(id) {
    selected = id;
    for (const button of list.querySelectorAll('button')) button.setAttribute('aria-pressed', String(!!id && button.dataset.place === id));
  }
  function go(id) {
    const index = locations.findIndex(place => String(place.id) === id);
    if (index < 0) return;
    const point = publicPlaceCoordinates(locations[index]), pin = markersMap[locations[index].id];
    if (!point || !pin) { simulateMapClick(index); return; }
    map.stop();
    map.invalidateSize({ pan: false });
    map.setView(point, Math.max(15, map.getZoom()), { animate: false });
    pin.openPopup();
    mark(id);
    const area = shell.getBoundingClientRect(), top = document.querySelector('body > nav')?.getBoundingClientRect().bottom || 0;
    if (area.top < top || area.top + 260 > innerHeight) {
      const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
      scrollBy({ top: area.top - top - 12, behavior: calm ? 'auto' : 'smooth' });
    }
  }
  /* Encuadra los lugares del filtro; en «Todos», los de la ciudad. */
  function frame() {
    if (!ready() || !map.getContainer().offsetWidth) return;
    let points = visiblePlaces().map(publicPlaceCoordinates).filter(Boolean);
    if (group() === 'all') {
      const near = points.filter(point => L.latLng(point).distanceTo(CENTER) < 6000);
      if (near.length > 1) points = near;
    }
    if (!points.length) return;
    map.invalidateSize({ pan: false });
    const small = matchMedia('(max-width:959px)').matches;
    const options = { paddingTopLeft: [small ? 24 : 40, small ? 26 : 44], paddingBottomRight: [56, 84], maxZoom: 15, animate: false };
    map.fitBounds(points, options);
    /* Más lejos que esto los puntos del centro se amontonan; el resto queda en la lista. */
    if (group() === 'all' && map.getZoom() < 13) map.setView(CENTER, 13, { animate: false });
  }
  /* Solo la primera vez, y solo si nadie ha movido el mapa ni elegido una parada. */
  function firstFrame() {
    if (!ready() || !map.getContainer().offsetWidth || section.classList.contains('vl192-selected-stop')) return;
    if (map.getZoom() !== 14 || map.getCenter().distanceTo(CENTER) > 60 || !Object.keys(markersMap).length) return;
    frame();
  }
  function render() {
    if (!ready()) return;
    if (watched !== map) {
      watched = map;
      map.on('popupopen', event => {
        const id = Object.keys(markersMap).find(key => markersMap[key] === event.popup._source);
        mark(id || '');
        if (id) reveal();
      });
      map.on('popupclose', () => mark(''));
    }
    const en = english(), cards = new Map([...grid.children].map(card => [String(card.dataset.locationId), card]));
    const rows = visiblePlaces().map(place => {
      const id = String(place.id), card = cards.get(id), name = card?.querySelector('.local-title')?.textContent.trim();
      if (!name) return null;
      const row = document.createElement('li'), button = document.createElement('button'), text = document.createElement('span');
      const strong = document.createElement('b'), small = document.createElement('small'), photo = card.querySelector('.vl17-media img');
      button.type = 'button';
      button.dataset.place = id;
      button.setAttribute('aria-pressed', String(id === selected));
      if (photo) {
        const image = document.createElement('img');
        image.alt = ''; image.width = 64; image.height = 64; image.loading = 'lazy'; image.decoding = 'async';
        if (photo.getAttribute('srcset')) { image.sizes = '64px'; image.srcset = photo.getAttribute('srcset'); }
        image.addEventListener('error', () => { if (image.srcset) image.removeAttribute('srcset'); else image.style.visibility = 'hidden'; });
        image.src = photo.getAttribute('src');
        // Solo los logos se muestran completos; las fotos llenan el recuadro.
        if (!photo.closest('.vl17-media').classList.contains('vl-real-photo')) image.className = 'is-logo';
        button.append(image);
      }
      strong.textContent = name;
      small.textContent = card.querySelector('.vl-card-labels > span')?.textContent.trim() || '';
      text.append(strong, small);
      button.append(text);
      row.append(button);
      return row;
    }).filter(Boolean);
    list.replaceChildren(...rows);
    box.hidden = !rows.length;
    title.textContent = en ? `${rows.length} ${rows.length === 1 ? 'place' : 'places'} on the map` : `${rows.length} ${rows.length === 1 ? 'lugar' : 'lugares'} en el mapa`;
    box.setAttribute('aria-label', en ? 'Places on the map' : 'Lugares en el mapa');
  }
  /* Mueve solo la lista, nunca la página. */
  function reveal() {
    const button = [...list.querySelectorAll('button')].find(item => item.dataset.place === selected);
    if (!button) return;
    const a = button.getBoundingClientRect(), b = list.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) list.scrollTop += a.top - b.top - 8;
    if (a.left < b.left || a.right > b.right) list.scrollLeft += a.left - b.left - 8;
  }
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); firstFrame(); });
  }
  list.addEventListener('click', event => { const button = event.target.closest('button'); if (button) go(button.dataset.place); });
  legend.addEventListener('click', event => {
    if (!event.target.closest('[data-map-group]')) return;
    if (ready()) map.closePopup();
    list.scrollTop = 0; list.scrollLeft = 0;
    render(); frame();
  });
  new MutationObserver(schedule).observe(grid, { childList: true });
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(shell);
  schedule();
})();
