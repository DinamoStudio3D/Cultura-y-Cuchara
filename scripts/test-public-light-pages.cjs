'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('visitor pages share the light blue theme and the official logo',()=>{
 for(const page of ['fidelidad','opiniones','aliados','mesa-turistica']){const html=read(page+'.html');
  assert.match(html,/<body data-vl-surface="light" class="vl-light /,page);assert.match(html,/\/css\/public-light\.css\?v=\d+/,page);
  assert.match(html,/visitaloja-official-(?:160|384)\.webp/,page);assert.doesNotMatch(html,/#07100e|#08100e|bg-\[#(?:111|181818|0b0d10)\]/,page);}
 assert.doesNotMatch(read('css/canton-directory.css'),/#(?:173a31|f3f5ef|e3ec9d)/);
});
