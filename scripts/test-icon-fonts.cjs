const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=read('css/icons.css'),faces=css.match(/@font-face\{[^}]*\}/g);
test('public pages use the light icon fonts right after the full library, which stays as a fallback',()=>{
 for(const page of ['index','aliados','fidelidad','mesa-turistica','opiniones','visita'])assert.match(read(page+'.html'),/\/assets\/vendor\/fontawesome-6\.4\.0\/css\/all\.min\.css"[^>]*><link rel="stylesheet" href="\/css\/icons\.css\?v=1">/,page);
});
test('each face declares its glyphs, so an unknown icon still comes from the full library',()=>{
 assert.equal(faces.length,3);let total=0;
 for(const face of faces){assert.match(face,/unicode-range:U\+[0-9a-f]+/);const file=face.match(/url\(\/(assets\/fonts\/[a-z-]+\.woff2)\)/)[1];total+=fs.statSync(path.join(root,file)).size;}
 assert.ok(total<40000,'las tres fuentes pesan '+total);assert.match(read('assets/fonts/LICENSE-iconos.txt'),/SIL OFL 1\.1/);
});
test('icons that owners can choose for a place are included',()=>{for(const code of ['f51d','f1bb','f805','f773','f6ec','f818'])assert.match(faces[0],new RegExp('U\\+'+code+'\\b'),code);});
test('icons and QR tools come from our own site, so no button is left blank when another site fails',()=>{
 for(const page of fs.readdirSync(root).filter(f=>f.endsWith('.html')&&!f.includes('preview')))assert.doesNotMatch(read(page),/cdnjs\.cloudflare\.com|unpkg\.com/,page);
 const V='assets/vendor/',sheet=read(V+'fontawesome-6.4.0/css/all.min.css');for(const [,file] of sheet.matchAll(/url\(\.\.\/(webfonts\/[^)]+)\)/g))assert.ok(fs.existsSync(path.join(root,V,'fontawesome-6.4.0',file)),file);
 for(const f of ['fontawesome-6.4.0/LICENSE.txt','qrcodejs-1.0.0/qrcode.min.js','qrcodejs-1.0.0/LICENSE','html5-qrcode-2.3.8/html5-qrcode.min.js','html5-qrcode-2.3.8/LICENSE'])assert.ok(fs.statSync(path.join(root,V,f)).size>0,f);
 assert.match(read('service-worker.js'),/'\.\/assets\/vendor\/fontawesome-6\.4\.0\/css\/all\.min\.css'/);
});
