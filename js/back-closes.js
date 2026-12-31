/* El botón «atrás» del teléfono cierra la ventana abierta (menú, cuenta, pasaporte, foto…) en vez de cambiar de página.
   Cada ventana abierta deja una marca en el historial; al volver atrás se quita la marca y se cierra la ventana. */
(function (root) {
    'use strict';
    const doc = root.document, history = root.history;
    if (!history?.pushState || !root.MutationObserver) return;
    const WINDOWS = 'dialog,[role="dialog"][aria-modal="true"],#mobileMenu';
    const level = () => Number(history.state?.vlWindow) || 0;
    const isOpen = item => item.id === 'mobileMenu' ? !item.classList.contains('hidden') && item.getClientRects().length > 0
        : item.tagName === 'DIALOG' ? item.open : !item.classList.contains('hidden') && !item.hidden && item.getClientRects().length > 0;
    const depth = item => (item.tagName === 'DIALOG' ? 1e9 : 0) + (Number.parseInt(root.getComputedStyle(item).zIndex, 10) || 0);
    const opened = () => [...doc.querySelectorAll(WINDOWS)].filter(isOpen).sort((a, b) => depth(a) - depth(b));
    let lastLevel = level(), lastUrl = root.location.href;
    const note = () => { lastLevel = level(); lastUrl = root.location.href; };

    function close(item) {
        if (item.id === 'mobileMenu') root.closeMobileMenu?.(true);
        else if (item.tagName === 'DIALOG') { if (item.dispatchEvent(new root.Event('cancel', { cancelable: true })) && item.open) item.close(); }
        else if (item.id === 'storyModal') root.closeStoryModal?.();
        else if (item.id === 'upcomingEventsModal') root.closeUpcomingEventsModal?.();
        else root.closeModal?.(item.id);
    }
    function mark() {
        const count = opened().length;
        if (count > level()) history.pushState({ ...history.state, vlWindow: count }, '');
    }
    /* Otros archivos también escriben en el historial: así siempre se sabe en qué entrada estamos. */
    for (const name of ['pushState', 'replaceState']) {
        const original = history[name];
        history[name] = function (...values) { const result = original.apply(this, values); note(); return result; };
    }
    root.addEventListener('popstate', () => {
        const from = lastLevel, sameUrl = lastUrl === root.location.href;
        note();
        if (from <= lastLevel) return;
        const items = opened();
        if (items.length > lastLevel) { while (items.length > lastLevel) close(items.pop()); return; }
        /* La ventana ya se había cerrado con su botón: su marca sobra y este «atrás» debe servir de verdad. */
        if (sameUrl) history.back();
    });
    new root.MutationObserver(changes => {
        if (changes.some(change => change.target.matches?.(WINDOWS))) mark();
    }).observe(doc.documentElement, { subtree: true, attributes: true, attributeFilter: ['class', 'open', 'hidden'] });
})(window);
