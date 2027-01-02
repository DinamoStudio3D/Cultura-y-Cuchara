/* Inglés de «Mi fidelidad»: traduce los textos fijos de la página y restaura el español al volver. Los nombres de negocios y premios no se tocan. */
(function () {
  'use strict';
  const words = {
    'Volver': 'Back', 'Volver al sitio': 'Back to the site', 'Confirmar visita': 'Confirm visit',
    'Preparando la visita…': 'Preparing your visit…', 'No pudimos abrir esta parada': 'We couldn’t open this stop',
    'VISITA A': 'VISIT TO', 'VISITA PRESENCIAL': 'IN-PERSON VISIT', 'TU FIDELIDAD EN ESTA PARADA': 'YOUR LOYALTY AT THIS STOP', 'Has registrado': 'You have recorded',
    'Ingresa con tu cuenta para solicitar un código temporal. El encargado confirmará que estás en el establecimiento.': 'Sign in to request a temporary code. The staff will confirm that you are at the business.',
    'Ingresar con Google': 'Sign in with Google',
    'El código será válido durante 10 minutos y solo puede utilizarse para esta parada.': 'The code is valid for 10 minutes and only for this stop.',
    'Muéstralo directamente al encargado. No lo compartas ni envíes capturas.': 'Show it directly to the staff. Don’t share it or send screenshots.',
    'Generar código de visita': 'Create visit code', 'Código temporal para': 'Temporary code for', '¡Visita registrada correctamente!': 'Visit recorded!', 'Ver todas mis visitas': 'See all my visits',
    'El código no corresponde a una parada publicada.': 'This code doesn’t match a published stop.', 'No se pudo cargar la parada.': 'The stop could not be loaded.', 'No se pudo generar el código.': 'The code could not be created.',
    'Sistema listo para generar y confirmar la visita.': 'Ready to create and confirm your visit.', 'Sin conexión. No cierres ni recargues esta página.': 'You’re offline. Don’t close or reload this page.',
    'La visita sumó al programa de fidelidad.': 'This visit counted toward the loyalty program.', 'Regresa mañana para volver a sellar tu tarjeta de fidelidad.': 'Come back tomorrow to stamp your loyalty card again.',
    'MI EXPERIENCIA': 'MY EXPERIENCE', 'Mis tarjetas de fidelidad': 'My loyalty cards', 'Mi fidelidad': 'My loyalty cards', 'Tus sellos, recompensas y progreso en un solo lugar.': 'Your stamps, rewards and progress in one place.', 'Cerrar sesión': 'Sign out',
    'Correo': 'Email', 'Contraseña': 'Password', 'Repite la contraseña': 'Repeat the password', 'Ingresar con correo': 'Sign in with email', 'Crear cuenta de cliente': 'Create a customer account', '¿Olvidaste tu contraseña?': 'Forgot your password?',
    'La cuenta de cliente permite consultar tus tarjetas. No concede permisos de propietario o administrador ni activa suscripciones.': 'A customer account lets you see your cards. It doesn’t grant owner or administrator access or start any subscription.',
    'Cómo tratamos tus datos ↗': 'How we use your data ↗', 'Usa la misma cuenta de Google que en tu pasaporte.': 'Use the same Google account as in your passport.',
    'Buscar tarjetas': 'Search cards', 'Mostrar': 'Show', 'Todas las tarjetas': 'All cards', 'Con visitas': 'With visits', 'Por descubrir': 'To discover', 'Nombre del negocio': 'Business name',
    'VISITAS': 'VISITS', 'VISITADOS': 'VISITED', 'LOCALES': 'BUSINESSES', 'PREMIOS': 'REWARDS', 'Mis visitas recientes': 'My recent visits', 'Sin fecha': 'No date',
    'Ingresa para consultar tu progreso.': 'Sign in to see your progress.', 'Cargando programas de fidelidad…': 'Loading loyalty programs…', 'Cargando tus tarjetas…': 'Loading your cards…',
    'No hay programas de fidelidad activos por el momento.': 'There are no active loyalty programs right now.', 'No se pudieron cargar los programas de fidelidad.': 'The loyalty programs could not be loaded.',
    'PREMIO DE FIDELIDAD': 'LOYALTY REWARD', 'Entregado': 'Collected', 'Anulado': 'Canceled', 'Vencido': 'Expired', 'Disponible': 'Available', 'Vigencia por confirmar': 'Expiry to be confirmed', 'Vigencia no disponible': 'Expiry not available',
    'Beneficio de fidelidad': 'Loyalty benefit', 'Establecimiento': 'Business', 'Mostrar código de retiro': 'Show pickup code',
    'Muéstralo al encargado de este negocio. El premio solo se marca como entregado cuando el negocio confirma el retiro.': 'Show it to the staff at this business. The reward is only marked as collected once they confirm it.',
    'Este premio ya fue entregado.': 'This reward was already collected.', 'Este premio fue anulado.': 'This reward was canceled.', 'Este premio ya no está vigente.': 'This reward has expired.', 'Consulta el estado y la vigencia con el negocio antes de retirarlo.': 'Check its status and expiry with the business before collecting it.',
    'MI TARJETA': 'MY CARD', 'MI PROGRESO': 'MY PROGRESS', '¡Completa!': 'Complete!', 'Tarjeta terminada': 'Card finished', 'visita pendiente': 'visit to go', 'visitas pendientes': 'visits to go',
    'TU RECOMPENSA': 'YOUR REWARD', '¡La completaste! Revisa tu recompensa disponible.': 'You completed it! Check your available reward.', 'Completa esta tarjeta para desbloquear este beneficio.': 'Complete this card to unlock this reward.',
    'Condiciones del beneficio': 'Reward conditions', 'Registrar visita': 'Record a visit', 'Ver negocio': 'See business', 'Anulada': 'Canceled', 'Esta parada no tiene encargado: escanea el QR que está en el lugar para registrar tu visita.': 'This stop has no staff: scan the QR code at the place to record your visit.', 'Volver a intentar': 'Try again',
    'El código venció. Genera uno nuevo para registrar tu visita.': 'The code expired. Create a new one to record your visit.',
    'Esta parada no tiene un premio activo por ahora. Tu visita se guarda igual.': 'This stop has no active reward right now. Your visit is still saved.',
    'Los premios están agotados por ahora. Tus sellos se siguen guardando.': 'Rewards have run out for now. Your stamps are still being saved.',
    'Sellos de la tarjeta': 'Card stamps', 'Sello obtenido': 'Stamp earned', 'Sello pendiente': 'Stamp to earn',
    'Iniciando sesión…': 'Signing in…', 'Creando cuenta de cliente…': 'Creating your customer account…', 'Solicitando recuperación…': 'Requesting recovery…',
    'Las contraseñas no coinciden. Revisa los dos campos.': 'The passwords don’t match. Check both fields.', 'Escribe un correo electrónico válido.': 'Enter a valid email address.', 'Usa una contraseña de al menos 8 caracteres.': 'Use a password with at least 8 characters.',
    'La contraseña no cumple la política de seguridad de la cuenta. Elige una contraseña más segura.': 'This password is not strong enough. Choose a stronger one.', 'No se pudo ingresar con ese correo y contraseña. Revisa los datos.': 'We couldn’t sign you in with that email and password. Check them and try again.',
    'Ese correo ya tiene una cuenta. Ingresa con tu método actual o solicita recuperar la contraseña.': 'That email already has an account. Sign in as usual or ask to recover the password.', 'Escribe tu correo para solicitar la recuperación.': 'Enter your email to request a recovery link.',
    'Si este correo tiene una cuenta con contraseña, recibirás un enlace de recuperación. Revisa el correo no deseado. Si utilizas Google, ingresa con Google.': 'If this email has an account with a password, you’ll get a recovery link. Check your spam folder. If you use Google, sign in with Google.',
    'Cuenta de cliente creada. Ya puedes consultar tus tarjetas; no se activaron suscripciones ni se añadieron visitas.': 'Customer account created. You can now see your cards. No subscriptions were started and no visits were added.',
    'Hay demasiados intentos. Espera unos minutos antes de volver a ingresar.': 'Too many attempts. Wait a few minutes before signing in again.', 'No se pudo completar el inicio de sesión. Inténtalo nuevamente.': 'We couldn’t sign you in. Please try again.',
    'No se pudo conectar con el servicio de acceso. Revisa tu conexión.': 'We couldn’t reach the sign-in service. Check your connection.', 'No se pudo conectar con Google. Revisa tu conexión e inténtalo nuevamente.': 'We couldn’t reach Google. Check your connection and try again.',
    'La ventana de Google se cerró antes de completar el acceso. Vuelve a intentarlo.': 'The Google window was closed before you finished signing in. Please try again.', 'Se cerró la ventana de Google. Puedes volver a intentarlo sin perder tu progreso.': 'The Google window was closed. You can try again without losing your progress.',
    'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes para este sitio y vuelve a intentarlo.': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.', 'Abre esta página en Safari o Chrome para ingresar con Google.': 'Open this page in Safari or Chrome to sign in with Google.'
  };
  const plural = (n, one, many) => n + ' ' + (n === '1' ? one : many);
  const patterns = [
    [/^(\d+) de (\d+) sellos$/, (_, a, b) => a + ' of ' + b + ' stamps'],
    [/^(\d+) visitas?$/, (_, n) => plural(n, 'visit', 'visits')],
    [/^Máximo (\d+) visitas? confirmadas? por día\.$/, (_, n) => 'Maximum ' + plural(n, 'confirmed visit', 'confirmed visits') + ' per day.'],
    [/^(\d+) días? para retirar el premio desde que se genera\.$/, (_, n) => plural(n, 'day', 'days') + ' to collect the reward after you earn it.'],
    [/^Te faltan (\d+) visitas? para (.+)\.$/, (_, n, reward) => plural(n, 'visit', 'visits') + ' to go for ' + (reward === 'tu próximo beneficio' ? 'your next reward' : reward) + '.'],
    [/^Vencimiento: (.+)$/, (_, d) => 'Expires: ' + d],
    [/^Vence en (.+)$/, (_, t) => 'Expires in ' + t],
    [/^Esta es tu visita registrada número (\d+)(.*)$/, (_, n, rest) => 'This is your recorded visit number ' + n + rest]
  ];
  const originals = new WeakMap();
  const attributes = ['placeholder', 'aria-label'];
  function translate(text) {
    const key = text.trim().replace(/\s+/g, ' ');
    if (Object.prototype.hasOwnProperty.call(words, key)) return words[key];
    for (const [pattern, build] of patterns) if (pattern.test(key)) return key.replace(pattern, build);
    return '';
  }
  function apply(holder, slot, read, write) {
    const now = read(), saved = originals.get(holder)?.[slot];
    if (document.documentElement.lang === 'en') {
      if (!now || (saved && saved.en === now)) return;
      const core = translate(now);
      if (!core) return;
      const en = now.replace(now.trim(), () => core);
      if (en === now) return;
      originals.set(holder, { ...originals.get(holder), [slot]: { es: now, en } });
      write(en);
    } else if (saved) {
      const next = { ...originals.get(holder) };
      delete next[slot];
      originals.set(holder, next);
      if (saved.en === now) write(saved.es);
    }
  }
  function visit(root) {
    if (root.nodeType === 3) {
      if (!root.parentElement?.closest('script,style')) apply(root, 'text', () => root.nodeValue, value => { root.nodeValue = value; });
      return;
    }
    if (root.nodeType !== 1 || root.matches('script,style')) return;
    for (const name of attributes) if (root.hasAttribute(name)) apply(root, name, () => root.getAttribute(name), value => root.setAttribute(name, value));
    for (const child of root.childNodes) visit(child);
  }
  window.VisitaLojaLoyaltyEnglish = { translate };
  if (typeof document === 'undefined' || !document.body) return;
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(visit);
      else visit(record.target);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: attributes });
  window.addEventListener('visitaloja:loyalty-language', () => visit(document.body));
  visit(document.body);
})();
