/* Fechas que Loja celebra cada año: se muestran en la Agenda cuando no hay eventos cargados. */
(function (root) {
  'use strict';
  // m y d: último día de la fecha; sirve para poner primero la más cercana.
  // from: primer día [mes, día]. fixed: el día se conoce y se puede guardar en el calendario. month: dura todo el mes.
  // Carnaval cambia cada año: lunes y martes antes del Miércoles de Ceniza, 48 y 47 días antes de la Pascua.
  const easter = year => {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(year, Math.floor(n / 31) - 1, n % 31 + 1);
  };
  const carnival = (year, before) => { const day = easter(year); day.setDate(day.getDate() - before); return day; };
  const dates = [
    { m: 1, d: 31, month: true, when: 'Enero, según las lluvias', whenEn: 'January, depending on the rains', name: 'Florecen los guayacanes', nameEn: 'The guayacán bloom', text: 'El bosque seco de Zapotillo se pinta de amarillo unos ocho días. No tiene fecha fija y a veces se adelanta: confírmalo antes de viajar.', textEn: 'Zapotillo’s dry forest turns yellow for about eight days. There is no fixed date and it sometimes comes early: check before you travel.', href: '/canton/zapotillo' },
    { move: year => [carnival(year, 48), carnival(year, 47)], fixed: true, name: 'Carnaval', nameEn: 'Carnival', text: 'Feriado nacional de lunes y martes. Viaja mucha gente: reserva hospedaje y pasajes con tiempo.', textEn: 'A national holiday on Monday and Tuesday. Many people travel: book your stay and tickets early.' },
    { m: 6, d: 21, fixed: true, when: 'Junio, hasta el 21', whenEn: 'June, until the 21st', name: 'Inti Raymi en Saraguro', nameEn: 'Inti Raymi in Saraguro', text: 'La fiesta del sol del pueblo Saraguro.', textEn: 'The Saraguro people’s festival of the sun.', href: '/canton/saraguro' },
    { m: 8, d: 20, from: [8, 17], fixed: true, when: '17 al 20 de agosto', whenEn: 'August 17 to 20', name: 'Romería de la Virgen de El Cisne', nameEn: 'Pilgrimage of the Virgin of El Cisne', text: 'Más de 70 kilómetros a pie desde El Cisne hasta la Catedral de Loja.', textEn: 'More than 70 kilometers on foot from El Cisne to Loja Cathedral.', href: '/parada/catedral-de-loja' },
    { m: 9, d: 8, fixed: true, when: '8 de septiembre', whenEn: 'September 8', name: 'Feria de Loja', nameEn: 'Loja Fair', text: 'Es el día central de la feria de la ciudad.', textEn: 'The main day of the city’s fair.' },
    { m: 11, d: 18, fixed: true, when: '18 de noviembre', whenEn: 'November 18', name: 'Independencia de Loja', nameEn: 'Independence of Loja', text: 'La ciudad la celebra con un desfile. El feriado puede moverse de día.', textEn: 'The city celebrates with a parade. The public holiday may move to another day.' },
    { m: 11, d: 22, month: true, when: 'Noviembre', whenEn: 'November', name: 'Festival de Artes Vivas', nameEn: 'Living Arts Festival', text: 'Teatro, danza, circo y música. Las fechas se anuncian cada año.', textEn: 'Theater, dance, circus and music. Dates are announced every year.' },
    { m: 12, d: 8, fixed: true, when: '8 de diciembre', whenEn: 'December 8', name: 'Fundación de Loja', nameEn: 'Founding of Loja', text: 'Recuerda la fundación de la ciudad en 1548.', textEn: 'It marks the founding of the city in 1548.' }
  ];
  const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const span = (item, year) => item.move ? item.move(year) : [item.month ? new Date(year, item.m - 1, 1) : new Date(year, (item.from || [item.m])[0] - 1, item.from ? item.from[1] : item.d), new Date(year, item.m - 1, item.d)];
  const midnight = now => new Date(now.getFullYear(), now.getMonth(), now.getDate());
  function next(item, now = new Date()) {
    const today = midnight(now), [start, end] = span(item, today.getFullYear());
    return end >= today ? [start, end] : span(item, today.getFullYear() + 1);
  }
  const upcoming = (now = new Date()) => [...dates].sort((a, b) => next(a, now)[1] - next(b, now)[1]);
  function label(item, en, [start, end]) {
    if (!item.move) return en ? item.whenEn : item.when;
    const two = start.getMonth() === end.getMonth();
    return en ? `${MONTHS_EN[start.getMonth()]} ${start.getDate()} and ${two ? '' : MONTHS_EN[end.getMonth()] + ' '}${end.getDate()}, ${end.getFullYear()}` : `${start.getDate()}${two ? '' : ' de ' + MONTHS[start.getMonth()]} y ${end.getDate()} de ${MONTHS[end.getMonth()]} de ${end.getFullYear()}`;
  }
  // «Faltan 38 días» solo si se sabe el día y ya está cerca; con fecha por confirmar, solo «Este mes».
  function wait(item, en, now = new Date()) {
    const today = midnight(now), [start, end] = next(item, now), days = Math.round((start - today) / 86400000);
    if (item.month) return days <= 0 ? (en ? 'This month' : 'Este mes') : '';
    if (days <= 0) return start < end && end > today ? (en ? 'Happening now' : 'Es estos días') : (en ? 'Today' : 'Es hoy');
    if (days === 1) return en ? 'Tomorrow' : 'Es mañana';
    return days <= 60 ? (en ? days + ' days to go' : 'Faltan ' + days + ' días') : '';
  }
  const stamp = day => day.getFullYear() + String(day.getMonth() + 1).padStart(2, '0') + String(day.getDate()).padStart(2, '0');
  // El último día del calendario no se cuenta: se escribe el siguiente.
  const limits = ([start, end]) => [stamp(start), stamp(new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1))];
  function calendar(item, en, now) {
    const [from, to] = limits(next(item, now));
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(en ? item.nameEn : item.name) + '&dates=' + from + '/' + to + '&details=' + encodeURIComponent((en ? item.textEn : item.text) + '\nhttps://www.visitaloja.com/#agenda') + '&location=' + encodeURIComponent('Loja, Ecuador');
  }
  function ics(item, en, now = new Date()) {
    const [from, to] = limits(next(item, now)), clean = value => String(value).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Visita Loja//Agenda Cultural//ES', 'BEGIN:VEVENT', 'UID:cada-ano-' + from + '-' + dates.indexOf(item) + '@visitaloja.com', 'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'), 'DTSTART;VALUE=DATE:' + from, 'DTEND;VALUE=DATE:' + to, 'SUMMARY:' + clean(en ? item.nameEn : item.name), 'DESCRIPTION:' + clean(en ? item.textEn : item.text), 'LOCATION:Loja\\, Ecuador', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  const html = (en, now = new Date()) => `<section class="vl-yearly" aria-labelledby="vlYearlyTitle"><h3 id="vlYearlyTitle">${en ? 'What Loja celebrates every year' : 'Lo que Loja celebra cada año'}</h3><ul role="list">${upcoming(now).map(item => {
    const name = en ? item.nameEn : item.name, soon = wait(item, en, now), reader = `<span class="sr-only">: ${name}</span>`;
    const links = (item.fixed ? `<a href="${calendar(item, en, now).replace(/&/g, '&amp;')}" target="_blank" rel="noopener noreferrer" data-yearly="${dates.indexOf(item)}">${en ? 'Save the date' : 'Guardar la fecha'}${reader}</a>` : '') + (item.href ? `<a href="${item.href}">${en ? 'See the place' : 'Ver el lugar'}${reader}</a>` : '');
    return `<li><span>${label(item, en, next(item, now))}${soon ? ` <b class="vl-yearly-soon">${soon}</b>` : ''}</span><strong>${name}</strong><p>${en ? item.textEn : item.text}</p>${links ? `<div class="vl-yearly-links">${links}</div>` : ''}</li>`;
  }).join('')}</ul></section>`;
  // En iPhone, iPad y Mac se abre el Calendario del equipo; en los demás, Google Calendar.
  root.document?.addEventListener?.('click', event => {
    const link = event.target.closest?.('a[data-yearly]');
    if (!link || !/iPhone|iPad|iPod|Macintosh/.test(root.navigator?.userAgent || '')) return;
    event.preventDefault();
    const url = URL.createObjectURL(new Blob([ics(dates[Number(link.dataset.yearly)], root.document.documentElement.lang === 'en')], { type: 'text/calendar;charset=utf-8' })), save = root.document.createElement('a');
    save.href = url; save.download = 'visita-loja-fecha.ics'; root.document.body.append(save); save.click(); save.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  const api = { dates, upcoming, html, next, wait, label, calendar, ics };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VisitaLojaYearlyDates = api;
})(typeof window === 'object' ? window : globalThis);
