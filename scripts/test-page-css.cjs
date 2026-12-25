const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),{PAGES,sources}=require('./build-page-css.cjs');
test('public pages ship compiled styles and never compile them in the browser',()=>{
 for(const page of Object.keys(PAGES)){
  const html=fs.readFileSync(path.join(root,page+'.html'),'utf8');
  assert.doesNotMatch(html,/cdn\.tailwindcss\.com|tailwind\.config\s*=|font-awesome\/[^"]+\.js/,page);
  assert.ok(html.indexOf('/css/pages/'+page+'.css?v=')<html.indexOf('</head>'),page);
  assert.ok(html.includes('/css/pages/'+page+'.css?v='),page);
  assert.ok(fs.readFileSync(path.join(root,'css/pages',page+'.css'),'utf8').includes('.hidden{display:none}')||!/["' ]hidden["' ]/.test(html),page);
  for(const file of sources(page))assert.ok(fs.existsSync(file),file);
 }
});
