const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../negocio.html'),'utf8');
const start=html.indexOf('function renderGallery('),source=html.slice(start,html.indexOf('function renderMenu(',start));
function gallery(images,repeated){
 const nodes={},el=id=>nodes[id]??={innerHTML:'',classes:{},classList:{toggle(name,on){nodes[id].classes[name]=on}}},context={el,t:x=>x,esc:String,pick:()=>'',loc:{},window:{}};
 vm.runInNewContext(source+';renderGallery(images,repeated)',{...context,images,repeated});return nodes.gallerySection.classes.hidden;
}
test('la galería se dibuja sin errores y no repite la única foto',()=>{
 const one=[{img:'/a.webp'}];
 assert.equal(gallery(one,true),true);assert.equal(gallery(one,false),false);assert.equal(gallery([],false),true);assert.equal(gallery([...one,{img:'/b.webp'}],false),false);
 assert.match(html,/renderGallery\(images,images\.length===1&&images\[0\]\.img===hero&&!contain\)/);
});
