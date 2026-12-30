// Junta en una burbuja con número los puntos del mapa que quedan encimados. El logo de quien paga por él nunca se esconde. No quita ni cambia ningún lugar.
(function (root) {
  'use strict';
  const NEAR = 48, SPREAD_ZOOM = 17;
  // items: [{x, y, pinned}] en píxeles. Devuelve listas de posiciones; los fijados quedan siempre solos.
  function group(items, near = NEAR) {
    const taken = new Set(), groups = [];
    items.forEach((item, index) => { if (item.pinned) { taken.add(index); groups.push([index]); } });
    items.forEach((item, index) => {
      if (taken.has(index)) return;
      const members = [];
      items.forEach((other, position) => {
        if (!taken.has(position) && Math.hypot(other.x - item.x, other.y - item.y) < near) { taken.add(position); members.push(position); }
      });
      groups.push(members);
    });
    // Una burbuja se dibuja en el centro de los suyos: si queda pegada a otra, se unen.
    const center = members => ({x: members.reduce((sum, index) => sum + items[index].x, 0) / members.length, y: members.reduce((sum, index) => sum + items[index].y, 0) / members.length});
    const spots = groups.map(members => ({members, fixed: !!items[members[0]].pinned, ...center(members)}));
    for (let a = 0; a < spots.length; a++) for (let b = 0; b < spots.length; b++) {
      if (a === b || spots[a].fixed || spots[b].fixed || Math.hypot(spots[a].x - spots[b].x, spots[a].y - spots[b].y) >= near) continue;
      const members = [...spots[a].members, ...spots[b].members].sort((one, two) => one - two);
      spots[a] = {members, fixed: false, ...center(members)}; spots.splice(b, 1); a = -1; break;
    }
    return spots.map(spot => spot.members);
  }
  function mount(L, map, layer, {pinned = () => null, english = () => false} = {}) {
    const bubbles = L.layerGroup().addTo(map);
    let frame = 0;
    const show = (marker, visible) => { const pin = marker.getElement?.(); if (pin) pin.style.display = visible ? '' : 'none'; };
    function draw() {
      frame = 0;
      const zoom = map.getZoom(), keep = pinned(), markers = layer.getLayers().filter(marker => marker.options?.icon?.options?.className === 'custom-leaflet-icon');
      bubbles.clearLayers();
      markers.forEach(marker => show(marker, true));
      if (zoom >= SPREAD_ZOOM) return;
      const points = markers.map(marker => { const point = map.project(marker.getLatLng(), zoom); return {x: point.x, y: point.y, pinned: marker === keep || marker.options.vlAlwaysVisible === true || !!marker.isPopupOpen?.()}; });
      group(points).filter(members => members.length > 1).forEach(members => {
        const inside = members.map(index => markers[index]), bounds = L.latLngBounds(inside.map(marker => marker.getLatLng())), count = inside.length, middle = members.reduce((sum, index) => ({x: sum.x + points[index].x / count, y: sum.y + points[index].y / count}), {x: 0, y: 0}), at = map.unproject(L.point(middle.x, middle.y), zoom);
        inside.forEach(marker => show(marker, false));
        const text = english() ? count + ' places here. Zoom in' : count + ' lugares aquí. Acercar';
        const bubble = L.marker(at, {title: text, alt: text, zIndexOffset: 500, icon: L.divIcon({className: 'vl-map-group', html: '<span data-vl-surface="dark">' + count + '</span>', iconSize: [48, 48], iconAnchor: [24, 24]})});
        bubble.on('click', () => map.setView(bounds.getCenter(), Math.min(map.getMaxZoom(), SPREAD_ZOOM, Math.max(zoom + 1, map.getBoundsZoom(bounds, false, L.point(56, 56)))), {animate: true}));
        bubbles.addLayer(bubble);
        bubble.getElement()?.setAttribute('aria-label', text);
      });
    }
    const later = () => { if (!frame) frame = root.requestAnimationFrame(draw); };
    map.on('zoomend moveend popupopen popupclose', later);
    map.on('layeradd layerremove', event => { if (event.layer?.options?.icon?.options?.className === 'custom-leaflet-icon') later(); });
    later();
    return {draw};
  }
  const api = {group, mount};
  root.VisitaLojaMapGroups = api;
  if (typeof module === 'object') module.exports = api;
})(typeof window === 'object' ? window : globalThis);
