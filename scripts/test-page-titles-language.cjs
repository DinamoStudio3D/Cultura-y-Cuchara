const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('a place shows and shares its title in the chosen language, and Spanish comes back intact',()=>{
 const src=read('negocio.html').match(/window\.pageTitleEs\|\|=[\s\S]*?' \| VisitaLoja\.com';/)[0],document={title:'Catedral de Loja | Atractivo'},window={};
 const run=(lang,title,category)=>{new Function('window','document','serverSEO','lang','title','loc',src)(window,document,true,lang,title,{category});return document.title};
 assert.equal(run('en','Loja Cathedral','turismo'),'Loja Cathedral | What to see in Loja, Ecuador');assert.equal(run('es','Catedral de Loja','turismo'),'Catedral de Loja | Atractivo');assert.equal(run('en','Café Uno','cafe'),'Café Uno | Loja, Ecuador');
});
test('cantons, shop and loyalty cards also translate their tab',()=>{
 const src=read('js/canton-directory.js').match(/function pageTitle\(\)\{.*\}/)[0],run=(lang,canton,presentation)=>{const document={};new Function('document','el','canton','presentation',src+';pageTitle()')(document,()=>({value:lang}),canton,presentation);return document.title};
 const loja={id:'loja',name:'Loja'},calvas={id:'calvas',name:'Calvas'};
 assert.equal(run('en',loja,{seoTitle:'x'}),'Loja, Ecuador: city guide | Visita Loja');assert.equal(run('en',calvas,{}),'Calvas, Loja: travel guide | Visita Loja');assert.equal(run('es',calvas,{seoTitle:'Calvas: guía'}),'Calvas: guía');assert.equal(run('es',calvas,{}),'Calvas | Visita Loja');
 assert.match(read('tienda.html'),/Visita Loja Shop/);assert.match(read('js/fidelidad-v2-ui.js'),/'My loyalty cards':'Mi fidelidad'/);
});
