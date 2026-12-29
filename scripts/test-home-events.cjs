'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('home lists upcoming events only when there are any, and opens the chosen one',()=>{const js=read('js/home-places.js'),html=read('index.html');assert.match(js,/!events\.length \? ''/);assert.match(js,/window\.openAgendaEvent\(chosen\.dataset\.event\)/);assert.match(html,/visitaloja:events/);assert.match(read('service-worker.js'),/home-places\.js\?v=8/);assert.match(html,/home-places\.js\?v=8/);});
test('the billboard keeps only events with a poster',()=>assert.match(read('js/events-billboard.js'),/filter\(event=>api\.safeImage\(event\.bannerImg\)\|\|api\.safeImage\(event\.img\)\)/));
