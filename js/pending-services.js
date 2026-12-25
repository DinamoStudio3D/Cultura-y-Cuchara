/* Puntos, promociones y avisos de fidelidad necesitan Cloud Functions, que este proyecto
   no tiene instaladas (plan Spark). Mientras tanto sus apartados no se muestran.
   Para volver a mostrarlos cuando el servicio exista: LOYALTY_SERVICE = true. */
(function (root) {
    'use strict';
    const LOYALTY_SERVICE = false;
    const PENDING = {
        customer: ['points', 'notices'],
        merchant: ['benefits', 'promotions', 'notices'],
        fidelity: ['points', 'promotions', 'notices']
    };
    function hides(area, view) { return !LOYALTY_SERVICE && (PENDING[area] || []).includes(view); }
    function apply(doc) {
        for (const area of Object.keys(PENDING)) {
            for (const view of PENDING[area]) {
                if (!hides(area, view)) continue;
                doc.querySelectorAll(`[data-${area}-view="${view}"],[data-opens-${area}="${view}"]`).forEach(node => {
                    node.hidden = true;
                    node.style.setProperty('display', 'none', 'important');
                });
            }
        }
    }
    root.VisitaLojaPendingServices = Object.freeze({ hides, apply });
    if (root.document) apply(root.document);
})(typeof window !== 'undefined' ? window : globalThis);
