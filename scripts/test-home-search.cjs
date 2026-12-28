'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('home search suggests published places and the 16 cantons without breaking the search button',()=>{
 const js=read('js/home-search.js'),html=read('index.html');
 assert(html.indexOf('js/place-discovery.js')<html.indexOf('js/home-search.js'));
 assert.match(html,/js\/home-search\.js\?v=\d+/);assert.match(html,/onsubmit="searchFromWelcome\(event\)"/);
 const list=js.match(/const cantons = \{(.*?)\};/)[1];assert.equal(list.split(',').length,16);
 // Los textos de los negocios entran como texto, nunca como HTML.
 assert.doesNotMatch(js,/innerHTML[^;]*(title|tag|query)/);
 assert.match(js,/model\.matches\(place, \{ query \}/);assert.match(js,/form\.requestSubmit\(\)/);
});
