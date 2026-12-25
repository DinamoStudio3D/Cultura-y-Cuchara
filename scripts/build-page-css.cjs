'use strict';
// Compila el CSS de Tailwind de las páginas públicas ligeras y de los paneles privados. Sustituye a cdn.tailwindcss.com:
// cada página conserva sus propios colores, y solo recibe las clases que usa.
// Después de cambiar clases en estas páginas: npm install && npm run build:css.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const PAGES={
 aliados:{colors:{brandGold:'#f59e0b',brandDark:'#111827'}},
 'estado-solicitud':{colors:{brand:'#ea580c',gold:'#f59e0b',teal:'#14b8a6',ink:'#101010'}},
 'mesa-turistica':{},
 opiniones:{},
 planes:{colors:{ink:'#0b0b0f',brand:'#EA580C',gold:'#f59e0b',cream:'#fff8ed',teal:'#14b8a6'},boxShadow:{glow:'0 0 40px rgba(234,88,12,.22)'}},
 privacidad:{},
 'sumar-negocio':{colors:{ink:'#101010',brand:'#ea580c',gold:'#f59e0b',teal:'#14b8a6',cream:'#fff8ed'}},
 terminos:{},
 tienda:{},
 visita:{}
};
// Los paneles cargan módulos bajo demanda: se revisan todos los scripts para no perder clases.
const PANELS=['admin','confirmar-visitas','fidelidad','gestion-fidelidad','gestion-mesa-turistica','gestion-opiniones','gestion-tienda','merchant-dashboard','merchant-profile','merchant-rewards','mi-negocio/index'];
for(const panel of PANELS)PAGES[panel]={};
const panelScripts=()=>fs.readdirSync(path.join(root,'js')).filter(name=>name.endsWith('.js')).map(name=>path.join(root,'js',name));
// La página y los scripts propios que carga: ambos pueden escribir clases.
function sources(page){
 const file=path.join(root,page+'.html'),html=fs.readFileSync(file,'utf8');
 if(PANELS.includes(page))return [file,...panelScripts()];
 return [file,...[...html.matchAll(/<script[^>]*\ssrc="\/?(js\/[^"?]+)/g)].map(match=>path.join(root,match[1]))];
}
function config(page){return {content:sources(page),theme:{extend:PAGES[page]},plugins:[]}}
function build(){
 const {execFileSync}=require('node:child_process'),cli=require.resolve('tailwindcss/lib/cli.js');
 fs.mkdirSync(path.join(root,'css/pages/mi-negocio'),{recursive:true});
 for(const page of Object.keys(PAGES)){
  execFileSync(process.execPath,[cli,'-c',__filename,'-i','styles/page-utilities.css','-o','css/pages/'+page+'.css','--minify'],{cwd:root,stdio:'inherit',env:{...process.env,TAILWIND_PAGE:page}});
 }
}
// Tailwind carga este mismo archivo como configuración, una vez por página.
module.exports=process.env.TAILWIND_PAGE?config(process.env.TAILWIND_PAGE):{PAGES,sources};
if(require.main===module)build();
