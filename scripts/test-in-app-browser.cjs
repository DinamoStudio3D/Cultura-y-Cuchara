const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {detect,chromeLink}=require('../js/in-app-browser.js');
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ',DROID='Mozilla/5.0 (Linux; Android 14; SM-A54';
test('apps where Google blocks the sign-in are recognized',()=>{
 assert.deepEqual(detect(IOS+'Mobile/22A3354 Instagram 350.0.0.20'),{name:'Instagram',android:false});
 assert.deepEqual(detect(DROID+'; wv) AppleWebKit/537.36 Version/4.0 Chrome/130 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/480.0]'),{name:'Facebook',android:true});
 assert.equal(detect(DROID+'; wv) AppleWebKit/537.36 musical_ly_2023 BytedanceWebview/d8a21c6').name,'TikTok');
 assert.deepEqual(detect(DROID+'; wv) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36'),{name:'',android:true});
});
test('normal browsers never see the notice',()=>{
 for(const ua of [IOS+'Version/18.0 Mobile/15E148 Safari/604.1',IOS+'CriOS/130.0 Mobile/15E148 Safari/604.1',DROID+') AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36',''])assert.equal(detect(ua),null,ua);
});
test('the Chrome link keeps the address and its visit data',()=>{
 const link=chromeLink('https://www.visitaloja.com/visita.html?p=1&t=a%20b');
 assert.match(link,/^intent:\/\/www\.visitaloja\.com\/visita\.html\?p=1&t=a%20b#Intent;scheme=https;package=com\.android\.chrome;/);assert.match(link,/;end$/);
});
test('every page where visitors sign in loads the notice',()=>{for(const page of ['index','fidelidad','visita','opiniones'])assert.match(fs.readFileSync(path.join(__dirname,'..',page+'.html'),'utf8'),/<script defer src="\/js\/in-app-browser\.js\?v=1"><\/script>/,page);});
