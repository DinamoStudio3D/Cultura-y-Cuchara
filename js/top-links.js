// Enlaces de la cabecera en computadora: marca la sección abierta.
(function(root){
 'use strict';
 const SAME={'#establecimientos':'#categorias','#eventos':'#agenda'},current=hash=>SAME[hash]||hash;
 if(typeof module==='object'&&module.exports){module.exports={current};return;}
 const links=[...document.querySelectorAll('.vl-top-links a')];if(!links.length)return;
 const mark=()=>{const open=current(location.hash);for(const link of links)if(link.getAttribute('href')===open)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');};
 // Algunas pantallas cambian la dirección sin avisar.
 for(const name of ['pushState','replaceState']){const original=history[name];history[name]=function(...args){const result=original.apply(this,args);mark();return result;};}
 root.addEventListener('hashchange',mark);root.addEventListener('popstate',mark);mark();
})(typeof window==='object'?window:globalThis);
