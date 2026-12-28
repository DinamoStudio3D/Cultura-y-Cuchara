/* Si los datos no llegan (mala señal), avisa y ofrece reintentar en lugar de dejar «Cargando…» para siempre.
   Uso: <script src="/js/load-watch.js" data-watch="#loading"></script> en el <head>, antes de Firebase. */
(function () {
  'use strict';
  const selector = document.currentScript?.dataset.watch;
  if (!selector) return;
  const LIMIT = 12000;
  let notice = null, first = null, timer = 0;
  const target = () => document.querySelector(selector);
  const waiting = () => {
    const node = target();
    if (!node || !node.isConnected || node.hidden || getComputedStyle(node).display === 'none') return false;
    // Una lista vacía sigue esperando; un texto de carga espera hasta que lo reemplacen.
    return node.firstElementChild === first;
  };
  const clear = () => { target()?.style.removeProperty('min-height'); notice?.remove(); notice = null; clearInterval(timer); };
  const show = () => {
    if (notice || !waiting()) return;
    const en = document.documentElement.lang === 'en';
    notice = document.createElement('div');
    notice.className = 'vl-load-notice';
    notice.setAttribute('role', 'alert');
    notice.style.cssText = 'box-sizing:border-box;width:calc(100% - 4px);max-width:min(520px,calc(100vw - 32px));margin:16px auto;padding:20px;border:1px solid #e6dccb;border-radius:20px;background:#fff;text-align:center;font-size:16px;line-height:1.5;color:#22384f';
    const text = document.createElement('p');
    text.style.cssText = 'margin:0 0 14px;color:#22384f';
    text.textContent = en ? 'This is taking longer than usual. Check your connection and try again.' : 'Está tardando más de lo normal. Revisa tu conexión y vuelve a intentarlo.';
    const button = document.createElement('button');
    button.type = 'button';
    button.style.cssText = 'min-height:48px;padding:0 22px;border:0;border-radius:12px;background:#075bb2;color:#fff!important;-webkit-text-fill-color:#fff;font-size:16px;font-weight:700;font-family:inherit;cursor:pointer';
    button.textContent = en ? 'Try again' : 'Reintentar';
    button.addEventListener('click', () => location.reload());
    notice.append(text, button);
    target().style.setProperty('min-height', '0', 'important');
    target().after(notice);
    timer = setInterval(() => { if (!waiting()) clear(); }, 400);
  };
  document.addEventListener('DOMContentLoaded', () => {
    const node = target();
    if (!node) return;
    first = node.firstElementChild;
    // Sin la librería de datos ya no va a llegar nada: avisar enseguida.
    setTimeout(show, window.firebase ? LIMIT : 600);
  });
})();
