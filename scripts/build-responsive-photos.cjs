'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),names=['loja-puerta','centro-loja-torre-reloj','jipiro-pagoda-laguna','jipiro-laguna','atardecer-loja','panoramica-loja-blanco-negro','hecho-en-loja-talento'];
const out=path.join(root,'assets/photos/responsive');fs.mkdirSync(out,{recursive:true});
const report=[],cards=['lugar-catedral-fachada','lugar-catedral-torre','lugar-mandango-cerro','lugar-mandango-sendero','lugar-podocarpus','santo-domingo-torres','lugar-vilcabamba','loja-centro','luna-eolicas','bosque-puyango','saraguro-sendero-roca'];
for(const name of [...names,...cards]){
 const original=path.join(root,'assets/photos',name+'.webp');
 const full=Number(execFileSync('identify',['-format','%w',original],{encoding:'utf8'}));
 for(const width of cards.includes(name)?[480,640,...(full>=960?[960]:[])]:[480,640,960,1280]){
  const file=path.join(out,name+'-'+width+'.webp');
  const temporary=file+'.tmp.webp';
  // Lo ya creado se conserva: borra el archivo para rehacerlo. La selva de Podocarpus tiene tanto grano que pesa el triple: se suaviza apenas.
  if(!fs.existsSync(file))execFileSync('convert',[original,'-resize',width+'x>',...(name==='lugar-podocarpus'?['-blur','0x0.7']:[]),'-quality','82','-define','webp:method=6',temporary]);
  if(fs.existsSync(temporary))fs.renameSync(temporary,file);
  const dimensions=execFileSync('identify',['-format','%w %h',file],{encoding:'utf8'}).trim().split(' ').map(Number);
  if(!fs.statSync(file).size||dimensions[0]!==width)throw Error('Invalid responsive image: '+file);
  report.push({original:'assets/photos/'+name+'.webp',file:'assets/photos/responsive/'+path.basename(file),width:dimensions[0],height:dimensions[1],bytes:fs.statSync(file).size,originalBytes:fs.statSync(original).size});
 }
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(report,null,2)+'\n');
// Negocios: versión de 640 px en mini/ y otra de 320 px en micro/ para logos y miniaturas.
const shops=path.join(root,'assets/photos/negocios'),micro=path.join(shops,'micro');fs.mkdirSync(micro,{recursive:true});
for(const name of fs.readdirSync(path.join(shops,'mini')))execFileSync('convert',[path.join(shops,name),'-resize','320x>','-quality','82','-define','webp:method=6',path.join(micro,name)]);
for(const item of report)console.log(path.basename(item.file)+': '+Math.round(item.bytes/1024)+' KB (original '+Math.round(item.originalBytes/1024)+' KB)');
