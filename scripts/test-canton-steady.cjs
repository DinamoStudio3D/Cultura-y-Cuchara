const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {render}=require('../js/canton-seo-server.cjs'),model=require('../js/canton-content.js'),template=read('canton.html');
const page=(data,places)=>render(template,{id:'saraguro',name:'Saraguro'},model.clean(data),places);
test('the page arrives with the same titles and shortcuts it will keep',()=>{
 const html=page({tagline:'Frase propia',description:'Texto',highlights:'Consejo',history:'Historia'},[{id:'a',title:'Parque',lat:-3.6,lng:-79.2}]);
 assert.match(html,/id="cantonAboutTitle">Así es Saraguro</);assert.match(html,/id="cantonHighlightsTitle">Para tu visita/);assert.match(html,/id="cantonIntro">Frase propia</);
 assert.match(html,/href="#cantonRoutesSection" hidden/);assert.doesNotMatch(html,/href="#cantonMapSection" hidden|href="#cantonGuide" hidden/);
 assert.match(html,/class="canton-filters" hidden/);assert.match(html,/1 lugar publicado en Saraguro\./);assert.match(html,/1 lugar con ubicación disponible/);
});
test('an empty canton hides what it does not have',()=>{const html=page({},[]);for(const id of ['cantonResults','cantonGuide','cantonMapSection','cantonRoutesSection'])assert.ok(html.includes('href="#'+id+'" hidden'),id);});
test('the browser keeps what the server already showed until the full version is ready',()=>{const js=read('js/canton-directory.js');assert.match(js,/if\(!served\)\{el\('cantonResultsCount'\)/);assert.match(js,/\/\^Selecciona un cantón\/\.test/);assert.match(read('js/canton-experience.js'),/if\(ready\)renderGuide\(\)/);assert.match(read('css/cantons.css'),/\[data-public-brand-logo\]\[hidden\] \{ display: block !important; visibility: hidden/);});
