/* Mapa de una ruta: pines numerados y línea que indica el orden (no el camino exacto). */
(function(){
 'use strict';
 const box=document.getElementById('routeMap'),data=document.getElementById('routePoints');if(!box||!data||!window.L)return;
 const stops=JSON.parse(data.textContent);box.hidden=false;
 const map=L.map(box,{preferCanvas:true,zoomSnap:.25,scrollWheelZoom:false,dragging:!L.Browser.mobile,tap:false});
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
 const points=stops.map(stop=>stop.p);L.polyline(points,{color:'#075bb2',weight:4,opacity:.7,dashArray:'2 10'}).addTo(map);
 stops.forEach((stop,index)=>{const label=document.createElement('b');label.textContent=stop.n;L.marker(stop.p,{title:stop.n,alt:(document.documentElement.lang==='en'?'Stop ':'Parada ')+(index+1)+': '+stop.n,icon:L.divIcon({className:'route-pin',html:String(index+1),iconSize:[28,28],iconAnchor:[14,14]})}).bindPopup(label).addTo(map);});
 map.fitBounds(points,{paddingTopLeft:[56,26],paddingBottomRight:[26,46],maxZoom:16});
})();
