'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),code=read('js/home-season.js');
const inSeason=new Function(code.match(/const FROM[^\n]*/)[0]+code.match(/const inSeason[^\n]*/)[0]+'return inSeason')();
test('the guayacán band shows only in season, in Ecuador time',()=>{
 for(const [when,on] of [['2026-12-15T04:59:00Z',false],['2026-12-15T05:00:00Z',true],['2027-01-20T12:00:00Z',true],['2027-02-11T04:59:00Z',true],['2027-02-11T05:00:00Z',false],['2027-07-01T12:00:00Z',false],['2028-01-05T12:00:00Z',true]])assert.equal(inSeason(Date.parse(when)),on,when);
});
test('the band never promises a date and uses existing photos after the map',()=>{
 assert.match(code,/no tiene fecha fija/);assert.match(code,/has no fixed date/);assert.match(code,/Pregunta al Municipio de Zapotillo/);
 for(const [,file] of code.matchAll(/'(\/assets\/[^']+)'/g))assert(fs.existsSync(path.join(root,file)),file);
 const html=read('index.html');assert(html.indexOf('js/home-map.js')<html.indexOf('js/home-season.js'));
});
