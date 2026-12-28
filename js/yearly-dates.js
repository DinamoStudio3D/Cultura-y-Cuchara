/* Fechas que Loja celebra cada año: se muestran en la Agenda cuando no hay eventos cargados. */
(function (root) {
  'use strict';
  // m y d: último día aproximado de la fecha; sirve para poner primero la más cercana.
  const dates = [
    { m: 1, d: 31, when: 'Enero, según las lluvias', whenEn: 'January, depending on the rains', name: 'Florecen los guayacanes', nameEn: 'The guayacán bloom', text: 'El bosque seco de Zapotillo se pinta de amarillo unos ocho días. No tiene fecha fija y a veces se adelanta: confírmalo antes de viajar.', textEn: 'Zapotillo’s dry forest turns yellow for about eight days. There is no fixed date and it sometimes comes early: check before you travel.', href: '/canton/zapotillo' },
    { m: 6, d: 21, when: 'Junio, hasta el 21', whenEn: 'June, until the 21st', name: 'Inti Raymi en Saraguro', nameEn: 'Inti Raymi in Saraguro', text: 'La fiesta del sol del pueblo Saraguro.', textEn: 'The Saraguro people’s festival of the sun.', href: '/canton/saraguro' },
    { m: 8, d: 20, when: '17 al 20 de agosto', whenEn: 'August 17 to 20', name: 'Romería de la Virgen de El Cisne', nameEn: 'Pilgrimage of the Virgin of El Cisne', text: 'Más de 70 kilómetros a pie desde El Cisne hasta la Catedral de Loja.', textEn: 'More than 70 kilometers on foot from El Cisne to Loja Cathedral.', href: '/parada/catedral-de-loja' },
    { m: 11, d: 18, when: '18 de noviembre', whenEn: 'November 18', name: 'Independencia de Loja', nameEn: 'Independence of Loja', text: 'La ciudad la celebra con un desfile. El feriado puede moverse de día.', textEn: 'The city celebrates with a parade. The public holiday may move to another day.' },
    { m: 11, d: 22, when: 'Noviembre', whenEn: 'November', name: 'Festival de Artes Vivas', nameEn: 'Living Arts Festival', text: 'Teatro, danza, circo y música. Las fechas se anuncian cada año.', textEn: 'Theater, dance, circus and music. Dates are announced every year.' },
    { m: 12, d: 8, when: '8 de diciembre', whenEn: 'December 8', name: 'Fundación de Loja', nameEn: 'Founding of Loja', text: 'Recuerda la fundación de la ciudad en 1548.', textEn: 'It marks the founding of the city in 1548.' }
  ];
  const upcoming = (now = new Date()) => {
    const today = (now.getMonth() + 1) * 100 + now.getDate(), next = dates.findIndex(item => item.m * 100 + item.d >= today), start = next < 0 ? 0 : next;
    return [...dates.slice(start), ...dates.slice(0, start)];
  };
  const html = (en, now) => `<section class="vl-yearly" aria-labelledby="vlYearlyTitle"><h3 id="vlYearlyTitle">${en ? 'What Loja celebrates every year' : 'Lo que Loja celebra cada año'}</h3><ul role="list">${upcoming(now).map(item => {
    const inner = `<span>${en ? item.whenEn : item.when}</span><strong>${en ? item.nameEn : item.name}</strong><p>${en ? item.textEn : item.text}</p>`;
    return `<li>${inner}${item.href ? `<a href="${item.href}">${en ? 'See the place' : 'Ver el lugar'}<span class="sr-only">: ${en ? item.nameEn : item.name}</span></a>` : ''}</li>`;
  }).join('')}</ul></section>`;
  const api = { dates, upcoming, html };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VisitaLojaYearlyDates = api;
})(typeof window === 'object' ? window : globalThis);
