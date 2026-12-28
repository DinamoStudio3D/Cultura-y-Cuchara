const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('cada marca propuesta muestra lo que tendría y aclara que aún no es patrocinadora',()=>{
 for(const page of ['banco-de-loja','ile','nettplus','racing-moto']){
  const html=fs.readFileSync(path.join(__dirname,'..',page+'.html'),'utf8');
  assert.match(html,/Así se vería/,page);assert.match(html,/todavía no es patrocinador de VisitaLoja/,page);
 }
});
