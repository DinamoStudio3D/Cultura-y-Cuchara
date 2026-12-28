/* Idioma de las páginas de cantones. Comparte la elección con la portada y las fichas (cyc_lang).
   Traduce solo frases conocidas de english-texts.js; ese archivo se descarga solo en inglés. */
(function(root){
 'use strict';
 const doc=root.document,select=doc.getElementById('cantonLang'),ATTRIBUTES=['aria-label','placeholder','alt'];
 let lang='es';try{if(root.localStorage.getItem('cyc_lang')==='en')lang='en';}catch(_){/* Sin almacenamiento: español. */}
 const texts=new WeakMap(),attributes=new WeakMap(),titles={};
 // Si el valor ya no es el que pusimos, la página lo cambió y ese pasa a ser el original.
 function next(memory,current){const source=memory&&memory.shown===current?memory.source:current,key=source.trim(),english=lang==='en'&&key&&root.VisitaLojaEnglish?.translate(key);return {source,shown:english?source.replace(key,()=>english):source};}
 function text(node){if(/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.parentElement?.tagName||''))return;const result=next(texts.get(node),node.nodeValue);texts.set(node,result);if(node.nodeValue!==result.shown)node.nodeValue=result.shown;}
 function attribute(element,name){const value=element.getAttribute(name);if(value===null||element===select)return;const all=attributes.get(element)||{};all[name]=next(all[name],value);attributes.set(element,all);if(value!==all[name].shown)element.setAttribute(name,all[name].shown);}
 function translate(node){
  if(node.nodeType===3){text(node);return;}if(node.nodeType!==1)return;
  const walker=doc.createTreeWalker(node,4);while(walker.nextNode())text(walker.currentNode);
  for(const element of [node,...node.querySelectorAll('[aria-label],[placeholder],[alt]')])for(const name of ATTRIBUTES)attribute(element,name);
 }
 function title(){titles.last=next(titles.last,doc.title);if(doc.title!==titles.last.shown)doc.title=titles.last.shown;}
 const observer=new MutationObserver(changes=>{if(lang!=='en'||!root.VisitaLojaEnglish)return;for(const change of changes){if(change.type==='childList')change.addedNodes.forEach(translate);else if(change.type==='attributes')attribute(change.target,change.attributeName);else text(change.target);}title();});
 observer.observe(doc.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRIBUTES});
 function load(){if(root.VisitaLojaEnglish||doc.getElementById('englishTexts'))return;const script=doc.createElement('script');script.id='englishTexts';script.src='/js/english-texts.js?v=11';script.onload=apply;script.onerror=()=>script.remove();doc.head.append(script);}
 function apply(){doc.documentElement.lang=lang;if(select)select.value=lang;if(lang==='en')load();translate(doc.body);title();}
 // Datos de cada parada: usa el texto en inglés que guardó el panel, si existe.
 function pick(place,key){return lang==='en'&&place[key+'En']||place[key];}
 select?.addEventListener('change',()=>{lang=select.value==='en'?'en':'es';try{root.localStorage.setItem('cyc_lang',lang);}catch(_){/* Vale para esta página. */}root.dispatchEvent(new Event('cantonlanguage'));apply();});
 root.VisitaLojaCantonLanguage={pick};apply();
})(window);
